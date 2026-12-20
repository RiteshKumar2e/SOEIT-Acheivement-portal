const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

if (!process.env.NODE_ENV) process.env.NODE_ENV = 'development';
const isProduction = process.env.NODE_ENV === 'production';

// A missing or weak signing secret would let anyone forge login tokens, so production refuses to start.
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    if (isProduction) {
        console.error('❌ JWT_SECRET must be set to a random value of at least 32 characters in production.');
        process.exit(1);
    }
    process.env.JWT_SECRET = process.env.JWT_SECRET || require('crypto').randomBytes(48).toString('hex');
    console.warn('⚠️  JWT_SECRET missing or short — using a temporary random secret (development only).');
}
if (!process.env.JWT_EXPIRE) process.env.JWT_EXPIRE = '30d';
if (!process.env.PORT) process.env.PORT = '5000';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const { connectDB, getDb } = require('./src/config/db');
const compression = require('compression');
const errorHandler = require('./src/middleware/errorHandler');
const { rateLimit } = require('./src/utils/security');


// Route imports
const authRoutes = require('./src/modules/auth/auth.routes');
const achievementRoutes = require('./src/modules/achievement/achievement.routes');
const adminRoutes = require('./src/modules/admin/admin.routes');
const eventRoutes = require('./src/modules/event/event.routes');
const noticeRoutes = require('./src/modules/notice/notice.routes');
const courseRoutes = require('./src/modules/course/course.routes');
const hackathonRoutes = require('./src/modules/hackathon/hackathon.routes');
const internshipRoutes = require('./src/modules/internship/internship.routes');
const internshipPostingRoutes = require('./src/modules/internship/internship-posting.routes');
const projectRoutes = require('./src/modules/project/project.routes');
const notificationRoutes = require('./src/modules/notification/notification.routes');
const badgeRoutes = require('./src/modules/badge/badge.routes');

// Connect to Turso Database (called in startServer)
// connectDB();

const app = express();

// Render terminates TLS in front of the app; trust its proxy hop so req.ip/req.protocol are correct.
app.set('trust proxy', 1);
app.disable('x-powered-by');

// High Performance Middleware
app.use(compression({ level: 6, threshold: 1024 })); // O(1) Compression for faster payloads
app.set('etag', 'strong'); // Leverage browser caching

// Security middleware. This is a JSON API: nothing here is meant to be rendered as a page,
// so the content security policy is as strict as possible. Files set their own sandbox policy.
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
        useDefaults: false,
        directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"], baseUri: ["'none'"], formAction: ["'none'"] },
    },
    frameguard: { action: 'deny' },
    hsts: { maxAge: 63072000, includeSubDomains: true },
    referrerPolicy: { policy: 'no-referrer' },
}));

// CORS configuration
const allowedOrigins = [
    'https://soeit-acheivement-portal.vercel.app',
    'https://soeit-acheivement-portal-5ojpz1d9b.vercel.app',
    process.env.CLIENT_URL
].filter(Boolean);

// Matches any Vercel preview deployment for this project:
// e.g. soeit-acheivement-portal-<hash>-<team>.vercel.app
const vercelPreviewPattern = /^https:\/\/soeit-acheivement-portal(-[a-z0-9]+)*\.vercel\.app$/;
// Local development servers (any port) are only accepted outside production.
const localhostPattern = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{2,5})?$/;

app.use(cors({
    origin: function (origin, callback) {
        // Requests without an Origin header (the Android app, curl, server-to-server) are not
        // subject to CORS; authentication still applies to them.
        if (!origin) return callback(null, true);
        const ok = allowedOrigins.includes(origin) ||
            vercelPreviewPattern.test(origin) ||
            (!isProduction && localhostPattern.test(origin));
        // A disallowed origin simply gets no CORS headers (the browser blocks it) instead of a 500.
        callback(null, ok);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin', 'X-Soft-Errors'],
    maxAge: 600,
    optionsSuccessStatus: 200 // Some legacy browsers crash on 204
}));

// Body parsers. JSON bodies are small; files go through multer with their own limits.
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());

// Logging (development only)
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Server errors never send internal details (SQL, stack, file paths) to the client in production.
// Controllers that answer 500 with error.message directly are covered here too.
app.use((req, res, next) => {
    const json = res.json.bind(res);
    res.json = (body) => {
        if (isProduction && res.statusCode >= 500 && body && typeof body === 'object') {
            if (body.message) console.error(`[5xx] ${req.method} ${req.originalUrl}: ${body.message}`);
            return json({ success: false, message: 'Something went wrong on our side. Please try again.' });
        }
        return json(body);
    };
    next();
});

