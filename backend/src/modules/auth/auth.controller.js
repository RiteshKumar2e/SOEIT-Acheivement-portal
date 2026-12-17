const User = require('../../modules/user/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const FileModel = require('../../modules/file/file.model');
const { clearCache, cache } = require('../../utils/cache');
const { generateOTP } = require('../../utils/otp');
const sendEmail = require('../../utils/sendEmail');
const getEmailTemplate = require('../../utils/emailTemplates');
const { escapeHtml, isEmail, isSafeHttpUrl, firstTooLong, safeEqual, isImageFile, limiter } = require('../../utils/security');

const MAX_OTP_ATTEMPTS = 5;
const MAX_OTP_RESENDS = 5;
const MAX_LOGIN_FAILURES = 10;          // per account identifier
const LOGIN_FAILURE_WINDOW = 15 * 60;   // seconds

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

const sendTokenResponse = (user, statusCode, res, message = 'Success') => {
    const token = generateToken(user.id);
    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.password;
    delete userObj.resetPasswordToken;
    delete userObj.resetPasswordExpire;
    res.status(statusCode).json({ success: true, message, token, user: userObj });
};

// Pre-computed hash used to equalise timing for unknown accounts.
const DUMMY_HASH = bcrypt.hashSync('timing-equaliser-not-a-password', 10);

const PASSWORD_RULE_MESSAGE = 'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character';

const validatePassword = (password) => {
    // Allow any non-alphanumeric character as a special character
    // At least 8 characters (max 128 to bound bcrypt work), with upper, lower, digit and special character.
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,128}$/;
    return typeof password === 'string' && regex.test(password);
};

// @desc    Register student (Step 1: Send OTP)
// Batch is stored as "YYYY-YY" (e.g. 2022-26). Accepts "2022-2026" or "2022 - 26".
const normalizeBatch = (value) => {
    if (value === undefined || value === null) return value;
    const raw = String(value).trim();
    const m = raw.match(/^(\d{4})\s*[-–/]\s*(\d{2}|\d{4})$/);
    return m ? `${m[1]}-${m[2].slice(-2)}` : raw;
};

// @route   POST /api/auth/register
exports.register = async (req, res, next) => {
    try {
        const { name, email, password, department, enrollmentNo, batch, semester, section } = req.body;

        if (typeof name !== 'string' || name.trim().length < 2) {
            return res.status(400).json({ success: false, message: 'Please enter your full name' });
        }
        if (!isEmail(email)) {
            return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
        }
        if (typeof department !== 'string' || !department.trim()) {
            return res.status(400).json({ success: false, message: 'Please select your department' });
        }
        const tooLong = firstTooLong(req.body, { name: 100, department: 80, enrollmentNo: 40, batch: 20, section: 10 });
        if (tooLong) return res.status(400).json({ success: false, message: `${tooLong} is too long` });
        if (enrollmentNo !== undefined && enrollmentNo !== null && typeof enrollmentNo !== 'string') {
            return res.status(400).json({ success: false, message: 'Invalid enrollment number' });
        }
        if (!validatePassword(password)) {
            return res.status(400).json({ success: false, message: PASSWORD_RULE_MESSAGE });
        }

        // Check duplicates
        const emailLower = email?.toLowerCase();
        const orConditions = [{ email: emailLower }];
        if (enrollmentNo && enrollmentNo.trim()) orConditions.push({ enrollmentNo: enrollmentNo.trim() });

        const existingUser = await User.findOne({ $or: orConditions });
        if (existingUser) return res.status(400).json({ success: false, message: 'Email or Enrollment No. already registered' });

        // Generate OTP
        const otp = generateOTP();
        const otpExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes

        // Determine role and prevent public admin registration
        // Only students and faculty may self-register; anything else becomes a student.
        const role = req.body.role === 'faculty' ? 'faculty' : 'student';

        // Store registration data in cache
        const registrationData = {
            name: name.trim(), email: emailLower, password, department: department.trim(),
            enrollmentNo: enrollmentNo?.trim() || undefined,
            batch: normalizeBatch(batch) || undefined,
            semester: semester ? parseInt(semester, 10) : undefined,
            section: section?.trim() || undefined,
            role,
            otp,
            otpExpiry,
            attempts: 0,
            resends: 0,
        };

        cache.set(`signup_${emailLower}`, registrationData, 600); // 10 mins

        // Send OTP Email
        const html = getEmailTemplate({
            title: 'Verify Your Email',
            content: `
                <h1 class="h1">Hello ${escapeHtml(name)},</h1>
                <p class="p">Thank you for registering on the SOEIT Achievement Portal.</p>
                <p class="p">Please use the following 6-digit OTP to verify your email address:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1e293b; background: #f1f5f9; padding: 10px 20px; border-radius: 8px; border: 1px solid #e2e8f0;">${otp}</span>
                </div>
                <p class="p" style="color: #64748b; font-size: 14px;">This OTP is valid for 10 minutes. Do not share this code with anyone.</p>
            `,
            footerText: 'If you did not initiate this registration, please ignore this email.'
        });

        // Dispatch OTP Email in background for O(1) perceived response
        sendEmail({
            to: emailLower,
            subject: 'SOEIT Portal - Email Verification OTP',
            html
        }).catch(err => console.error('[Background Email Error]', err.message));

        res.status(200).json({
            success: true,
            message: 'OTP sent to your email. Please verify to complete registration.',
            email: emailLower
        });
    } catch (error) {
        console.error('[Register Error]', error.message);
        next(error);
    }
};

