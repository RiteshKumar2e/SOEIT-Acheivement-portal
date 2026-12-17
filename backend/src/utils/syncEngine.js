/**
 * SOEIT course progress reader.
 *
 * Reads progress from a student's public course/certificate link where the platform exposes it.
 * Safety rules (this code fetches URLs supplied by users):
 *   - only https links on known course platforms are fetched (no internal hosts, no arbitrary sites);
 *   - the resolved address must be public (no private, loopback or link-local IPs);
 *   - no redirects, a short timeout and a small response size limit;
 *   - when progress cannot be read, nothing is invented: the caller is told it is unknown.
 */
const axios = require('axios');
const cheerio = require('cheerio');
const dns = require('dns').promises;
const net = require('net');
const https = require('https');

// Hosts (and their subdomains) that may be fetched.
const ALLOWED_HOSTS = [
    'coursera.org', 'udemy.com', 'nptel.ac.in', 'swayam.gov.in', 'w3schools.com',
    'freecodecamp.org', 'geeksforgeeks.org', 'edx.org', 'linkedin.com', 'hackerrank.com',
    'credly.com', 'skillsoft.com', 'simplilearn.com', 'greatlearning.in', 'mygreatlearning.com',
];

const isAllowedHost = (hostname) => {
    const h = String(hostname || '').toLowerCase().replace(/\.$/, '');
    return ALLOWED_HOSTS.some((d) => h === d || h.endsWith(`.${d}`));
};

/** True for loopback, private, link-local, CGNAT, multicast and other non-public addresses. */
const isPrivateAddress = (ip) => {
    if (net.isIPv4(ip)) {
        const [a, b] = ip.split('.').map(Number);
        return a === 0 || a === 10 || a === 127 || a >= 224 ||
            (a === 100 && b >= 64 && b <= 127) ||
            (a === 169 && b === 254) ||
            (a === 172 && b >= 16 && b <= 31) ||
            (a === 192 && b === 168) ||
            (a === 192 && b === 0) ||
            (a === 198 && (b === 18 || b === 19));
    }
    if (net.isIPv6(ip)) {
        const v = ip.toLowerCase();
        if (v.startsWith('::ffff:')) return isPrivateAddress(v.slice(7));
        return v === '::' || v === '::1' || v.startsWith('fc') || v.startsWith('fd') ||
            v.startsWith('fe80') || v.startsWith('ff');
    }
    return true;
};

/** Validates a URL for fetching. Returns a URL object or null. */
const toSafeUrl = async (link) => {
    let url;
    try {
        url = new URL(String(link || '').trim());
    } catch {
        return null;
    }
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (url.port && url.port !== '443') return null;
    if (!isAllowedHost(url.hostname)) return null;
    try {
        const addresses = await dns.lookup(url.hostname, { all: true });
        if (!addresses.length || addresses.some((a) => isPrivateAddress(a.address))) return null;
    } catch {
        return null;
    }
    return url;
};

// The address is checked again at connect time, so a DNS answer that changes between the
// check above and the request (DNS rebinding) still cannot reach an internal address.
const guardedAgent = new https.Agent({
    lookup: (hostname, options, callback) => {
        require('dns').lookup(hostname, { ...options, all: false }, (err, address, family) => {
            if (err) return callback(err);
            if (isPrivateAddress(address)) return callback(new Error('Blocked address'));
            callback(null, address, family);
        });
    },
});

const fetchPage = async (url) => {
    const res = await axios.get(url.toString(), {
        httpsAgent: guardedAgent,
        proxy: false,
        timeout: 5000,
        maxRedirects: 0,
        maxContentLength: 2 * 1024 * 1024,
        responseType: 'text',
        headers: { 'User-Agent': 'SOEIT-Portal-ProgressReader/1.0' },
        validateStatus: (s) => s >= 200 && s < 300,
    });
    return String(res.data || '');
};

const result = (progress) => {
    const p = Math.max(0, Math.min(100, Math.round(progress)));
    return { progress: p, status: p >= 100 ? 'Completed' : 'Ongoing', found: true };
};
const UNKNOWN = { found: false };

class SmartSyncEngine {
    /**
     * @param {string} platform  - course platform name
     * @param {string} courseName - unused, kept for API compatibility
     * @param {string} courseLink - the public course/certificate/profile link
     * @returns {{found: boolean, progress?: number, status?: string, reason?: string}}
     */
    async syncProgress(platform, courseName, courseLink) {
        if (!courseLink) return { ...UNKNOWN, reason: 'no-link' };

        const url = await toSafeUrl(courseLink);
        if (!url) return { ...UNKNOWN, reason: 'unsupported-link' };

        // Public certificate / verification pages mean the course is finished.
        if (/\/(verify|certificate|certificates|cert|accomplishments)\b/i.test(url.pathname)) {
            return result(100);
        }

        try {
            const html = await fetchPage(url);
            const $ = cheerio.load(html);

            const aria = $('[aria-valuenow]').first().attr('aria-valuenow');
            if (aria !== undefined) {
                const p = parseInt(aria, 10);
                if (!Number.isNaN(p) && p >= 0 && p <= 100) return result(p);
            }

            const text = $('body').text().replace(/\s+/g, ' ');
            const m = text.match(/(\d{1,3})\s*%\s*(complete|completed|progress|done)/i);
            if (m) {
                const p = parseInt(m[1], 10);
                if (p >= 0 && p <= 100) return result(p);
            }
        } catch (error) {
            console.warn(`Progress read failed for ${platform}: ${error.code || error.message}`);
        }
        return { ...UNKNOWN, reason: 'not-found' };
    }
}

module.exports = new SmartSyncEngine();
module.exports.isPrivateAddress = isPrivateAddress;
module.exports.isAllowedHost = isAllowedHost;
module.exports.toSafeUrl = toSafeUrl;
