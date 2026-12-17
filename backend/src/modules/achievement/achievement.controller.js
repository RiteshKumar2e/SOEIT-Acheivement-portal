const Achievement = require('../../modules/achievement/achievement.model');
const Verification = require('../../modules/achievement/verification.model');
const User = require('../../modules/user/user.model');
const Course = require('../../modules/course/course.model');
const Internship = require('../../modules/internship/internship.model');
const Project = require('../../modules/project/project.model');
const HackathonActivity = require('../../modules/hackathon/hackathon-activity.model');
const FileModel = require('../../modules/file/file.model');
const { cache, clearCache } = require('../../utils/cache');
const { clampInt, firstTooLong, fileContentMatchesType, safeFilename } = require('../../utils/security');

const FIELD_LIMITS = { title: 200, category: 100, description: 5000, level: 100, institution: 200, tags: 500 };

/** Validates achievement fields. `partial` = only check the fields that are present. Returns an error or null. */
const validateAchievement = (body, partial = false) => {
    for (const f of ['title', 'category', 'description', 'level', 'date']) {
        const v = body[f];
        if (v === undefined && partial) continue;
        if (typeof v !== 'string' || !v.trim()) return `${f.charAt(0).toUpperCase() + f.slice(1)} is required`;
    }
    for (const f of ['institution', 'tags']) {
        if (body[f] !== undefined && body[f] !== null && typeof body[f] !== 'string') return `Invalid ${f}`;
    }
    const tooLong = firstTooLong(body, FIELD_LIMITS);
    if (tooLong) return `${tooLong} is too long`;
    if (body.date !== undefined) {
        const d = new Date(body.date);
        if (Number.isNaN(d.getTime())) return 'Date is not valid';
        if (d.getTime() > Date.now() + 24 * 60 * 60 * 1000) return 'Date cannot be in the future';
        if (d.getFullYear() < 1990) return 'Date is not valid';
    }
    return null;
};

/** Rejects files whose content does not match their declared type (e.g. a script renamed to .pdf). */
const checkUploadedFiles = (files) => (files || []).every(fileContentMatchesType);

/** Stores uploaded proof files in the database and returns their descriptors. */
const storeProofFiles = (files) => Promise.all((files || []).map(async (file) => {
    const name = safeFilename(file.originalname);
    const fileId = await FileModel.upload(file.buffer, name, file.mimetype);
    return { id: fileId, filename: name, originalname: name, url: `/api/achievements/files/${fileId}` };
}));

// @desc    Create achievement
// @route   POST /api/achievements
exports.createAchievement = async (req, res, next) => {
    try {
        const { title, category, description, level, date, institution, tags, isPublic } = req.body;

        const invalid = validateAchievement(req.body);
        if (invalid) return res.status(400).json({ success: false, message: invalid });
        if (!checkUploadedFiles(req.files)) {
            return res.status(400).json({ success: false, message: 'A file does not match its type. Upload a real JPG, PNG, GIF, PDF or Word file.' });
        }

        const proofFiles = await storeProofFiles(req.files);

        const achievement = await Achievement.create({
            studentId: req.user.id,
            title: title.trim(), category: category.trim(), description: description.trim(), level: level.trim(), date,
            institution: typeof institution === 'string' ? institution.trim() : institution,
            tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean).slice(0, 20) : [],
            isPublic: isPublic !== undefined ? isPublic : true,
            proofFiles,
            certificateUrl: proofFiles.length > 0 ? proofFiles[0].url : '',
        });

        // Invalidate caches
        clearCache('/api/achievements/stats');
        clearCache('/api/achievements/my');
        clearCache(`/api/achievements/portfolio/${req.user.id}`);
        if (isPublic) clearCache('/api/achievements/public-students');

        res.status(201).json({
            success: true,
            message: 'Achievement submitted successfully! Awaiting verification.',
            data: achievement,
        });
    } catch (error) {
        next(error);
    }
};

