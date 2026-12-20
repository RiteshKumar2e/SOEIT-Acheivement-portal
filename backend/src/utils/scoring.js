/**
 * Single source of truth for ARKA JAIN UNIVERSITY Activity Points calculation
 * and graduation compliance tracking.
 *
 * Covers:
 * - Mandatory graduation requirement: 100 total points (40 in Years 1 & 2,
 *   remaining in Years 3 & 4). Pass/fail credit, excluded from CGPA.
 * - All 10 activity segments.
 * - Section A (Mandatory, Sl No 1-5) tracked separately from overall 100 pts.
 * - Section B (Sl No 6-38) with level-based points, prize bonuses, duration
 *   checks, and activity/category-specific maximum limits.
 * - NEVER imposes an artificial 100-point cap on a student's total earned points.
 */

const ACTIVITY_SEGMENTS = [
    'Communication Skills',
    'Hardware Skills',
    'Technical Skill Development',
    'National Initiatives',
    'Sports & Games',
    'Cultural Activities',
    'Leadership & Management',
    'Professional Self Initiatives',
    'Entrepreneurship',
    'Community Outreach Activities',
];

const LEVEL_INDEX_MAP = {
    1: 'Level I (College)',
    2: 'Level II (Zonal)',
    3: 'Level III (State/University)',
    4: 'Level IV (National)',
    5: 'Level V (International)',
};

/**
 * Complete catalog of all 38 numbered activity entries (Sl No 1-38).
 * Evidence and max limits reflect official guidelines structure.
 */