// Soft errors: the web app sends `X-Soft-Errors: 1` so expected client errors (wrong password,
// validation, 401/403/404/429) come back as HTTP 200 with { success:false, httpStatus } instead of
// a 4xx that the browser prints in red in the console. Clients without the header (Android app,
// curl) still get the real status code. The frontend turns these back into normal rejections.
app.use((req, res, next) => {
    if (req.get('X-Soft-Errors') !== '1') return next();
    const json = res.json.bind(res);
    res.json = (body) => {
        const code = res.statusCode;
        if (code >= 400 && code < 500 && body && typeof body === 'object') {
            res.status(200);
            res.locals.softError = true;
            return json({ ...body, success: false, httpStatus: code });
        }
        return json(body);
    };
    next();
});

// Serve legacy static uploads (new files are stored in the database)
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { dotfiles: 'deny', index: false }));

// Abuse protection. Limits are per client IP and generous enough for a campus network
// where many students share one public address.
app.use('/api', rateLimit({ name: 'api', max: 3000, windowSec: 15 * 60 }));
app.use('/api/auth/login', rateLimit({ name: 'login-ip', max: 60, windowSec: 15 * 60,
    message: 'Too many sign-in attempts from this network. Please wait 15 minutes.' }));
app.use(['/api/auth/register', '/api/auth/resend-otp', '/api/auth/forgot-password'],
    rateLimit({ name: 'mail', max: 20, windowSec: 60 * 60,
        message: 'Too many requests. Please wait a while before trying again.' }));
app.use('/api/auth/verify-otp', rateLimit({ name: 'otp-ip', max: 30, windowSec: 15 * 60 }));
app.use('/api/auth/reset-password', rateLimit({ name: 'reset', max: 20, windowSec: 15 * 60 }));

// Root: a plain "this is the API" response instead of a 404 when someone opens the backend URL.
app.get('/', (req, res) => {
    res.json({ success: true, message: 'SOEIT Achievements Portal API', health: '/api/health' });
});

// Make sure the database is connected before any API route runs. On Render this resolves
// at once (startServer already connected); on Vercel the first request opens the connection.
app.use('/api', (req, res, next) => {
    connectDB().then(() => next()).catch(() => {
        if (req.path === '/health') return next(); // health reports the outage itself
        res.status(503).json({ success: false, message: 'Service temporarily unavailable. Please try again shortly.' });
    });
});

app.get('/api/health', async (req, res) => {
    try {
        let dbStatus = 'Disconnected';
        try {
            const db = getDb();
            if (db) {
                await db.execute('SELECT 1');
                dbStatus = 'Connected';
            }
        } catch (dbErr) {
            dbStatus = 'Unavailable';
        }

        // 503 when the database is unreachable, so uptime monitors raise an alert
        // instead of reporting "up" while every data route is failing.
        const healthy = dbStatus === 'Connected';
        res.status(healthy ? 200 : 503).json({
            success: healthy,
            message: healthy ? 'SOEIT Achievements Portal API is running' : 'API is running but the database is unavailable',
            database: `Turso (LibSQL) - ${dbStatus}`,
            version: '2.1.0',
            timestamp: new Date().toISOString(),
        });
    } catch (err) {
        res.status(503).json({
            success: false,
            message: 'API is running but encountered a critical error',
            timestamp: new Date().toISOString(),
        });
    }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/hackathons', hackathonRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/internship-postings', internshipPostingRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/badges', badgeRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler (must be last)
app.use(errorHandler);

const { initCronJobs } = require('./src/utils/cron');

// Start Server
const startServer = async () => {
    try {
        await connectDB();
        const PORT = process.env.PORT || 5000;
        const server = app.listen(PORT, () => {
            console.log(`\n🚀 SOEIT Achievements Portal API`);
            console.log(`📡 Server running on: http://localhost:${PORT}`);
            console.log(`🗄️  Database: Turso (LibSQL)`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
            console.log(`📁 Uploads: http://localhost:${PORT}/uploads\n`);
        });

        // Initialize cron jobs
        initCronJobs();

        process.on('unhandledRejection', (err) => {
            console.error('Unhandled Rejection:', err.message);
            // In production, you might not want to exit immediately
            // server.close(() => process.exit(1));
        });
    } catch (err) {
        console.error('Failed to start server:', err.message);
        process.exit(1);
    }
};

// Started directly (`node server.js` on Render); tests import the app without listening.
if (require.main === module) startServer();

module.exports = app;
