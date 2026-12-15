import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

let dbInstance = null;

export function getDb() {
  if (dbInstance) return dbInstance;

  const dbPath = process.env.DB_PATH || path.resolve(process.cwd(), 'data', 'numerology.db');
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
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

    CREATE TABLE IF NOT EXISTS site_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      target TEXT NOT NULL,
      visitor_key TEXT,
      created_at TEXT NOT NULL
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
      created_at TEXT NOT NULL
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

  const reviewCount = db.prepare('SELECT COUNT(*) AS count FROM reviews').get();
  if (!reviewCount || reviewCount.count === 0) {
    const insertReview = db.prepare(`
      INSERT INTO reviews (author_name, service_title, rating, comment, location, status, created_at)
      VALUES (?, ?, ?, ?, ?, 'APPROVED', ?)
    `);
    const now = new Date().toISOString();
    insertReview.run(
      'Aarav & Meera Sharma',
      'Marriage Horoscope & Kundli Matching',
      5,
      'Clear, calm, and deeply practical guidance. Gave our families complete peace of mind before finalizing the date.',
      'Koramangala, Bengaluru',
      now
    );
    insertReview.run(
      'Horizon FinTech Pvt Ltd',
      'Corporate Consultation & Brand Naming',
      5,
      'Aligned our brand name phonetics and co-founder DOB harmony before our institutional round. Exceptional analytical clarity.',
      'Indiranagar, Bengaluru',
      now
    );
    insertReview.run(
      'Divya R. Nair',
      'Career & Job Guidance',
      5,
      'Transitioned from corporate audit to product management during my personal year 5 window. Accurate and non-superstitious!',
      'Whitefield, Bengaluru',
      now
    );
    insertReview.run(
      'Suresh K. Patel',
      'Housewarming / Griha Pravesh',
      5,
      'Muhurat calculation and house number vibrational review were thoroughly explained with complete family chart alignment.',
      'HSR Layout, Bengaluru',
      now
    );
  }

  const existingSettings = db.prepare('SELECT COUNT(*) as count FROM system_settings').get();
  if (!existingSettings || existingSettings.count === 0) {
    const insertSetting = db.prepare(
      'INSERT OR IGNORE INTO system_settings (key, value, updated_at) VALUES (?, ?, ?)'
    );
    const now = new Date().toISOString();
    insertSetting.run(
      'ADMIN_ALERT_EMAIL',
      process.env.ADMIN_ALERT_EMAIL || 'contact@numerologybangalore.in',
      now
    );
    insertSetting.run(
      'ADMIN_ALERT_PHONE',
      process.env.ADMIN_ALERT_PHONE || '+919845610894',
      now
    );
    insertSetting.run('SMTP_HOST', process.env.SMTP_HOST || 'smtp.gmail.com', now);
    insertSetting.run('SMTP_PORT', process.env.SMTP_PORT || '587', now);
    insertSetting.run('SMTP_USER', process.env.SMTP_USER || '', now);
    insertSetting.run('SMTP_PASS', process.env.SMTP_PASS || '', now);
    insertSetting.run('SMTP_SECURE', process.env.SMTP_SECURE || 'false', now);
    insertSetting.run(
      'SMTP_FROM',
      process.env.SMTP_FROM || 'Nagaika Numerology <notifications@numerologybangalore.in>',
      now
    );
    insertSetting.run('SMS_PROVIDER', process.env.SMS_PROVIDER || 'twilio', now);
    insertSetting.run('TWILIO_ACCOUNT_SID', process.env.TWILIO_ACCOUNT_SID || '', now);
    insertSetting.run('TWILIO_AUTH_TOKEN', process.env.TWILIO_AUTH_TOKEN || '', now);
    insertSetting.run('TWILIO_PHONE_NUMBER', process.env.TWILIO_PHONE_NUMBER || '', now);
    insertSetting.run(
      'RAZORPAY_KEY_ID',
      process.env.RAZORPAY_KEY_ID || 'rzp_test_NagaikaDemo',
      now
    );
    insertSetting.run('RAZORPAY_KEY_SECRET', process.env.RAZORPAY_KEY_SECRET || '', now);
    insertSetting.run('PAYPAL_CLIENT_ID', process.env.PAYPAL_CLIENT_ID || 'sb', now);
    insertSetting.run('WHATSAPP_NUMBER', process.env.WHATSAPP_NUMBER || '919845610894', now);
    insertSetting.run(
      'INSTAGRAM_URL',
      'https://www.instagram.com/Nagaika_nakuli_numerology/',
      now
    );
    insertSetting.run(
      'LINKEDIN_URL',
      'https://www.linkedin.com/company/Nagaika-nakuli-numerology/',
      now
    );
    insertSetting.run(
      'YOUTUBE_URL',
      'https://www.youtube.com/@NagaikaNakuliNumerology',
      now
    );
  }

  dbInstance = db;
  return db;
}

export function resetDbForTests() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