const ACTIVITY_CATALOG = [
    // ── SECTION A: Mandatory Activities (Sl No 1-5) ─────────────────────────
    { code: 1, section: 'A', segment: 'Communication Skills', name: 'Communicative English Level 1', points: 5, maxLimit: 5, minDurationHours: 0, evidence: 'Completion certificate / assessment record', mandatory: true },
    { code: 2, section: 'A', segment: 'Communication Skills', name: 'Communicative English Level 2', points: 5, maxLimit: 5, minDurationHours: 0, evidence: 'Completion certificate / assessment record', mandatory: true },
    { code: 3, section: 'A', segment: 'Hardware Skills', name: 'Basic Hardware Lab', points: 5, maxLimit: 5, minDurationHours: 0, evidence: 'Lab completion certificate / faculty sign-off', mandatory: true },
    { code: 4, section: 'A', segment: 'Technical Skill Development', name: 'Simulation Software (MATLAB / CAD / P-SPICE etc.)', points: 5, maxLimit: 5, minDurationHours: 10, evidence: 'Course/lab certificate showing >= 10 hours', mandatory: true },
    { code: 5, section: 'A', segment: 'Technical Skill Development', name: 'Skill Development Program (min 30 hours)', points: 15, maxLimit: 15, minDurationHours: 30, evidence: 'Training certificate showing >= 30 hours', mandatory: true },

    // ── SECTION B: National Initiatives (Sl No 6) ───────────────────────────
    { code: 6, section: 'B', segment: 'National Initiatives', name: 'NSS / NCC', points: 60, maxLimit: 80, evidence: 'NSS/NCC unit certificate; camp/parade/Cert-C proof for bonus', notes: 'Base 60; +10 Integration/Pre-Republic/South India camp; +20 Cert C/Outstanding/Republic Day Parade/Youth Exchange; max 80' },

    // ── SECTION B: Sports & Games (Sl No 7-8) ───────────────────────────────
    { code: 7, section: 'B', segment: 'Sports & Games', name: 'Sports (Individual / Team)', levelPoints: { 1: 8, 2: 15, 3: 25, 4: 40, 5: 60 }, prizeBonus: { low: [10, 8, 5], high: [20, 16, 12] }, maxLimit: 80, maxLimitLow: 60, evidence: 'Participation/merit certificate from organizer' },
    { code: 8, section: 'B', segment: 'Sports & Games', name: 'Games (Indoor / Athletics)', levelPoints: { 1: 8, 2: 15, 3: 25, 4: 40, 5: 60 }, prizeBonus: { low: [10, 8, 5], high: [20, 16, 12] }, maxLimit: 80, maxLimitLow: 60, evidence: 'Participation/merit certificate from organizer' },

    // ── SECTION B: Cultural Activities (Sl No 9-11) ─────────────────────────
    { code: 9, section: 'B', segment: 'Cultural Activities', name: 'Music', levelPoints: { 1: 8, 2: 12, 3: 20, 4: 40, 5: 60 }, prizeBonus: { low: [10, 8, 5], high: [20, 16, 12] }, maxLimit: 80, maxLimitLow: 60, evidence: 'Participation/merit certificate from organizer' },
    { code: 10, section: 'B', segment: 'Cultural Activities', name: 'Performing Arts', levelPoints: { 1: 8, 2: 12, 3: 20, 4: 40, 5: 60 }, prizeBonus: { low: [10, 8, 5], high: [20, 16, 12] }, maxLimit: 80, maxLimitLow: 60, evidence: 'Participation/merit certificate from organizer' },
    { code: 11, section: 'B', segment: 'Cultural Activities', name: 'Literary Arts', levelPoints: { 1: 8, 2: 12, 3: 20, 4: 40, 5: 60 }, prizeBonus: { low: [10, 8, 5], high: [20, 16, 12] }, maxLimit: 80, maxLimitLow: 60, evidence: 'Participation/merit certificate from organizer' },

    // ── SECTION B: Leadership & Management (Sl No 12-15) ────────────────────
    { code: 12, section: 'B', segment: 'Leadership & Management', name: 'Student Professional Societies (Chairman / Secretary / Core / Sub / Volunteer)', maxLimit: 30, roles: { chairman: 30, secretary: 25, editor: 25, 'core coordinator': 15, 'sub coordinator': 10, volunteer: 5 }, evidence: 'Official appointment letter / faculty certificate' },
    { code: 13, section: 'B', segment: 'Leadership & Management', name: 'College Association Chapters (Office Bearers / Coordinators)', maxLimit: 30, roles: { chairman: 30, secretary: 25, editor: 25, 'core coordinator': 15, 'sub coordinator': 10, volunteer: 5 }, evidence: 'Official appointment letter / faculty certificate' },
    { code: 14, section: 'B', segment: 'Leadership & Management', name: 'Festival & Technical Events / Hobby Clubs (Core / Sub / Volunteer)', maxLimit: 30, roles: { chairman: 30, secretary: 25, editor: 25, 'core coordinator': 15, 'sub coordinator': 10, volunteer: 5 }, evidence: 'Event organizing certificate / letter' },
    { code: 15, section: 'B', segment: 'Leadership & Management', name: 'Elected Student Representatives / Academic Board / Senate', maxLimit: 30, roles: { chairman: 30, member: 15, board: 15, senate: 15, 'class representative': 10, representative: 10 }, evidence: 'Election/nomination letter from university' },

    // ── SECTION B: Professional Self Initiatives (Sl No 16-26) ──────────────
    { code: 16, section: 'B', segment: 'Professional Self Initiatives', name: 'Tech Fests and Tech Quiz', levelPoints: { 1: 10, 2: 20, 3: 30, 4: 40, 5: 50 }, maxLimit: 50, evidence: 'Participation/merit certificate' },
    { code: 17, section: 'B', segment: 'Professional Self Initiatives', name: 'MOOC with final assessment certificate (NPTEL / SWAYAM / Coursera)', points: 50, maxLimit: 50, evidence: 'Verified course completion certificate with assessment' },
    { code: 18, section: 'B', segment: 'Professional Self Initiatives', name: 'Foreign Language Skill (TOEFL / IELTS / BEC / Foreign Language)', points: 50, maxLimit: 50, evidence: 'Official scorecard / certification' },
    { code: 19, section: 'B', segment: 'Professional Self Initiatives', name: 'Membership / Activity in Professional Societies (IEEE / ASME / ACM / CSI)', levelPoints: { 1: 10, 2: 15, 3: 20, 4: 30, 5: 40 }, maxLimit: 40, evidence: 'Membership card / society activity certificate' },
    { code: 20, section: 'B', segment: 'Professional Self Initiatives', name: 'Conference / Seminar / Webinar / Workshop at IITs / NITs', points: 15, maxLimit: 20, evidence: 'Attendance/participation certificate from IIT/NIT' },
    { code: 21, section: 'B', segment: 'Professional Self Initiatives', name: 'Paper Presentation at IITs / NITs', points: 20, recognitionPoints: 30, maxLimit: 30, evidence: 'Presentation certificate / award proof' },
    { code: 22, section: 'B', segment: 'Professional Self Initiatives', name: 'Poster Presentation at IITs / NITs', points: 10, recognitionPoints: 20, maxLimit: 20, evidence: 'Presentation certificate / award proof' },
    { code: 23, section: 'B', segment: 'Professional Self Initiatives', name: 'Paper Presentation (Other Institutions)', points: 8, recognitionPoints: 10, maxLimit: 20, evidence: 'Presentation certificate / award proof' },
    { code: 24, section: 'B', segment: 'Professional Self Initiatives', name: 'Poster Presentation (Other Institutions)', points: 4, recognitionPoints: 6, maxLimit: 10, evidence: 'Presentation certificate / award proof' },
    { code: 25, section: 'B', segment: 'Professional Self Initiatives', name: 'Industrial Training / Internship (at least 5 full days)', points: 20, maxLimit: 20, minDurationHours: 40, evidence: 'Company completion certificate with duration' },
    { code: 26, section: 'B', segment: 'Professional Self Initiatives', name: 'Industrial / Exhibition Visits', points: 5, maxLimit: 10, evidence: 'Visit report / faculty attendance proof' },

    // ── SECTION B: Entrepreneurship & Innovation (Sl No 27-37) ──────────────
    { code: 27, section: 'B', segment: 'Entrepreneurship', name: 'Start-up Registered (Officially Registered)', points: 60, maxLimit: 60, evidence: 'Certificate of incorporation / DPIIT registration' },
    { code: 28, section: 'B', segment: 'Entrepreneurship', name: 'Patent Filed', points: 30, maxLimit: 30, evidence: 'Patent filing receipt / application number' },
    { code: 29, section: 'B', segment: 'Entrepreneurship', name: 'Patent Published', points: 35, maxLimit: 35, evidence: 'Patent journal publication proof' },
    { code: 30, section: 'B', segment: 'Entrepreneurship', name: 'Patent Approved / Granted', points: 50, maxLimit: 50, evidence: 'Official patent grant certificate' },
    { code: 31, section: 'B', segment: 'Entrepreneurship', name: 'Patent Licensed', points: 80, maxLimit: 80, evidence: 'Patent licensing agreement proof' },
    { code: 32, section: 'B', segment: 'Entrepreneurship', name: 'Prototype Developed and Tested', points: 60, maxLimit: 60, evidence: 'Test report / faculty verification / demo proof' },
    { code: 33, section: 'B', segment: 'Entrepreneurship', name: 'Awards for Products Developed', points: 60, maxLimit: 60, evidence: 'Award certificate / competition proof' },
    { code: 34, section: 'B', segment: 'Entrepreneurship', name: 'Innovative Technologies Developed and Used by Industries/Users', points: 60, maxLimit: 60, evidence: 'Adoption letter / deployment proof' },
    { code: 35, section: 'B', segment: 'Entrepreneurship', name: 'Venture Capital / Funding Support Obtained', points: 80, maxLimit: 80, evidence: 'Funding sanction letter / agreement' },
    { code: 36, section: 'B', segment: 'Entrepreneurship', name: 'Start-up Employment (Generating Employment)', points: 80, maxLimit: 80, evidence: 'Employment / payroll / HR proof' },
    { code: 37, section: 'B', segment: 'Entrepreneurship', name: 'Societal Innovations', points: 50, maxLimit: 50, evidence: 'Impact report / NGO or community letter' },

    // ── SECTION B: Community Outreach Activities (Sl No 38) ─────────────────
    { code: 38, section: 'B', segment: 'Community Outreach Activities', name: 'Community Outreach Activities (1 week: 10 pts, 2 weeks: 20 pts, max 60)', points: 10, maxLimit: 60, minDurationWeeks: 1, evidence: 'Community/NGO certificate specifying duration in weeks' },
];