// @desc    Verify OTP and complete registration
// @route   POST /api/auth/verify-otp
exports.verifyOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;
        if (typeof email !== 'string' || (typeof otp !== 'string' && typeof otp !== 'number')) {
            return res.status(400).json({ success: false, message: 'Email and OTP are required' });
        }

        const emailLower = email.toLowerCase();
        const registrationData = cache.get(`signup_${emailLower}`);

        if (!registrationData) {
            return res.status(400).json({ success: false, message: 'OTP expired or invalid registration session. Please sign up again.' });
        }

        if (Date.now() > registrationData.otpExpiry) {
            cache.del(`signup_${emailLower}`);
            return res.status(400).json({ success: false, message: 'OTP has expired' });
        }

        if (!safeEqual(registrationData.otp, String(otp).trim())) {
            // A 6-digit code must not be guessable by trying many values: few attempts, then start over.
            registrationData.attempts = (registrationData.attempts || 0) + 1;
            if (registrationData.attempts >= MAX_OTP_ATTEMPTS) {
                cache.del(`signup_${emailLower}`);
                return res.status(400).json({ success: false, message: 'Too many incorrect codes. Please sign up again.' });
            }
            cache.set(`signup_${emailLower}`, registrationData, Math.max(1, Math.ceil((registrationData.otpExpiry - Date.now()) / 1000)));
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }

        // OTP Valid - Create User
        const { otp: _, otpExpiry: __, attempts: ___, resends: ____, ...userData } = registrationData;

        const user = await User.create(userData);

        // Remove from cache
        cache.del(`signup_${emailLower}`);

        // Faculty accounts are created inactive and must be approved by an admin before first login.
        if (user.role === 'faculty') {
            return res.status(201).json({
                success: true,
                pendingApproval: true,
                message: 'Registration received. Your faculty account will be usable once an administrator approves it.',
            });
        }

        sendTokenResponse(user, 201, res, 'Registration successful! Welcome to SOEIT Portal.');
    } catch (error) {
        console.error('[Verify OTP Error]', error.message);
        next(error);
    }
};

