import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE } from '../shared/pricing.js';
import { createPostgresDatabase, translatePostgresSchema } from './postgres.js';

let dbInstance = null;

function initializeSqliteDatabase(db) {
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      otp_verified INTEGER NOT NULL DEFAULT 0,
      service_category TEXT NOT NULL,
      client_type TEXT NOT NULL DEFAULT 'B2C',
      dob TEXT,
      query_message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'NEW',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS compatibility_offer_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      normalized_email TEXT NOT NULL UNIQUE,
      normalized_phone TEXT NOT NULL UNIQUE,
      enquiry_id INTEGER NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (enquiry_id) REFERENCES enquiries(id)
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      dob TEXT,
      service_id TEXT NOT NULL,
      service_title TEXT NOT NULL,
      client_type TEXT NOT NULL DEFAULT 'B2C',
      slot_date TEXT NOT NULL,
      slot_time TEXT NOT NULL,
      amount INTEGER NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'INR',
      payment_gateway TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'PENDING',
      payment_order_id TEXT,
      payment_txn_id TEXT,
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS booking_reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL,
      reminder_type TEXT NOT NULL,
      schedule_key TEXT NOT NULL,
      delivery_mode TEXT NOT NULL,
      status TEXT NOT NULL,
      error_message TEXT,
      created_at TEXT NOT NULL,
      UNIQUE(booking_id, reminder_type, schedule_key),
      FOREIGN KEY (booking_id) REFERENCES bookings(id)
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      code TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notification_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      channel TEXT NOT NULL,
      recipient TEXT NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      related_type TEXT NOT NULL,
      related_id INTEGER,
      status TEXT NOT NULL DEFAULT 'DISPATCHED',
      delivery_mode TEXT NOT NULL DEFAULT 'DEV_SIMULATED',
      error_message TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chat_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT,
      gender TEXT,
      challenge TEXT,
      solution TEXT,
      service_area TEXT,
      selected_slot TEXT,
      question TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS visitor_queries (
      id TEXT PRIMARY KEY,
      author TEXT NOT NULL,
      topic TEXT NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL,
      admin_reply TEXT,
      replied_at TEXT
    );

    CREATE TABLE IF NOT EXISTS site_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      target TEXT NOT NULL,
      visitor_key TEXT,
      created_at TEXT NOT NULL,
      environment TEXT NOT NULL DEFAULT 'local'
    );

    CREATE TABLE IF NOT EXISTS user_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_type TEXT NOT NULL,
      full_name TEXT NOT NULL,
      date_of_birth TEXT,
      gender TEXT,
      report_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS zoom_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      starts_at TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 30,
      capacity INTEGER NOT NULL DEFAULT 1,
      meeting_url TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS zoom_session_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      question TEXT,
      status TEXT NOT NULL DEFAULT 'BOOKED',
      created_at TEXT NOT NULL,
      UNIQUE(session_id, email),
      FOREIGN KEY (session_id) REFERENCES zoom_sessions(id)
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_name TEXT NOT NULL,
      service_title TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      comment TEXT NOT NULL,
      location TEXT,
      status TEXT NOT NULL DEFAULT 'APPROVED',
      created_at TEXT NOT NULL,
      is_demo INTEGER NOT NULL DEFAULT 0
    );

    -- STUDENT AND CUSTOMER ACCOUNTS
    CREATE TABLE IF NOT EXISTS portal_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'STUDENT',
      date_of_birth TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS wallet_accounts (
      user_id INTEGER PRIMARY KEY,
      balance_paise INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES portal_users(id)
    );

    CREATE TABLE IF NOT EXISTS wallet_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      amount_paise INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      description TEXT,
      payment_order_id TEXT,
      payment_txn_id TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES portal_users(id)
    );

    CREATE TABLE IF NOT EXISTS customer_wallet_booking_requests (
      user_id INTEGER NOT NULL,
      request_id TEXT NOT NULL,
      booking_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, request_id),
      FOREIGN KEY (user_id) REFERENCES portal_users(id),
      FOREIGN KEY (booking_id) REFERENCES bookings(id)
    );

    CREATE TABLE IF NOT EXISTS numerologist_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      title TEXT,
      bio TEXT,
      photo_url TEXT,
      email TEXT,
      phone TEXT,
      specialties TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- STUDENT PROFILE
    CREATE TABLE IF NOT EXISTS student_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      qualification TEXT,
      address TEXT,
      profile_image TEXT,
      FOREIGN KEY (user_id) REFERENCES portal_users(id)
    );

    -- COURSES
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      level TEXT DEFAULT 'Beginner',
      thumbnail TEXT,
      is_published INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );

    -- COURSE LESSONS
    CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      video_url TEXT,
      resource_url TEXT,
      lesson_order INTEGER DEFAULT 1,
      FOREIGN KEY (course_id) REFERENCES courses(id)
    );

    -- STUDENT ENROLMENTS
    CREATE TABLE IF NOT EXISTS enrollments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      course_id INTEGER NOT NULL,
      enrolled_at TEXT NOT NULL,
      status TEXT DEFAULT 'ACTIVE',
      UNIQUE(student_id, course_id),
      FOREIGN KEY (student_id) REFERENCES portal_users(id),
      FOREIGN KEY (course_id) REFERENCES courses(id)
    );

    -- STUDY GROUPS
    CREATE TABLE IF NOT EXISTS study_groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_name TEXT NOT NULL,
      description TEXT,
      created_by INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (created_by) REFERENCES portal_users(id)
    );

    -- STUDY GROUP MEMBERS
    CREATE TABLE IF NOT EXISTS study_group_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      joined_at TEXT NOT NULL,
      UNIQUE(group_id, student_id),
      FOREIGN KEY (group_id) REFERENCES study_groups(id),
      FOREIGN KEY (student_id) REFERENCES portal_users(id)
    );

    -- ONLINE CLASSES
    CREATE TABLE IF NOT EXISTS online_classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER,
      class_title TEXT NOT NULL,
      meeting_platform TEXT DEFAULT 'Google Meet',
      meeting_link TEXT,
      scheduled_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (course_id) REFERENCES courses(id)
    );

    -- STUDENT PROGRESS
    CREATE TABLE IF NOT EXISTS student_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      lesson_id INTEGER NOT NULL,
      completed INTEGER DEFAULT 0,
      completed_at TEXT,
      UNIQUE(student_id, lesson_id),
      FOREIGN KEY (student_id) REFERENCES portal_users(id),
      FOREIGN KEY (lesson_id) REFERENCES lessons(id)
    );

    -- ASSESSMENTS
    CREATE TABLE IF NOT EXISTS assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      total_marks INTEGER DEFAULT 100,
      FOREIGN KEY (course_id) REFERENCES courses(id)
    );

    -- ASSESSMENT RESULTS
    CREATE TABLE IF NOT EXISTS assessment_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      assessment_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      marks_obtained INTEGER NOT NULL,
      submitted_at TEXT NOT NULL,
      FOREIGN KEY (assessment_id) REFERENCES assessments(id),
      FOREIGN KEY (student_id) REFERENCES portal_users(id)
    );

    -- EDUCATION MODULE RATINGS
    CREATE TABLE IF NOT EXISTS education_ratings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      feedback TEXT,
      created_at TEXT NOT NULL,
      UNIQUE(course_id, student_id),
      FOREIGN KEY (course_id) REFERENCES courses(id),
      FOREIGN KEY (student_id) REFERENCES portal_users(id)
    );

    CREATE TABLE IF NOT EXISTS gallery_media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      caption TEXT DEFAULT '',
      image_url TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const siteEventColumns = db.prepare('PRAGMA table_info(site_events)').all().map((column) => column.name);
  if (!siteEventColumns.includes('environment')) {
    db.exec("ALTER TABLE site_events ADD COLUMN environment TEXT NOT NULL DEFAULT 'local'");
  }

  const reviewColumns = db.prepare('PRAGMA table_info(reviews)').all().map((column) => column.name);
  if (!reviewColumns.includes('is_demo')) db.exec('ALTER TABLE reviews ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0');
  db.prepare(`UPDATE reviews SET is_demo = 1 WHERE author_name IN (?, ?, ?, ?)`).run(
    'Aarav & Meera Sharma', 'Horizon FinTech Pvt Ltd', 'Divya R. Nair', 'Suresh K. Patel'
  );

  const bookingColumns = db.prepare('PRAGMA table_info(bookings)').all().map((column) => column.name);
  if (!bookingColumns.includes('appointment_status')) {
    db.exec("ALTER TABLE bookings ADD COLUMN appointment_status TEXT NOT NULL DEFAULT 'PENDING_PAYMENT'");
    db.exec(`
      UPDATE bookings SET appointment_status = 'CONFIRMED'
      WHERE payment_status IN ('PAID', 'WAIVED_CONFIRMED')
    `);
    db.exec(`
      UPDATE bookings SET appointment_status = 'CANCELLED'
      WHERE payment_status = 'CANCELLED'
    `);
  }

  try {
    db.exec('ALTER TABLE chat_sessions ADD COLUMN question TEXT');
  } catch {
    // Existing databases already have the column.
  }

  try {
    db.exec('ALTER TABLE chat_sessions ADD COLUMN full_name TEXT');
  } catch {
    // Existing databases already have the column.
  }

  try {
    db.exec('ALTER TABLE chat_sessions ADD COLUMN gender TEXT');
  } catch {
    // Existing databases already have the column.
  }

  // ==========================================
  // STUDENT AUTHENTICATION MIGRATIONS
  // ==========================================

  const portalUserColumns = db
    .prepare('PRAGMA table_info(portal_users)')
    .all()
    .map((column) => column.name);

  if (!portalUserColumns.includes('email_verified')) {
    db.exec(`
      ALTER TABLE portal_users
      ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0
    `);
  }

  if (!portalUserColumns.includes('course_interest')) {
    db.exec(`
      ALTER TABLE portal_users
      ADD COLUMN course_interest TEXT
    `);
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS student_email_verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      token_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id)
        REFERENCES portal_users(id) ON DELETE CASCADE
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS student_module_progress (
      student_id INTEGER NOT NULL,
      course_name TEXT NOT NULL,
      module_key TEXT NOT NULL,
      completed_at TEXT NOT NULL,
      PRIMARY KEY (student_id, course_name, module_key),
      FOREIGN KEY (student_id) REFERENCES portal_users(id) ON DELETE CASCADE
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS student_course_content (
      course_name TEXT NOT NULL,
      module_key TEXT NOT NULL,
      content_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (course_name, module_key)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS student_announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS student_certificate_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      course_name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      certificate_code TEXT,
      admin_note TEXT,
      requested_at TEXT NOT NULL,
      reviewed_at TEXT,
      UNIQUE(student_id, course_name),
      FOREIGN KEY (student_id) REFERENCES portal_users(id) ON DELETE CASCADE
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS student_course_enrollments (
      student_id INTEGER NOT NULL,
      course_name TEXT NOT NULL,
      enrolled_at TEXT NOT NULL,
      payment_id TEXT NOT NULL UNIQUE,
      order_id TEXT NOT NULL UNIQUE,
      amount_inr INTEGER NOT NULL,
      PRIMARY KEY (student_id, course_name),
      FOREIGN KEY (student_id) REFERENCES portal_users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS student_course_payment_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      course_name TEXT NOT NULL,
      amount_inr INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      admin_note TEXT,
      requested_at TEXT NOT NULL,
      reviewed_at TEXT,
      UNIQUE(student_id, course_name),
      FOREIGN KEY (student_id) REFERENCES portal_users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS media_membership_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      payment_reference TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      access_token TEXT UNIQUE,
      requested_at TEXT NOT NULL,
      reviewed_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_media_membership_requests_email
      ON media_membership_requests(email, status);

    CREATE TABLE IF NOT EXISTS calculator_unlock_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gate_id TEXT NOT NULL,
      amount_inr INTEGER NOT NULL,
      payment_reference TEXT NOT NULL UNIQUE,
      token_hash TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      requested_at TEXT NOT NULL,
      reviewed_at TEXT,
      admin_note TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_calculator_unlock_requests_status
      ON calculator_unlock_requests(status, requested_at);
  `);

  // Existing student accounts keep their original paid course after upgrade.
  db.prepare(`
    INSERT OR IGNORE INTO student_course_enrollments
      (student_id, course_name, enrolled_at, payment_id, order_id, amount_inr)
    SELECT id, course_interest, created_at, 'legacy-payment-' || id, 'legacy-order-' || id, 0
    FROM portal_users
    WHERE role = 'STUDENT' AND course_interest IS NOT NULL AND TRIM(course_interest) != ''
  `).run();

  const existingSettings = db.prepare('SELECT COUNT(*) as count FROM system_settings').get();
  if (!existingSettings || existingSettings.count === 0) {
    const insertSetting = db.prepare(
      'INSERT OR IGNORE INTO system_settings (key, value, updated_at) VALUES (?, ?, ?)'
    );
    const now = new Date().toISOString();
    insertSetting.run(
      'ADMIN_ALERT_EMAIL',
      process.env.ADMIN_ALERT_EMAIL || 'info@nakshatranumerology.in',
      now
    );
    insertSetting.run('SMTP_HOST', process.env.SMTP_HOST || 'smtp.gmail.com', now);
    insertSetting.run('SMTP_PORT', process.env.SMTP_PORT || '587', now);
    insertSetting.run('SMTP_USER', process.env.SMTP_USER || 'info@nakshatranumerology.in', now);
    insertSetting.run('SMTP_PASS', process.env.SMTP_PASS || '', now);
    insertSetting.run('SMTP_SECURE', process.env.SMTP_SECURE || 'false', now);
    insertSetting.run(
      'SMTP_FROM',
      process.env.SMTP_FROM || 'Nakshatra Numerology <info@nakshatranumerology.in>',
      now
    );
    insertSetting.run('WHATSAPP_NUMBER', process.env.WHATSAPP_NUMBER || '919845610894', now);
    insertSetting.run(
      'INSTAGRAM_URL',
      'https://www.instagram.com/garudanakuli.numerology/',
      now
    );
    insertSetting.run(
      'LINKEDIN_URL',
      'https://www.linkedin.com/company/garuda-nakuli-nakshatra-numerology/home/?viewAsMember=true',
      now
    );
    insertSetting.run(
      'YOUTUBE_URL',
      'https://www.youtube.com/@NakshatraNumerology',
      now
    );
  }
  db.prepare(
    `INSERT OR IGNORE INTO system_settings (key, value, updated_at)
     VALUES (?, ?, ?)`
  ).run(
    'MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE',
    MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE,
    new Date().toISOString()
  );

  const updateSetting = db.prepare(
    'UPDATE system_settings SET value = ?, updated_at = ? WHERE key = ? AND value = ?'
  );
  const now = new Date().toISOString();
  updateSetting.run(
    'https://www.instagram.com/garudanakuli.numerology/',
    now,
    'INSTAGRAM_URL',
    'https://www.instagram.com/Garuda_nakuli_numerology/'
  );
  updateSetting.run(
    'https://www.linkedin.com/company/garuda-nakuli-nakshatra-numerology/home/?viewAsMember=true',
    now,
    'LINKEDIN_URL',
    'https://www.linkedin.com/company/Garuda-nakuli-numerology/'
  );
  updateSetting.run(
    'https://www.youtube.com/@NakshatraNumerology',
    now,
    'YOUTUBE_URL',
    'https://www.youtube.com/@GarudaNakuliNumerology'
  );
  db.prepare(`
    DELETE FROM system_settings
    WHERE key IN (
      'ADMIN_ALERT_PHONE', 'SMS_PROVIDER', 'TWILIO_ACCOUNT_SID',
      'TWILIO_AUTH_TOKEN', 'TWILIO_PHONE_NUMBER', 'RAZORPAY_KEY_ID',
      'RAZORPAY_KEY_SECRET', 'PAYPAL_CLIENT_ID'
    )
  `).run();

  return db;
}

async function initializePostgresDatabase(database) {
  const schemaDb = initializeSqliteDatabase(new DatabaseSync(':memory:'));
  try {
    const statements = schemaDb.prepare(`
      SELECT sql
      FROM sqlite_master
      WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%'
      ORDER BY CASE type WHEN 'table' THEN 0 ELSE 1 END, rowid
    `).all();
    for (const { sql } of statements) {
      await database.pool.query(translatePostgresSchema(sql));
    }

    const settings = schemaDb.prepare('SELECT key, value, updated_at FROM system_settings').all();
    for (const setting of settings) {
      await database.pool.query(
        `INSERT INTO system_settings (key, value, updated_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (key) DO NOTHING`,
        [setting.key, setting.value, setting.updated_at]
      );
    }
  } finally {
    schemaDb.close();
  }
}

export function getDb() {
  if (dbInstance) return dbInstance;

  if (process.env.DATABASE_URL) {
    const database = createPostgresDatabase(process.env.DATABASE_URL);
    dbInstance = database;
    database.ready = initializePostgresDatabase(database).catch(async (error) => {
      dbInstance = null;
      await database.close();
      throw error;
    });
    return database;
  }

  const dbPath = process.env.DB_PATH || path.resolve(process.cwd(), 'data', 'numerology.db');
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  dbInstance = initializeSqliteDatabase(new DatabaseSync(dbPath));
  return dbInstance;
}

export async function resetDbForTests() {
  if (dbInstance) {
    await dbInstance.close();
    dbInstance = null;
  }
}