const CATALOG_BY_CODE = new Map(ACTIVITY_CATALOG.map((item) => [item.code, item]));

const toSafeString = (val) => (typeof val === 'string' ? val.trim() : '');

const toSafeNumber = (val) => {
    if (val === undefined || val === null || val === '') return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
};

/**
 * Word-boundary regex helper so "nit" never matches "community" or "unit",
 * "cad" never matches "academic", "nss" never matches "business", etc.
 */
const hasWord = (text, phrase) => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(text);
};

const hasAnyWord = (text, phrases) => phrases.some((p) => hasWord(text, p));

/**
 * Map level strings to indices 1-5 (Level I - College to Level V - International).
 * Safe against null, undefined, and non-string values.
 */
const getLevelIndex = (lvl) => {
    const s = toSafeString(lvl);
    if (!s) return 1;
    if (/\bLevel\s*V\b/i.test(s)) return 5;
    if (/\bLevel\s*IV\b/i.test(s)) return 4;
    if (/\bLevel\s*III\b/i.test(s)) return 3;
    if (/\bLevel\s*II\b/i.test(s)) return 2;
    if (/\bLevel\s*I\b/i.test(s)) return 1;
    const lower = s.toLowerCase();
    if (lower === 'international') return 5;
    if (lower === 'national') return 4;
    if (lower === 'state' || lower === 'university' || lower === 'state/university') return 3;
    if (lower === 'zonal') return 2;
    if (lower === 'college' || lower === 'department') return 1;
    return 1;
};

/**
 * Prize bonus for Sports & Games and Cultural Activities.
 * Level IV/V carry higher bonuses (20/16/12) vs Level I-III (10/8/5).
 */
const getPrizeBonus = (lvlIdx, text, explicitPosition = '') => {
    const pos = toSafeString(explicitPosition).toLowerCase();
    const isFirst = pos === '1' || pos === '1st' || pos === 'first' || pos === 'winner'
        || hasAnyWord(text, ['first', '1st', 'winner', 'gold medal', 'first prize', '1st place']);
    const isSecond = !isFirst && (
        pos === '2' || pos === '2nd' || pos === 'second' || pos === 'runner-up' || pos === 'runner up'
        || hasAnyWord(text, ['second', '2nd', 'runner', 'runner-up', 'silver medal', 'second prize', '2nd place'])
    );
    const isThird = !isFirst && !isSecond && (
        pos === '3' || pos === '3rd' || pos === 'third'
        || hasAnyWord(text, ['third', '3rd', 'bronze medal', 'third prize', '3rd place'])
    );

    if (isFirst) return lvlIdx >= 4 ? 20 : 10;
    if (isSecond) return lvlIdx >= 4 ? 16 : 8;
    if (isThird) return lvlIdx >= 4 ? 12 : 5;
    return 0;
};

/**
 * Detailed calculation returning points, matched activity code, caps, and validation metadata.
 */
