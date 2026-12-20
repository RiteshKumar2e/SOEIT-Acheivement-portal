/**
 * Activity-Point Rules, Calculation Engine & Compliance Integration Tests.
 * Covers all 38 official ARKA JAIN UNIVERSITY activity entries (Sl No 1-38),
 * all 10 segments, duration checks, caps, year-wise logic, duplicate guards,
 * and authorization rules for point overrides.
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const {
    ACTIVITY_SEGMENTS,
    ACTIVITY_CATALOG,
    calculatePoints,
    calculatePointsDetailed,
    computeStudentCompliance,
    isYear1Or2,
    validatePointOverride,
} = require('../src/utils/scoring');
const { start, stop, api, login, makeUser } = require('./helpers');

describe('activity catalog integrity', () => {
    test('contains all 10 official activity segments', () => {
        assert.equal(ACTIVITY_SEGMENTS.length, 10);
        assert.ok(ACTIVITY_SEGMENTS.includes('Communication Skills'));
        assert.ok(ACTIVITY_SEGMENTS.includes('Hardware Skills'));
        assert.ok(ACTIVITY_SEGMENTS.includes('Technical Skill Development'));
        assert.ok(ACTIVITY_SEGMENTS.includes('National Initiatives'));
        assert.ok(ACTIVITY_SEGMENTS.includes('Sports & Games'));
        assert.ok(ACTIVITY_SEGMENTS.includes('Cultural Activities'));
        assert.ok(ACTIVITY_SEGMENTS.includes('Leadership & Management'));
        assert.ok(ACTIVITY_SEGMENTS.includes('Professional Self Initiatives'));
        assert.ok(ACTIVITY_SEGMENTS.includes('Entrepreneurship'));
        assert.ok(ACTIVITY_SEGMENTS.includes('Community Outreach Activities'));
    });

    test('contains all 38 numbered activity entries (1-38) with unique codes', () => {
        assert.equal(ACTIVITY_CATALOG.length, 38);
        const codes = new Set(ACTIVITY_CATALOG.map((c) => c.code));
        assert.equal(codes.size, 38);
        for (let i = 1; i <= 38; i++) {
            assert.ok(codes.has(i), `Missing activity code ${i}`);
        }
    });

    test('Section A has exactly 5 mandatory entries totaling 35 points', () => {
        const secA = ACTIVITY_CATALOG.filter((c) => c.section === 'A');
        assert.equal(secA.length, 5);
        const total = secA.reduce((s, i) => s + i.points, 0);
        assert.equal(total, 35);
    });
});

describe('Section A mandatory calculations (Sl No 1-5)', () => {
    test('1: Communicative English Level 1 = 5 pts', () => {
        const r = calculatePointsDetailed({ category: 'Communication Skills', title: 'Communicative English Level 1', level: 'Level I (College)' });
        assert.equal(r.points, 5);
        assert.equal(r.activityCode, 1);
        assert.equal(r.section, 'A');
    });

    test('2: Communicative English Level 2 = 5 pts', () => {
        const r = calculatePointsDetailed({ category: 'Communication Skills', title: 'Communicative English Level 2', level: 'Level I (College)' });
        assert.equal(r.points, 5);
        assert.equal(r.activityCode, 2);
        assert.equal(r.section, 'A');
    });

    test('3: Basic Hardware Lab = 5 pts', () => {
        const r = calculatePointsDetailed({ category: 'Hardware Skills', title: 'Basic Hardware Lab', level: 'Level I (College)' });
        assert.equal(r.points, 5);
        assert.equal(r.activityCode, 3);
    });

    test('4: Simulation Software requires >= 10 hours and awards 5 pts', () => {
        const valid = calculatePointsDetailed({ category: 'Technical Skill Development', title: 'MATLAB Simulation', durationHours: 10 });
        assert.equal(valid.points, 5);
        assert.equal(valid.durationValid, true);
        assert.equal(valid.activityCode, 4);

        const short = calculatePointsDetailed({ category: 'Technical Skill Development', title: 'MATLAB Simulation', durationHours: 6 });
        assert.equal(short.points, 0);
        assert.equal(short.durationValid, false);
    });

    test('5: Skill Development Program requires >= 30 hours and awards 15 pts', () => {
        const valid = calculatePointsDetailed({ category: 'Technical Skill Development', title: 'Skill Development Program', durationHours: 30 });
        assert.equal(valid.points, 15);
        assert.equal(valid.durationValid, true);

        const short = calculatePointsDetailed({ category: 'Technical Skill Development', title: 'Skill Development Program', durationHours: 15 });
        assert.equal(short.points, 0);
        assert.equal(short.durationValid, false);
    });
});

describe('Section B calculations (Sl No 6-38)', () => {
    test('6: NSS/NCC base 60, bonuses, capped at 80', () => {
        assert.equal(calculatePoints({ category: 'National Initiatives', title: 'NSS Volunteer' }), 60);
        assert.equal(calculatePoints({ category: 'National Initiatives', title: 'NCC Pre Republic Day Integration Camp' }), 70);
        assert.equal(calculatePoints({ category: 'National Initiatives', title: 'NCC Certificate C Republic Day Parade' }), 80);
    });

    test('7-8: Sports & Games levels, prize bonuses, and caps', () => {
        assert.equal(calculatePoints({ category: 'Sports & Games', title: 'Cricket Participation', level: 'Level I (College)' }), 8);
        assert.equal(calculatePoints({ category: 'Sports & Games', title: 'Cricket 1st Winner', level: 'Level I (College)' }), 18); // 8 + 10
        assert.equal(calculatePoints({ category: 'Sports & Games', title: 'Chess 2nd Runner', level: 'Level II (Zonal)' }), 23); // 15 + 8
        assert.equal(calculatePoints({ category: 'Sports & Games', title: 'Athletics 3rd', level: 'Level III (State/University)' }), 30); // 25 + 5
        assert.equal(calculatePoints({ category: 'Sports & Games', title: 'Badminton 1st Winner', level: 'Level IV (National)' }), 60); // 40 + 20
        assert.equal(calculatePoints({ category: 'Sports & Games', title: 'Football 1st Winner', level: 'Level V (International)' }), 80); // 60 + 20
    });

    test('9-11: Cultural Activities (Music, Performing Arts, Literary Arts)', () => {
        assert.equal(calculatePoints({ category: 'Cultural Activities', title: 'Music Singing', level: 'Level I (College)' }), 8);
        assert.equal(calculatePoints({ category: 'Cultural Activities', title: 'Drama Performance', level: 'Level II (Zonal)' }), 12);
        assert.equal(calculatePoints({ category: 'Cultural Activities', title: 'Literary Debate 1st', level: 'Level III (State/University)' }), 30); // 20 + 10
        assert.equal(calculatePoints({ category: 'Cultural Activities', title: 'Music 2nd', level: 'Level IV (National)' }), 56); // 40 + 16
        assert.equal(calculatePoints({ category: 'Cultural Activities', title: 'Performing Arts Winner', level: 'Level V (International)' }), 80);
    });

    test('12-15: Leadership & Management role-based points', () => {
        assert.equal(calculatePoints({ category: 'Leadership & Management', title: 'Club Chairman' }), 30);
        assert.equal(calculatePoints({ category: 'Leadership & Management', title: 'Society Secretary' }), 25);
        assert.equal(calculatePoints({ category: 'Leadership & Management', title: 'Magazine Editor' }), 25);
        assert.equal(calculatePoints({ category: 'Leadership & Management', title: 'Core Coordinator' }), 15);
        assert.equal(calculatePoints({ category: 'Leadership & Management', title: 'Sub Coordinator' }), 10);
        assert.equal(calculatePoints({ category: 'Leadership & Management', title: 'Academic Senate Member' }), 15);
        assert.equal(calculatePoints({ category: 'Leadership & Management', title: 'Class Representative' }), 10);
        assert.equal(calculatePoints({ category: 'Leadership & Management', title: 'Event Volunteer' }), 5);
    });

    test('16-26: Professional Self Initiatives', () => {
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Tech Fest', level: 'Level III (State/University)' }), 30);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'NPTEL MOOC' }), 50);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'IELTS Foreign Language' }), 50);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'IEEE Society', level: 'Level IV (National)' }), 30);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Workshop at IIT Bombay' }), 15);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Paper Presentation at IIT Conference' }), 20);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Best Paper Presentation at NIT Conference' }), 30);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Poster Presentation at IIT Delhi' }), 10);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Best Poster Presentation at NIT' }), 20);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Paper Presentation at College' }), 8);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Best Paper Presentation at College' }), 10);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Poster Presentation' }), 4);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Best Poster Presentation' }), 6);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Industrial Internship' }), 20);
        assert.equal(calculatePoints({ category: 'Professional Self Initiatives', title: 'Industrial Visit' }), 5);
    });

    test('27-37: Entrepreneurship & Innovation', () => {
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Startup Registered' }), 60);
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Patent Filed' }), 30);
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Patent Published' }), 35);
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Patent Approved' }), 50);
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Patent Licensed' }), 80);
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Venture Funding' }), 80);
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Startup Employment' }), 80);
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Prototype Developed' }), 60);
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Product Award' }), 60);
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Innovative Technology' }), 60);
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Societal Innovations' }), 50);
        // Unrecognized entry must NOT blindly get 60 points
        assert.equal(calculatePoints({ category: 'Entrepreneurship', title: 'Attended a talk' }), 10);
    });

    test('38: Community Outreach 1 week vs 2 weeks and duration validation', () => {
        assert.equal(calculatePoints({ category: 'Community Outreach Activities', title: 'Village camp 1 week' }), 10);
        assert.equal(calculatePoints({ category: 'Community Outreach Activities', title: 'Rural camp 2 weeks' }), 20);
        assert.equal(calculatePoints({ category: 'Community Outreach Activities', title: 'Outreach', durationWeeks: 2 }), 20);
        assert.equal(calculatePoints({ category: 'Community Outreach Activities', title: 'Outreach', durationWeeks: 0 }), 0);
    });
});

describe('safety & false-positive regressions', () => {
    test('null, undefined, negative and invalid inputs never crash or corrupt scores', () => {
        assert.equal(calculatePoints({}), 0);
        assert.equal(calculatePoints({ category: null, level: null, title: null, description: null }), 0);
        assert.equal(calculatePoints({ category: 'Unknown Category', level: 'Level I' }), 0);
        assert.equal(calculatePoints({ category: 'Technical Skill Development', durationHours: -5 }), 0);
        assert.equal(calculatePoints({ category: 'Community Outreach Activities', durationWeeks: -2 }), 0);
    });

    test('word boundaries prevent false substring matches ("community" != "nit", "academic" != "cad")', () => {
        const commPaper = calculatePointsDetailed({ category: 'Professional Self Initiatives', title: 'Community Paper Presentation' });
        assert.equal(commPaper.activityCode, 23);
        assert.equal(commPaper.points, 8); // NOT 20 (IIT/NIT)

        const acadTech = calculatePointsDetailed({ category: 'Technical Skill Development', title: 'Academic Skill Development Program' });
        assert.equal(acadTech.activityCode, 5);
        assert.equal(acadTech.points, 15); // NOT 5 (CAD simulation)
    });
});

describe('compliance, year-wise logic & override validation', () => {
    test('Indian academic year cycle (July 1 cutoff) classifies Years 1-2 vs 3-4 accurately', () => {
        assert.equal(isYear1Or2('2024-09-15', '2024-28'), true);  // Sem 1 (Year 1)
        assert.equal(isYear1Or2('2026-02-15', '2024-28'), true);  // Sem 4 (Year 2!) - old bug said Year 3
        assert.equal(isYear1Or2('2026-06-30', '2024-28'), true);  // End of Year 2
        assert.equal(isYear1Or2('2026-07-01', '2024-28'), false); // Start of Year 3
        assert.equal(isYear1Or2('2027-03-10', '2024-28'), false); // Year 3
    });

    test('computeStudentCompliance preserves totals above 100 and excludes pending/rejected', () => {
        const records = [
            { category: 'Communication Skills', title: 'Communicative English Level 1', date: '2024-09-01', status: 'approved', points: 5 },
            { category: 'Communication Skills', title: 'Communicative English Level 2', date: '2025-02-01', status: 'approved', points: 5 },
            { category: 'Hardware Skills', title: 'Basic Hardware Lab', date: '2024-10-01', status: 'approved', points: 5 },
            { category: 'Technical Skill Development', title: 'MATLAB Simulation', date: '2025-01-10', status: 'approved', points: 5 },
            { category: 'Technical Skill Development', title: 'Skill Development Program', date: '2025-03-10', status: 'approved', points: 15 },
            { category: 'National Initiatives', title: 'NCC Certificate C Republic Day Parade', date: '2025-04-01', status: 'approved', points: 80 },
            { category: 'Professional Self Initiatives', title: 'NPTEL MOOC', date: '2026-09-01', status: 'approved', points: 50 },
            { category: 'Entrepreneurship', title: 'Startup Registered', date: '2026-10-01', status: 'pending', points: 60 },
            { category: 'Sports & Games', title: 'Cricket', date: '2026-10-05', status: 'rejected', points: 40 },
        ];
        const c = computeStudentCompliance(records, '2024-28');
        assert.equal(c.totalPoints, 165); // Uncapped!
        assert.equal(c.year1and2Points, 115);
        assert.equal(c.year3and4Points, 50);
        assert.equal(c.sectionA.complete, true);
        assert.equal(c.sectionA.completedCount, 5);
        assert.equal(c.sectionA.points, 35);
        assert.equal(c.isQualified, true);
        assert.equal(c.isFullyCompliant, true);
        assert.equal(c.remainingTo100, 0);
    });

    test('validatePointOverride blocks faculty and requires reason for admin within maxLimit', () => {
        const fac = validatePointOverride({ role: 'faculty', proposedPoints: 50, calculatedPoints: 10, reason: 'looks good', maxLimit: 80 });
        assert.equal(fac.ok, false);

        const noReason = validatePointOverride({ role: 'admin', proposedPoints: 50, calculatedPoints: 10, reason: '', maxLimit: 80 });
        assert.equal(noReason.ok, false);

        const overCap = validatePointOverride({ role: 'admin', proposedPoints: 999, calculatedPoints: 10, reason: 'bonus', maxLimit: 80 });
        assert.equal(overCap.ok, false);

        const ok = validatePointOverride({ role: 'admin', proposedPoints: 25, calculatedPoints: 10, reason: 'Verified bonus certificate', maxLimit: 80 });
        assert.equal(ok.ok, true);
        assert.equal(ok.overridden, true);
        assert.equal(ok.points, 25);
    });
});

describe('compliance API integration', () => {
    let admin, faculty, student;
    let tAdmin, tFaculty, tStudent;

    before(async () => {
        await start();
        admin = await makeUser('admin');
        faculty = await makeUser('faculty');
        student = await makeUser('student', { batch: '2024-28' });
        [tAdmin, tFaculty, tStudent] = await Promise.all([
            login(admin.email), login(faculty.email), login(student.email),
        ]);
    });

    after(stop);

    test('GET /api/achievements/guidelines serves all 10 segments and 38 entries', async () => {
        const r = await api('GET', '/api/achievements/guidelines');
        assert.equal(r.status, 200);
        assert.equal(r.body.segments.length, 10);
        assert.equal(r.body.catalog.length, 38);
    });

    test('rejects insufficient duration for Simulation Software (<10h)', async () => {
        const fd = new FormData();
        fd.append('title', 'MATLAB Simulation');
        fd.append('category', 'Technical Skill Development');
        fd.append('description', 'Lab');
        fd.append('level', 'Level I (College)');
        fd.append('date', '2025-02-01');
        fd.append('durationHours', '5');
        const r = await api('POST', '/api/achievements', { token: tStudent, form: fd });
        assert.equal(r.status, 400);
    });

    test('prevents duplicate submissions, duplicate approvals, and unauthorized point overrides', async () => {
        const makeForm = () => {
            const fd = new FormData();
            fd.append('title', 'NPTEL MOOC Cloud');
            fd.append('category', 'Professional Self Initiatives');
            fd.append('description', 'Completed with assessment');
            fd.append('level', 'Level IV (National)');
            fd.append('date', '2025-05-01');
            return fd;
        };

        const first = await api('POST', '/api/achievements', { token: tStudent, form: makeForm() });
        assert.equal(first.status, 201);
        const id = first.body.data.id;

        // Duplicate submission
        const dup = await api('POST', '/api/achievements', { token: tStudent, form: makeForm() });
        assert.equal(dup.status, 409);

        // Faculty cannot override points
        const facOverride = await api('PUT', `/api/admin/achievements/${id}/verify`, {
            token: tFaculty, json: { action: 'approved', points: 45, remarks: 'override attempt' },
        });
        assert.equal(facOverride.status, 403);

        // Valid faculty approval
        const approve = await api('PUT', `/api/admin/achievements/${id}/verify`, {
            token: tFaculty, json: { action: 'approved', remarks: 'Verified certificate' },
        });
        assert.equal(approve.status, 200);
        assert.equal(approve.body.data.points, 50);

        // Duplicate approval rejected
        const dupApprove = await api('PUT', `/api/admin/achievements/${id}/verify`, {
            token: tFaculty, json: { action: 'approved', remarks: 'Re-approving' },
        });
        assert.equal(dupApprove.status, 409);

        // Admin override without reason rejected
        const badAdmin = await api('PUT', `/api/admin/achievements/${id}/verify`, {
            token: tAdmin, json: { action: 'approved', points: 40 },
        });
        assert.equal(badAdmin.status, 400);

        // Admin override with reason succeeds
        const goodAdmin = await api('PUT', `/api/admin/achievements/${id}/verify`, {
            token: tAdmin, json: { action: 'approved', points: 40, overrideReason: 'Adjustment per committee memo' },
        });
        assert.equal(goodAdmin.status, 200);
        assert.equal(goodAdmin.body.data.points, 40);

        // Student dashboard stats match updated DB record
        const stats = await api('GET', '/api/achievements/stats', { token: tStudent });
        assert.equal(stats.status, 200);
        assert.equal(stats.body.stats.totalPoints, 40);
        assert.equal(stats.body.stats.year1and2Points, 40);
        assert.equal(stats.body.stats.remainingTo100, 60);
    });
});
