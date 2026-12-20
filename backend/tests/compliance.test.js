/**
 * Activity-point compliance: full 38-entry matrix, explicit-activity rules, activity-level caps,
 * persistence of scoring inputs, faculty boundaries and soft errors.
 * Expected values are written out by hand (not read from the catalog) so a wrong catalog edit fails here.
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, stop, api, login, makeUser } = require('./helpers');
const {
    ACTIVITY_CATALOG,
    calculatePointsDetailed: calc,
    computeStudentCompliance,
} = require('../src/utils/scoring');

const L = { 1: 'Level I (College)', 2: 'Level II (Zonal)', 3: 'Level III (State/University)', 4: 'Level IV (National)', 5: 'Level V (International)' };

// [code, segment, extra input, expected points, expected entry max limit]
const MATRIX = [
    [1, 'Communication Skills', {}, 5, 5],
    [2, 'Communication Skills', {}, 5, 5],
    [3, 'Hardware Skills', {}, 5, 5],
    [4, 'Technical Skill Development', { durationHours: 10 }, 5, 5],
    [5, 'Technical Skill Development', { durationHours: 30 }, 15, 15],
    [6, 'National Initiatives', { title: 'NSS volunteer' }, 60, 80],
    [7, 'Sports & Games', { level: L[1] }, 8, 60],
    [8, 'Sports & Games', { level: L[4] }, 40, 80],
    [9, 'Cultural Activities', { level: L[2] }, 12, 60],
    [10, 'Cultural Activities', { level: L[3] }, 20, 60],
    [11, 'Cultural Activities', { level: L[5] }, 60, 80],
    [12, 'Leadership & Management', { role: 'chairman' }, 30, 30],
    [13, 'Leadership & Management', { role: 'secretary' }, 25, 30],
    [14, 'Leadership & Management', { role: 'volunteer' }, 5, 30],
    [15, 'Leadership & Management', { role: 'class representative' }, 10, 30],
    [16, 'Professional Self Initiatives', { level: L[3] }, 30, 50],
    [17, 'Professional Self Initiatives', {}, 50, 50],
    [18, 'Professional Self Initiatives', {}, 50, 50],
    [19, 'Professional Self Initiatives', { level: L[4] }, 30, 40],
    [20, 'Professional Self Initiatives', {}, 15, 20],
    [21, 'Professional Self Initiatives', {}, 20, 30],
    [22, 'Professional Self Initiatives', {}, 10, 20],
    [23, 'Professional Self Initiatives', {}, 8, 20],
    [24, 'Professional Self Initiatives', {}, 4, 10],
    [25, 'Professional Self Initiatives', { durationHours: 40 }, 20, 20],
    [26, 'Professional Self Initiatives', {}, 5, 10],
    [27, 'Entrepreneurship', {}, 60, 60],
    [28, 'Entrepreneurship', {}, 30, 30],
    [29, 'Entrepreneurship', {}, 35, 35],
    [30, 'Entrepreneurship', {}, 50, 50],
    [31, 'Entrepreneurship', {}, 80, 80],
    [32, 'Entrepreneurship', {}, 60, 60],
    [33, 'Entrepreneurship', {}, 60, 60],
    [34, 'Entrepreneurship', {}, 60, 60],
    [35, 'Entrepreneurship', {}, 80, 80],
    [36, 'Entrepreneurship', {}, 80, 80],
    [37, 'Entrepreneurship', {}, 50, 50],
    [38, 'Community Outreach Activities', { durationWeeks: 1 }, 10, 60],
];

describe('38-entry activity matrix (explicit activity selection)', () => {
    test('matrix covers every catalog entry exactly once', () => {
        assert.deepEqual(MATRIX.map((m) => m[0]), ACTIVITY_CATALOG.map((c) => c.code));
        for (const [code, segment] of MATRIX) {
            assert.equal(ACTIVITY_CATALOG.find((c) => c.code === code).segment, segment, `segment of ${code}`);
        }
    });

    for (const [code, category, extra, points, maxLimit] of MATRIX) {
        test(`Sl No ${code}: ${points} pts, entry limit ${maxLimit}`, () => {
            const r = calc({ category, title: 'Neutral title', description: 'x', level: L[1], activityCode: code, ...extra });
            assert.equal(r.validationError, undefined, r.validationError);
            assert.equal(r.activityCode, code);
            assert.equal(r.points, points);
            assert.equal(r.maxLimit, maxLimit);
        });
    }
});

describe('explicit activity rules', () => {
    test('an explicit activity wins over keyword guessing', () => {
        // "fest" in the title used to force Sl No 16 even for an internship.
        const r = calc({ category: 'Professional Self Initiatives', title: 'Internship at fest company', activityCode: 25, durationHours: 80 });
        assert.equal(r.activityCode, 25);
        assert.equal(r.points, 20);
    });

    test('an activity of another segment is refused (no Section A points from Sports)', () => {
        const r = calc({ category: 'Sports & Games', title: 'Cricket', activityCode: 5, durationHours: 40 });
        assert.equal(r.points, 0);
        assert.match(r.validationError, /does not belong/);
    });

    test('unknown or fractional activity codes are refused', () => {
        assert.match(calc({ category: 'Entrepreneurship', activityCode: 99 }).validationError, /Unknown activity/);
        assert.match(calc({ category: 'Entrepreneurship', activityCode: 27.5 }).validationError, /Unknown activity/);
    });

    test('duration evidence is mandatory for Sl No 4, 5, 25 and 38', () => {
        assert.match(calc({ category: 'Technical Skill Development', activityCode: 4 }).validationError, /hours/);
        assert.match(calc({ category: 'Technical Skill Development', activityCode: 5 }).validationError, /hours/);
        assert.match(calc({ category: 'Professional Self Initiatives', activityCode: 25 }).validationError, /hours/);
        assert.match(calc({ category: 'Community Outreach Activities', activityCode: 38 }).validationError, /weeks/);
    });

    test('minimum durations: 10 h simulation, 30 h SDP, 40 h internship, 1 week outreach', () => {
        assert.equal(calc({ category: 'Technical Skill Development', activityCode: 4, durationHours: 9.5 }).points, 0);
        assert.equal(calc({ category: 'Technical Skill Development', activityCode: 5, durationHours: 29 }).points, 0);
        assert.equal(calc({ category: 'Professional Self Initiatives', activityCode: 25, durationHours: 39 }).points, 0);
        assert.equal(calc({ category: 'Community Outreach Activities', activityCode: 38, durationWeeks: 0.5 }).points, 0);
        assert.equal(calc({ category: 'Community Outreach Activities', activityCode: 38, durationWeeks: 2 }).points, 20);
    });

    test('SDP under 30 hours is refused even when the title does not say "SDP"', () => {
        const r = calc({ category: 'Technical Skill Development', title: 'Web development bootcamp', durationHours: 12 });
        assert.equal(r.points, 0);
        assert.equal(r.durationValid, false);
    });

    test('leadership needs an official role of that activity', () => {
        assert.match(calc({ category: 'Leadership & Management', activityCode: 12 }).validationError, /role/);
        assert.match(calc({ category: 'Leadership & Management', activityCode: 12, role: 'emperor' }).validationError, /not an official role/);
        assert.equal(calc({ category: 'Leadership & Management', activityCode: 13, role: 'Core Coordinator' }).points, 15);
    });

    test('prize bonuses apply only from the official table', () => {
        const s = (lvl, prizePosition) => calc({ category: 'Sports & Games', activityCode: 7, level: L[lvl], title: 'Match', prizePosition }).points;
        assert.equal(s(1, '1st'), 18);  // 8 + 10
        assert.equal(s(3, '3rd'), 30);  // 25 + 5
        assert.equal(s(4, '2nd'), 56);  // 40 + 16
        assert.equal(s(5, '1st'), 80);  // 60 + 20, entry max 80
        assert.equal(s(2, ''), 15);     // no prize, no bonus
        // Paper/poster recognition via an explicit position
        assert.equal(calc({ category: 'Professional Self Initiatives', activityCode: 21, prizePosition: '1st' }).points, 30);
    });
});

describe('activity-level maximum limits across a student\'s records', () => {
    const rec = (over) => ({ status: 'approved', date: '2025-01-01', description: '', level: L[1], ...over });

    test('repeated MOOCs count up to the 50-point limit; earned points are preserved', () => {
        const c = computeStudentCompliance([
            rec({ category: 'Professional Self Initiatives', title: 'NPTEL A', activityCode: 17, points: 50, date: '2025-01-01' }),
            rec({ category: 'Professional Self Initiatives', title: 'NPTEL B', activityCode: 17, points: 50, date: '2025-02-01' }),
            rec({ category: 'Professional Self Initiatives', title: 'NPTEL C', activityCode: 17, points: 50, date: '2025-03-01' }),
        ], '2024-28');
        assert.equal(c.totalPoints, 50);
        assert.equal(c.earnedPoints, 150);
        assert.equal(c.pointsOverActivityLimits, 100);
    });

    test('community outreach stops at 60', () => {
        const recs = [1, 2, 3, 4].map((m) => rec({ category: 'Community Outreach Activities', title: 'Camp', activityCode: 38, durationWeeks: 2, points: 20, date: `2025-0${m}-01` }));
        assert.equal(computeStudentCompliance(recs, '2024-28').totalPoints, 60);
    });

    test('a Section A item submitted twice counts once', () => {
        const recs = [rec({ category: 'Communication Skills', activityCode: 1, title: 'English L1', points: 5 }),
            rec({ category: 'Communication Skills', activityCode: 1, title: 'English L1 again', points: 5, date: '2025-02-01' })];
        const c = computeStudentCompliance(recs, '2024-28');
        assert.equal(c.totalPoints, 5);
        assert.equal(c.sectionA.points, 5);
    });

    test('no artificial 100 cap: distinct activities above 100 all count', () => {
        const recs = [
            rec({ category: 'Entrepreneurship', activityCode: 31, points: 80 }),
            rec({ category: 'Entrepreneurship', activityCode: 35, points: 80 }),
            rec({ category: 'Professional Self Initiatives', activityCode: 17, points: 50 }),
        ];
        assert.equal(computeStudentCompliance(recs, '2024-28').totalPoints, 210);
    });

    test('the earliest records fill a limit, so the year split is stable', () => {
        const c = computeStudentCompliance([
            rec({ category: 'Professional Self Initiatives', activityCode: 17, points: 50, date: '2027-01-01' }),
            rec({ category: 'Professional Self Initiatives', activityCode: 17, points: 50, date: '2025-01-01' }),
        ], '2024-28');
        assert.equal(c.year1and2Points, 50);
        assert.equal(c.year3and4Points, 0);
    });
});

describe('workflow integration', () => {
    let admin, faculty, otherFaculty, student, student2;
    let tAdmin, tFaculty, tOtherFaculty, tStudent, tStudent2;

    const form = (fields) => {
        const fd = new FormData();
        for (const [k, v] of Object.entries({ description: 'Details', level: L[1], date: '2025-03-01', ...fields })) fd.append(k, String(v));
        return fd;
    };

    before(async () => {
        await start();
        admin = await makeUser('admin');
        faculty = await makeUser('faculty');
        otherFaculty = await makeUser('faculty', { department: 'ME' });
        student = await makeUser('student', { batch: '2024-28' });
        student2 = await makeUser('student', { batch: '2024-28' });
        [tAdmin, tFaculty, tOtherFaculty, tStudent, tStudent2] = await Promise.all([
            login(admin.email), login(faculty.email), login(otherFaculty.email), login(student.email), login(student2.email),
        ]);
    });

    after(async () => {
        delete process.env.FACULTY_DEPARTMENT_SCOPE;
        await stop();
    });

    test('scoring inputs are stored, and approval keeps the submitted points (2-week outreach = 20)', async () => {
        const c = await api('POST', '/api/achievements', {
            token: tStudent,
            form: form({ title: 'Village outreach', category: 'Community Outreach Activities', activityCode: 38, durationWeeks: 2 }),
        });
        assert.equal(c.status, 201, JSON.stringify(c.body));
        assert.equal(c.body.data.points, 20);
        assert.equal(c.body.data.activityCode, 38);
        assert.equal(c.body.data.durationWeeks, 2);

        const v = await api('PUT', `/api/admin/achievements/${c.body.data.id}/verify`, { token: tFaculty, json: { action: 'approved' } });
        assert.equal(v.status, 200, JSON.stringify(v.body));
        assert.equal(v.body.data.points, 20); // was silently recalculated to 10 before the fix
    });

    test('submission without required duration is refused by the API', async () => {
        const r = await api('POST', '/api/achievements', {
            token: tStudent, form: form({ title: 'SDP', category: 'Technical Skill Development', activityCode: 5 }),
        });
        assert.equal(r.status, 400);
    });

    test('invalid scoring inputs are refused', async () => {
        for (const bad of [{ activityCode: 'abc' }, { activityCode: -3 }, { durationHours: 'lots' }, { activityCode: 1.5 }]) {
            const r = await api('POST', '/api/achievements', {
                token: tStudent, form: form({ title: `Bad ${JSON.stringify(bad)}`, category: 'Entrepreneurship', ...bad }),
            });
            assert.equal(r.status, 400, JSON.stringify(bad));
        }
    });

    test('reject needs a reason; resubmission returns to pending and is rescored', async () => {
        const c = await api('POST', '/api/achievements', {
            token: tStudent, form: form({ title: 'Patent work', category: 'Entrepreneurship', activityCode: 28 }),
        });
        const id = c.body.data.id;
        assert.equal(c.body.data.points, 30);

        const noReason = await api('PUT', `/api/admin/achievements/${id}/verify`, { token: tFaculty, json: { action: 'rejected' } });
        assert.equal(noReason.status, 400);
        const rej = await api('PUT', `/api/admin/achievements/${id}/verify`, { token: tFaculty, json: { action: 'rejected', remarks: 'Need publication proof' } });
        assert.equal(rej.status, 200);

        const fd = new FormData();
        fd.append('activityCode', '29');
        const edit = await api('PUT', `/api/achievements/${id}`, { token: tStudent, form: fd });
        assert.equal(edit.status, 200, JSON.stringify(edit.body));
        assert.equal(edit.body.data.status, 'pending');
        assert.equal(edit.body.data.points, 35);

        const badEdit = new FormData();
        badEdit.append('activityCode', '7'); // Sports code under Entrepreneurship
        assert.equal((await api('PUT', `/api/achievements/${id}`, { token: tStudent, form: badEdit })).status, 400);
    });

    test('dashboard applies activity limits and ignores pending/rejected', async () => {
        for (const t of ['MOOC one', 'MOOC two']) {
            const c = await api('POST', '/api/achievements', {
                token: tStudent2, form: form({ title: t, category: 'Professional Self Initiatives', activityCode: 17 }),
            });
            assert.equal(c.status, 201);
            await api('PUT', `/api/admin/achievements/${c.body.data.id}/verify`, { token: tFaculty, json: { action: 'approved' } });
        }
        await api('POST', '/api/achievements', { token: tStudent2, form: form({ title: 'Pending patent', category: 'Entrepreneurship', activityCode: 31 }) });

        const s = await api('GET', '/api/achievements/stats', { token: tStudent2 });
        assert.equal(s.status, 200);
        assert.equal(s.body.stats.totalPoints, 50);
        assert.equal(s.body.stats.earnedPoints, 100);
        assert.equal(s.body.stats.pending, 1);
    });

    test('students cannot read others\' records or reach verification', async () => {
        const c = await api('POST', '/api/achievements', { token: tStudent, form: form({ title: 'Private', category: 'Entrepreneurship', activityCode: 32 }) });
        const id = c.body.data.id;
        assert.equal((await api('GET', `/api/achievements/${id}`, { token: tStudent2 })).status, 403);
        assert.equal((await api('PUT', `/api/admin/achievements/${id}/verify`, { token: tStudent2, json: { action: 'approved' } })).status, 403);
        assert.equal((await api('DELETE', `/api/achievements/${id}`, { token: tStudent2 })).status, 403);
        assert.equal((await api('PUT', '/api/admin/users/' + student2.id, { token: tFaculty, json: { isActive: false } })).status, 403);
    });

    test('nobody verifies their own achievement', async () => {
        const c = await api('POST', '/api/achievements', { token: tFaculty, form: form({ title: 'Own patent', category: 'Entrepreneurship', activityCode: 30 }) });
        assert.equal(c.status, 201);
        const v = await api('PUT', `/api/admin/achievements/${c.body.data.id}/verify`, { token: tFaculty, json: { action: 'approved' } });
        assert.equal(v.status, 403);
    });

    test('optional faculty department scope (FACULTY_DEPARTMENT_SCOPE=true)', async () => {
        const c = await api('POST', '/api/achievements', { token: tStudent, form: form({ title: 'Prototype X', category: 'Entrepreneurship', activityCode: 32 }) });
        const id = c.body.data.id;
        process.env.FACULTY_DEPARTMENT_SCOPE = 'true';
        try {
            assert.equal((await api('PUT', `/api/admin/achievements/${id}/verify`, { token: tOtherFaculty, json: { action: 'approved' } })).status, 403);
            assert.equal((await api('GET', `/api/achievements/${id}`, { token: tOtherFaculty })).status, 403);
            const list = await api('GET', '/api/admin/achievements/pending?department=B.Tech%20-%20CSE', { token: tOtherFaculty });
            assert.ok(list.body.data.every((a) => a.student.department === 'ME'));
            assert.equal((await api('PUT', `/api/admin/achievements/${id}/verify`, { token: tFaculty, json: { action: 'approved' } })).status, 200);
        } finally {
            delete process.env.FACULTY_DEPARTMENT_SCOPE;
        }
    });

    test('admin correction is audited with reason and before/after', async () => {
        const c = await api('POST', '/api/achievements', { token: tStudent, form: form({ title: 'Startup', category: 'Entrepreneurship', activityCode: 27 }) });
        const id = c.body.data.id;
        await api('PUT', `/api/admin/achievements/${id}/verify`, { token: tFaculty, json: { action: 'approved' } });
        const over = await api('PUT', `/api/admin/achievements/${id}/verify`, { token: tAdmin, json: { action: 'approved', points: 61, overrideReason: 'x' } });
        assert.equal(over.status, 400); // above the 60 limit
        const ok = await api('PUT', `/api/admin/achievements/${id}/verify`, { token: tAdmin, json: { action: 'approved', points: 40, overrideReason: 'Committee memo 12' } });
        assert.equal(ok.status, 200);
        const { getDb } = require('./helpers');
        const rows = await getDb().execute({ sql: 'SELECT remarks, verified_by FROM verifications WHERE achievement_id = ? ORDER BY created_at', args: [id] });
        const last = rows.rows[rows.rows.length - 1];
        assert.match(last.remarks, /MANUAL OVERRIDE: 60 -> 40 pts; Reason: Committee memo 12/);
        assert.equal(last.verified_by, admin.id);
    });

    test('soft errors: web clients get 200 + httpStatus, others keep the real code', async () => {
        const bad = { json: { email: student.email, password: 'wrong-Password-1' } };
        const hard = await api('POST', '/api/auth/login', bad);
        assert.equal(hard.status, 401);
        const soft = await api('POST', '/api/auth/login', { ...bad, headers: { 'X-Soft-Errors': '1' } });
        assert.equal(soft.status, 200);
        assert.equal(soft.body.success, false);
        assert.equal(soft.body.httpStatus, 401);
        assert.equal(soft.body.message, 'Invalid credentials');
    });

    test('soft error responses are never cached as successes', async () => {
        const url = '/api/achievements/doesnotexist123';
        const soft = await api('GET', url, { token: tStudent, headers: { 'X-Soft-Errors': '1' } });
        assert.equal(soft.body.httpStatus, 404);
        const hard = await api('GET', url, { token: tStudent });
        assert.equal(hard.status, 404);
    });
});