const calculatePointsDetailed = (data = {}) => {
    const category = toSafeString(data?.category);
    const level = toSafeString(data?.level);
    const title = toSafeString(data?.title);
    const description = toSafeString(data?.description);
    const durationHours = toSafeNumber(data?.durationHours);
    const durationWeeks = toSafeNumber(data?.durationWeeks);
    const activityCode = toSafeNumber(data?.activityCode);
    const prizePosition = toSafeString(data?.prizePosition);
    const role = toSafeString(data?.role).toLowerCase();

    const combinedText = `${title} ${description}`.toLowerCase();
    const lowerTitle = title.toLowerCase();
    const idx = getLevelIndex(level);
    const fail = (validationError, code = null) => ({ points: 0, basePoints: 0, prizeBonus: 0, activityCode: code, section: code ? CATALOG_BY_CODE.get(code)?.section || null : null, segment: category, maxLimit: code ? CATALOG_BY_CODE.get(code)?.maxLimit || 0 : 0, durationValid: false, validationError });

    // Reject negative duration inputs cleanly
    if (durationHours !== null && durationHours < 0) return fail('Duration hours cannot be negative');
    if (durationWeeks !== null && durationWeeks < 0) return fail('Duration weeks cannot be negative');

    // An explicitly chosen activity (Sl No) always wins over keyword guessing, but it must be a real
    // entry of the chosen segment: a Sports entry can never claim Section A or Entrepreneurship points.
    if (activityCode !== null) {
        const entry = Number.isInteger(activityCode) ? CATALOG_BY_CODE.get(activityCode) : null;
        if (!entry) return fail('Unknown activity. Choose one of the official activities (Sl No 1-38).');
        if (category && entry.segment !== category) return fail(`Activity ${activityCode} does not belong to ${category}`);
        // With an explicit activity the official duration evidence is mandatory.
        if (entry.minDurationHours && durationHours === null) return fail(`${entry.name} requires the duration in hours`, activityCode);
        if (activityCode === 25 && durationHours !== null && durationHours < 40) return fail('Industrial Training / Internship requires at least 5 full days (40 hours)', 25);
        if (entry.minDurationWeeks && durationWeeks === null) return fail('Community Outreach requires the duration in weeks', activityCode);
    }
    // Keyword guessing only applies to legacy submissions that did not pick an activity.
    const infer = activityCode === null;

    // ── SECTION A (Mandatory, Sl No 1-5) ────────────────────────────────────
    if (activityCode === 1 || (infer && category === 'Communication Skills' && (hasAnyWord(combinedText, ['level 1', 'level-1', 'level i', 'part 1'])))) {
        return { points: 5, basePoints: 5, prizeBonus: 0, activityCode: 1, section: 'A', segment: 'Communication Skills', maxLimit: 5, durationValid: true };
    }
    if (activityCode === 2 || (infer && category === 'Communication Skills' && (hasAnyWord(combinedText, ['level 2', 'level-2', 'level ii', 'part 2'])))) {
        return { points: 5, basePoints: 5, prizeBonus: 0, activityCode: 2, section: 'A', segment: 'Communication Skills', maxLimit: 5, durationValid: true };
    }
    if (infer && (category === 'Communication Skills' || hasWord(lowerTitle, 'communicative english'))) {
        return { points: 5, basePoints: 5, prizeBonus: 0, activityCode: hasAnyWord(combinedText, ['level 2', 'level ii']) ? 2 : 1, section: 'A', segment: 'Communication Skills', maxLimit: 5, durationValid: true };
    }
    if (activityCode === 3 || (infer && (category === 'Hardware Skills' || hasWord(lowerTitle, 'hardware lab')))) {
        return { points: 5, basePoints: 5, prizeBonus: 0, activityCode: 3, section: 'A', segment: 'Hardware Skills', maxLimit: 5, durationValid: true };
    }
    if (activityCode === 4 || (infer && category === 'Technical Skill Development' && hasAnyWord(lowerTitle, ['simulation', 'matlab', 'cad', 'p-spice', 'pspice', 'ansys', 'proteus', 'simulink']))) {
        if (durationHours !== null && durationHours < 10) {
            return { points: 0, basePoints: 0, prizeBonus: 0, activityCode: 4, section: 'A', segment: 'Technical Skill Development', maxLimit: 5, durationValid: false, validationError: 'Simulation Software requires at least 10 hours' };
        }
        return { points: 5, basePoints: 5, prizeBonus: 0, activityCode: 4, section: 'A', segment: 'Technical Skill Development', maxLimit: 5, durationValid: true };
    }
    if (activityCode === 5 || (infer && category === 'Technical Skill Development')) {
        // A stated duration under 30 hours never earns the SDP points, whatever the title says.
        if (durationHours !== null && durationHours < 30) {
            return { points: 0, basePoints: 0, prizeBonus: 0, activityCode: 5, section: 'A', segment: 'Technical Skill Development', maxLimit: 15, durationValid: false, validationError: 'Skill Development Program requires at least 30 hours' };
        }
        return { points: 15, basePoints: 15, prizeBonus: 0, activityCode: 5, section: 'A', segment: 'Technical Skill Development', maxLimit: 15, durationValid: true };
    }

    // ── SECTION B ───────────────────────────────────────────────────────────
    switch (category) {
        case 'National Initiatives': { // Sl No 6: NSS/NCC
            let pts = 60;
            if (hasAnyWord(combinedText, ['nss', 'ncc'])) {
                if (hasAnyWord(combinedText, ['certificate c', 'c certificate', 'cert c', 'outstanding'])) pts += 20;
                if (hasAnyWord(combinedText, ['integration camp', 'pre republic', 'pre-republic', 'south india'])) pts += 10;
                if (hasAnyWord(combinedText, ['republic day parade', 'rd parade', 'youth exchange'])) pts += 20;
            }
            const finalPts = Math.min(pts, 80);
            return { points: finalPts, basePoints: 60, prizeBonus: finalPts - 60, activityCode: 6, section: 'B', segment: category, maxLimit: 80, durationValid: true };
        }

        case 'Sports & Games': { // Sl No 7-8
            const base = { 1: 8, 2: 15, 3: 25, 4: 40, 5: 60 }[idx] || 8;
            const bonus = getPrizeBonus(idx, lowerTitle, prizePosition);
            const maxLimit = idx >= 4 ? 80 : 60;
            const code = activityCode ?? (hasAnyWord(lowerTitle, ['chess', 'carrom', 'badminton', 'table tennis', 'indoor', 'athletics']) ? 8 : 7);
            return { points: Math.min(base + bonus, maxLimit), basePoints: base, prizeBonus: bonus, activityCode: code, section: 'B', segment: category, maxLimit, durationValid: true };
        }

        case 'Cultural Activities': { // Sl No 9-11
            const base = { 1: 8, 2: 12, 3: 20, 4: 40, 5: 60 }[idx] || 8;
            const bonus = getPrizeBonus(idx, lowerTitle, prizePosition);
            const maxLimit = idx >= 4 ? 80 : 60;
            let code = 10;
            if (activityCode) code = activityCode;
            else if (hasAnyWord(lowerTitle, ['music', 'singing', 'song', 'band', 'instrumental', 'vocal'])) code = 9;
            else if (hasAnyWord(lowerTitle, ['literary', 'debate', 'essay', 'poetry', 'elocution', 'writing', 'quiz'])) code = 11;
            return { points: Math.min(base + bonus, maxLimit), basePoints: base, prizeBonus: bonus, activityCode: code, section: 'B', segment: category, maxLimit, durationValid: true };
        }

        case 'Leadership & Management': { // Sl No 12-15
            let pts = 5;
            let code = 14;
            // An explicitly chosen role is scored from the official role table of that activity.
            const entry = activityCode ? CATALOG_BY_CODE.get(activityCode) : null;
            if (entry && !role) return fail(`Choose your role for ${entry.name}`, activityCode);
            if (entry) {
                if (!(role in entry.roles)) return fail(`"${role}" is not an official role for ${entry.name}`, activityCode);
                return { points: entry.roles[role], basePoints: entry.roles[role], prizeBonus: 0, activityCode, section: 'B', segment: category, maxLimit: 30, durationValid: true };
            }
            if (hasAnyWord(lowerTitle, ['chairman', 'chairperson', 'president'])) { pts = 30; code = 12; }
            else if (hasAnyWord(lowerTitle, ['secretary', 'editor', 'treasurer'])) { pts = 25; code = 12; }
            else if (hasWord(lowerTitle, 'core coordinator')) { pts = 15; code = 14; }
            else if (hasWord(lowerTitle, 'sub coordinator')) { pts = 10; code = 14; }
            else if (hasAnyWord(lowerTitle, ['member', 'board', 'senate', 'council'])) { pts = 15; code = 15; }
            else if (hasAnyWord(lowerTitle, ['class representative', 'cr', 'representative'])) { pts = 10; code = 15; }
            if (activityCode) code = activityCode;
            return { points: pts, basePoints: pts, prizeBonus: 0, activityCode: code, section: 'B', segment: category, maxLimit: 30, durationValid: true };
        }

        case 'Professional Self Initiatives': { // Sl No 16-26
            const isIitNit = hasAnyWord(combinedText, ['iit', 'iits', 'nit', 'nits']);
            const hasRecognition = !!prizePosition || hasAnyWord(combinedText, ['best', 'recognition', 'award', 'prize', 'winner', 'first', '1st']);

            // Explicit code override if provided (16-26)
            if (activityCode === 16 || (infer && hasAnyWord(lowerTitle, ['tech fest', 'techfest', 'tech quiz', 'hackathon', 'coding contest', 'fest', 'quiz']))) {
                const pts = { 1: 10, 2: 20, 3: 30, 4: 40, 5: 50 }[idx] || 10;
                return { points: pts, basePoints: pts, prizeBonus: 0, activityCode: 16, section: 'B', segment: category, maxLimit: 50, durationValid: true };
            }
            if (activityCode === 17 || (infer && hasAnyWord(lowerTitle, ['mooc', 'nptel', 'swayam', 'coursera', 'edx']))) {
                return { points: 50, basePoints: 50, prizeBonus: 0, activityCode: 17, section: 'B', segment: category, maxLimit: 50, durationValid: true };
            }
            if (activityCode === 18 || (infer && hasAnyWord(lowerTitle, ['toefl', 'ielts', 'bec', 'foreign language', 'german', 'french', 'japanese', 'spanish', 'language']))) {
                return { points: 50, basePoints: 50, prizeBonus: 0, activityCode: 18, section: 'B', segment: category, maxLimit: 50, durationValid: true };
            }
            if (activityCode === 19 || (infer && hasAnyWord(lowerTitle, ['society', 'ieee', 'asme', 'acm', 'csi', 'iete', 'iste']))) {
                const pts = { 1: 10, 2: 15, 3: 20, 4: 30, 5: 40 }[idx] || 10;
                return { points: pts, basePoints: pts, prizeBonus: 0, activityCode: 19, section: 'B', segment: category, maxLimit: 40, durationValid: true };
            }
            // Paper / Poster MUST be checked BEFORE generic conference/seminar so "Paper Presentation at IIT Conference" gets 20/30!
            if (activityCode === 21 || (infer && (isIitNit && hasWord(lowerTitle, 'paper')))) {
                const pts = hasRecognition ? 30 : 20;
                return { points: pts, basePoints: 20, prizeBonus: pts - 20, activityCode: 21, section: 'B', segment: category, maxLimit: 30, durationValid: true };
            }
            if (activityCode === 22 || (infer && (isIitNit && hasWord(lowerTitle, 'poster')))) {
                const pts = hasRecognition ? 20 : 10;
                return { points: pts, basePoints: 10, prizeBonus: pts - 10, activityCode: 22, section: 'B', segment: category, maxLimit: 20, durationValid: true };
            }
            if (activityCode === 20 || (infer && (isIitNit && hasAnyWord(lowerTitle, ['conference', 'seminar', 'webinar', 'workshop', 'symposium'])))) {
                return { points: 15, basePoints: 15, prizeBonus: 0, activityCode: 20, section: 'B', segment: category, maxLimit: 20, durationValid: true };
            }
            if (activityCode === 23 || (infer && hasWord(lowerTitle, 'paper'))) {
                const pts = hasRecognition ? 10 : 8;
                return { points: pts, basePoints: 8, prizeBonus: pts - 8, activityCode: 23, section: 'B', segment: category, maxLimit: 20, durationValid: true };
            }
            if (activityCode === 24 || (infer && hasWord(lowerTitle, 'poster'))) {
                const pts = hasRecognition ? 6 : 4;
                return { points: pts, basePoints: 4, prizeBonus: pts - 4, activityCode: 24, section: 'B', segment: category, maxLimit: 10, durationValid: true };
            }
            if (activityCode === 25 || (infer && hasAnyWord(lowerTitle, ['internship', 'industrial training', 'training']))) {
                return { points: 20, basePoints: 20, prizeBonus: 0, activityCode: 25, section: 'B', segment: category, maxLimit: 20, durationValid: true };
            }
            if (activityCode === 26 || (infer && hasAnyWord(lowerTitle, ['visit', 'exhibition', 'industrial visit']))) {
                return { points: 5, basePoints: 5, prizeBonus: 0, activityCode: 26, section: 'B', segment: category, maxLimit: 10, durationValid: true };
            }
            return { points: 10, basePoints: 10, prizeBonus: 0, activityCode: null, section: 'B', segment: category, maxLimit: 50, durationValid: true, notes: 'General Professional Self Initiative fallback' };
        }

        case 'Entrepreneurship': { // Sl No 27-37
            if (activityCode === 27 || (infer && hasAnyWord(lowerTitle, ['startup registered', 'start-up registered', 'company registered', 'incorporated']))) {
                return { points: 60, basePoints: 60, prizeBonus: 0, activityCode: 27, section: 'B', segment: category, maxLimit: 60, durationValid: true };
            }
            if (activityCode === 31 || (infer && (hasWord(lowerTitle, 'patent') && hasWord(lowerTitle, 'licensed')))) {
                return { points: 80, basePoints: 80, prizeBonus: 0, activityCode: 31, section: 'B', segment: category, maxLimit: 80, durationValid: true };
            }
            if (activityCode === 30 || (infer && (hasWord(lowerTitle, 'patent') && hasAnyWord(lowerTitle, ['approved', 'granted'])))) {
                return { points: 50, basePoints: 50, prizeBonus: 0, activityCode: 30, section: 'B', segment: category, maxLimit: 50, durationValid: true };
            }
            if (activityCode === 29 || (infer && (hasWord(lowerTitle, 'patent') && hasWord(lowerTitle, 'published')))) {
                return { points: 35, basePoints: 35, prizeBonus: 0, activityCode: 29, section: 'B', segment: category, maxLimit: 35, durationValid: true };
            }
            if (activityCode === 28 || (infer && hasWord(lowerTitle, 'patent'))) {
                return { points: 30, basePoints: 30, prizeBonus: 0, activityCode: 28, section: 'B', segment: category, maxLimit: 30, durationValid: true };
            }
            if (activityCode === 35 || (infer && hasAnyWord(lowerTitle, ['venture', 'venture capital', 'funding']))) {
                return { points: 80, basePoints: 80, prizeBonus: 0, activityCode: 35, section: 'B', segment: category, maxLimit: 80, durationValid: true };
            }
            if (activityCode === 36 || (infer && hasAnyWord(lowerTitle, ['startup employment', 'start-up employment', 'employment generation']))) {
                return { points: 80, basePoints: 80, prizeBonus: 0, activityCode: 36, section: 'B', segment: category, maxLimit: 80, durationValid: true };
            }
            if (activityCode === 32 || (infer && hasWord(lowerTitle, 'prototype'))) {
                return { points: 60, basePoints: 60, prizeBonus: 0, activityCode: 32, section: 'B', segment: category, maxLimit: 60, durationValid: true };
            }
            if (activityCode === 33 || (infer && hasAnyWord(lowerTitle, ['product award', 'award', 'awards']))) {
                return { points: 60, basePoints: 60, prizeBonus: 0, activityCode: 33, section: 'B', segment: category, maxLimit: 60, durationValid: true };
            }
            if (activityCode === 37 || (infer && hasAnyWord(lowerTitle, ['societal innovation', 'societal innovations', 'social innovation']))) {
                return { points: 50, basePoints: 50, prizeBonus: 0, activityCode: 37, section: 'B', segment: category, maxLimit: 50, durationValid: true };
            }
            if (activityCode === 34 || (infer && hasAnyWord(lowerTitle, ['innovative technology', 'innovations', 'technology developed']))) {
                return { points: 60, basePoints: 60, prizeBonus: 0, activityCode: 34, section: 'B', segment: category, maxLimit: 60, durationValid: true };
            }
            // Do NOT award 60 points for an unverified/unrecognized Entrepreneurship entry!
            return { points: 10, basePoints: 10, prizeBonus: 0, activityCode: null, section: 'B', segment: category, maxLimit: 80, durationValid: true, notes: 'Unmatched entrepreneurship entry; requires faculty review' };
        }

        case 'Community Outreach Activities': { // Sl No 38
            if (durationWeeks !== null) {
                if (durationWeeks >= 2) return { points: 20, basePoints: 20, prizeBonus: 0, activityCode: 38, section: 'B', segment: category, maxLimit: 60, durationValid: true };
                if (durationWeeks >= 1) return { points: 10, basePoints: 10, prizeBonus: 0, activityCode: 38, section: 'B', segment: category, maxLimit: 60, durationValid: true };
                return { points: 0, basePoints: 0, prizeBonus: 0, activityCode: 38, section: 'B', segment: category, maxLimit: 60, durationValid: false, validationError: 'Community Outreach requires at least 1 week' };
            }
            if (hasAnyWord(combinedText, ['2 week', '2 weeks', 'two week', 'two weeks', '14 days'])) {
                return { points: 20, basePoints: 20, prizeBonus: 0, activityCode: 38, section: 'B', segment: category, maxLimit: 60, durationValid: true };
            }
            return { points: 10, basePoints: 10, prizeBonus: 0, activityCode: 38, section: 'B', segment: category, maxLimit: 60, durationValid: true };
        }

        default:
            return { points: 0, basePoints: 0, prizeBonus: 0, activityCode: null, section: null, segment: category, maxLimit: 0, durationValid: false, validationError: `Unknown activity category: ${category || 'empty'}` };
    }
};

