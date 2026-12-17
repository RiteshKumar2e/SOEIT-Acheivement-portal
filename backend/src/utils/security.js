/**
 * Small, dependency-free security helpers shared by controllers.
 */
const crypto = require('crypto');
const NodeCache = require('node-cache');

// ── Output encoding ────────────────────────────────────────────────
/** Escape text before it is placed inside HTML (emails). */
const escapeHtml = (value) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

// ── Input validation ───────────────────────────────────────────────
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const isEmail = (v) => typeof v === 'string' && v.length <= 254 && EMAIL_RE.test(v.trim());

/**
 * Only absolute http(s) links are accepted for anything that is later rendered as a link.
 * Blocks javascript:, data:, vbscript: and protocol-relative tricks.
 */
const isSafeHttpUrl = (v) => {
    if (typeof v !== 'string' || v.length > 2048) return false;
    try {
        const u = new URL(v.trim());
        return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
        return false;
    }
};

/**
 * Validates optional link fields on a body. Empty strings/null/undefined are allowed (= "no link").
 * Returns the name of the first invalid field, or null.
 */
const firstInvalidUrl = (body, fields) => {
    for (const f of fields) {
        const v = body?.[f];
        if (v === undefined || v === null || v === '') continue;
        if (!isSafeHttpUrl(v)) return f;
    }
    return null;
};

/** Returns the name of the first field longer than its limit, or null. */
const firstTooLong = (body, limits) => {
    for (const [f, max] of Object.entries(limits)) {
        const v = body?.[f];
        if (v !== undefined && v !== null && String(v).length > max) return f;
    }
    return null;
};

/** Parse an integer and clamp it into [min, max]; falls back to `def` when not a number. */
const clampInt = (value, def, min, max) => {
    const n = parseInt(value, 10);
    if (Number.isNaN(n)) return def;
    return Math.min(max, Math.max(min, n));
};

/** Constant-time string comparison (OTP, tokens). */
const safeEqual = (a, b) => {
    const ba = Buffer.from(String(a ?? ''));
    const bb = Buffer.from(String(b ?? ''));
    if (ba.length !== bb.length) return false;
    return crypto.timingSafeEqual(ba, bb);
};

// ── Uploaded file checks ───────────────────────────────────────────
// The browser-supplied MIME type is not trusted: the first bytes must match the claimed type.
const SIGNATURES = [
    { mime: /^image\/(jpeg|jpg)$/, test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
    { mime: /^image\/png$/, test: (b) => b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
    { mime: /^image\/gif$/, test: (b) => b.slice(0, 4).toString('latin1') === 'GIF8' },
    { mime: /^application\/pdf$/, test: (b) => b.slice(0, 5).toString('latin1') === '%PDF-' },
    { mime: /^application\/msword$/, test: (b) => b.slice(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0])) },
    {
        mime: /^application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document$/,
        test: (b) => b.slice(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])),
    },
];

const fileContentMatchesType = (file) => {
    if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length < 4) return false;
    const sig = SIGNATURES.find((s) => s.mime.test(String(file.mimetype).toLowerCase()));
    return !!sig && sig.test(file.buffer);
};

const isImageFile = (file) => /^image\/(jpeg|jpg|png|gif)$/i.test(String(file?.mimetype)) && fileContentMatchesType(file);

/** Keep a display filename safe for Content-Disposition and logs. */
const safeFilename = (name) =>
    String(name || 'file')
        .replace(/[\r\n"\\/]/g, '_')
        .replace(/[^\x20-\x7e]/g, '_')
        .slice(0, 150) || 'file';

// ── Rate limiting (in-memory, single instance) ─────────────────────
// Render runs one instance of this API, so a process-local store is sufficient.
// Behind Render's Cloudflare edge the real client address is in CF-Connecting-IP.
const clientIp = (req) => {
    const cf = req.headers['cf-connecting-ip'];
    if (typeof cf === 'string' && cf.length <= 45) return cf;
    return req.ip || req.socket?.remoteAddress || 'unknown';
};

const buckets = new NodeCache({ checkperiod: 60, useClones: false });

/** Increment a counter for `key` inside a window; returns the new count. */
const hit = (key, windowSec) => {
    const entry = buckets.get(key);
    if (entry) {
        entry.count += 1;
        return entry.count;
    }
    buckets.set(key, { count: 1 }, windowSec);
    return 1;
};
const count = (key) => buckets.get(key)?.count || 0;
const reset = (key) => buckets.del(key);

/**
 * Express middleware: at most `max` requests per `windowSec` per client IP for this limiter name.
 */
const rateLimit = ({ name, max, windowSec, message }) => (req, res, next) => {
    const n = hit(`${name}:${clientIp(req)}`, windowSec);
    if (n > max) {
        res.set('Retry-After', String(windowSec));
        return res.status(429).json({
            success: false,
            message: message || 'Too many requests. Please wait a few minutes and try again.',
        });
    }
    next();
};

/**
 * Route middleware: rejects bodies whose link fields are not http(s) URLs or whose text fields are too long.
 */
const validateBody = ({ links = [], limits = {} } = {}) => (req, res, next) => {
    const body = req.body || {};
    const badLink = firstInvalidUrl(body, links);
    if (badLink) {
        return res.status(400).json({ success: false, message: `${badLink} must be a full web address starting with https://` });
    }
    const tooLong = firstTooLong(body, limits);
    if (tooLong) return res.status(400).json({ success: false, message: `${tooLong} is too long` });
    next();
};

module.exports = {
    validateBody,
    escapeHtml,
    isEmail,
    isSafeHttpUrl,
    firstInvalidUrl,
    firstTooLong,
    clampInt,
    safeEqual,
    fileContentMatchesType,
    isImageFile,
    safeFilename,
    clientIp,
    rateLimit,
    limiter: { hit, count, reset },
};
