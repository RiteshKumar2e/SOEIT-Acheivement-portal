const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const sec = require('../src/utils/security');
const sync = require('../src/utils/syncEngine');
const { generateOTP } = require('../src/utils/otp');

describe('security helpers', () => {
    test('escapeHtml neutralises markup', () => {
        assert.equal(sec.escapeHtml('<img src=x onerror="a()">&\''), '&lt;img src=x onerror=&quot;a()&quot;&gt;&amp;&#39;');
    });
    test('isSafeHttpUrl only allows http(s)', () => {
        assert.ok(sec.isSafeHttpUrl('https://example.com/a?b=1'));
        for (const bad of ['javascript:alert(1)', 'JAVASCRIPT:alert(1)', 'data:text/html,x', '//evil.com', 'vbscript:x', '', 'ftp://x']) {
            assert.ok(!sec.isSafeHttpUrl(bad), bad);
        }
    });
    test('clampInt bounds values', () => {
        assert.equal(sec.clampInt('abc', 10, 1, 100), 10);
        assert.equal(sec.clampInt('-4', 10, 1, 100), 1);
        assert.equal(sec.clampInt('1e9', 10, 1, 100), 1);
        assert.equal(sec.clampInt('999', 10, 1, 100), 100);
    });
    test('file signatures are checked', () => {
        assert.ok(sec.fileContentMatchesType({ mimetype: 'application/pdf', buffer: Buffer.from('%PDF-1.7 ...') }));
        assert.ok(!sec.fileContentMatchesType({ mimetype: 'application/pdf', buffer: Buffer.from('<html>...') }));
        assert.ok(!sec.fileContentMatchesType({ mimetype: 'text/html', buffer: Buffer.from('<html>...') }));
    });
    test('safeFilename strips header-breaking characters', () => {
        assert.equal(sec.safeFilename('a"b\r\nc/d.pdf'), 'a_b__c_d.pdf');
    });
    test('safeEqual compares correctly', () => {
        assert.ok(sec.safeEqual('123456', '123456'));
        assert.ok(!sec.safeEqual('123456', '123457'));
        assert.ok(!sec.safeEqual('123456', '1234567'));
    });
    test('OTP is 6 digits', () => {
        for (let i = 0; i < 200; i++) assert.match(generateOTP(), /^\d{6}$/);
    });
});

describe('sync engine SSRF guards', () => {
    test('private and special addresses are blocked', () => {
        for (const ip of ['127.0.0.1', '10.0.0.5', '172.16.3.4', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1']) {
            assert.ok(sync.isPrivateAddress(ip), ip);
        }
        for (const ip of ['8.8.8.8', '1.1.1.1', '2606:4700::1111']) assert.ok(!sync.isPrivateAddress(ip), ip);
    });
    test('only known course platforms are fetched', () => {
        assert.ok(sync.isAllowedHost('www.coursera.org'));
        assert.ok(sync.isAllowedHost('nptel.ac.in'));
        assert.ok(!sync.isAllowedHost('coursera.org.evil.com'));
        assert.ok(!sync.isAllowedHost('localhost'));
    });
    test('unsafe links are refused before any request', async () => {
        for (const link of ['http://www.coursera.org/x', 'https://127.0.0.1/', 'https://user:pw@www.coursera.org/', 'https://www.coursera.org:8443/', 'file:///etc/passwd']) {
            assert.equal(await sync.toSafeUrl(link), null, link);
        }
    });
    test('unknown progress is reported, not invented', async () => {
        const r = await sync.syncProgress('Udemy', 'x', 'http://169.254.169.254/latest');
        assert.equal(r.found, false);
        assert.equal(r.progress, undefined);
    });
});
