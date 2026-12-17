/**
 * API security and regression tests. Run with: npm test
 * Uses a temporary local database (see helpers.js); nothing touches production.
 */
const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const { start, stop, api, login, makeUser, getDb, PASSWORD, PNG_1PX, PDF_MIN } = require('./helpers');
const { cache } = require('../src/utils/cache');

let admin, faculty, studentA, studentB;
let tAdmin, tFaculty, tA, tB;

before(async () => {
    await start();
    admin = await makeUser('admin');
    faculty = await makeUser('faculty');
    studentA = await makeUser('student', { batch: '2023-27' });
    studentB = await makeUser('student');
    [tAdmin, tFaculty, tA, tB] = await Promise.all([
        login(admin.email), login(faculty.email), login(studentA.email), login(studentB.email),
    ]);
});

after(stop);

const achievementForm = (fields = {}, files = []) => {
    const fd = new FormData();
    const data = {
        title: 'Hackathon winner', category: 'Technical Skill Development',
        description: 'Won first place', level: 'Level II - University', date: '2025-03-01', isPublic: 'true', ...fields,
    };
    for (const [k, v] of Object.entries(data)) if (v !== undefined) fd.append(k, v);
    for (const f of files) fd.append('proofFiles', new Blob([f.data], { type: f.type }), f.name);
    return fd;
};

describe('information disclosure', () => {
    test('health check does not expose cache internals or errors', async () => {
        const r = await api('GET', '/api/health');
        assert.equal(r.status, 200);
        assert.equal(r.body.cache, undefined);
        assert.equal(r.body.error, undefined);
    });

    test('unknown route does not echo the URL back', async () => {
        const r = await api('GET', '/api/does-not-exist/<script>');
        assert.equal(r.status, 404);
        assert.equal(r.body.message, 'Route not found');
    });

    test('API sends strict security headers and no X-Powered-By', async () => {
        const r = await api('GET', '/api/health');
        assert.match(r.headers.get('content-security-policy') || '', /default-src 'none'/);
        assert.equal(r.headers.get('x-powered-by'), null);
        assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
        assert.ok(r.headers.get('strict-transport-security'));
    });

    test('profile never returns the password hash or reset token', async () => {
        const r = await api('GET', '/api/auth/profile', { token: tA });
        assert.equal(r.status, 200);
        assert.equal(r.body.user.password, undefined);
        assert.equal(r.body.user.resetPasswordToken, undefined);
        assert.equal(r.body.user.email, studentA.email);
    });

    test('login response never returns the password hash', async () => {
        const r = await api('POST', '/api/auth/login', { json: { email: studentB.email, password: PASSWORD } });
        assert.equal(r.status, 200);
        assert.equal(r.body.user.password, undefined);
    });

    test('malformed JSON is a 400, not a 500', async () => {
        const r = await api('POST', '/api/auth/login', { json: '{"email":' });
        assert.equal(r.status, 400);
    });

    test('oversized JSON body is rejected with 413', async () => {
        const r = await api('POST', '/api/auth/login', { json: { email: 'x'.repeat(2 * 1024 * 1024), password: 'x' } });
        assert.equal(r.status, 413);
    });
});

describe('CORS', () => {
    test('unknown origin gets no CORS headers (and no 500)', async () => {
        const r = await api('GET', '/api/health', { headers: { Origin: 'https://evil.example' } });
        assert.equal(r.status, 200);
        assert.equal(r.headers.get('access-control-allow-origin'), null);
    });

    test('production frontend origin is allowed', async () => {
        const origin = 'https://soeit-acheivement-portal.vercel.app';
        const r = await api('GET', '/api/health', { headers: { Origin: origin } });
        assert.equal(r.headers.get('access-control-allow-origin'), origin);
    });

    test('localhost is not allowed in production', async () => {
        const r = await api('GET', '/api/health', { headers: { Origin: 'http://localhost:5173' } });
        assert.equal(r.headers.get('access-control-allow-origin'), null);
    });
});