/**
 * Backward-compatible wrapper returning numeric points.
 */
const calculatePoints = (data) => {
    const result = calculatePointsDetailed(data);
    return Number.isFinite(result.points) && result.points >= 0 ? Math.trunc(result.points) : 0;
};

/**
 * Parse admission start year from batch string (e.g. "2023-27", "2023-2027", "2023").
 */
const parseBatchStartYear = (batch) => {
    const s = toSafeString(batch);
    const m = s.match(/^(\d{4})/);
    return m ? parseInt(m[1], 10) : null;
};

/**
 * Determine whether an achievement date falls in academic Years 1 & 2
 * using the standard Indian academic cycle (July 1 start year).
 * Example: Batch 2024-28 -> Year 1&2 is July 2024 through June 2026 (< 2026-07-01).
 */
const isYear1Or2 = (achievementDate, batch) => {
    const startYear = parseBatchStartYear(batch);
    if (!startYear || !achievementDate) return false;
    const d = new Date(achievementDate);
    if (Number.isNaN(d.getTime())) return false;
    const cutoff = new Date(Date.UTC(startYear + 2, 6, 1)); // July 1 of startYear + 2
    return d.getTime() < cutoff.getTime();
};

/**
 * Compute comprehensive graduation compliance for a student from their achievement records.
 * IMPORTANT: Preserves legitimate total earned points (NO 100-point cap on total earned!).
 */