// @desc    Resend OTP
// @route   POST /api/auth/resend-otp
exports.resendOTP = async (req, res, next) => {
    try {
        const { email } = req.body;
        if (typeof email !== 'string' || !email) return res.status(400).json({ success: false, message: 'Email is required' });

        const emailLower = email.toLowerCase();
        const registrationData = cache.get(`signup_${emailLower}`);

        if (!registrationData) {
            return res.status(400).json({ success: false, message: 'Registration session not found. Please sign up again.' });
        }
        if ((registrationData.resends || 0) >= MAX_OTP_RESENDS) {
            return res.status(429).json({ success: false, message: 'Too many codes requested. Please sign up again later.' });
        }

        // Generate new OTP (a new code also resets the wrong-attempt counter)
        const otp = generateOTP();
        registrationData.otp = otp;
        registrationData.otpExpiry = Date.now() + 10 * 60 * 1000;
        registrationData.attempts = 0;
        registrationData.resends = (registrationData.resends || 0) + 1;

        cache.set(`signup_${emailLower}`, registrationData, 600);

        // Send Email
        const html = getEmailTemplate({
            title: 'Resent Verification OTP',
            content: `
                <h1 class="h1">Hello ${escapeHtml(registrationData.name)},</h1>
                <p class="p">Here is your new 6-digit OTP to verify your email address:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1e293b; background: #f1f5f9; padding: 10px 20px; border-radius: 8px; border: 1px solid #e2e8f0;">${otp}</span>
                </div>
            `,
            footerText: 'This OTP is valid for 10 minutes.'
        });

        // Send Email in background
        sendEmail({
            to: emailLower,
            subject: 'SOEIT Portal - Resent Verification OTP',
            html
        }).catch(err => console.error('[Background Resend Email Error]', err.message));

        res.status(200).json({ success: true, message: 'A new OTP has been sent to your email.' });
    } catch (error) {
        next(error);
    }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide username and password' });
        }
        if (email.length > 254 || password.length > 128) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Credential stuffing / guessing against one account is limited per identifier,
        // independent of the IP limit (a shared campus address must not lock everyone out).
        const failKey = `login-fail:${email.trim().toLowerCase()}`;
        if (limiter.count(failKey) >= MAX_LOGIN_FAILURES) {
            return res.status(429).json({ success: false, message: 'Too many failed sign-in attempts for this account. Please wait 15 minutes or reset your password.' });
        }

        // High-speed lookup: Fetch only auth-critical fields first
        const user = await User.findOne({
            $or: [{ email: email.toLowerCase() }, { enrollmentNo: email }],
        }, 'id, name, email, password, role, is_active, is_verified, enrollment_no');

        if (!user) {
            // Same work as a real check so response time does not reveal whether the account exists.
            await bcrypt.compare(password, DUMMY_HASH);
            limiter.hit(failKey, LOGIN_FAILURE_WINDOW);
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Bcrypt comparison (CPU bound). Checked before account status so status is only shown to the owner.
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            limiter.hit(failKey, LOGIN_FAILURE_WINDOW);
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        limiter.reset(failKey);

        if (!user.isActive) {
            const pending = user.role === 'faculty' && !user.isVerified;
            return res.status(403).json({
                success: false,
                pendingApproval: pending,
                message: pending
                    ? 'Your faculty account is awaiting administrator approval.'
                    : 'Account is deactivated. Contact admin.',
            });
        }

        // Perceived O(1) performance: Background the non-critical database update
        setImmediate(() => {
            user.updateLastLogin().catch(err => console.debug('Bg Login update skipped:', err.message));
            user.rehashIfWeak(password);
        });

        sendTokenResponse(user, 200, res, 'Login successful');
    } catch (error) {
        next(error);
    }
};

// @desc    Get current logged in user
// @route   GET /api/auth/profile
exports.getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        res.status(200).json({ success: true, user });
    } catch (error) {
        next(error);
    }
};

// @desc    Update profile
// @route   PUT /api/auth/profile
exports.updateProfile = async (req, res, next) => {
    try {
        const allowedFields = [
            'name', 'email', 'phone', 'enrollmentNo', 'bio', 'batch', 'semester', 'section',
            'linkedIn', 'github', 'portfolio',
            'edu10thSchool', 'edu10thYear', 'edu10thPercent',
            'edu12thSchool', 'edu12thYear', 'edu12thPercent',
            'universityName', 'universityCgpa', 'skills', 'profilePublic'
        ];
        const updates = {};
        allowedFields.forEach((field) => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });
        if (updates.batch !== undefined) updates.batch = normalizeBatch(updates.batch);

        // Links are shown on the public portfolio, so only real web addresses are accepted.
        for (const f of ['linkedIn', 'github', 'portfolio']) {
            if (updates[f] && !isSafeHttpUrl(updates[f])) {
                return res.status(400).json({ success: false, message: `${f} must be a full web address starting with https://` });
            }
        }
        const tooLong = firstTooLong(updates, {
            name: 100, phone: 20, bio: 1000, batch: 20, section: 10, linkedIn: 300, github: 300, portfolio: 300,
            edu10thSchool: 200, edu10thYear: 10, edu10thPercent: 10, edu12thSchool: 200, edu12thYear: 10,
            edu12thPercent: 10, universityName: 200, universityCgpa: 10, skills: 1000,
        });
        if (tooLong) return res.status(400).json({ success: false, message: `${tooLong} is too long` });
        if (updates.name !== undefined && String(updates.name).trim().length < 2) {
            return res.status(400).json({ success: false, message: 'Name cannot be empty' });
        }

        if (req.file) {
            if (!isImageFile(req.file)) {
                return res.status(400).json({ success: false, message: 'Profile photo must be a JPG, PNG or GIF image' });
            }
            // Persistent Database Storage for Avatar
            const fileId = await FileModel.upload(req.file.buffer, req.file.originalname, req.file.mimetype);
            updates.profileImage = `/api/achievements/files/${fileId}`;
        }

        const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true });

        // Invalidate cache
        clearCache('/api/auth/profile');
        clearCache(`/api/achievements/portfolio/${req.user.id}`);
        clearCache('/api/achievements/public-students');

        res.status(200).json({ success: true, message: 'Profile updated successfully', user });
    } catch (error) {
        next(error);
    }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