/** SERVE FILE FROM DATABASE (with Memory Cache Optimization) */
exports.serveFile = async (req, res, next) => {
    try {
        const fileId = req.params.id;
        if (!/^[A-Za-z0-9_-]{10,64}$/.test(fileId)) {
            return res.status(404).json({ success: false, message: 'Record not found in database' });
        }
        const cacheKey = `file_${fileId}`;

        // Uploaded files are user content: never let a browser run them as a page on this origin.
        const sendFile = (data, mimetype, filename) => {
            res.set('Content-Type', mimetype);
            res.set('Content-Disposition', `inline; filename="${safeFilename(filename)}"`);
            // (Chrome's PDF viewer refuses to open inside a sandbox, so PDFs keep the viewer.)
            if (String(mimetype).toLowerCase() !== 'application/pdf') {
                res.set('Content-Security-Policy', "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox");
            }
            res.set('X-Content-Type-Options', 'nosniff');
            // Links are unguessable but can be private (proofs, photos): keep them out of shared caches.
            res.set('Cache-Control', 'private, max-age=86400');
            return res.send(data);
        };

        // Check if file data is in memory cache
        const cachedFile = cache.get(cacheKey);
        
        if (cachedFile) return sendFile(cachedFile.data, cachedFile.mimetype, cachedFile.filename);

        const file = await FileModel.findById(fileId);
        if (!file) {
            return res.status(404).json({ success: false, message: 'Record not found in database' });
        }

        // Prepare file data
        const fileBuffer = Buffer.from(file.data);

        // Store in cache for 10 minutes (600s) to balance memory usage
        cache.set(cacheKey, {
            data: fileBuffer,
            mimetype: file.mimetype,
            filename: file.filename
        }, 600);

        return sendFile(fileBuffer, file.mimetype, file.filename);
    } catch (error) {
        next(error);
    }
};