describe('authentication', () => {
    test('wrong password is a generic 401', async () => {
        const r = await api('POST', '/api/auth/login', { json: { email: studentA.email, password: 'Wrong!Pass1' } });
        assert.equal(r.status, 401);
        assert.equal(r.body.message, 'Invalid credentials');
    });

    test('unknown account gets the same answer as a wrong password', async () => {
        const r = await api('POST', '/api/auth/login', { json: { email: 'nobody@example.test', password: 'Wrong!Pass1' } });
        assert.equal(r.status, 401);
        assert.equal(r.body.message, 'Invalid credentials');
    });

    test('non-string credentials are rejected (no type confusion)', async () => {
        const r = await api('POST', '/api/auth/login', { json: { email: { $ne: null }, password: ['x'] } });
        assert.equal(r.status, 400);
    });

    test('account is temporarily locked after repeated failures', async () => {
        const victim = await makeUser('student');
        let last;
        for (let i = 0; i < 11; i++) {
            last = await api('POST', '/api/auth/login', { json: { email: victim.email, password: `Wrong!Pass${i}` } });
        }
        assert.equal(last.status, 429);
        // Even the correct password is refused while locked.
        const r = await api('POST', '/api/auth/login', { json: { email: victim.email, password: PASSWORD } });
        assert.equal(r.status, 429);
    });

    test('forged / tampered tokens are rejected', async () => {
        const [h, p] = tA.split('.');
        const r1 = await api('GET', '/api/auth/profile', { token: `${h}.${p}.invalidsignature` });
        assert.equal(r1.status, 401);
        const none = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
        const r2 = await api('GET', '/api/auth/profile', { token: `${none}.${p}.` });
        assert.equal(r2.status, 401);
    });

    test('forgot-password does not reveal whether an account exists', async () => {
        const unknown = await api('POST', '/api/auth/forgot-password', { json: { email: 'ghost@example.test' } });
        const known = await api('POST', '/api/auth/forgot-password', { json: { email: studentB.email } });
        assert.equal(unknown.status, 200);
        assert.equal(known.status, 200);
        assert.equal(unknown.body.message, known.body.message);
    });

    test('reset-password rejects malformed tokens', async () => {
        const r = await api('PUT', '/api/auth/reset-password/../../etc', { json: { password: 'New!Passw0rd' } });
        assert.ok([400, 404].includes(r.status));
    });

    test('changing the password ends other sessions', async () => {
        const user = await makeUser('student');
        const oldToken = await login(user.email);
        await new Promise((r) => setTimeout(r, 1100)); // tokens have 1-second resolution
        const r = await api('PUT', '/api/auth/change-password', {
            token: oldToken, json: { currentPassword: PASSWORD, newPassword: 'Brand!New2pass' },
        });
        assert.equal(r.status, 200);
        await new Promise((res) => setTimeout(res, 1100));
        const stale = await api('GET', '/api/auth/profile', { token: oldToken });
        assert.equal(stale.status, 401);
        const fresh = await api('GET', '/api/auth/profile', { token: r.body.token });
        assert.equal(fresh.status, 200);
    });

    test('weak new password is rejected', async () => {
        const r = await api('PUT', '/api/auth/change-password', { token: tB, json: { currentPassword: PASSWORD, newPassword: 'short' } });
        assert.equal(r.status, 400);
    });
});

describe('registration and OTP', () => {
    test('invalid email and missing name are rejected', async () => {
        const r = await api('POST', '/api/auth/register', {
            json: { name: 'A', email: 'not-an-email', password: 'Str0ng!Pass', department: 'BCA' },
        });
        assert.equal(r.status, 400);
    });

    test('self-registration can never create an admin', async () => {
        const email = 'wannabe-admin@example.test';
        const r = await api('POST', '/api/auth/register', {
            json: { name: 'Wannabe Admin', email, password: 'Str0ng!Pass', department: 'BCA', role: 'admin' },
        });
        assert.equal(r.status, 200);
        assert.equal(cache.get(`signup_${email}`).role, 'student');
    });

    test('OTP cannot be brute-forced: session ends after 5 wrong codes', async () => {
        const email = 'otp-victim@example.test';
        const reg = await api('POST', '/api/auth/register', {
            json: { name: 'Otp Victim', email, password: 'Str0ng!Pass', department: 'BCA' },
        });
        assert.equal(reg.status, 200);
        const real = cache.get(`signup_${email}`).otp;
        const wrong = real === '111111' ? '222222' : '111111';
        for (let i = 0; i < 5; i++) {
            const r = await api('POST', '/api/auth/verify-otp', { json: { email, otp: wrong } });
            assert.equal(r.status, 400);
        }
        // The real code no longer works either: the attacker's guesses burned the session.
        const r = await api('POST', '/api/auth/verify-otp', { json: { email, otp: real } });
        assert.equal(r.status, 400);
        assert.equal(cache.get(`signup_${email}`), undefined);
    });

    test('correct OTP creates the student account', async () => {
        const email = 'new-student@example.test';
        await api('POST', '/api/auth/register', {
            json: { name: 'New Student', email, password: 'Str0ng!Pass', department: 'BCA' },
        });
        const otp = cache.get(`signup_${email}`).otp;
        const r = await api('POST', '/api/auth/verify-otp', { json: { email, otp } });
        assert.equal(r.status, 201);
        assert.ok(r.body.token);
        assert.equal(r.body.user.role, 'student');
        assert.equal(r.body.user.password, undefined);
    });
});