exports.changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!validatePassword(newPassword)) {
            return res.status(400).json({ success: false, message: `New ${PASSWORD_RULE_MESSAGE.charAt(0).toLowerCase()}${PASSWORD_RULE_MESSAGE.slice(1)}` });
        }
        if (typeof currentPassword !== 'string' || !currentPassword) {
            return res.status(400).json({ success: false, message: 'Current password is incorrect' });
        }

        const user = await User.findById(req.user.id);

        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect' });

        // New hash + timestamp: every other session signed in with the old password ends.
        await user.setPassword(newPassword);

        sendTokenResponse(user, 200, res, 'Password changed successfully');
    } catch (error) {
        next(error);
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
    try {
        const genericReply = {
            success: true,
            message: 'If an account exists for that email, password reset instructions have been sent.',
        };
        if (!isEmail(req.body.email)) {
            return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
        }
        const emailLower = req.body.email.trim().toLowerCase();
        // High-speed lookup: Fetch only minimal fields
        const user = await User.findOne({ email: emailLower }, 'id, name, email');

        // Same answer whether or not the account exists, so the form cannot be used to discover accounts.
        if (!user) return res.status(200).json(genericReply);

        // Generate token and URL immediately
        const resetToken = user.getResetPasswordToken();
        const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;

        // Fire and forget: Database update and Email dispatch in background for O(1) perceived response
        setImmediate(() => {
            user.saveResetToken().then(() => {
                const html = getEmailTemplate({
                    title: 'Password Reset Request',
                    content: `
                        <h1 class="h1">Hello ${escapeHtml(user.name)},</h1>
                        <p class="p">You are receiving this email because you requested the reset of a password for your account on the SOEIT Achievement Portal.</p>
                        <p class="p">Please click on the button below to complete the process. This link is valid for 10 minutes.</p>
                        <p class="p" style="margin-top: 15px; color: #ef4444; font-size: 13px;">If you did not request this, please ignore this email and your password will remain unchanged.</p>
                    `,
                    actionUrl: resetUrl,
                    actionText: 'Reset Password',
                    footerText: 'For security reasons, this link will expire shortly. Never share your password reset link with anyone.'
                });

                sendEmail({
                    to: user.email,
                    subject: 'SOEIT Portal - Password Reset Instructions',
                    html
                }).catch(err => console.error('[Background Reset Email Error]', err.message));
            }).catch(err => console.error('[Background Reset Save Error]', err.message));
        });

        res.status(200).json(genericReply);
    } catch (error) {
        next(error);
    }
};

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:resettoken
exports.resetPassword = async (req, res, next) => {
    try {
        if (!/^[a-f0-9]{40}$/i.test(req.params.resettoken || '')) {
            return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
        }
        const hashedToken = crypto.createHash('sha256').update(req.params.resettoken).digest('hex');

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });

        if (!validatePassword(req.body.password)) {
            return res.status(400).json({ success: false, message: PASSWORD_RULE_MESSAGE });
        }

        // Clears the one-time token and ends all existing sessions.
        await user.setPassword(req.body.password);
        limiter.reset(`login-fail:${String(user.email).toLowerCase()}`);

        sendTokenResponse(user, 200, res, 'Password reset successful');
    } catch (error) {
        next(error);
    }
};

// @desc    Logout
// @route   POST /api/auth/logout
exports.logout = (req, res) => {
    res.status(200).json({ success: true, message: 'Logged out successfully' });
};