const computeStudentCompliance = (achievements = [], batch = null) => {
    const approved = achievements.filter((a) => a && a.status === 'approved');
    const pending = achievements.filter((a) => a && a.status === 'pending');
    const rejected = achievements.filter((a) => a && a.status === 'rejected');

    // totalPoints = points that count towards the 100-point requirement: every activity's official
    // maximum limit applies across ALL of the student's records (five MOOCs are still 50, not 250).
    // earnedPoints = plain sum of approved awards, kept so no legitimately awarded point is hidden.
    let totalPoints = 0;
    let earnedPoints = 0;
    let year1and2Points = 0;
    let year3and4Points = 0;
    const usedByActivity = new Map();

    // Section A tracking (Sl No 1-5)
    const sectionAMap = {
        1: { code: 1, name: 'Communicative English Level 1', requiredPoints: 5, completed: false, earnedPoints: 0 },
        2: { code: 2, name: 'Communicative English Level 2', requiredPoints: 5, completed: false, earnedPoints: 0 },
        3: { code: 3, name: 'Basic Hardware Lab', requiredPoints: 5, completed: false, earnedPoints: 0 },
        4: { code: 4, name: 'Simulation Software', requiredPoints: 5, completed: false, earnedPoints: 0 },
        5: { code: 5, name: 'Skill Development Program', requiredPoints: 15, completed: false, earnedPoints: 0 },
    };

    const segmentTotals = {};

    // Oldest first, so the earliest records fill an activity's limit (stable year-wise split).
    const ordered = [...approved].sort((x, y) => {
        const dx = new Date(x.date).getTime() || 0;
        const dy = new Date(y.date).getTime() || 0;
        return dx - dy;
    });

    for (const ach of ordered) {
        const awarded = Math.max(0, Math.trunc(Number(ach.points) || 0));
        earnedPoints += awarded;

        const detailed = calculatePointsDetailed(ach);
        const cat = toSafeString(ach.category) || 'Uncategorized';
        const key = detailed.activityCode ? `code:${detailed.activityCode}` : `segment:${cat}`;
        const cap = detailed.maxLimit > 0 ? detailed.maxLimit : Infinity;
        const used = usedByActivity.get(key) || 0;
        const pts = Math.min(awarded, Math.max(0, cap - used));
        usedByActivity.set(key, used + pts);
        totalPoints += pts;

        segmentTotals[cat] = (segmentTotals[cat] || 0) + pts;

        if (isYear1Or2(ach.date, batch)) {
            year1and2Points += pts;
        } else {
            year3and4Points += pts;
        }

        if (detailed.section === 'A' && detailed.activityCode && sectionAMap[detailed.activityCode]) {
            sectionAMap[detailed.activityCode].completed = true;
            sectionAMap[detailed.activityCode].earnedPoints += pts;
        }
    }

    const sectionAItems = Object.values(sectionAMap);
    const sectionACompletedCount = sectionAItems.filter((i) => i.completed).length;
    const sectionAPoints = sectionAItems.reduce((sum, i) => sum + Math.min(i.earnedPoints, i.requiredPoints), 0);
    const sectionAComplete = sectionACompletedCount === sectionAItems.length;

    const pointsRequired = 100;
    const year12Required = 40;
    const remainingTo100 = Math.max(0, pointsRequired - totalPoints);
    const remainingYear12 = Math.max(0, year12Required - year1and2Points);

    return {
        all: achievements.length,
        approved: approved.length,
        pending: pending.length,
        rejected: rejected.length,
        totalPoints,
        earnedPoints,
        pointsOverActivityLimits: earnedPoints - totalPoints,
        year1and2Points,
        year3and4Points,
        pointsRequired,
        year12Required,
        remainingTo100,
        remainingYear12,
        sectionA: {
            complete: sectionAComplete,
            completedCount: sectionACompletedCount,
            totalMandatory: sectionAItems.length,
            points: sectionAPoints,
            items: sectionAItems,
        },
        segmentTotals,
        isQualified: totalPoints >= pointsRequired && year1and2Points >= year12Required,
        isFullyCompliant: totalPoints >= pointsRequired && year1and2Points >= year12Required && sectionAComplete,
    };
};