describe('authorization (broken access control / IDOR)', () => {
    test('faculty cannot delete user accounts', async () => {
        const r = await api('DELETE', '/api/admin/users', { token: tFaculty, json: { ids: [studentB.id] } });
        assert.equal(r.status, 403);
        const still = await getDb().execute({ sql: 'SELECT id FROM users WHERE id = ?', args: [studentB.id] });
        assert.equal(still.rows.length, 1);
    });

    test('students cannot reach admin endpoints', async () => {
        for (const [m, u] of [['GET', '/api/admin/students'], ['GET', '/api/admin/dashboard'], ['PUT', `/api/admin/users/${studentB.id}`]]) {
            const r = await api(m, u, { token: tA, json: m === 'GET' ? undefined : { isActive: false } });
            assert.equal(r.status, 403, `${m} ${u}`);
        }
    });

    test('faculty cannot change roles or activate accounts', async () => {
        const r = await api('PUT', `/api/admin/users/${studentA.id}`, { token: tFaculty, json: { role: 'admin' } });
        assert.equal(r.status, 403);
    });

    test('admin cannot delete or deactivate their own account', async () => {
        const del = await api('DELETE', '/api/admin/users', { token: tAdmin, json: { ids: [admin.id] } });
        assert.equal(del.status, 400);
        const deact = await api('PUT', `/api/admin/users/${admin.id}`, { token: tAdmin, json: { isActive: false } });
        assert.equal(deact.status, 400);
    });

    test('admin cannot assign an unknown role', async () => {
        const r = await api('PUT', `/api/admin/users/${studentA.id}`, { token: tAdmin, json: { role: 'superuser' } });
        assert.equal(r.status, 400);
    });

    test('delete-users validates its input', async () => {
        const r = await api('DELETE', '/api/admin/users', { token: tAdmin, json: { ids: 'everyone' } });
        assert.equal(r.status, 400);
    });

    test('a student cannot read, edit or delete another student\'s achievement', async () => {
        const created = await api('POST', '/api/achievements', { token: tA, form: achievementForm() });
        assert.equal(created.status, 201);
        const id = created.body.data.id;

        assert.equal((await api('GET', `/api/achievements/${id}`, { token: tB })).status, 403);
        assert.equal((await api('PUT', `/api/achievements/${id}`, { token: tB, form: achievementForm({ title: 'hijacked' }) })).status, 403);
        assert.equal((await api('DELETE', `/api/achievements/${id}`, { token: tB })).status, 403);
        assert.equal((await api('GET', `/api/achievements/${id}`, { token: tA })).body.data.title, 'Hackathon winner');
    });

    test('a student cannot edit another student\'s project', async () => {
        const p = await api('POST', '/api/projects', { token: tA, json: { title: 'Mine', description: 'desc' } });
        assert.equal(p.status, 201);
        const r = await api('PUT', `/api/projects/${p.body.data.id}`, { token: tB, json: { title: 'Stolen' } });
        assert.equal(r.status, 403);
    });

    test('rejecting an achievement requires a reason', async () => {
        const created = await api('POST', '/api/achievements', { token: tA, form: achievementForm({ title: 'Needs review' }) });
        const r = await api('PUT', `/api/admin/achievements/${created.body.data.id}/verify`, { token: tFaculty, json: { action: 'rejected' } });
        assert.equal(r.status, 400);
        const ok = await api('PUT', `/api/admin/achievements/${created.body.data.id}/verify`, {
            token: tFaculty, json: { action: 'rejected', remarks: 'Certificate unreadable' },
        });
        assert.equal(ok.status, 200);
    });

    test('admin can delete a student (happy path)', async () => {
        const doomed = await makeUser('student');
        const r = await api('DELETE', '/api/admin/users', { token: tAdmin, json: { ids: [doomed.id] } });
        assert.equal(r.status, 200);
        const gone = await getDb().execute({ sql: 'SELECT id FROM users WHERE id = ?', args: [doomed.id] });
        assert.equal(gone.rows.length, 0);
    });
});