// @desc    Get my achievements
// @route   GET /api/achievements/my
exports.getMyAchievements = async (req, res, next) => {
    try {
        const { status, category, level } = req.query;
        const page = clampInt(req.query.page, 1, 1, 100000);
        const limit = clampInt(req.query.limit, 10, 1, 500);

        const query = { studentId: req.user.id };
        if (status) query.status = status;
        if (category) query.category = category;
        if (level) query.level = level;

        const total = await Achievement.countDocuments(query);
        const achievements = await Achievement.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true, total,
            page,
            pages: Math.ceil(total / limit),
            data: achievements,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single achievement
// @route   GET /api/achievements/:id
exports.getAchievement = async (req, res, next) => {
    try {
        const achievement = await Achievement.findById(req.params.id);
        if (!achievement) return res.status(404).json({ success: false, message: 'Achievement not found' });

        if (achievement.studentId !== req.user.id && !['admin', 'faculty'].includes(req.user.role)) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        res.status(200).json({ success: true, data: achievement });
    } catch (error) {
        next(error);
    }
};

// @desc    Update achievement
// @route   PUT /api/achievements/:id
exports.updateAchievement = async (req, res, next) => {
    try {
        const achievement = await Achievement.findById(req.params.id);
        if (!achievement) return res.status(404).json({ success: false, message: 'Achievement not found' });
        if (achievement.studentId !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized' });
        if (achievement.status === 'approved') return res.status(400).json({ success: false, message: 'Cannot edit an approved achievement' });

        const invalid = validateAchievement(req.body, true);
        if (invalid) return res.status(400).json({ success: false, message: invalid });
        if (!checkUploadedFiles(req.files)) {
            return res.status(400).json({ success: false, message: 'A file does not match its type. Upload a real JPG, PNG, GIF, PDF or Word file.' });
        }

        // Only fields that were actually sent are changed (a missing field must not be wiped).
        const updates = { status: 'pending' };
        for (const f of ['title', 'category', 'description', 'level', 'date', 'institution', 'isPublic']) {
            if (req.body[f] !== undefined) updates[f] = typeof req.body[f] === 'string' ? req.body[f].trim() : req.body[f];
        }
        if (typeof req.body.tags === 'string') updates.tags = req.body.tags.split(',').map(t => t.trim()).filter(Boolean).slice(0, 20);

        if (req.files && req.files.length > 0) {
            // New proof files are stored in the database like on create (previously they were lost).
            const existing = achievement.proofFiles || [];
            if (existing.length + req.files.length > 10) {
                return res.status(400).json({ success: false, message: 'An achievement can have at most 10 proof files' });
            }
            const newFiles = await storeProofFiles(req.files);
            updates.proofFiles = [...existing, ...newFiles];
            if (!achievement.certificateUrl) updates.certificateUrl = newFiles[0].url;
        }

        const updated = await Achievement.findByIdAndUpdate(req.params.id, updates, { new: true });
        
        // Invalidate caches
        clearCache('/api/achievements/stats');
        clearCache('/api/achievements/my');
        clearCache(`/api/achievements/portfolio/${req.user.id}`);
        clearCache('/api/achievements/public-students');
        clearCache(`/api/achievements/${req.params.id}`);

        res.status(200).json({ success: true, message: 'Achievement updated successfully', data: updated });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete achievement
// @route   DELETE /api/achievements/:id
exports.deleteAchievement = async (req, res, next) => {
    try {
        const achievement = await Achievement.findById(req.params.id);
        if (!achievement) return res.status(404).json({ success: false, message: 'Achievement not found' });
        if (achievement.studentId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        await achievement.deleteOne();
        
        // Invalidate caches
        clearCache('/api/achievements/stats');
        clearCache('/api/achievements/my');
        clearCache(`/api/achievements/portfolio/${achievement.studentId}`);
        clearCache('/api/achievements/public-students');
        clearCache(`/api/achievements/${req.params.id}`);

        res.status(200).json({ success: true, message: 'Achievement deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// @desc    Get student public portfolio
// @route   GET /api/achievements/portfolio/:userId
exports.getPublicPortfolio = async (req, res, next) => {
    try {
        // Enforce student-to-student privacy: 
        // A student cannot see another student's portfolio.
        if (req.user && req.user.role === 'student' && req.user.id !== req.params.userId) {
            return res.status(403).json({
                success: false,
                message: 'Access Restricted: You can only view your own portfolio. One student is not authorized to audit another student\'s accomplishments.'
            });
        }

        // Parallelize fetching student data and achievements for speed
        const [student, achievements] = await Promise.all([
            User.findById(req.params.userId),
            Achievement.find({
                studentId: req.params.userId,
                status: 'approved',
                isPublic: true,
            }).sort({ createdAt: -1 })
        ]);

        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

        // Public portfolios are opt-in. The owner, faculty and admins can always see it;
        // everyone else only when the student has made it public.
        const viewer = req.user;
        const isOwner = viewer && viewer.id === req.params.userId;
        const isStaff = viewer && (viewer.role === 'admin' || viewer.role === 'faculty');
        if (!isOwner && !isStaff && !student.profilePublic) {
            return res.status(404).json({ success: false, private: true, message: 'This portfolio is private.' });
        }

        const [coursesRows, internships, projects, hackathonsExplored] = await Promise.all([
            Course.findByStudentId(req.params.userId),
            Internship.findByStudentId(req.params.userId),
            Project.findAll({ studentId: req.params.userId }),
            HackathonActivity.countByStudent(req.params.userId)
        ]);

        const stats = {
            total: achievements.length,
            byCategory: {},
            byLevel: {},
            totalPoints: achievements.reduce((sum, a) => sum + (a.points || 0), 0),
            courses: coursesRows.length,
            completedCourses: coursesRows.filter(c => c.status === 'Completed').length,
            hackathonsExplored
        };
        achievements.forEach((a) => {
            stats.byCategory[a.category] = (stats.byCategory[a.category] || 0) + 1;
            stats.byLevel[a.level] = (stats.byLevel[a.level] || 0) + 1;
        });

        // Remove sensitive info from student object
        const studentData = student.toObject ? student.toObject() : { ...student };
        delete studentData.password;
        delete studentData.resetPasswordToken;
        delete studentData.resetPasswordExpire;
        delete studentData.pushToken;
        if (!isOwner && !isStaff) {
            // Contact details and account metadata are not shown to the public.
            delete studentData.email;
            delete studentData.phone;
            delete studentData.lastLogin;
            delete studentData.isActive;
            delete studentData.isVerified;
            delete studentData.updatedAt;
        }

        res.status(200).json({ success: true, student: studentData, achievements, courses: coursesRows, internships, projects, stats });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all students for public directory
// @route   GET /api/achievements/public-students
exports.getPublicStudents = async (req, res, next) => {
    try {
        // Enforce student privacy: Students cannot browse the public student directory
        if (req.user && req.user.role === 'student') {
            return res.status(403).json({
                success: false,
                message: 'Access Restricted: Browsing the student registry is restricted to administrative and faculty accounts only. Use your direct link for sharing.'
            });
        }

        const { department, search } = req.query;
        const db = require('../../config/db').getDb();

        // High-speed data fetching: JOIN aggregation for O(1) database roundtrip
        let sql = `
            SELECT 
                u.id, u.name, u.department, u.enrollment_no, u.student_id, u.profile_image, 
                u.batch, u.bio,
                COUNT(a.id) as achievementCount,
                SUM(COALESCE(a.points, 0)) as totalPoints,
                COUNT(DISTINCT a.category) as categoryCount
            FROM users u
            LEFT JOIN achievements a ON u.id = a.student_id AND a.status = 'approved' AND a.is_public = 1
            WHERE u.role = 'student' AND u.is_active = 1
        `;
        const args = [];

        // Visitors who are not signed in only see students who opted in to a public profile.
        if (!req.user) sql += ' AND u.profile_public = 1';

        if (department) {
            sql += ' AND u.department = ?';
            args.push(department);
        }

        if (search) {
            sql += ' AND (u.name LIKE ? OR u.enrollment_no LIKE ? OR u.student_id LIKE ?)';
            const sVal = `%${search}%`;
            args.push(sVal, sVal, sVal);
        }

        sql += ` GROUP BY u.id ORDER BY achievementCount DESC, u.name ASC`;

        const result = await db.execute({ sql, args });

        // Map back to expected format
        const finalData = result.rows.map(r => ({
            ...r,
            _id: r.id,
            achievementCount: Number(r.achievementCount || 0),
            totalPoints: Number(r.totalPoints || 0),
            categoryCount: Number(r.categoryCount || 0)
        }));

        res.status(200).json({ success: true, data: finalData, total: finalData.length });
    } catch (error) {
        next(error);
    }
};



// @desc    Get student stats
// @route   GET /api/achievements/stats
exports.getStudentStats = async (req, res, next) => {
    try {
        const studentId = req.user.id;
        const db = require('../../config/db').getDb();

        // High Performance: Combine all count and points queries into ONE SQL execution
        const [quickStats, userBatch, byCategory, byLevel, recent] = await Promise.all([
            db.execute({
                sql: `SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN status='approved' THEN 1 ELSE 0 END) as approved,
                    SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) as pending,
                    SUM(CASE WHEN status='rejected' THEN 1 ELSE 0 END) as rejected,
                    SUM(CASE WHEN status='approved' THEN points ELSE 0 END) as totalPoints,
                    -- Points for Year 1 & 2 (assuming batch starts in batch year)
                    SUM(CASE WHEN status='approved' AND (strftime('%Y', date) - SUBSTR(?, 1, 4)) < 2 THEN points ELSE 0 END) as year1and2Points,
                    -- Points for Year 3 & 4
                    SUM(CASE WHEN status='approved' AND (strftime('%Y', date) - SUBSTR(?, 1, 4)) >= 2 THEN points ELSE 0 END) as year3and4Points
                  FROM achievements WHERE student_id = ?`,
                args: [req.user.batch || '2024-2028', req.user.batch || '2024-2028', studentId]
            }),
            User.findById(studentId),
            Achievement.aggregate([
                { $match: { studentId } },
                { $group: { _id: '$category', count: { $sum: 1 } } },
            ]),
            Achievement.aggregate([
                { $match: { studentId, status: 'approved' } },
                { $group: { _id: '$level', count: { $sum: 1 } } },
            ]),
            Achievement.find({ studentId }).sort({ createdAt: -1 }).limit(5),
        ]);

        const statsRow = quickStats.rows[0] || {};
        const year12 = Number(statsRow.year1and2Points || 0);
        const year34 = Number(statsRow.year3and4Points || 0);
        const totalPoints = Number(statsRow.totalPoints || 0);

        res.status(200).json({
            success: true,
            stats: {
                all: Number(statsRow.total || 0),
                approved: Number(statsRow.approved || 0),
                pending: Number(statsRow.pending || 0),
                rejected: Number(statsRow.rejected || 0),
                totalPoints,
                year1and2Points: year12,
                year3and4Points: year34,
                pointsRequired: 100,
                year12Required: 40,
                isQualified: totalPoints >= 100 && year12 >= 40,
                byCategory,
                byLevel,
            },
            recentActivity: recent,
        });
    } catch (error) {
        next(error);
    }
};