/**
 * Validate point override attempts during verification.
 * Faculty cannot award arbitrary points outside the official university rules.
 * Admins may apply a manual correction only with a non-empty reason and non-negative integer within max limit.
 */
const validatePointOverride = ({ role, proposedPoints, calculatedPoints, reason, maxLimit }) => {
    if (proposedPoints === undefined || proposedPoints === null || proposedPoints === '') {
        return { ok: true, points: calculatedPoints, overridden: false };
    }
    const pts = Number(proposedPoints);
    if (!Number.isFinite(pts) || !Number.isInteger(pts) || pts < 0) {
        return { ok: false, message: 'Points must be a non-negative whole number' };
    }
    if (pts === calculatedPoints) {
        return { ok: true, points: calculatedPoints, overridden: false };
    }
    if (role !== 'admin') {
        return { ok: false, message: 'Only administrators can override calculated activity points' };
    }
    if (!toSafeString(reason)) {
        return { ok: false, message: 'A reason is required for manual point corrections' };
    }
    if (maxLimit && maxLimit > 0 && pts > maxLimit) {
        return { ok: false, message: `Points cannot exceed the official maximum limit of ${maxLimit} for this activity` };
    }
    return { ok: true, points: pts, overridden: true };
};

module.exports = {
    ACTIVITY_SEGMENTS,
    ACTIVITY_CATALOG,
    CATALOG_BY_CODE,
    LEVEL_INDEX_MAP,
    getLevelIndex,
    calculatePoints,
    calculatePointsDetailed,
    parseBatchStartYear,
    isYear1Or2,
    computeStudentCompliance,
    validatePointOverride,
};