describe('input validation and stored XSS', () => {
    test('javascript: links are rejected on the profile', async () => {
        const fd = new FormData();
        fd.append('linkedIn', 'javascript:alert(document.cookie)');
        const r = await api('PUT', '/api/auth/profile', { token: tA, form: fd });
        assert.equal(r.status, 400);
    });

    test('https links are accepted on the profile', async () => {
        const fd = new FormData();
        fd.append('github', 'https://github.com/example');
        const r = await api('PUT', '/api/auth/profile', { token: tA, form: fd });
        assert.equal(r.status, 200);
        assert.equal(r.body.user.github, 'https://github.com/example');
    });

    test('javascript: links are rejected on projects, events and postings', async () => {
        const bad = 'javascript:alert(1)';
        assert.equal((await api('POST', '/api/projects', { token: tA, json: { title: 't', description: 'd', githubLink: bad } })).status, 400);
        assert.equal((await api('POST', '/api/events', { token: tFaculty, json: { title: 't', description: 'd', category: 'Workshop', date: '2026-01-01', venue: 'v', registrationLink: bad } })).status, 400);
        assert.equal((await api('POST', '/api/internship-postings', { token: tFaculty, json: { companyName: 'c', role: 'r', applyLink: bad } })).status, 400);
    });

    test('achievement requires its fields and a sane date', async () => {
        assert.equal((await api('POST', '/api/achievements', { token: tA, form: achievementForm({ title: '' }) })).status, 400);
        assert.equal((await api('POST', '/api/achievements', { token: tA, form: achievementForm({ date: '2999-01-01' }) })).status, 400);
        assert.equal((await api('POST', '/api/achievements', { token: tA, form: achievementForm({ date: 'not a date' }) })).status, 400);
    });

    test('pagination parameters are clamped instead of crashing', async () => {
        const r = await api('GET', '/api/achievements/my?page=abc&limit=99999999', { token: tA });
        assert.equal(r.status, 200);
        const r2 = await api('GET', '/api/admin/achievements?page=-5&limit=0', { token: tFaculty });
        assert.equal(r2.status, 200);
    });
});

describe('file uploads', () => {
    test('a file whose content does not match its type is rejected', async () => {
        const fake = { data: Buffer.from('<html><script>alert(1)</script></html>'), type: 'application/pdf', name: 'proof.pdf' };
        const r = await api('POST', '/api/achievements', { token: tA, form: achievementForm({}, [fake]) });
        assert.equal(r.status, 400);
    });

    test('disallowed file types are rejected with 400', async () => {
        const html = { data: Buffer.from('<h1>x</h1>'), type: 'text/html', name: 'x.html' };
        const r = await api('POST', '/api/achievements', { token: tA, form: achievementForm({}, [html]) });
        assert.equal(r.status, 400);
    });

    test('real proof files are stored and served safely', async () => {
        const r = await api('POST', '/api/achievements', {
            token: tA,
            form: achievementForm({ title: 'With proof' }, [
                { data: PNG_1PX, type: 'image/png', name: 'pic.png' },
                { data: PDF_MIN, type: 'application/pdf', name: 'cert".pdf' },
            ]),
        });
        assert.equal(r.status, 201);
        const [img, pdf] = r.body.data.proofFiles;

        const imgRes = await api('GET', img.url);
        assert.equal(imgRes.status, 200);
        assert.match(imgRes.headers.get('content-security-policy') || '', /sandbox/);
        assert.match(imgRes.headers.get('cache-control') || '', /private/);
        assert.equal(imgRes.headers.get('x-content-type-options'), 'nosniff');

        const pdfRes = await api('GET', pdf.url);
        assert.equal(pdfRes.status, 200);
        assert.ok(!/"[^"]*"[^"]*"/.test(pdfRes.headers.get('content-disposition')), 'quotes in filename are neutralised');
    });

    test('editing an achievement with new files keeps them (regression: files were lost)', async () => {
        const created = await api('POST', '/api/achievements', { token: tA, form: achievementForm({ title: 'Edit me', isPublic: 'false' }) });
        const id = created.body.data.id;
        const fd = new FormData();
        fd.append('description', 'Updated description');
        fd.append('proofFiles', new Blob([PNG_1PX], { type: 'image/png' }), 'added.png');
        const r = await api('PUT', `/api/achievements/${id}`, { token: tA, form: fd });
        assert.equal(r.status, 200);
        assert.equal(r.body.data.proofFiles.length, 1);
        assert.match(r.body.data.proofFiles[0].url, /^\/api\/achievements\/files\//);
        assert.equal((await api('GET', r.body.data.proofFiles[0].url)).status, 200);
        // Fields that were not sent stay as they were (regression: they were wiped / made public).
        assert.equal(r.body.data.title, 'Edit me');
        assert.equal(r.body.data.isPublic, false);
    });

    test('profile photo must be an image', async () => {
        const fd = new FormData();
        fd.append('profileImage', new Blob([PDF_MIN], { type: 'application/pdf' }), 'me.pdf');
        const r = await api('PUT', '/api/auth/profile', { token: tA, form: fd });
        assert.equal(r.status, 400);
    });

    test('invalid file ids are a 404', async () => {
        const r = await api('GET', '/api/achievements/files/..%2F..%2Fetc');
        assert.equal(r.status, 404);
    });
});

