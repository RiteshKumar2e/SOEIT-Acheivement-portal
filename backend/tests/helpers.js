/**
 * Test harness: runs the real Express app against a throw-away local SQLite (libSQL) file.
 * These variables are set BEFORE server.js loads backend/.env, and dotenv never overrides
 * existing variables, so tests can never reach the production database or send real e-mail.
 */
const os = require('os');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const dbFile = path.join(os.tmpdir(), `soeit-test-${process.pid}-${Date.now()}.db`);
process.env.TURSO_URL = `file:${dbFile.replace(/\\/g, '/')}`;
process.env.NODE_ENV = 'production';             // exercise production behaviour (error masking, strict CORS)
process.env.JWT_SECRET = crypto.randomBytes(48).toString('hex');
process.env.BREVO_API_KEY = '';                   // never send e-mail from tests
process.env.CLIENT_URL = 'https://soeit-acheivement-portal.vercel.app';
for (const k of Object.keys(process.env)) if (k.startsWith('DEMO_')) process.env[k] = '';

const app = require('../server');
const { connectDB, getDb } = require('../src/config/db');
const User = require('../src/modules/user/user.model');

let server;
let base;

const start = async () => {
    await connectDB();
    await new Promise((resolve) => { server = app.listen(0, '127.0.0.1', resolve); });
    base = `http://127.0.0.1:${server.address().port}`;
    return base;
};

const stop = async () => {
    await new Promise((resolve) => server.close(resolve));
    try { getDb().close(); } catch { /* ignore */ }
    try { fs.unlinkSync(dbFile); } catch { /* ignore */ }
};

// Passwords are generated per run so no password-like literal lives in the repo
// (secret scanners flag those) and nothing here is reusable anywhere else.
const testPassword = () => `Aa1!${crypto.randomBytes(6).toString('hex')}`;
const PASSWORD = testPassword();

/** Creates a user directly in the test DB. */
const makeUser = async (role, overrides = {}) => {
    const tag = crypto.randomBytes(4).toString('hex');
    const user = await User.create({
        name: `${role} ${tag}`,
        email: `${role}-${tag}@example.test`,
        password: PASSWORD,
        role,
        department: 'B.Tech - CSE',
        enrollmentNo: `${role.toUpperCase()}${tag}`,
        isActive: true,
        ...overrides,
    });
    return user;
};

/** fetch wrapper returning { status, headers, body }. */
const api = async (method, url, { token, json, form, headers = {} } = {}) => {
    const h = { ...headers };
    if (token) h.Authorization = `Bearer ${token}`;
    let body;
    if (json !== undefined) {
        h['Content-Type'] = 'application/json';
        body = typeof json === 'string' ? json : JSON.stringify(json);
    } else if (form) {
        body = form;
    }
    const res = await fetch(`${base}${url}`, { method, headers: h, body });
    const text = await res.text();
    let parsed;
    try { parsed = JSON.parse(text); } catch { parsed = text; }
    return { status: res.status, headers: res.headers, body: parsed };
};

const login = async (email, password = PASSWORD) => {
    const r = await api('POST', '/api/auth/login', { json: { email, password } });
    if (r.status !== 200) throw new Error(`login failed for ${email}: ${r.status} ${JSON.stringify(r.body)}`);
    return r.body.token;
};

// Minimal valid files
const PNG_1PX = Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082',
    'hex'
);
const PDF_MIN = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');

module.exports = { start, stop, api, login, makeUser, getDb, PASSWORD, testPassword, PNG_1PX, PDF_MIN };
