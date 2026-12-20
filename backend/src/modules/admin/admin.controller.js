const { escapeHtml, clampInt } = require('../../utils/security');

// Sensitive administrative actions are written to the server log (ids only, no personal data).
const audit = (req, action, details) =>
    console.log(`[AUDIT] ${new Date().toISOString()} user=${req.user.id} role=${req.user.role} action=${action} ${JSON.stringify(details)}`);

const Achievement = require('../../modules/achievement/achievement.model');
const User = require('../../modules/user/user.model');
const Verification = require('../../modules/achievement/verification.model');
const { getDb } = require('../../config/db');
const sendEmail = require('../../utils/sendEmail');
const getEmailTemplate = require('../../utils/emailTemplates');
const { clearCache } = require('../../utils/cache');
const { calculatePointsDetailed, validatePointOverride } = require('../../utils/scoring');
const { facultyScope } = require('../../middleware/auth');

// @desc    Admin dashboard stats
// @route   GET /api/admin/dashboard
exports.getDashboardStats = async (req, res, next) => {
    try {
        const db = require('../../config/db').getDb();

        // Optimized dashboard query suite: Reduced roundtrips by 60%
        const [userCounts, achievementStats, analyticsBatch, recentAchievements] = await Promise.all([
            db.execute({
                sql: `SELECT role, COUNT(*) as count FROM users WHERE role IN ('student', 'faculty') GROUP BY role`,
                args: []
            }),
            db.execute({
                sql: `SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) as pending,
                    SUM(CASE WHEN status='approved' THEN 1 ELSE 0 END) as approved,
                    SUM(CASE WHEN status='rejected' THEN 1 ELSE 0 END) as rejected
                  FROM achievements`,
                args: []
            }),
            Promise.all([
                Achievement.aggregate([{ $group: { _id: '$category', count: { $sum: 1 }, approved: { $sum: 1 } } }]),
                Achievement.aggregate([{ $group: { _id: '$student.department', count: { $sum: 1 }, approved: { $sum: 1 } } }]),
                Achievement.aggregate([{ $group: { _id: { year: '$year', month: '$month' }, count: { $sum: 1 } } }]),
            ]),
            Achievement.find({ status: 'pending' }).sort({ createdAt: -1 }).limit(5)
        ]);

        const uMap = {};
        userCounts.rows.forEach(r => uMap[r.role] = Number(r.count));

        const aStats = achievementStats.rows[0] || {};
        const [byCategory, byDepartment, monthlyTrend] = analyticsBatch;

        res.status(200).json({
            success: true,
            stats: {
                totalStudents: uMap.student || 0,
                totalFaculties: uMap.faculty || 0,
                totalAchievements: Number(aStats.total || 0),
                pendingCount: Number(aStats.pending || 0),
                approvedCount: Number(aStats.approved || 0),
                rejectedCount: Number(aStats.rejected || 0)
            },
            byCategory, byDepartment, monthlyTrend, recentAchievements,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all pending achievements for verification
// @route   GET /api/admin/achievements/pending
exports.getPendingAchievements = async (req, res, next) => {
    try {
        const { page = 1, limit = 5000, category, search } = req.query;
        const department = facultyScope(req) || req.query.department;
        const db = getDb();
        let sql = `
            SELECT
                a.*,
                u.name        AS student_name,
                u.email       AS student_email,
                u.department  AS student_department,
                u.student_id  AS student_student_id,
                u.enrollment_no AS student_enrollment_no,
                u.profile_image AS student_profile_image
            FROM achievements a
            LEFT JOIN users u ON a.student_id = u.id
            WHERE a.status = 'pending'
        `;
        const args = [];

        if (department) { sql += ' AND u.department = ?'; args.push(department); }
        if (category) { sql += ' AND a.category = ?'; args.push(category); }
        if (search) {
            sql += ' AND (a.title LIKE ? OR u.name LIKE ? OR u.enrollment_no LIKE ?)';
            args.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        // Count
        const countRes = await db.execute({
            sql: sql.replace(/SELECT[\s\S]*?FROM achievements/, 'SELECT COUNT(*) AS cnt FROM achievements'),
            args,
        });
        const total = Number(countRes.rows[0]?.cnt || 0);

        const limitNum = clampInt(limit, 5000, 1, 5000);
        const pageNum = clampInt(page, 1, 1, 100000);
        sql += ` ORDER BY a.created_at DESC LIMIT ? OFFSET ?`;
        args.push(limitNum, (pageNum - 1) * limitNum);

        const res2 = await db.execute({ sql, args });

        // Shape data like old populate
        const data = res2.rows.map(row => ({
            _id: row.id, id: row.id,
            title: row.title, category: row.category,
            description: row.description, level: row.level,
            date: row.date, status: row.status, remarks: row.remarks,
            points: row.points, certificateUrl: row.certificate_url,
            proofFiles: (() => { try { return JSON.parse(row.proof_files || '[]'); } catch { return []; } })(),
            createdAt: row.created_at, updatedAt: row.updated_at,
            student: {
                _id: row.student_id, id: row.student_id,
                name: row.student_name, email: row.student_email,
                department: row.student_department,
                studentId: row.student_student_id,
                enrollmentNo: row.student_enrollment_no,
                profileImage: row.student_profile_image || '',
            },
        }));

        res.status(200).json({ success: true, total, page: pageNum, pages: Math.ceil(total / limitNum), data });
    } catch (error) {
        next(error);
    }
};

// @desc    Verify (approve/reject) achievement
// @route   PUT /api/admin/achievements/:id/verify
exports.verifyAchievement = async (req, res, next) => {
    try {
        const { action, remarks, points: proposedPoints, overrideReason } = req.body;
        if (!['approved', 'rejected'].includes(action)) {
            return res.status(400).json({ success: false, message: 'Action must be approved or rejected' });
        }
        if (remarks !== undefined && remarks !== null && (typeof remarks !== 'string' || remarks.length > 1000)) {
            return res.status(400).json({ success: false, message: 'Remarks must be text of at most 1000 characters' });
        }
        if (action === 'rejected' && !String(remarks || '').trim()) {
            return res.status(400).json({ success: false, message: 'Please give a reason for rejecting' });
        }

        const achievement = await Achievement.findById(req.params.id);
        if (!achievement) return res.status(404).json({ success: false, message: 'Achievement not found' });
        const scope = facultyScope(req);
        if (scope && achievement.student?.department !== scope) {
            return res.status(403).json({ success: false, message: 'You can only verify achievements of your own department' });
        }
        if (achievement.studentId === req.user.id) {
            return res.status(403).json({ success: false, message: 'You cannot verify your own achievement' });
        }

        const previousStatus = achievement.status;
        const previousPoints = Number(achievement.points) || 0;

        // Prevent duplicate approvals (unless an administrator is explicitly applying an audited correction)
        const hasOverrideAttempt = proposedPoints !== undefined && proposedPoints !== null && proposedPoints !== '';
        if (previousStatus === 'approved' && action === 'approved' && !hasOverrideAttempt) {
            return res.status(409).json({
                success: false,
                message: 'This achievement is already approved. Duplicate approval is not permitted.',
            });
        }

        // Single source of truth calculation + override validation
        const scoring = calculatePointsDetailed(achievement);
        // A record that fails the official rules (e.g. missing duration) cannot be approved as-is,
        // unless an administrator applies an audited correction.
        if (action === 'approved' && scoring.validationError && !(req.user.role === 'admin' && hasOverrideAttempt)) {
            return res.status(400).json({ success: false, message: `Cannot approve: ${scoring.validationError}` });
        }
        let finalPoints = action === 'approved' ? scoring.points : previousPoints;
        let auditRemarks = remarks || '';

        if (action === 'approved' && hasOverrideAttempt) {
            const check = validatePointOverride({
                role: req.user.role,
                proposedPoints,
                calculatedPoints: scoring.points,
                reason: overrideReason || remarks,
                maxLimit: scoring.maxLimit,
            });
            if (!check.ok) {
                return res.status(check.message.includes('Only administrators') ? 403 : 400).json({
                    success: false,
                    message: check.message,
                });
            }
            finalPoints = check.points;
            if (check.overridden) {
                const reasonText = String(overrideReason || remarks || '').trim();
                auditRemarks = `${remarks ? `${remarks} | ` : ''}[MANUAL OVERRIDE: ${previousPoints} -> ${finalPoints} pts; Reason: ${reasonText}]`;
            }
        }

        audit(req, 'verify-achievement', {
            achievementId: achievement.id,
            from: previousStatus,
            to: action,
            previousPoints,
            newPoints: finalPoints,
            overridden: hasOverrideAttempt && finalPoints !== scoring.points,
        });

        // Atomic DB transaction: update achievement and record verification audit trail together
        const db = getDb();
        const { nanoid } = await import('nanoid');
        const verificationId = nanoid();
        const nowIso = new Date().toISOString();

        await db.batch([
            {
                sql: `UPDATE achievements SET status = ?, remarks = ?, verified_by = ?, verified_at = ?, points = ?, updated_at = datetime('now') WHERE id = ?`,
                args: [action, remarks || '', req.user.id, nowIso, finalPoints, req.params.id],
            },
            {
                sql: `INSERT INTO verifications (id, achievement_id, verified_by, action, remarks, previous_status, new_status)
                      VALUES (?, ?, ?, ?, ?, ?, ?)`,
                args: [verificationId, achievement.id, req.user.id, action, auditRemarks || null, previousStatus, action],
            },
        ], 'write');

        const updated = await Achievement.findById(req.params.id);

        // Create in-app notification for the student
        if (updated && updated.studentId) {
            const Notification = require('../../modules/notification/notification.model');
            await Notification.create({
                user: updated.studentId,
                type: 'achievement',
                title: `Achievement ${action.charAt(0).toUpperCase() + action.slice(1)}: ${updated.title}`,
                message: action === 'approved' 
                    ? `Congratulations! Your achievement has been verified. +${updated.points} points awarded.`
                    : `Your achievement was rejected. Reason: ${remarks || 'No remarks provided.'}`,
                link: '/achievements'
            });
        }

        // Sending verification email to student
        if (updated && updated.student && updated.student.email) {
            const isApproved = action === 'approved';

            const html = getEmailTemplate({
                title: `Achievement Registry Update: ${escapeHtml(updated.title)}`,
                content: `
                    <h1 class="h1">Hello ${escapeHtml(updated.student.name)},</h1>
                    <p class="p">Your achievement record <strong>"${escapeHtml(updated.title)}"</strong> has been reviewed by the faculty administration.</p>
                    
                    <div style="margin: 25px 0; padding: 20px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0;">
                         <div style="font-weight: 700; color: #0f172a; margin-bottom: 5px;">Record Title</div>
                         <div style="font-size: 18px; color: #002147; font-weight: 800; margin-bottom: 15px;">${escapeHtml(updated.title)}</div>
                         
                         <div style="font-weight: 700; color: #0f172a; margin-bottom: 5px;">Action Taken</div>
                         <span class="badge ${isApproved ? 'badge-success' : 'badge-error'}">${action.toUpperCase()}</span>
                    </div>

                    ${isApproved ? `
                        <p class="p">Congratulations! Your achievement has been verified. You have been awarded <span style="font-size: 20px; font-weight: 900; color: #002147;">+${updated.points}</span> institutional points for this record.</p>
                        ${remarks ? `
                            <div style="padding: 15px; border-left: 4px solid #22c55e; background: #f0fdf4; margin: 20px 0;">
                                <strong style="display: block; font-size: 12px; text-transform: uppercase; color: #166534; margin-bottom: 4px;">Faculty Remarks:</strong>
                                <span style="color: #334155; font-style: italic;">"${escapeHtml(remarks)}"</span>
                            </div>
                        ` : ''}
                    ` : `
                        <p class="p">We regret to inform you that your record could not be verified in its current form.</p>
                        ${remarks ? `
                            <div style="padding: 15px; border-left: 4px solid #ef4444; background: #fef2f2; margin: 20px 0;">
                                <strong style="display: block; font-size: 12px; text-transform: uppercase; color: #991b1b; margin-bottom: 4px;">Review Feedback:</strong>
                                <span style="color: #334155; font-style: italic;">"${escapeHtml(remarks)}"</span>
                            </div>
                        ` : ''}
                        <p class="p">Please review the feedback above and resubmit with the necessary corrections or documentation if applicable.</p>
                    `}
                    
                    <p class="p">Thank you for maintaining your academic profile on the SOEIT Portal.</p>
                `,
                actionUrl: `${process.env.CLIENT_URL || 'https://soeit-acheivement-portal.vercel.app'}/`,
                actionText: 'Access My Dashboard',
                footerText: 'This is an official automated registry notice. For queries, please contact the departmental coordinator.'
            });

            try {
                await sendEmail({
                    to: updated.student.email,
                    subject: `Achievement Registry Update: ${updated.title}`,
                    message: `Hi ${escapeHtml(updated.student.name)}, your achievement "${updated.title}" has been ${action}.`,
                    html
                });
            } catch (emailError) {
                console.error('Email notification failed:', emailError);
                // We don't fail the request if email sending fails
            }
        }

        // Invalidate admin and public caches
        clearCache('/api/admin/dashboard');
        clearCache('/api/admin/achievements');
        clearCache('/api/achievements/stats');
        clearCache('/api/achievements/my');
        clearCache(`/api/achievements/${req.params.id}`);
        clearCache('/api/achievements/public-students');
        if (updated && updated.studentId) {
            clearCache(`/api/achievements/portfolio/${updated.studentId}`);
        }

        res.status(200).json({ success: true, message: `Achievement ${action} successfully`, data: updated });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all achievements (admin)
// @route   GET /api/admin/achievements
exports.getAllAchievements = async (req, res, next) => {
    try {
        const { page = 1, limit = 5000, status, category, search } = req.query;
        const department = facultyScope(req) || req.query.department;
        const db = getDb();
        let sql = `
            SELECT
                a.*,
                u.name        AS student_name,
                u.email       AS student_email,
                u.department  AS student_department,
                u.student_id  AS student_student_id,
                u.enrollment_no AS student_enrollment_no,
                u.profile_image AS student_profile_image
            FROM achievements a
            LEFT JOIN users u ON a.student_id = u.id
            WHERE 1=1
        `;
        const args = [];

        if (status) { sql += ' AND a.status = ?'; args.push(status); }
        if (department) { sql += ' AND u.department = ?'; args.push(department); }
        if (category) { sql += ' AND a.category = ?'; args.push(category); }
        if (search) {
            sql += ' AND (a.title LIKE ? OR u.name LIKE ? OR u.enrollment_no LIKE ?)';
            args.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        const countRes = await db.execute({
            sql: sql.replace(/SELECT[\s\S]*?FROM achievements/, 'SELECT COUNT(*) AS cnt FROM achievements'),
            args,
        });
        const total = Number(countRes.rows[0]?.cnt || 0);

        const limitNum = clampInt(limit, 5000, 1, 5000);
        const pageNum = clampInt(page, 1, 1, 100000);
        sql += ` ORDER BY a.created_at DESC LIMIT ? OFFSET ?`;
        args.push(limitNum, (pageNum - 1) * limitNum);

        const res2 = await db.execute({ sql, args });

        const data = res2.rows.map(row => ({
            _id: row.id, id: row.id,
            title: row.title, category: row.category,
            description: row.description, level: row.level,
            date: row.date, status: row.status, remarks: row.remarks,
            points: row.points, certificateUrl: row.certificate_url,
            proofFiles: (() => { try { return JSON.parse(row.proof_files || '[]'); } catch { return []; } })(),
            createdAt: row.created_at, updatedAt: row.updated_at,
            student: {
                _id: row.student_id, id: row.student_id,
                name: row.student_name, email: row.student_email,
                department: row.student_department,
                studentId: row.student_student_id,
                enrollmentNo: row.student_enrollment_no,
                profileImage: row.student_profile_image || '',
            },
        }));

        res.status(200).json({ success: true, total, page: pageNum, pages: Math.ceil(total / limitNum), data });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all students
// @route   GET /api/admin/students
exports.getStudents = async (req, res, next) => {
    try {
        const { page = 1, limit = 5000, search, batch, semester, section } = req.query;
        const department = facultyScope(req) || req.query.department;
        const pageNum = clampInt(page, 1, 1, 100000);
        const limitNum = clampInt(limit, 5000, 1, 5000);

        const query = { role: 'student', isActive: true };
        if (department) query.department = department;
        if (batch) query.batch = batch;
        if (semester) query.semester = parseInt(semester);
        if (section) query.section = section;
        if (search) {
            query.$or = [
                { name: { $regex: search } }, { email: { $regex: search } },
                { studentId: { $regex: search } }, { enrollmentNo: { $regex: search } },
            ];
        }

        const total = await User.countDocuments(query);
        const students = await User.find(query).sort({ name: 1 }).skip((pageNum - 1) * limitNum).limit(limitNum);

        // Achievement counts for the whole page in ONE query (previously 4 queries per student).
        const countsById = new Map();
        if (students.length) {
            const ids = students.map((st) => st.id);
            const placeholders = ids.map(() => '?').join(',');
            const countsRes = await getDb().execute({
                sql: `SELECT student_id,
                             COUNT(*) AS total,
                             SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
                             SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
                             SUM(CASE WHEN status = 'approved' THEN COALESCE(points, 0) ELSE 0 END) AS points
                      FROM achievements WHERE student_id IN (${placeholders}) GROUP BY student_id`,
                args: ids,
            });
            for (const r of countsRes.rows) countsById.set(r.student_id, r);
        }
        const enriched = students.map((student) => {
            const c = countsById.get(student.id);
            const s = student.toObject ? student.toObject() : { ...student };
            return {
                ...s,
                achievementCounts: {
                    total: Number(c?.total || 0),
                    approved: Number(c?.approved || 0),
                    pending: Number(c?.pending || 0),
                    points: Number(c?.points || 0),
                },
            };
        });

        res.status(200).json({ success: true, total, page: pageNum, pages: Math.ceil(total / limitNum), data: enriched });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all faculty members
// @route   GET /api/admin/faculty
exports.getFaculty = async (req, res, next) => {
    try {
        const { search } = req.query;
        const query = { role: 'faculty' };
        if (search) {
            query.$or = [
                { name: { $regex: search } }, { email: { $regex: search } },
            ];
        }
        const faculty = await User.find(query).sort({ name: 1 });
        const data = faculty.map(f => {
            const obj = f.toObject ? f.toObject() : { ...f };
            delete obj.password;
            return obj;
        });
        res.status(200).json({ success: true, count: data.length, data });
    } catch (error) {
        next(error);
    }
};

// @desc    Get reports and analytics
// @route   GET /api/admin/reports
exports.getReports = async (req, res, next) => {
    try {
        const [categoryStats, levelStats, departmentStats, topPerformers, monthlyTrend] = await Promise.all([
            Achievement.aggregate([
                { $match: { status: 'approved' } },
                { $group: { _id: '$category', count: { $sum: 1 }, points: { $sum: 1 } } },
            ]),
            Achievement.aggregate([
                { $match: { status: 'approved' } },
                { $group: { _id: '$level', count: { $sum: 1 } } },
            ]),
            Achievement.aggregate([
                { $match: { status: 'approved' } },
                { $group: { _id: '$student.department', count: { $sum: 1 }, points: { $sum: 1 } } },
            ]),
            Achievement.aggregate([
                { $match: { status: 'approved' } },
                { $group: { _id: '$studentId', totalPoints: { $sum: '$points' }, achievementCount: { $sum: 1 } } },
            ]),
            Achievement.aggregate([
                { $group: { _id: { year: '$year', month: '$month' }, submitted: { $sum: 1 }, approved: { $sum: 1 } } },
            ]),
        ]);

        res.status(200).json({ success: true, categoryStats, levelStats, departmentStats, topPerformers, monthlyTrend });
    } catch (error) {
        next(error);
    }
};

// @desc    Manage users (activate/deactivate)
// @route   PUT /api/admin/users/:id
exports.manageUser = async (req, res, next) => {
    try {
        const { isActive, role } = req.body;
        const updates = {};

        if (req.params.id === req.user.id) {
            // An admin locking themselves out (or dropping their own role) is never intended.
            return res.status(400).json({ success: false, message: 'You cannot change your own account status or role' });
        }
        if (isActive !== undefined) {
            const active = isActive === true || isActive === 'true' || isActive === 1 || isActive === '1';
            updates.isActive = active;
            // Activating an account also marks it approved (used for pending faculty sign-ups).
            if (active) updates.isVerified = true;
        }
        if (role !== undefined) {
            if (!['student', 'faculty', 'admin'].includes(role)) {
                return res.status(400).json({ success: false, message: 'Role must be student, faculty or admin' });
            }
            updates.role = role;
        }
        if (!Object.keys(updates).length) {
            return res.status(400).json({ success: false, message: 'Nothing to update' });
        }

        const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        audit(req, 'manage-user', { target: req.params.id, ...updates });

        const userObj = user.toObject ? user.toObject() : { ...user };
        delete userObj.password;

        // Invalidate caches
        clearCache('/api/admin/students');
        clearCache('/api/achievements/public-students');

        res.status(200).json({ success: true, message: 'User updated successfully', user: userObj });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete users (selective/bulk)
// @route   DELETE /api/admin/users
exports.deleteUsers = async (req, res, next) => {
    try {
        const { ids } = req.body || {};
        if (!Array.isArray(ids) || ids.length === 0 || ids.length > 500 ||
            !ids.every((id) => typeof id === 'string' && id.length > 0 && id.length <= 64)) {
            return res.status(400).json({ success: false, message: 'Invalid identifiers provided' });
        }
        // Defence in depth: the route is admin-only as well.
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Only administrators can delete accounts' });
        }
        if (ids.includes(req.user.id)) {
            return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
        }

        const unique = [...new Set(ids)];
        audit(req, 'delete-users', { count: unique.length, ids: unique });
        await User.deleteMany(unique);
        clearCache('/api/admin');
        clearCache('/api/achievements/public-students');
        res.status(200).json({ success: true, message: `${unique.length} scholar records purged from registry` });
    } catch (error) {
        next(error);
    }
};

// @desc    DEBUG: Get achievement points debug for a student
// @route   GET /api/admin/debug/student/:studentId/points
exports.getStudentPointsDebug = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const db = getDb();

        // Get student info
        const studentRes = await db.execute(
            'SELECT id, name, email, department FROM users WHERE id = ?',
            [studentId]
        );
        
        if (!studentRes?.rows?.length) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        const student = studentRes.rows[0];

        // Get all achievements for the student
        const achievementsRes = await db.execute(`
            SELECT id, title, category, level, date, status, points, verified_at, verified_by, created_at
            FROM achievements
            WHERE student_id = ?
            ORDER BY date DESC
        `, [studentId]);

        const achievements = achievementsRes?.rows || [];

        // Calculate totals
        const totals = {
            all: achievements.length,
            approved: achievements.filter(a => a.status === 'approved').length,
            pending: achievements.filter(a => a.status === 'pending').length,
            rejected: achievements.filter(a => a.status === 'rejected').length,
            totalPoints: achievements.filter(a => a.status === 'approved').reduce((sum, a) => sum + (Number(a.points) || 0), 0),
            approvedPoints: achievements.filter(a => a.status === 'approved').reduce((sum, a) => sum + (Number(a.points) || 0), 0),
        };

        // Check if badges exist
        const badgesRes = await db.execute(
            'SELECT id, badge_type, week_start, points_earned FROM badges WHERE student_id = ? ORDER BY week_start DESC',
            [studentId]
        );

        const badges = badgesRes?.rows || [];

        res.status(200).json({
            success: true,
            student: {
                id: student.id,
                name: student.name,
                email: student.email,
                department: student.department,
            },
            totals,
            badges: badges.map(b => ({
                badgeType: b.badge_type,
                weekStart: b.week_start,
                pointsEarned: Number(b.points_earned) || 0,
            })),
            achievements: achievements.map(a => ({
                id: a.id,
                title: a.title,
                category: a.category,
                level: a.level,
                date: a.date,
                status: a.status,
                points: Number(a.points) || 0,
                verifiedAt: a.verified_at,
                createdAt: a.created_at,
            })),
        });
    } catch (error) {
        console.error('Points debug error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    DEBUG: Check weekly badge eligibility
// @route   GET /api/admin/debug/badge-eligibility
exports.checkBadgeEligibility = async (req, res, next) => {
    try {
        const db = getDb();
        
        // Get students with approved achievements
        const weeklyRes = await db.execute(`
            SELECT 
                u.id as student_id,
                u.name,
                u.email,
                u.department,
                a.verified_at,
                SUM(a.points) as total_points,
                COUNT(a.id) as achievement_count
            FROM achievements a
            JOIN users u ON a.student_id = u.id
            WHERE a.status = 'approved'
            AND a.points > 0
            AND a.verified_at IS NOT NULL
            GROUP BY u.id, u.name, u.email, u.department
            HAVING SUM(a.points) >= 50
            ORDER BY SUM(a.points) DESC
            LIMIT 100
        `);

        const eligibleStudents = weeklyRes?.rows || [];

        // Get list of students who already have badges
        const badgesRes = await db.execute(`
            SELECT DISTINCT student_id FROM badges
        `);

        const studentsWithBadges = new Set((badgesRes?.rows || []).map(b => b.student_id || b[0]));

        // Compare
        const studentsWithData = eligibleStudents.map(s => {
            const sid = s.student_id || s[0];
            const pts = Number(s.total_points ?? s[5]) || 0;
            return {
                studentId: sid,
                name: s.name || s[1],
                email: s.email || s[2],
                department: s.department || s[3],
                totalPoints: pts,
                achievementCount: Number(s.achievement_count ?? s[6]) || 0,
                eligibleBadge: (() => {
                    if (pts >= 500) return 'Platinum';
                    if (pts >= 300) return 'Gold';
                    if (pts >= 150) return 'Silver';
                    if (pts >= 50) return 'Bronze';
                    return 'None';
                })(),
                hasBadge: studentsWithBadges.has(sid),
            };
        });

        const missingBadges = studentsWithData.filter(s => !s.hasBadge);

        res.status(200).json({
            success: true,
            totalEligible: eligibleStudents.length,
            totalWithBadges: studentsWithBadges.size,
            missingBadges: missingBadges.length,
            eligibleStudents: studentsWithData,
        });
    } catch (error) {
        console.error('Badge eligibility error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