describe('privacy', () => {
    test('public leaderboard only lists students who opted in', async () => {
        const db = getDb();
        // studentB: 60 approved points, private profile
        await db.execute({
            sql: `INSERT INTO achievements (id, student_id, title, category, description, level, date, status, points, is_public)
                  VALUES ('lb1', ?, 't', 'c', 'd', 'Level V', '2025-01-01', 'approved', 60, 1)`,
            args: [studentB.id],
        });
        const anon = await api('GET', '/api/badges/leaderboard');
        assert.equal(anon.status, 200);
        assert.ok(!anon.body.data.some((r) => r.id === studentB.id), 'private student hidden from the public');

        const signedIn = await api('GET', '/api/badges/leaderboard', { token: tA });
        assert.ok(signedIn.body.data.some((r) => r.id === studentB.id), 'visible to signed-in users');
    });

    test('private portfolio is not visible to the public', async () => {
        const r = await api('GET', `/api/achievements/portfolio/${studentB.id}`);
        assert.equal(r.status, 404);
    });

    test('public portfolio hides contact details', async () => {
        const fd = new FormData();
        fd.append('profilePublic', 'true');
        await api('PUT', '/api/auth/profile', { token: tA, form: fd });
        const r = await api('GET', `/api/achievements/portfolio/${studentA.id}`);
        assert.equal(r.status, 200);
        assert.equal(r.body.student.email, undefined);
        assert.equal(r.body.student.phone, undefined);
        assert.equal(r.body.student.password, undefined);
        assert.equal(r.body.student.lastLogin, undefined);
    });

    test('students cannot read another student\'s portfolio when signed in', async () => {
        const r = await api('GET', `/api/achievements/portfolio/${studentA.id}`, { token: tB });
        assert.equal(r.status, 403);
    });
});

describe('course progress sync (SSRF)', () => {
    test('internal URLs are never fetched and no fake progress is invented', async () => {
        const add = await api('POST', '/api/courses', {
            token: tA, json: { courseName: 'Course', platform: 'Udemy', progress: 20, courseLink: 'http://169.254.169.254/latest/meta-data/' },
        });
        assert.equal(add.status, 201);
        const id = add.body.data.id;
        const r = await api('POST', `/api/courses/${id}/sync`, { token: tA, json: { anything: 'x'.repeat(10) } });
        assert.equal(r.status, 422);
        const row = await getDb().execute({ sql: 'SELECT progress, sync_credentials FROM courses WHERE id = ?', args: [id] });
        assert.equal(Number(row.rows[0].progress), 20, 'progress unchanged');
        assert.ok(!String(row.rows[0].sync_credentials || '').includes('xxxxxxxxxx'), 'request body is not stored');
    });
});
