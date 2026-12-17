const Hackathon = require('../../modules/hackathon/hackathon.model');
const HackathonActivity = require('../../modules/hackathon/hackathon-activity.model');

// @desc    Get all hackathons
// @route   GET /api/hackathons
const { clearCache } = require('../../utils/cache');

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/**
 * Turn a stored deadline into the last moment it is still open.
 * Accepts ISO dates ("2026-08-31") and month-year text ("Aug 2026", "Sept 2026",
 * or a range like "Aug – Sept 2026", which uses the last month). Returns null if unknown.
 */
const deadlineEnd = (value) => {
    if (!value) return null;
    const text = String(value).trim();
    const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
    if (iso) return new Date(Date.UTC(+iso[1], +iso[2] - 1, +iso[3], 23, 59, 59));
    const year = /(\d{4})(?!.*\d{4})/.exec(text);
    const monthWords = text.toLowerCase().match(/[a-z]{3,}/g) || [];
    const lastMonth = [...monthWords].reverse().map((w) => MONTHS.indexOf(w.slice(0, 3))).find((i) => i >= 0);
    if (!year || lastMonth === undefined) return null;
    return new Date(Date.UTC(+year[1], lastMonth + 1, 0, 23, 59, 59)); // last day of that month
};

// @desc    Open competitions for the public landing page (deadline not yet passed)
// @route   GET /api/hackathons/upcoming
// @access  Public
exports.getUpcomingHackathons = async (req, res, next) => {
    try {
        const now = Date.now();
        const limit = Math.min(parseInt(req.query.limit, 10) || 4, 12);
        const open = (await Hackathon.findAll())
            .map((h) => ({ h, end: deadlineEnd(h.deadline_date) }))
            .filter(({ end }) => end && end.getTime() >= now)
            .sort((a, b) => a.end - b.end)
            .slice(0, limit)
            .map(({ h, end }) => ({
                id: h.id, title: h.title, type: h.type, img: h.img_url, prize: h.prize,
                participants: h.students_count, deadline: h.deadline_date, closesAt: end.toISOString(),
                badge: h.badge, link: h.link,
            }));
        res.status(200).json({ success: true, count: open.length, data: open });
    } catch (error) {
        next(error);
    }
};

exports.getHackathons = async (req, res, next) => {
    try {
        const hackathons = await Hackathon.findAll();
        res.status(200).json({ success: true, count: hackathons.length, data: hackathons });
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new hackathon
// @route   POST /api/hackathons
exports.createHackathon = async (req, res, next) => {
    try {
        // Faculty and Admin can create hackathons
        if (req.user.role !== 'admin' && req.user.role !== 'faculty') {
            return res.status(403).json({ success: false, message: 'Unauthorized profile' });
        }

        const hackathon = await Hackathon.create(req.body, req.user.id);
        clearCache('/api/hackathons/upcoming');
        res.status(201).json({ success: true, data: hackathon });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a hackathon
// @route   DELETE /api/hackathons/:id
exports.deleteHackathon = async (req, res, next) => {
    try {
        const hackathon = await Hackathon.findById(req.params.id);
        if (!hackathon) {
            return res.status(404).json({ success: false, message: 'Hackathon result not located' });
        }

        // Authorized roles (Admin/Faculty) as defined in routes can manage all listings
        if (req.user.role !== 'admin' && req.user.role !== 'faculty') {
            return res.status(403).json({ success: false, message: 'Institutional permission denied' });
        }

        await Hackathon.delete(req.params.id);
        clearCache('/api/hackathons/upcoming');
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};

// @desc    Log hackathon activity
// @route   POST /api/hackathons/activity
exports.logActivity = async (req, res, next) => {
    try {
        const activity = await HackathonActivity.create({
            studentId: req.user.id,
            hackathonTitle: req.body.hackathonTitle,
            actionType: req.body.actionType
        });
        res.status(201).json({ success: true, data: activity });
    } catch (error) {
        next(error);
    }
};

// @desc    Get applied hackathons (for admin/faculty monitoring)
// @route   GET /api/hackathons/applied
exports.getAppliedHackathons = async (req, res, next) => {
    try {
        const activities = await HackathonActivity.findAllEnriched(req.query);
        res.status(200).json({ success: true, count: activities.length, data: activities });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a hackathon activity log
// @route   DELETE /api/hackathons/activity/:id
exports.deleteActivity = async (req, res, next) => {
    try {
        // Faculty and Admin can delete activity logs
        if (req.user.role !== 'admin' && req.user.role !== 'faculty') {
            return res.status(403).json({ success: false, message: 'Institutional permission denied' });
        }

        await HackathonActivity.delete(req.params.id);
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};
