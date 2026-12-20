const { createClient } = require('@libsql/client');
const bcrypt = require('bcryptjs');

let db = null;

const getDb = () => {
  if (!db) throw new Error('Database not initialized. Call connectDB() first.');
  return db;
};

const initSchema = async (client) => {
  await client.batch([
    `CREATE TABLE IF NOT EXISTS users (
            id              TEXT PRIMARY KEY,
            name            TEXT NOT NULL,
            email           TEXT NOT NULL UNIQUE,
            password        TEXT NOT NULL,
            role            TEXT NOT NULL DEFAULT 'student',
            department      TEXT NOT NULL,
            enrollment_no   TEXT UNIQUE,
            student_id      TEXT,
            phone           TEXT,
            bio             TEXT,
            profile_image   TEXT DEFAULT '',
            batch           TEXT,
            semester        INTEGER,
            section         TEXT,
            is_active       INTEGER DEFAULT 1,
            is_verified     INTEGER DEFAULT 0,
            linked_in       TEXT DEFAULT '',
            github          TEXT DEFAULT '',
            portfolio       TEXT DEFAULT '',
            reset_password_token    TEXT,
            reset_password_expire   TEXT,
            last_login      TEXT,
            edu_10th_school TEXT,
            edu_10th_year   TEXT,
            edu_10th_percent TEXT,
            edu_12th_school TEXT,
            edu_12th_year   TEXT,
            edu_12th_percent TEXT,
            university_name TEXT DEFAULT 'Arka Jain University, Jamshedpur',
            university_cgpa TEXT,
            skills          TEXT,
            created_at      TEXT DEFAULT (datetime('now')),
            updated_at      TEXT DEFAULT (datetime('now')),
            push_token      TEXT
        )`,
    `CREATE TABLE IF NOT EXISTS achievements (
            id              TEXT PRIMARY KEY,
            student_id      TEXT NOT NULL,
            title           TEXT NOT NULL,
            category        TEXT NOT NULL,
            description     TEXT NOT NULL,
            level           TEXT NOT NULL,
            date            TEXT NOT NULL,
            institution     TEXT,
            certificate_url TEXT DEFAULT '',
            proof_files     TEXT DEFAULT '[]',
            status          TEXT DEFAULT 'pending',
            remarks         TEXT,
            verified_by     TEXT,
            verified_at     TEXT,
            is_public       INTEGER DEFAULT 1,
            tags            TEXT DEFAULT '[]',
            points          INTEGER DEFAULT 0,
            created_at      TEXT DEFAULT (datetime('now')),
            updated_at      TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (student_id) REFERENCES users(id),
            FOREIGN KEY (verified_by) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS verifications (
            id              TEXT PRIMARY KEY,
            achievement_id  TEXT NOT NULL,
            verified_by     TEXT NOT NULL,
            action          TEXT NOT NULL,
            remarks         TEXT,
            previous_status TEXT,
            new_status      TEXT,
            created_at      TEXT DEFAULT (datetime('now')),
            updated_at      TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (achievement_id) REFERENCES achievements(id),
            FOREIGN KEY (verified_by) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS events (
            id                  TEXT PRIMARY KEY,
            title               TEXT NOT NULL,
            description         TEXT NOT NULL,
            category            TEXT NOT NULL,
            date                TEXT NOT NULL,
            venue               TEXT NOT NULL,
            registration_link   TEXT,
            created_by          TEXT NOT NULL,
            created_at          TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (created_by) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS notices (
            id              TEXT PRIMARY KEY,
            title           TEXT NOT NULL,
            content         TEXT NOT NULL,
            priority        TEXT DEFAULT 'Medium',
            target_semester TEXT DEFAULT 'all',
            target_branch   TEXT DEFAULT 'all',
            created_by      TEXT NOT NULL,
            created_at      TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (created_by) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS courses (
            id              TEXT PRIMARY KEY,
            student_id      TEXT NOT NULL,
            course_name     TEXT NOT NULL,
            platform        TEXT NOT NULL,
            status          TEXT DEFAULT 'Ongoing',
            progress        INTEGER DEFAULT 0,
            course_link     TEXT DEFAULT '',
            last_synced_at  TEXT,
            sync_credentials TEXT DEFAULT '{}',
            start_date      TEXT,
            completion_date TEXT,
            category        TEXT,
            expected_completion_date TEXT,
            skills_to_be_learnt TEXT,
            certificate_url TEXT,
            created_at      TEXT DEFAULT (datetime('now')),
            updated_at      TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (student_id) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS hackathons (
            id               TEXT PRIMARY KEY,
            title            TEXT NOT NULL,
            type             TEXT NOT NULL,
            img_url          TEXT,
            prize            TEXT,
            students_count   TEXT,
            deadline_date    TEXT,
            badge            TEXT,
            link             TEXT NOT NULL,
            created_by       TEXT NOT NULL,
            created_at       TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (created_by) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS hackathon_activities (
            id               TEXT PRIMARY KEY,
            student_id       TEXT NOT NULL,
            hackathon_title  TEXT NOT NULL,
            action_type      TEXT NOT NULL DEFAULT 'visit',
            created_at       TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (student_id) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS files (
            id               TEXT PRIMARY KEY,
            filename         TEXT NOT NULL,
            mimetype         TEXT NOT NULL,
            data             BLOB NOT NULL,
            created_at       TEXT DEFAULT (datetime('now'))
        )`,
    `CREATE TABLE IF NOT EXISTS internships (
            id               TEXT PRIMARY KEY,
            student_id       TEXT NOT NULL,
            company_name     TEXT NOT NULL,
            role             TEXT NOT NULL,
            start_date       TEXT,
            end_date         TEXT,
            status           TEXT DEFAULT 'Ongoing',
            description      TEXT,
            certificate_url  TEXT,
            location         TEXT,
            internship_type  TEXT, -- Part-time, Full-time, Remote, etc.
            created_at       TEXT DEFAULT (datetime('now')),
            updated_at       TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (student_id) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS internship_postings (
            id               TEXT PRIMARY KEY,
            company_name     TEXT NOT NULL,
            role             TEXT NOT NULL,
            location         TEXT,
            stipend          TEXT,
            deadline         TEXT,
            description      TEXT,
            requirements     TEXT,
            apply_link       TEXT,
            created_by       TEXT NOT NULL,
            created_at       TEXT DEFAULT (datetime('now')),
            updated_at       TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (created_by) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS projects (
            id               TEXT PRIMARY KEY,
            student_id       TEXT NOT NULL,
            title            TEXT NOT NULL,
            description      TEXT NOT NULL,
            github_link      TEXT,
            live_link        TEXT,
            tech_stack       TEXT,
            status           TEXT DEFAULT 'Completed',
            created_at       TEXT DEFAULT (datetime('now')),
            updated_at       TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (student_id) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS notifications (
            id          TEXT PRIMARY KEY,
            user_id     TEXT NOT NULL,
            type        TEXT NOT NULL,
            title       TEXT NOT NULL,
            message     TEXT NOT NULL,
            link        TEXT,
            is_read     INTEGER DEFAULT 0,
            created_at  TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS badges (
            id              TEXT PRIMARY KEY,
            student_id      TEXT NOT NULL,
            badge_type      TEXT NOT NULL,
            week_start      TEXT NOT NULL,
            points_earned   INTEGER DEFAULT 0,
            created_at      TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (student_id) REFERENCES users(id)
        )`,
    `CREATE TABLE IF NOT EXISTS course_assignments (
            id              TEXT PRIMARY KEY,
            course_name     TEXT NOT NULL,
            subject         TEXT NOT NULL,
            description     TEXT,
            course_link     TEXT DEFAULT '',
            department      TEXT NOT NULL,
            semester        INTEGER NOT NULL,
            assigned_by     TEXT NOT NULL,
            created_at      TEXT DEFAULT (datetime('now')),
            updated_at      TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (assigned_by) REFERENCES users(id)
        )`,
    // Indexing for high-speed performance (O(1) lookups)
    `CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)`,
    `CREATE INDEX IF NOT EXISTS idx_users_dept ON users(department)`,
    `CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active)`,
    `CREATE INDEX IF NOT EXISTS idx_users_batch ON users(batch)`,
    `CREATE INDEX IF NOT EXISTS idx_users_auth_email ON users(email)`,
    `CREATE INDEX IF NOT EXISTS idx_users_auth_enroll ON users(enrollment_no)`,
    `CREATE INDEX IF NOT EXISTS idx_achievements_student_status ON achievements(student_id, status)`,
    `CREATE INDEX IF NOT EXISTS idx_achievements_public_status ON achievements(is_public, status)`,
    `CREATE INDEX IF NOT EXISTS idx_achievements_category_status ON achievements(category, status)`,
    `CREATE INDEX IF NOT EXISTS idx_notices_author ON notices(created_by)`,
    `CREATE INDEX IF NOT EXISTS idx_courses_student ON courses(student_id)`,
    `CREATE INDEX IF NOT EXISTS idx_projects_student ON projects(student_id)`,
    `CREATE INDEX IF NOT EXISTS idx_internships_student ON internships(student_id)`,
    `CREATE INDEX IF NOT EXISTS idx_events_author ON events(created_by)`,
    `CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, is_read)`,
    `CREATE INDEX IF NOT EXISTS idx_course_assignments_dept_sem ON course_assignments(department, semester)`,
    `CREATE INDEX IF NOT EXISTS idx_course_assignments_faculty ON course_assignments(assigned_by)`,
    `CREATE INDEX IF NOT EXISTS idx_files_created ON files(created_at)`
  ], 'write');

  // migration for existing systems
  const migrations = [
    `ALTER TABLE course_assignments ADD COLUMN course_link TEXT DEFAULT ''`,
    `ALTER TABLE courses ADD COLUMN course_link TEXT DEFAULT ''`,
    `ALTER TABLE courses ADD COLUMN last_synced_at TEXT`,
    `ALTER TABLE courses ADD COLUMN sync_credentials TEXT DEFAULT '{}'`,
    `ALTER TABLE courses ADD COLUMN category TEXT`,
    `ALTER TABLE courses ADD COLUMN expected_completion_date TEXT`,
    `ALTER TABLE courses ADD COLUMN skills_to_be_learnt TEXT`,
    `ALTER TABLE users ADD COLUMN edu_10th_school TEXT`,
    `ALTER TABLE users ADD COLUMN edu_10th_year TEXT`,
    `ALTER TABLE users ADD COLUMN edu_10th_percent TEXT`,
    `ALTER TABLE users ADD COLUMN edu_12th_school TEXT`,
    `ALTER TABLE users ADD COLUMN edu_12th_year TEXT`,
    `ALTER TABLE users ADD COLUMN edu_12th_percent TEXT`,
    `ALTER TABLE users ADD COLUMN university_name TEXT DEFAULT 'Arka Jain University, Jamshedpur'`,
    `ALTER TABLE users ADD COLUMN university_cgpa TEXT`,
    `ALTER TABLE users ADD COLUMN skills TEXT`,
    `ALTER TABLE users ADD COLUMN push_token TEXT`,
    // Public portfolio is opt-in: existing and new students start private.
    `ALTER TABLE users ADD COLUMN profile_public INTEGER DEFAULT 0`,
    // Tokens issued before the last password change are rejected (additive column, safe to re-run).
    `ALTER TABLE users ADD COLUMN password_changed_at TEXT`,
    // Scoring inputs are stored so verification and edits recalculate from exactly what was submitted.
    `ALTER TABLE achievements ADD COLUMN activity_code INTEGER`,
    `ALTER TABLE achievements ADD COLUMN duration_hours REAL`,
    `ALTER TABLE achievements ADD COLUMN duration_weeks REAL`,
    `ALTER TABLE achievements ADD COLUMN prize_position TEXT`,
    `ALTER TABLE achievements ADD COLUMN activity_role TEXT`,
    // One batch format everywhere: "2022-2026" becomes "2022-26" (safe to re-run).
    `UPDATE users SET batch = substr(batch, 1, 5) || substr(batch, 8, 2) WHERE batch GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9][0-9][0-9]'`
  ];

  for (const query of migrations) {
    try {
      await client.execute(query);
    } catch (err) {
      // column likely exists, ignore the error
    }
  }
  console.log('✅ Migration checks completed for course tracking columns');
};

