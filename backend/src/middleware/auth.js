const jwt = require('jsonwebtoken');
const User = require('../modules/user/user.model');

const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });

// A token issued before the password was last changed must no longer work
// (one-second grace because "iat" has second precision).
const issuedBeforePasswordChange = (decoded, user) =>
    user.passwordChangedAt && decoded.iat * 1000 < user.passwordChangedAt.getTime() - 1000;

exports.protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
        token = req.cookies.token;
    }

    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
    }

    try {
        const decoded = verifyToken(token);
        const user = await User.findById(decoded.id);

        if (!user || issuedBeforePasswordChange(decoded, user)) {
            return res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' });
        }
        if (!user.isActive) {
            return res.status(401).json({ success: false, message: 'Account is deactivated' });
        }

        // Attach plain object (without methods) for downstream use
        req.user = {
            id: user.id,
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department,
            batch: user.batch,
            semester: user.semester,
            isActive: user.isActive,
        };

        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
};

exports.optionalProtect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
        token = req.cookies.token;
    }

    if (!token) return next();

    try {
        const decoded = verifyToken(token);
        const user = await User.findById(decoded.id);

        if (user && user.isActive && !issuedBeforePasswordChange(decoded, user)) {
            req.user = {
                id: user.id,
                _id: user.id,
                name: user.name,
                role: user.role,
                department: user.department,
                batch: user.batch,
                semester: user.semester,
                isActive: user.isActive,
            };
        }
        next();
    } catch (error) {
        next();
    }
};

exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to perform this action',
            });
        }
        next();
    };
};

/**
 * Optional department boundary for faculty. Off by default because SOEIT faculty currently review
 * every department; set FACULTY_DEPARTMENT_SCOPE=true to limit each faculty member to students of
 * their own department. Returns the department to enforce, or null when no restriction applies.
 */
exports.facultyScope = (req) => {
    if (process.env.FACULTY_DEPARTMENT_SCOPE !== 'true') return null;
    if (!req.user || req.user.role !== 'faculty') return null;
    const dept = req.user.department;
    return dept && dept !== 'Other' ? dept : null;
};
