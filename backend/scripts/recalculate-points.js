/**
 * Audit & reconcile existing achievement points in the database against the
 * single source of truth rules in backend/src/utils/scoring.js.
 *
 * Usage:
 *   node scripts/recalculate-points.js          # Dry run (read-only report)
 *   node scripts/recalculate-points.js --apply  # Apply mismatched point updates atomically
 *   node scripts/recalculate-points.js --apply --include-overrides  # Also overwrite manual admin overrides
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { connectDB, getDb } = require('../src/config/db');
const { calculatePointsDetailed } = require('../src/utils/scoring');

const args = new Set(process.argv.slice(2));
const apply = args.has('--apply');
const includeOverrides = args.has('--include-overrides');

(async () => {
    const { nanoid } = await import('nanoid');
    await connectDB();
    const db = getDb();

    // Find an admin user id for the audit trail (verifications.verified_by FK)
    const adminRes = await db.execute(
        "SELECT id, email FROM users WHERE role = 'admin' ORDER BY created_at ASC LIMIT 1"
    );
    const auditUserId = adminRes.rows[0]?.id || null;

    // Detect achievements with explicit manual admin overrides so we don't silently clobber them
    const overrideRes = await db.execute(
        "SELECT DISTINCT achievement_id FROM verifications WHERE remarks LIKE '%[MANUAL OVERRIDE:%'"
    );
    const overriddenIds = new Set(overrideRes.rows.map((r) => r.achievement_id));

    const res = await db.execute(`
        SELECT id, student_id, title, category, description, level, status, points, date
        FROM achievements
        ORDER BY created_at ASC
    `);

    const rows = res.rows || [];
    const mismatches = [];
    let skippedOverrides = 0;

    for (const row of rows) {
        const currentPoints = Number(row.points) || 0;
        const detailed = calculatePointsDetailed({
            title: row.title,
            category: row.category,
            description: row.description,
            level: row.level,
        });
        const expectedPoints = detailed.points;

        if (currentPoints !== expectedPoints) {
            if (!includeOverrides && overriddenIds.has(row.id)) {
                skippedOverrides++;
                continue;
            }
            mismatches.push({
                id: row.id,
                title: row.title,
                category: row.category,
                level: row.level,
                status: row.status,
                currentPoints,
                expectedPoints,
                activityCode: detailed.activityCode,
                section: detailed.section,
            });
        }
    }

    console.log(`\nScanned ${rows.length} achievement(s).`);
    console.log(`Found ${mismatches.length} mismatch(es).`);
    if (skippedOverrides > 0) {
        console.log(`Skipped ${skippedOverrides} manually overridden achievement(s) (pass --include-overrides to overwrite).`);
    }

    if (mismatches.length === 0) {
        console.log('✅ All existing achievement points match the official rules.');
        process.exit(0);
    }

    console.log('\nMismatches:');
    for (const m of mismatches) {
        const codeLabel = m.activityCode ? `Sl No ${m.activityCode}` : 'unmapped';
        console.log(`  - [${m.status}] ${m.id} | ${m.category} | ${m.level} | "${m.title}" : ${m.currentPoints} -> ${m.expectedPoints} pts (${codeLabel})`);
    }

    if (!apply) {
        console.log('\nDry run complete. No database records were modified.');
        console.log('Re-run with --apply to update these records atomically.');
        process.exit(0);
    }

    // Apply in safe atomic batches of 50 records
    const BATCH_SIZE = 50;
    let updatedCount = 0;

    for (let i = 0; i < mismatches.length; i += BATCH_SIZE) {
        const chunk = mismatches.slice(i, i + BATCH_SIZE);
        const statements = [];

        for (const m of chunk) {
            statements.push({
                sql: `UPDATE achievements SET points = ?, updated_at = datetime('now') WHERE id = ?`,
                args: [m.expectedPoints, m.id],
            });
            if (auditUserId) {
                const codeLabel = m.activityCode ? `Sl No ${m.activityCode}` : 'rule engine';
                statements.push({
                    sql: `INSERT INTO verifications (id, achievement_id, verified_by, action, remarks, previous_status, new_status)
                          VALUES (?, ?, ?, 'recalculate', ?, ?, ?)`,
                    args: [
                        nanoid(),
                        m.id,
                        auditUserId,
                        `[RULE SYNC: ${m.currentPoints} -> ${m.expectedPoints} pts; ${codeLabel}]`,
                        m.status,
                        m.status,
                    ],
                });
            }
        }

        await db.batch(statements, 'write');
        updatedCount += chunk.length;
    }

    console.log(`\n✅ Successfully updated ${updatedCount} achievement(s) to match the official rules.`);
    process.exit(0);
})().catch((err) => {
    console.error('❌ Recalculation failed:', err.message);
    process.exit(1);
});