// Demo account credentials come from environment variables (backend/.env locally,
// the host's environment settings in production) so no password lives in the code.
// An account is skipped when its email or password variable is not set.
const seedDemoUsers = async (client) => {
  const env = process.env;
  const demoUsers = [
    { name: 'Demo Student', email: env.DEMO_STUDENT_EMAIL, enrollmentNo: env.DEMO_STUDENT_ENROLLMENT, password: env.DEMO_STUDENT_PASSWORD, role: 'student', department: 'CSE', batch: '2022', semester: 4 },
    { name: 'Demo Faculty', email: env.DEMO_FACULTY_EMAIL, enrollmentNo: env.DEMO_FACULTY_ENROLLMENT, password: env.DEMO_FACULTY_PASSWORD, role: 'faculty', department: 'CSE' },
    { name: 'System Admin', email: env.DEMO_ADMIN_EMAIL, enrollmentNo: env.DEMO_ADMIN_ENROLLMENT, password: env.DEMO_ADMIN_PASSWORD, role: 'admin', department: 'Other' },
  ].filter((u) => {
    if (u.email && u.password) return true;
    console.log(`⏭️  Demo ${u.role} not configured (DEMO_${u.role.toUpperCase()}_EMAIL / _PASSWORD missing), skipping.`);
    return false;
  });

  for (const u of demoUsers) {
    try {
      const existing = await client.execute('SELECT id FROM users WHERE email = ?', [u.email]);
      if (!existing || !existing.rows || existing.rows.length === 0) {
        const salt = await bcrypt.genSalt(12);
        const hashed = await bcrypt.hash(u.password, salt);
        const id = Math.random().toString(36).substring(2, 15);
        await client.execute(
          `INSERT INTO users (id, name, email, password, role, department, enrollment_no, batch, semester, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
          [id, u.name, u.email, hashed, u.role, u.department, u.enrollmentNo, u.batch || null, u.semester || null]
        );
        console.log(`👤 Demo ${u.role} created (${u.enrollmentNo})`);
      } else {
        console.log(`🔄 Demo ${u.role} already exists, skipping.`);
      }
    } catch (err) {
      console.error(`❌ Error seeding user ${u.email}:`, err.message);
    }
  }
};

const seedHackathons = async (client) => {
  try {
    const countRes = await client.execute('SELECT COUNT(*) FROM hackathons');
    if (!countRes || !countRes.rows || countRes.rows.length === 0) return;

    const count = Number(countRes.rows[0][0] || 0);
    if (count > 0) return;

    const adminRes = await client.execute("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    if (!adminRes || !adminRes.rows || adminRes.rows.length === 0) return;

    const adminId = adminRes.rows[0].id || adminRes.rows[0][0];
    if (!adminId) return;

    const hacks = [
      { title: 'Smart India Hackathon 2026', type: 'Govt of India', prize: '₹1,00,000', badge: 'Premier', link: 'https://www.sih.gov.in/', deadline: 'Aug 2026' },
      { title: 'Google AI Challenge 2026', type: 'AI / ML', prize: '$50,000', badge: 'AI', link: 'https://ai.google/challenges/', deadline: 'Mar 2026' },
      { title: 'MLH Global Hackathon 2026', type: 'Web Development', prize: '$20,000', badge: 'Web', link: 'https://mlh.io/', deadline: 'Rolling' }
    ];

    for (const h of hacks) {
      const hackId = 'hack_' + Math.random().toString(36).substring(2, 10);
      await client.execute(
        `INSERT INTO hackathons (id, title, type, prize, badge, link, deadline_date, created_by, students_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [hackId, h.title, h.type, h.prize, h.badge, h.link, h.deadline, adminId, '10k+']
      );
    }
  } catch (err) {
    console.log('⚠️ Hackathon seeding skipped:', err.message);
  }
};

const awardBadgesForExistingData = async (client) => {
  try {
    const { startOfWeek, format } = require('date-fns');
    
    // Get all approved achievements (all time)
    const achievementsRes = await client.execute(`
      SELECT a.student_id, a.date, SUM(a.points) as weekly_points, u.name, u.email
      FROM achievements a
      JOIN users u ON a.student_id = u.id
      WHERE a.status = 'approved'
      GROUP BY a.student_id, DATE(a.date)
      ORDER BY a.date DESC
    `);

    if (!achievementsRes?.rows || achievementsRes.rows.length === 0) {
      console.log('📊 No approved achievements found in database');
      return;
    }

    const BADGE_TIERS = [
      { type: 'Platinum', minPoints: 500 },
      { type: 'Gold', minPoints: 300 },
      { type: 'Silver', minPoints: 150 },
      { type: 'Bronze', minPoints: 50 }
    ];

    // Group achievements by student and week
    const weeklyData = {};
    
    for (const row of achievementsRes.rows) {
      const studentId = row.student_id || row[0];
      const achievementDate = row.date || row[1];
      const points = Number(row.weekly_points || row[2] || 0);
      const studentName = row.name || row[3];
      const studentEmail = row.email || row[4];

      // Get week start date
      const weekStart = format(startOfWeek(new Date(achievementDate)), 'yyyy-MM-dd');
      const key = `${studentId}_${weekStart}`;

      if (!weeklyData[key]) {
        weeklyData[key] = {
          studentId,
          weekStart,
          studentName,
          studentEmail,
          totalPoints: 0
        };
      }
      weeklyData[key].totalPoints += points;
    }

    let badgesAwarded = 0;
    const processedWeeks = new Set();

    // Award badges for each week
    for (const key in weeklyData) {
      const data = weeklyData[key];
      const { studentId, weekStart, studentName, totalPoints } = data;

      // Check if badge already exists
      const existingRes = await client.execute(
        'SELECT id FROM badges WHERE student_id = ? AND week_start = ?',
        [studentId, weekStart]
      );

      if (existingRes?.rows?.length > 0) continue;

      const tier = BADGE_TIERS.find(t => totalPoints >= t.minPoints);
      if (!tier) continue;

      const badgeId = 'badge_' + Math.random().toString(36).substring(2, 10);
      await client.execute(
        `INSERT INTO badges (id, student_id, badge_type, week_start, points_earned, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [badgeId, studentId, tier.type, weekStart, totalPoints, new Date().toISOString()]
      );

      badgesAwarded++;
      const weekKey = `${studentName} (${weekStart})`;
      if (!processedWeeks.has(weekKey)) {
        console.log(`🏆 Badge: ${studentName} - ${tier.type} Badge (${totalPoints} pts) - Week of ${weekStart}`);
        processedWeeks.add(weekKey);
      }
    }

    console.log(`✅ ${badgesAwarded} badges awarded from all historical data`);
  } catch (err) {
    console.error('❌ Badge awarding error:', err.message);
  }
};

// One shared connection promise: on a long-running server (Render) it is awaited once at
// startup; on serverless (Vercel imports the app instead of running server.js) the first
// request triggers it and later requests reuse it. A failed attempt is retried next time.
let connecting = null;

const connectDB = () => {
  if (db) return Promise.resolve(db);
  if (connecting) return connecting;

  const url = process.env.TURSO_URL;
  if (!url) {
    console.error('❌ TURSO_URL is not set in environment variables');
    return Promise.reject(new Error('TURSO_URL is not set'));
  }

  connecting = (async () => {
    const client = createClient({ url });

    // Verify connection (essential check)
    await client.execute('SELECT 1');
    console.log('✅ Turso (LibSQL) Connected');

    await initSchema(client);
    console.log('📐 Schema initialized');

    // Award badges based on existing data
    await awardBadgesForExistingData(client);

    db = client;
    return db;
  })().catch((error) => {
    console.error('❌ Turso Connection Failed:', error.message);
    connecting = null;
    throw error;
  });
  return connecting;
};

module.exports = { connectDB, getDb };
