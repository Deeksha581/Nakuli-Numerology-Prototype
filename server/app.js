import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { registerAdminAndVisitorRoutes } from './adminVisitorPatch.js';
import multer from 'multer';

import {
  BRAND_PROFILE,
  LIFE_PATHS,
  MEDIA_ITEMS,
  SERVICES,
  getAvailableSlots,
} from './data/catalog.js';
import { getDb } from './db.js';
import {
  dispatchAdminNotifications,
  getSystemSettings,
  sendRealEmail,
  sendRealSms,
} from './lib/notifications.js';
import { analyzeNumerologyProfile } from './lib/numerology.js';

const ADMIN_KEY = process.env.ADMIN_KEY || process.env.ADMIN_DASHBOARD_PASSKEY || 'nakuli5-admin-2026';
function getStudentSessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === 'production') return '';

  // Keep local student sessions valid after a dev server restart.
  const secretPath = path.resolve(process.cwd(), 'data', '.student-session-secret');
  fs.mkdirSync(path.dirname(secretPath), { recursive: true });
  try {
    const existing = fs.readFileSync(secretPath, 'utf8').trim();
    if (existing) return existing;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const generated = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(secretPath, generated, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    return generated;
  } catch (error) {
    // Another dev server may have created the file at the same time.
    if (error.code === 'EEXIST') return fs.readFileSync(secretPath, 'utf8').trim();
    throw error;
  }
}
const STUDENT_SESSION_SECRET = getStudentSessionSecret();
const CLIENT_URL = (
  process.env.CLIENT_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  'http://localhost:5173'
).replace(/\/$/, '');
function getAnalyticsEnvironment() {
  const deploymentUrl = process.env.RENDER_EXTERNAL_URL || process.env.PUBLIC_APP_URL || CLIENT_URL;
  let isPublicUrl = false;
  try {
    const hostname = new URL(deploymentUrl).hostname.toLowerCase();
    isPublicUrl = !['localhost', '127.0.0.1', '::1'].includes(hostname) && !hostname.endsWith('.local');
  } catch { /* An invalid or missing public URL remains local/demo traffic. */ }
  return process.env.NODE_ENV === 'production' && isPublicUrl ? 'live' : 'local';
}
const MEMBERSHIP_PRICE_INR = 20;
const STUDENT_COURSE_CATALOG = {
  'Numerology Basics': { price: 999, level: 'Beginner' },
  'Advanced Numerology': { price: 2999, level: 'Advanced' },
  'Chaldean Numerology': { price: 2499, level: 'Specialist' },
  'Vedic Numerology': { price: 2499, level: 'Specialist' },
  'Lo Shu Grid': { price: 1499, level: 'Specialist' },
};

function getStudentCourseCatalog() {
  let configuredPrices = null;
  const pricesConfirmed = process.env.STUDENT_COURSE_PRICES_CONFIRMED === 'true';
  try {
    if (process.env.STUDENT_COURSE_PRICES_INR) {
      configuredPrices = JSON.parse(process.env.STUDENT_COURSE_PRICES_INR);
    }
  } catch {
    throw new Error('STUDENT_COURSE_PRICES_INR must be a JSON object of course prices.');
  }
  return Object.entries(STUDENT_COURSE_CATALOG).map(([title, course]) => {
    const price = configuredPrices ? Number(configuredPrices[title]) : course.price;
    if (!Number.isSafeInteger(price) || price < 1) {
      throw new Error(`A valid INR price is required for ${title}.`);
    }
    return { title, priceInr: price, level: course.level, priceIsDraft: !pricesConfirmed };
  });
}

function hasValidAdminKey(providedKey) {
  if (!ADMIN_KEY || typeof providedKey !== 'string') return false;
  const expected = Buffer.from(ADMIN_KEY);
  const supplied = Buffer.from(providedKey);
  return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
}

function hashStudentPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

function verifyStudentPassword(password, storedHash) {
  try {
    const [algorithm, salt, originalHash] = String(storedHash || '').split('$');
    if (algorithm !== 'scrypt' || !salt || !originalHash) return false;

    const suppliedHash = crypto.scryptSync(password, salt, 64);
    const expectedHash = Buffer.from(originalHash, 'hex');
    return (
      suppliedHash.length === expectedHash.length &&
      crypto.timingSafeEqual(suppliedHash, expectedHash)
    );
  } catch {
    return false;
  }
}

function createStudentToken(studentId) {
  const secret = STUDENT_SESSION_SECRET;
  if (!secret) {
    throw new Error('SESSION_SECRET is not configured.');
  }

  const payload = Buffer.from(
    JSON.stringify({
      sub: studentId,
      role: 'STUDENT',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    })
  ).toString('base64url');

  const signature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');

  return `${payload}.${signature}`;
}

function readStudentToken(token) {
  try {
    const secret = STUDENT_SESSION_SECRET;
    if (!secret) return null;

    const [payload, signature] = String(token || '').split('.');
    if (!payload || !signature) return null;

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest();

    const suppliedSignature = Buffer.from(signature, 'base64url');
    if (
      suppliedSignature.length !== expectedSignature.length ||
      !crypto.timingSafeEqual(suppliedSignature, expectedSignature)
    ) {
      return null;
    }

    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (data.role !== 'STUDENT' || !Number.isInteger(data.sub) || data.exp < Date.now()) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

function requireStudent(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  const session = readStudentToken(token);

  if (!session) {
    return res.status(401).json({
      error: 'Please log in to access your student account.',
    });
  }

  const student = getDb()
    .prepare(
      `SELECT id, full_name, email, phone, course_interest, role
       FROM portal_users
       WHERE id = ? AND role = 'STUDENT'`
    )
    .get(session.sub);

  if (!student) {
    return res.status(401).json({
      error: 'Student account not found.',
    });
  }

  req.student = student;
  return next();
}

const GALLERY_UPLOAD_DIR = path.resolve(
  process.env.GALLERY_UPLOAD_DIR || 'uploads/gallery'
);
fs.mkdirSync(GALLERY_UPLOAD_DIR, { recursive: true });

const allowedImageTypes = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const galleryStorage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, GALLERY_UPLOAD_DIR);
  },
  filename: (_req, file, callback) => {
    const extension = allowedImageTypes[file.mimetype];
    callback(null, `${crypto.randomUUID()}${extension}`);
  },
});

const galleryUpload = multer({
  storage: galleryStorage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!allowedImageTypes[file.mimetype]) {
      return callback(new Error('Only JPG, PNG, WEBP and GIF images are allowed.'));
    }
    callback(null, true);
  },
});

function requireAdmin(req, res, next) {
  const providedKey = req.headers['x-admin-key'];
  if (!hasValidAdminKey(providedKey)) {
    return res.status(401).json({
      error: ADMIN_KEY
        ? 'Invalid admin access key.'
        : 'Admin access is not configured. Set ADMIN_KEY in the server environment.',
    });
  }
  next();
}

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  registerAdminAndVisitorRoutes(app);

  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', CLIENT_URL);
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Key');

    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }

    next();
  });

  app.use('/uploads/gallery', express.static(GALLERY_UPLOAD_DIR));

  app.get('/api/health', (_req, res) => {
    const db = getDb();
    const row = db.prepare('SELECT 1 AS ok').get();
    res.json({
      status: 'ok',
      dbConnected: Boolean(row?.ok),
      brand: BRAND_PROFILE.name,
      domain: BRAND_PROFILE.primaryDomain,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/brand', (_req, res) => {
    res.json(BRAND_PROFILE);
  });

  app.get('/api/services', (req, res) => {
    const { category } = req.query;
    let items = SERVICES;
    if (category && category !== 'ALL') {
      items = SERVICES.filter((s) =>
        s.category.toUpperCase().includes(String(category).toUpperCase())
      );
    }
    res.json({ services: items });
  });

  app.get('/api/life-paths', (_req, res) => {
    res.json({ lifePaths: LIFE_PATHS });
  });

  app.get('/api/life-paths/:number', (req, res) => {
    const num = Number(req.params.number);
    const match = LIFE_PATHS.find((lp) => lp.number === num);
    if (!match) {
      return res.status(404).json({ error: 'Life Path number must be between 1 and 9.' });
    }
    return res.json({ lifePath: match });
  });

  app.get('/api/slots', (_req, res) => {
    res.json({ slots: getAvailableSlots() });
  });

  app.get('/api/zoom-sessions', (_req, res) => {
    const db = getDb();
    const now = new Date().toISOString();
    const sessions = db.prepare(`
      SELECT s.id, s.title, s.description, s.starts_at, s.duration_minutes, s.capacity,
        s.capacity - COUNT(CASE WHEN b.status = 'BOOKED' THEN 1 END) AS spots_remaining
      FROM zoom_sessions s
      LEFT JOIN zoom_session_bookings b ON b.session_id = s.id
      WHERE s.status = 'OPEN' AND s.starts_at > ?
      GROUP BY s.id
      HAVING spots_remaining > 0
      ORDER BY s.starts_at ASC
    `).all(now);
    return res.json({ sessions });
  });

  app.post('/api/zoom-sessions/:id/book', async (req, res) => {
    const { fullName, email, phone, question = '' } = req.body || {};
    const name = String(fullName || '').trim();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const mobile = String(phone || '').replace(/[^\d+]/g, '');
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || mobile.length < 8) {
      return res.status(400).json({ error: 'Enter your name, a valid email, and a phone number to book.' });
    }

    const db = getDb();
    let session;
    let bookingId;
    try {
      db.exec('BEGIN IMMEDIATE');
      session = db.prepare("SELECT * FROM zoom_sessions WHERE id = ? AND status = 'OPEN'").get(Number(req.params.id));
      if (!session || new Date(session.starts_at).getTime() <= Date.now()) {
        db.exec('ROLLBACK');
        return res.status(404).json({ error: 'This Zoom session is no longer available.' });
      }
      const booked = db.prepare("SELECT COUNT(*) AS count FROM zoom_session_bookings WHERE session_id = ? AND status = 'BOOKED'").get(session.id).count;
      if (booked >= session.capacity) {
        db.exec('ROLLBACK');
        return res.status(409).json({ error: 'This Zoom session is full.' });
      }
      const now = new Date().toISOString();
      const result = db.prepare(`
        INSERT INTO zoom_session_bookings (session_id, full_name, email, phone, question, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(session.id, name, normalizedEmail, mobile, String(question).trim().slice(0, 1500), now);
      bookingId = Number(result.lastInsertRowid);
      db.exec('COMMIT');
    } catch (error) {
      try { db.exec('ROLLBACK'); } catch {}
      if (String(error.message).includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'This email address already has a booking for this session.' });
      }
      console.error('Zoom session booking failed:', error);
      return res.status(500).json({ error: 'Unable to reserve this Zoom session. Please try again.' });
    }

    const meetingWhen = new Date(session.starts_at).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
    const notifications = await dispatchAdminNotifications({
      relatedType: 'ZOOM_SESSION',
      relatedId: bookingId,
      subject: `Zoom session booked: ${session.title}`,
      summary: `${name} booked "${session.title}" for ${meetingWhen} IST. Duration: ${session.duration_minutes} minutes. Zoom link: ${session.meeting_url}${question ? ` Question: ${String(question).trim()}` : ''}`,
      clientEmail: normalizedEmail,
      clientPhone: mobile,
      clientName: name,
    });

    return res.status(201).json({
      booking: { id: bookingId, sessionId: session.id, title: session.title, startsAt: session.starts_at, durationMinutes: session.duration_minutes, meetingUrl: session.meeting_url },
      notifications,
    });
  });

  app.post('/api/admin/zoom-sessions', requireAdmin, (req, res) => {
    const { title, description = '', startsAt, durationMinutes = 30, capacity = 1, meetingUrl } = req.body || {};
    const parsedDate = new Date(startsAt);
    const duration = Number(durationMinutes);
    const seats = Number(capacity);
    let zoomUrl;
    try { zoomUrl = new URL(String(meetingUrl)); } catch {}
    if (String(title || '').trim().length < 3 || Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() <= Date.now() ||
      !Number.isInteger(duration) || duration < 15 || duration > 180 || !Number.isInteger(seats) || seats < 1 || seats > 100 ||
      !zoomUrl || zoomUrl.protocol !== 'https:' || !(zoomUrl.hostname === 'zoom.us' || zoomUrl.hostname.endsWith('.zoom.us'))) {
      return res.status(400).json({ error: 'Enter a future time, a 15–180 minute duration, 1–100 seats, and a valid HTTPS Zoom meeting link.' });
    }
    const info = getDb().prepare(`
      INSERT INTO zoom_sessions (title, description, starts_at, duration_minutes, capacity, meeting_url, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(String(title).trim().slice(0, 120), String(description).trim().slice(0, 1000), parsedDate.toISOString(), duration, seats, zoomUrl.toString(), new Date().toISOString());
    return res.status(201).json({ id: Number(info.lastInsertRowid), created: true });
  });

  app.get('/api/admin/zoom-sessions', requireAdmin, (_req, res) => {
    const db = getDb();
    const sessions = db.prepare(`
      SELECT s.*, COUNT(CASE WHEN b.status = 'BOOKED' THEN 1 END) AS booked_count
      FROM zoom_sessions s LEFT JOIN zoom_session_bookings b ON b.session_id = s.id
      GROUP BY s.id ORDER BY s.starts_at DESC LIMIT 100
    `).all().map((session) => ({
      ...session,
      attendees: db.prepare("SELECT full_name, email, phone, question, status, created_at FROM zoom_session_bookings WHERE session_id = ? ORDER BY created_at DESC").all(session.id),
    }));
    return res.json({ sessions });
  });

  app.get('/api/media', (_req, res) => {
    const gallery = getDb()
      .prepare(
        `SELECT
          id,
          title,
          category,
          caption,
          image_url AS imageUrl
         FROM gallery_media
         ORDER BY id DESC`
      )
      .all()
      .map((item) => ({
        ...item,
        id: String(item.id),
      }));

    res.json({
      ...MEDIA_ITEMS,
      membershipPriceInr: MEMBERSHIP_PRICE_INR,
      gallery,
    });
  });
  // ==========================================
  // ₹20 YOUTUBE MEMBERSHIP ORDER & VERIFICATION
  // ==========================================
  app.post('/api/membership/create-order', async (req, res) => {
    const { email = '', phone = '', visitorKey = '' } = req.body || {};
    const settings = getSystemSettings();
    const razorpayKeyId = settings.RAZORPAY_KEY_ID;
    const razorpaySecret = settings.RAZORPAY_KEY_SECRET;

    if (!razorpayKeyId || !razorpaySecret || razorpayKeyId.includes('Demo')) {
      return res.status(503).json({
        error: 'Razorpay is not configured. Add live Razorpay keys in Admin Settings.',
      });
    }

    const receiptCode = `MEM20-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    try {
      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: MEMBERSHIP_PRICE_INR * 100, // ₹20 in paise = 2000
          currency: 'INR',
          receipt: receiptCode,
          notes: {
            plan: 'YouTube Member Pass',
            email: String(email).trim(),
            phone: String(phone).trim(),
            visitorKey: String(visitorKey).trim(),
          },
        }),
      });

      const order = await response.json();
      if (!response.ok || !order.id) {
        return res.status(502).json({
          error: order.error?.description || 'Unable to create ₹20 membership order.',
        });
      }

      return res.status(201).json({
        orderId: order.id,
        amount: MEMBERSHIP_PRICE_INR,
        currency: 'INR',
        razorpayKeyId,
        receiptCode,
      });
    } catch {
      return res.status(502).json({ error: 'Could not reach Razorpay to start ₹20 membership.' });
    }
  });

  app.post('/api/membership/verify', async (req, res) => {
    const { orderId, paymentId, signature, email = '' } = req.body || {};
    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ error: 'Membership payment verification fields are required.' });
    }

    const settings = getSystemSettings();
    const secret = settings.RAZORPAY_KEY_SECRET;
    const keyId = settings.RAZORPAY_KEY_ID;

    const expectedSignature = crypto
      .createHmac('sha256', secret || '')
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const supplied = Buffer.from(String(signature));
    const expected = Buffer.from(expectedSignature);

    if (!secret || supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
      return res.status(400).json({ error: 'Membership payment signature verification failed.' });
    }

    try {
      const paymentResponse = await fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
        {
          headers: {
            Authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}`,
          },
        }
      );
      const payment = await paymentResponse.json();
      if (
        !paymentResponse.ok ||
        payment.status !== 'captured' ||
        payment.order_id !== orderId ||
        payment.amount !== MEMBERSHIP_PRICE_INR * 100 ||
        payment.currency !== 'INR'
      ) {
        return res.status(400).json({ error: '₹20 membership payment is not captured yet.' });
      }
    } catch {
      return res.status(502).json({ error: 'Could not verify ₹20 payment with Razorpay.' });
    }

    const memberPassToken = crypto
      .createHmac('sha256', secret)
      .update(`member-pass:${orderId}:${paymentId}`)
      .digest('hex');

    await dispatchAdminNotifications({
      relatedType: 'MEMBERSHIP_20',
      relatedId: 0,
      subject: `New ₹20 YouTube Member Unlocked (${paymentId})`,
      summary: `Member unlocked YouTube videos for ₹20. Order: ${orderId}, Payment: ${paymentId}, Email: ${email || 'Not provided'}.`,
      clientEmail: email || undefined,
      clientName: 'YouTube Member',
    });

    return res.json({
      verified: true,
      priceInr: MEMBERSHIP_PRICE_INR,
      memberPassToken,
      paymentId,
    });
  });

  // ==========================================
  // ANALYTICS (VIEWERS, LIKES, SHARES)
  // ==========================================
  app.post('/api/analytics/event', (req, res) => {
    const { eventType, target = '/', visitorKey = '' } = req.body || {};
    if (!['page_view', 'share', 'like'].includes(eventType)) {
      return res.status(400).json({ error: 'Unsupported analytics event.' });
    }
    const safeTarget = String(target).slice(0, 160);
    const safeVisitorKey = String(visitorKey).slice(0, 100);
    const environment = getAnalyticsEnvironment();
    const publicTrafficEnvironment = 'live';
    getDb()
      .prepare(
        'INSERT INTO site_events (event_type, target, visitor_key, created_at, environment) VALUES (?, ?, ?, ?, ?)'
      )
      .run(eventType, safeTarget, safeVisitorKey, new Date().toISOString(), environment);
    return res.status(201).json({ recorded: true });
  });

  app.get('/api/analytics/summary', (_req, res) => {
    const db = getDb();
    const environment = getAnalyticsEnvironment();
    const pageViews = db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'page_view' AND environment = ?")
      .get(publicTrafficEnvironment)?.count || 0;
    const uniqueVisitors = db
      .prepare(
        "SELECT COUNT(DISTINCT COALESCE(NULLIF(visitor_key, ''), id)) AS count FROM site_events WHERE event_type = 'page_view' AND environment = ?"
      )
      .get(publicTrafficEnvironment)?.count || 0;
    const contentLikes = db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'like' AND environment = ?")
      .get(publicTrafficEnvironment)?.count || 0;
    const contentShares = db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'share' AND environment = ?")
      .get(publicTrafficEnvironment)?.count || 0;

    return res.json({
      pageViews,
      uniqueVisitors,
      contentLikes,
      contentShares,
      mode: environment,
    });
  });

  // ==========================================
  // USER REPORTS (HOROSCOPE, NUMEROLOGY, KUNDALI, NAKSHATRA)
  // ==========================================
  app.post('/api/reports', (req, res) => {
    const { reportType, fullName, dateOfBirth = '', gender = '', report, shareWithAdmin } =
      req.body || {};
    if (shareWithAdmin !== true) {
      return res.status(400).json({ error: 'Explicit report sharing consent is required.' });
    }
    if (
      !['numerology', 'horoscope', 'kundali', 'nakshatra'].includes(reportType) ||
      !String(fullName || '').trim() ||
      !report ||
      typeof report !== 'object'
    ) {
      return res
        .status(400)
        .json({ error: 'A report type, name, and report details are required.' });
    }
    const reportJson = JSON.stringify(report);
    if (reportJson.length > 100000) {
      return res.status(413).json({ error: 'Report is too large.' });
    }
    const result = getDb()
      .prepare(
        `INSERT INTO user_reports (report_type, full_name, date_of_birth, gender, report_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        String(reportType),
        String(fullName).trim().slice(0, 120),
        String(dateOfBirth).slice(0, 20),
        String(gender).slice(0, 40),
        reportJson,
        new Date().toISOString()
      );
    return res.status(201).json({ id: Number(result.lastInsertRowid), saved: true });
  });

  // ==========================================
  // ADMIN DASHBOARD (INCLUDES VIEWERS, LIKES, SHARES & REPORTS)
  // ==========================================
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const db = getDb();
    const analyticsEnvironment = getAnalyticsEnvironment();
    const publicTrafficEnvironment = 'live';

    const totalEnquiries = db.prepare('SELECT COUNT(*) AS count FROM enquiries').get()?.count || 0;
    const totalBookings = db.prepare('SELECT COUNT(*) AS count FROM bookings').get()?.count || 0;
    const paidBookings =
      db.prepare("SELECT COUNT(*) AS count FROM bookings WHERE payment_status = 'PAID'").get()
        ?.count || 0;
    const notificationsSent =
      db.prepare('SELECT COUNT(*) AS count FROM notification_logs').get()?.count || 0;
    const chatInteractions =
      db.prepare('SELECT COUNT(*) AS count FROM chat_sessions').get()?.count || 0;
    const pageViews =
      db.prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'page_view' AND environment = ?").get(publicTrafficEnvironment)
        ?.count || 0;
    const uniqueVisitors =
      db
        .prepare(
          "SELECT COUNT(DISTINCT COALESCE(NULLIF(visitor_key, ''), id)) AS count FROM site_events WHERE event_type = 'page_view' AND environment = ?"
        )
        .get(publicTrafficEnvironment)?.count || 0;
    const contentShares =
      db.prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'share' AND environment = ?").get(publicTrafficEnvironment)
        ?.count || 0;
    const contentLikes =
      db.prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'like' AND environment = ?").get(publicTrafficEnvironment)
        ?.count || 0;
    const totalStudents = db.prepare("SELECT COUNT(*) AS count FROM portal_users WHERE role = 'STUDENT'").get()?.count || 0;
    const dailyTraffic = db.prepare(`
      SELECT date(created_at) AS day,
             COUNT(*) AS pageViews,
             COUNT(DISTINCT COALESCE(NULLIF(visitor_key, ''), id)) AS visitors
      FROM site_events
      WHERE event_type = 'page_view' AND environment = ? AND date(created_at) >= date('now', '-6 days')
      GROUP BY date(created_at)
      ORDER BY day
    `).all(publicTrafficEnvironment);
    const topPages = db.prepare(`
      SELECT target AS path, COUNT(*) AS views
      FROM site_events WHERE event_type = 'page_view' AND environment = ?
      GROUP BY target ORDER BY views DESC LIMIT 6
    `).all(publicTrafficEnvironment);

    const enquiries = db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 100').all();
    const bookings = db.prepare('SELECT * FROM bookings ORDER BY id DESC LIMIT 100').all();
    const notifications = db
      .prepare('SELECT * FROM notification_logs ORDER BY id DESC LIMIT 100')
      .all();
    const chatSessions = db
      .prepare('SELECT * FROM chat_sessions ORDER BY id DESC LIMIT 100')
      .all();
    const reports = db.prepare('SELECT * FROM user_reports ORDER BY id DESC LIMIT 100').all();
    const settings = getSystemSettings();

    return res.json({
      stats: {
        totalEnquiries,
        totalBookings,
        paidBookings,
        notificationsSent,
        chatInteractions,
        pageViews,
        uniqueVisitors,
        contentShares,
        contentLikes,
        totalStudents,
      },
      enquiries,
      bookings,
      notifications,
      chatSessions,
      reports,
      analytics: { mode: analyticsEnvironment, dailyTraffic, topPages },
      settings,
    });
  });

  app.get('/api/admin/students', requireAdmin, (_req, res) => {
    const db = getDb();
    const students = db.prepare(`
      SELECT id, full_name AS fullName, email, phone, course_interest AS courseInterest,
             created_at AS createdAt
      FROM portal_users
      WHERE role = 'STUDENT'
      ORDER BY created_at DESC
    `).all();
    const enrollmentRows = db.prepare(`
      SELECT e.student_id AS studentId, e.course_name AS courseName,
             e.enrolled_at AS enrolledAt, e.amount_inr AS amountInr,
             p.module_key AS moduleKey, p.completed_at AS completedAt
      FROM student_course_enrollments e
      LEFT JOIN student_module_progress p
        ON p.student_id = e.student_id AND p.course_name = e.course_name
      ORDER BY e.enrolled_at DESC, p.completed_at
    `).all();
    const enrollmentsByStudent = new Map();
    for (const row of enrollmentRows) {
      if (!enrollmentsByStudent.has(row.studentId)) enrollmentsByStudent.set(row.studentId, new Map());
      const courses = enrollmentsByStudent.get(row.studentId);
      if (!courses.has(row.courseName)) {
        courses.set(row.courseName, {
          courseName: row.courseName,
          enrolledAt: row.enrolledAt,
          amountInr: Number(row.amountInr || 0),
          completedModules: [],
        });
      }
      if (row.moduleKey) courses.get(row.courseName).completedModules.push({
        key: row.moduleKey,
        completedAt: row.completedAt,
      });
    }
    return res.json({
      students: students.map((student) => ({
        ...student,
        enrollments: [...(enrollmentsByStudent.get(student.id)?.values() || [])].map((course) => ({
          ...course,
          totalModules: 4,
          progressPercent: Math.round((course.completedModules.length / 4) * 100),
        })),
      })),
    });
  });

  const studentModuleKeys = {
    'Numerology Basics': ['numerology-foundations', 'birth-number-life-path', 'personal-year-cycles', 'reading-practice'],
    'Advanced Numerology': ['compound-numbers', 'name-analysis-methods', 'timing-cycles', 'client-case-studies'],
    'Chaldean Numerology': ['chaldean-chart', 'name-vibration', 'compound-number-meanings', 'name-correction'],
    'Vedic Numerology': ['planetary-numbers', 'birth-date-reading', 'number-remedies', 'integrated-readings'],
    'Lo Shu Grid': ['build-lo-shu-grid', 'missing-repeated-numbers', 'grid-arrows-patterns', 'grid-reading-practice'],
  };

  app.get('/api/admin/student-content', requireAdmin, (_req, res) => {
    const rows = getDb().prepare('SELECT course_name AS courseName, module_key AS moduleKey, content_json AS contentJson, updated_at AS updatedAt FROM student_course_content ORDER BY course_name, module_key').all();
    return res.json({ overrides: rows.map((row) => ({ ...row, content: JSON.parse(row.contentJson) })) });
  });

  app.put('/api/admin/student-content', requireAdmin, (req, res) => {
    const courseName = String(req.body?.courseName || '');
    const moduleKey = String(req.body?.moduleKey || '');
    const content = req.body?.content;
    const allowedFields = ['title', 'lesson', 'activity', 'search'];
    if (!studentModuleKeys[courseName]?.includes(moduleKey) || !content || typeof content !== 'object') {
      return res.status(400).json({ error: 'Select a valid course module and provide its content.' });
    }
    const cleaned = {};
    for (const field of allowedFields) {
      if (typeof content[field] === 'string' && content[field].trim()) {
        cleaned[field] = content[field].trim().slice(0, field === 'lesson' || field === 'activity' ? 3000 : 240);
      }
    }
    if (!Object.keys(cleaned).length) return res.status(400).json({ error: 'Enter at least one content field to save.' });
    const db = getDb();
    const existing = db.prepare('SELECT content_json FROM student_course_content WHERE course_name = ? AND module_key = ?').get(courseName, moduleKey);
    let merged = {};
    if (existing) {
      try { merged = JSON.parse(existing.content_json); } catch { /* replace malformed legacy content */ }
    }
    const saved = { ...merged, ...cleaned };
    db.prepare(`INSERT INTO student_course_content (course_name, module_key, content_json, updated_at)
      VALUES (?, ?, ?, ?) ON CONFLICT(course_name, module_key) DO UPDATE SET content_json = excluded.content_json, updated_at = excluded.updated_at`)
      .run(courseName, moduleKey, JSON.stringify(saved), new Date().toISOString());
    return res.json({ saved: true, content: saved });
  });

  app.get('/api/students/content', (_req, res) => {
    const rows = getDb().prepare('SELECT course_name AS courseName, module_key AS moduleKey, content_json AS contentJson FROM student_course_content').all();
    const overrides = {};
    for (const row of rows) {
      try {
        overrides[`${row.courseName}:${row.moduleKey}`] = JSON.parse(row.contentJson);
      } catch { /* ignore malformed content and preserve the built-in lesson */ }
    }
    return res.json({ overrides });
  });

  app.get('/api/admin/announcements', requireAdmin, (_req, res) => {
    const announcements = getDb().prepare(`
      SELECT id, title, body, created_at AS createdAt
      FROM student_announcements ORDER BY id DESC LIMIT 100
    `).all();
    return res.json({ announcements });
  });

  app.post('/api/admin/announcements', requireAdmin, (req, res) => {
    const title = String(req.body?.title || '').trim();
    const body = String(req.body?.body || '').trim();
    if (title.length < 3 || title.length > 120 || body.length < 3 || body.length > 3000) {
      return res.status(400).json({ error: 'Enter an announcement title (3–120 characters) and message (3–3000 characters).' });
    }
    const createdAt = new Date().toISOString();
    const result = getDb().prepare('INSERT INTO student_announcements (title, body, created_at) VALUES (?, ?, ?)').run(title, body, createdAt);
    return res.status(201).json({ announcement: { id: Number(result.lastInsertRowid), title, body, createdAt } });
  });

  app.get('/api/admin/certificates', requireAdmin, (_req, res) => {
    const requests = getDb().prepare(`
      SELECT r.id, r.student_id AS studentId, u.full_name AS studentName,
             u.email, r.course_name AS courseName, r.status,
             r.certificate_code AS certificateCode, r.admin_note AS adminNote,
             r.requested_at AS requestedAt, r.reviewed_at AS reviewedAt
      FROM student_certificate_requests r
      JOIN portal_users u ON u.id = r.student_id
      ORDER BY CASE r.status WHEN 'PENDING' THEN 0 ELSE 1 END, r.requested_at DESC
    `).all();
    return res.json({ requests });
  });

  app.patch('/api/admin/certificates/:id', requireAdmin, (req, res) => {
    const requestId = Number(req.params.id);
    const status = String(req.body?.status || '').toUpperCase();
    const adminNote = String(req.body?.adminNote || '').trim().slice(0, 1000);
    if (!Number.isSafeInteger(requestId) || !['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ error: 'Choose approve or reject for a valid certificate request.' });
    }
    const db = getDb();
    const existing = db.prepare('SELECT id, status, certificate_code FROM student_certificate_requests WHERE id = ?').get(requestId);
    if (!existing) return res.status(404).json({ error: 'Certificate request not found.' });
    if (existing.status !== 'PENDING') return res.status(409).json({ error: 'This certificate request has already been reviewed.' });
    const certificateCode = status === 'APPROVED'
      ? `NN-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
      : null;
    db.prepare(`UPDATE student_certificate_requests
      SET status = ?, certificate_code = ?, admin_note = ?, reviewed_at = ? WHERE id = ?`)
      .run(status, certificateCode, adminNote || null, new Date().toISOString(), requestId);
    return res.json({ updated: true, status, certificateCode });
  });

  app.get('/api/students/announcements', requireStudent, (_req, res) => {
    const announcements = getDb().prepare(`
      SELECT id, title, body, created_at AS createdAt
      FROM student_announcements ORDER BY id DESC LIMIT 30
    `).all();
    return res.json({ announcements });
  });

  app.get('/api/students/certificate', requireStudent, (req, res) => {
    const courseName = String(req.query.course || '').trim();
    const db = getDb();
    const enrolled = db.prepare('SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?').get(req.student.id, courseName);
    if (!enrolled) return res.status(403).json({ error: 'You are not enrolled in this course.' });
    const certificate = db.prepare(`
      SELECT status, certificate_code AS certificateCode, admin_note AS adminNote,
             requested_at AS requestedAt, reviewed_at AS reviewedAt
      FROM student_certificate_requests WHERE student_id = ? AND course_name = ?
    `).get(req.student.id, courseName) || null;
    return res.json({ certificate });
  });

  app.post('/api/students/certificate-request', requireStudent, (req, res) => {
    const courseName = String(req.body?.courseName || '').trim();
    const allowedModules = studentModuleKeys[courseName];
    if (!allowedModules) return res.status(400).json({ error: 'Select one of your enrolled courses.' });
    const db = getDb();
    const enrolled = db.prepare('SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?').get(req.student.id, courseName);
    if (!enrolled) return res.status(403).json({ error: 'You are not enrolled in this course.' });
    const completed = db.prepare('SELECT module_key FROM student_module_progress WHERE student_id = ? AND course_name = ?').all(req.student.id, courseName).map((row) => row.module_key);
    if (!allowedModules.every((key) => completed.includes(key))) {
      return res.status(400).json({ error: 'Complete all course modules before requesting certificate review.' });
    }
    const existing = db.prepare('SELECT id, status FROM student_certificate_requests WHERE student_id = ? AND course_name = ?').get(req.student.id, courseName);
    if (existing?.status === 'APPROVED' || existing?.status === 'PENDING') {
      return res.json({ status: existing.status, alreadyRequested: true });
    }
    const requestedAt = new Date().toISOString();
    if (existing) {
      db.prepare(`UPDATE student_certificate_requests SET status = 'PENDING', certificate_code = NULL,
        admin_note = NULL, requested_at = ?, reviewed_at = NULL WHERE id = ?`).run(requestedAt, existing.id);
    } else {
      db.prepare(`INSERT INTO student_certificate_requests (student_id, course_name, status, requested_at)
        VALUES (?, ?, 'PENDING', ?)`).run(req.student.id, courseName, requestedAt);
    }
    return res.status(201).json({ status: 'PENDING', alreadyRequested: false });
  });

  // Remaining existing routes (gallery, reviews, numerology, otp, enquiries, payments, chat, students)
  const validGalleryCategories = ['Events', 'Consultations', 'Testimonials'];

  app.get('/api/students/courses', (_req, res) => {
    try {
      return res.json({ courses: getStudentCourseCatalog() });
    } catch (error) {
      console.error('Student course pricing config error:', error.message);
      return res.status(503).json({ error: 'Course pricing is temporarily unavailable.' });
    }
  });

  app.post('/api/students/course-order', async (req, res) => {
    const { fullName, email, phone, course } = req.body || {};
    const name = String(fullName || '').trim();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const mobile = String(phone || '').replace(/\D/g, '');
    let courseCatalog;
    try { courseCatalog = getStudentCourseCatalog(); }
    catch (error) { return res.status(503).json({ error: error.message }); }
    const selected = courseCatalog.find((item) => item.title === String(course || '').trim());
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || !/^\d{10}$/.test(mobile) || !selected) {
      return res.status(400).json({ error: 'Enter your name, valid email, 10-digit phone, and select a course.' });
    }
    if (getDb().prepare("SELECT id FROM portal_users WHERE email = ? AND role = 'STUDENT'").get(normalizedEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
    }

    const settings = getSystemSettings();
    const keyId = settings.RAZORPAY_KEY_ID;
    const secret = settings.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret || keyId.includes('Demo')) {
      return res.status(503).json({ error: 'Razorpay is not configured. Add Razorpay keys in Admin Settings to accept course payments.' });
    }
    if (selected.priceIsDraft && !keyId.startsWith('rzp_test_')) {
      return res.status(503).json({ error: 'Draft course prices can only be used with Razorpay test keys. Configure final prices before live checkout.' });
    }

    const receipt = `STU-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
    try {
      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: selected.priceInr * 100,
          currency: 'INR',
          receipt,
          notes: { purpose: 'student-course-enrollment', course: selected.title, email: normalizedEmail, phone: mobile },
        }),
      });
      const order = await response.json();
      if (!response.ok || !order.id) {
        return res.status(502).json({ error: order.error?.description || 'Could not start course checkout.' });
      }
      return res.status(201).json({ orderId: order.id, amount: selected.priceInr, currency: 'INR', razorpayKeyId: keyId, course: selected.title, priceIsDraft: selected.priceIsDraft });
    } catch {
      return res.status(502).json({ error: 'Could not connect to Razorpay to start checkout.' });
    }
  });

  app.get('/api/students/enrollments', requireStudent, (_req, res) => {
    const rows = getDb().prepare(`
      SELECT course_name AS courseName, enrolled_at AS enrolledAt,
        amount_inr AS amountInr
      FROM student_course_enrollments
      WHERE student_id = ?
      ORDER BY enrolled_at, course_name
    `).all(_req.student.id);
    return res.json({ enrollments: rows });
  });

  app.post('/api/students/active-course', requireStudent, (req, res) => {
    const courseName = String(req.body?.course || '').trim();
    const db = getDb();
    const enrollment = db.prepare(`
      SELECT course_name FROM student_course_enrollments
      WHERE student_id = ? AND course_name = ?
    `).get(req.student.id, courseName);
    if (!enrollment) return res.status(403).json({ error: 'You are not enrolled in this course yet.' });
    db.prepare('UPDATE portal_users SET course_interest = ? WHERE id = ?')
      .run(courseName, req.student.id);
    return res.json({ course: courseName });
  });

  app.post('/api/students/additional-course-order', requireStudent, async (req, res) => {
    const courseName = String(req.body?.course || '').trim();
    let catalog;
    try { catalog = getStudentCourseCatalog(); }
    catch (error) { return res.status(503).json({ error: error.message }); }
    const selected = catalog.find((item) => item.title === courseName);
    if (!selected) return res.status(400).json({ error: 'Select a valid course.' });

    const db = getDb();
    if (db.prepare('SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?')
      .get(req.student.id, courseName)) {
      return res.status(409).json({ error: 'You already have access to this course.' });
    }
    const settings = getSystemSettings();
    const keyId = settings.RAZORPAY_KEY_ID;
    const secret = settings.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret || keyId.includes('Demo')) {
      return res.status(503).json({ error: 'Razorpay is not configured. Add Razorpay keys in Admin Settings to purchase another course.' });
    }
    if (selected.priceIsDraft && !keyId.startsWith('rzp_test_')) {
      return res.status(503).json({ error: 'Draft course prices can only be used with Razorpay test keys. Configure final prices before live checkout.' });
    }

    const receipt = `STU-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
    try {
      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: selected.priceInr * 100,
          currency: 'INR',
          receipt,
          notes: {
            purpose: 'student-additional-course',
            course: selected.title,
            studentId: String(req.student.id),
            email: req.student.email,
            phone: String(req.student.phone || '').replace(/\D/g, ''),
          },
        }),
      });
      const order = await response.json();
      if (!response.ok || !order.id) {
        return res.status(502).json({ error: order.error?.description || 'Could not start course checkout.' });
      }
      return res.status(201).json({
        orderId: order.id,
        amount: selected.priceInr,
        currency: 'INR',
        razorpayKeyId: keyId,
        course: selected.title,
        priceIsDraft: selected.priceIsDraft,
      });
    } catch {
      return res.status(502).json({ error: 'Could not connect to Razorpay to start checkout.' });
    }
  });

  app.post('/api/students/additional-course-payment/verify', requireStudent, async (req, res) => {
    const courseName = String(req.body?.course || '').trim();
    const { orderId, paymentId, signature } = req.body || {};
    const db = getDb();
    if (!STUDENT_COURSE_CATALOG[courseName]) return res.status(400).json({ error: 'Select a valid course.' });
    if (!orderId || !paymentId || !signature) return res.status(400).json({ error: 'Payment verification details are missing.' });
    if (db.prepare('SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?')
      .get(req.student.id, courseName)) {
      return res.status(409).json({ error: 'You already have access to this course.' });
    }

    const settings = getSystemSettings();
    const keyId = settings.RAZORPAY_KEY_ID;
    const secret = settings.RAZORPAY_KEY_SECRET;
    const expectedSignature = crypto.createHmac('sha256', secret || '')
      .update(`${orderId}|${paymentId}`).digest();
    const suppliedSignature = Buffer.from(String(signature), 'hex');
    if (!secret || suppliedSignature.length !== expectedSignature.length || !crypto.timingSafeEqual(suppliedSignature, expectedSignature)) {
      return res.status(400).json({ error: 'Course payment signature verification failed.' });
    }

    try {
      const auth = `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}`;
      const [paymentResponse, orderResponse] = await Promise.all([
        fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: auth } }),
        fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, { headers: { Authorization: auth } }),
      ]);
      const [payment, order] = await Promise.all([paymentResponse.json(), orderResponse.json()]);
      const selected = getStudentCourseCatalog().find((item) => item.title === courseName);
      const mobile = String(req.student.phone || '').replace(/\D/g, '');
      if (!paymentResponse.ok || !orderResponse.ok || payment.status !== 'captured' ||
        payment.order_id !== orderId || order.id !== orderId ||
        order.amount !== selected.priceInr * 100 || payment.amount !== order.amount ||
        payment.currency !== 'INR' || order.notes?.purpose !== 'student-additional-course' ||
        order.notes?.course !== courseName || order.notes?.studentId !== String(req.student.id) ||
        order.notes?.email !== req.student.email || order.notes?.phone !== mobile) {
        return res.status(400).json({ error: 'Payment is not captured for this course and student.' });
      }

      const now = new Date().toISOString();
      db.exec('BEGIN IMMEDIATE');
      try {
        db.prepare(`INSERT INTO student_course_enrollments
          (student_id, course_name, enrolled_at, payment_id, order_id, amount_inr)
          VALUES (?, ?, ?, ?, ?, ?)`)
          .run(req.student.id, courseName, now, paymentId, orderId, selected.priceInr);
        db.prepare('UPDATE portal_users SET course_interest = ? WHERE id = ?')
          .run(courseName, req.student.id);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        if (String(error.message).includes('UNIQUE constraint failed')) {
          return res.status(409).json({ error: 'This course or payment has already been applied to the account.' });
        }
        throw error;
      }
      return res.status(201).json({
        success: true,
        course: courseName,
        amountInr: selected.priceInr,
        student: { ...req.student, course_interest: courseName },
      });
    } catch (error) {
      console.error('Additional course payment verification failed:', error);
      return res.status(502).json({ error: 'Could not verify course payment. Please contact support before retrying checkout.' });
    }
  });

  app.post('/api/students/course-payment/verify', async (req, res) => {
    const { fullName, email, phone, course, password, confirmPassword, orderId, paymentId, signature } = req.body || {};
    const name = String(fullName || '').trim();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const mobile = String(phone || '').replace(/\D/g, '');
    const selectedCourse = String(course || '').trim();
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || !/^\d{10}$/.test(mobile) || !STUDENT_COURSE_CATALOG[selectedCourse]) {
      return res.status(400).json({ error: 'Student registration details are incomplete.' });
    }
    if (typeof password !== 'string' || password.length < 8 || password !== confirmPassword) {
      return res.status(400).json({ error: 'Enter matching passwords with at least 8 characters.' });
    }
    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ error: 'Payment verification details are missing.' });
    }
    const settings = getSystemSettings();
    const keyId = settings.RAZORPAY_KEY_ID;
    const secret = settings.RAZORPAY_KEY_SECRET;
    const expectedSignature = crypto.createHmac('sha256', secret || '').update(`${orderId}|${paymentId}`).digest();
    const suppliedSignature = Buffer.from(String(signature), 'hex');
    if (!secret || suppliedSignature.length !== expectedSignature.length || !crypto.timingSafeEqual(suppliedSignature, expectedSignature)) {
      return res.status(400).json({ error: 'Course payment signature verification failed.' });
    }

    try {
      const auth = `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}`;
      const [paymentResponse, orderResponse] = await Promise.all([
        fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: auth } }),
        fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, { headers: { Authorization: auth } }),
      ]);
      const [payment, order] = await Promise.all([paymentResponse.json(), orderResponse.json()]);
      const catalog = getStudentCourseCatalog();
      const courseRecord = catalog.find((item) => item.title === selectedCourse);
      if (!paymentResponse.ok || !orderResponse.ok || payment.status !== 'captured' || payment.order_id !== orderId || order.id !== orderId || order.amount !== courseRecord.priceInr * 100 || payment.amount !== order.amount || payment.currency !== 'INR' || order.notes?.purpose !== 'student-course-enrollment' || order.notes?.course !== selectedCourse || order.notes?.email !== normalizedEmail || order.notes?.phone !== mobile) {
        return res.status(400).json({ error: 'Payment is not captured for this course and student.' });
      }

      const db = getDb();
      db.exec('BEGIN IMMEDIATE');
      try {
        if (db.prepare("SELECT id FROM portal_users WHERE email = ? AND role = 'STUDENT'").get(normalizedEmail)) {
          db.exec('ROLLBACK');
          return res.status(409).json({ error: 'Payment was received, but this email already has an account. Please log in or contact support.' });
        }
        const now = new Date().toISOString();
        const result = db.prepare(`INSERT INTO portal_users
          (full_name, email, phone, password_hash, role, created_at, email_verified, course_interest)
          VALUES (?, ?, ?, ?, 'STUDENT', ?, 1, ?)`)
          .run(name, normalizedEmail, mobile, hashStudentPassword(password), now, selectedCourse);
        const studentId = Number(result.lastInsertRowid);
        db.prepare('INSERT OR IGNORE INTO student_profiles (user_id) VALUES (?)').run(studentId);
        db.prepare(`INSERT INTO student_course_enrollments
          (student_id, course_name, enrolled_at, payment_id, order_id, amount_inr)
          VALUES (?, ?, ?, ?, ?, ?)`)
          .run(studentId, selectedCourse, now, paymentId, orderId, order.amount / 100);
        const token = createStudentToken(studentId);
        db.exec('COMMIT');
        return res.status(201).json({
          success: true,
          token,
          student: { id: studentId, full_name: name, email: normalizedEmail, phone: mobile, course_interest: selectedCourse, role: 'STUDENT' },
          payment: { course: selectedCourse, amountInr: order.amount / 100, paymentId },
        });
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    } catch (error) {
      console.error('Course payment verification failed:', error);
      return res.status(502).json({ error: 'Could not verify the course payment. Please contact support before retrying checkout.' });
    }
  });

  app.post('/api/students/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) {
      return res.status(400).json({ error: 'Enter your email and password.' });
    }

    const student = getDb()
      .prepare(
        `SELECT id, full_name, email, phone, course_interest, role,
                password_hash, email_verified
         FROM portal_users
         WHERE email = ? AND role = 'STUDENT'`
      )
      .get(email);

    if (!student || !verifyStudentPassword(password, student.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    try {
      const token = createStudentToken(Number(student.id));
      return res.json({
        token,
        student: {
          id: Number(student.id),
          full_name: student.full_name,
          email: student.email,
          phone: student.phone,
          course_interest: student.course_interest,
          role: student.role,
        },
      });
    } catch (error) {
      console.error('Student login session error:', error);
      return res.status(503).json({ error: 'Student login is temporarily unavailable.' });
    }
  });

  app.get('/api/students/progress', requireStudent, (req, res) => {
    const courseName = String(req.query.course || req.student.course_interest || '').trim();
    const enrolled = getDb().prepare(`
      SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?
    `).get(req.student.id, courseName);
    if (!enrolled) return res.status(403).json({ error: 'You are not enrolled in this course.' });
    const rows = getDb().prepare(
      'SELECT module_key FROM student_module_progress WHERE student_id = ? AND course_name = ? ORDER BY completed_at'
    ).all(req.student.id, courseName);
    return res.json({ completedModules: rows.map((row) => row.module_key) });
  });

  app.post('/api/students/progress', requireStudent, (req, res) => {
    const courseName = String(req.body?.courseName || req.student.course_interest || '').trim();
    const allowedModules = {
      'Numerology Basics': ['numerology-foundations', 'birth-number-life-path', 'personal-year-cycles', 'reading-practice'],
      'Advanced Numerology': ['compound-numbers', 'name-analysis-methods', 'timing-cycles', 'client-case-studies'],
      'Chaldean Numerology': ['chaldean-chart', 'name-vibration', 'compound-number-meanings', 'name-correction'],
      'Vedic Numerology': ['planetary-numbers', 'birth-date-reading', 'number-remedies', 'integrated-readings'],
      'Lo Shu Grid': ['build-lo-shu-grid', 'missing-repeated-numbers', 'grid-arrows-patterns', 'grid-reading-practice'],
    };
    const moduleKey = String(req.body?.moduleKey || '');
    if (!allowedModules[courseName]?.includes(moduleKey) || typeof req.body?.completed !== 'boolean') {
      return res.status(400).json({ error: 'This module progress update is invalid.' });
    }
    const db = getDb();
    if (!db.prepare(`SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?`)
      .get(req.student.id, courseName)) {
      return res.status(403).json({ error: 'You are not enrolled in this course.' });
    }
    if (req.body.completed) {
      db.prepare(`INSERT OR REPLACE INTO student_module_progress
        (student_id, course_name, module_key, completed_at) VALUES (?, ?, ?, ?)`)
        .run(req.student.id, courseName, moduleKey, new Date().toISOString());
    } else {
      db.prepare('DELETE FROM student_module_progress WHERE student_id = ? AND course_name = ? AND module_key = ?')
        .run(req.student.id, courseName, moduleKey);
    }
    return res.json({ saved: true });
  });

  app.get('/api/admin/gallery', requireAdmin, (_req, res) => {
    const gallery = getDb()
      .prepare(
        `SELECT id, title, category, caption, image_url AS imageUrl, created_at AS createdAt
         FROM gallery_media ORDER BY id DESC`
      )
      .all();
    res.json({ gallery });
  });

  app.post(
    '/api/admin/gallery',
    requireAdmin,
    (req, res, next) => {
      galleryUpload.single('image')(req, res, (error) => {
        if (error) {
          return res.status(400).json({ error: error.message || 'Image upload failed.' });
        }
        next();
      });
    },
    (req, res) => {
      const { title, category, caption = '' } = req.body;
      if (!req.file) {
        return res.status(400).json({ error: 'Please select an image.' });
      }
      if (!title?.trim() || !validGalleryCategories.includes(category)) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: 'Please provide a title and valid category.' });
      }
      const imageUrl = `/uploads/gallery/${req.file.filename}`;
      const createdAt = new Date().toISOString();
      const result = getDb()
        .prepare(
          `INSERT INTO gallery_media (title, category, caption, image_url, created_at)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(title.trim(), category, String(caption).trim(), imageUrl, createdAt);

      return res.status(201).json({
        success: true,
        id: Number(result.lastInsertRowid),
        imageUrl,
      });
    }
  );

  app.get('/api/reviews', (_req, res) => {
    const rows = getDb()
      .prepare('SELECT * FROM reviews WHERE status = ? AND is_demo = 0 ORDER BY id DESC')
      .all('APPROVED');
    res.json({ reviews: rows });
  });

  app.post('/api/reviews', (req, res) => {
    const { authorName, serviceTitle, rating = 5, comment, location = 'Bengaluru' } = req.body || {};
    if (!authorName || !comment) {
      return res.status(400).json({ error: 'Author name and review comment are required.' });
    }
    const now = new Date().toISOString();
    const info = getDb()
      .prepare(
        `INSERT INTO reviews (author_name, service_title, rating, comment, location, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'APPROVED', ?)`
      )
      .run(
        authorName.trim(),
        (serviceTitle || 'General Consultation').trim(),
        Math.min(5, Math.max(1, Number(rating))),
        comment.trim(),
        location.trim(),
        now
      );
    res.status(201).json({ id: Number(info.lastInsertRowid), success: true });
  });

  app.post('/api/numerology/calculate', (req, res) => {
    try {
      const { fullName, dob, focusArea } = req.body || {};
      const result = analyzeNumerologyProfile({ fullName, dob, focusArea });
      return res.json({ result });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/otp/send', async (req, res) => {
    const { phone } = req.body || {};
    const cleaned = String(phone || '').replace(/[^\d+]/g, '');
    if (cleaned.length < 8) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = Date.now() + 5 * 60 * 1000;
    const now = new Date().toISOString();
    getDb()
      .prepare(
        'INSERT INTO otp_codes (phone, code, expires_at, verified, created_at) VALUES (?, ?, ?, 0, ?)'
      )
      .run(cleaned, code, expiresAt, now);

    const smsResult = await sendRealSms({
      to: cleaned,
      message: `Your Nagaika, Nakuli, Nakshatra Numerology verification code is: ${code}. Valid for 5 minutes.`,
    });

    return res.json({
      message: 'Verification OTP generated.',
      phone: cleaned,
      expiresInSeconds: 300,
      deliveryMode: smsResult.mode,
      demoOtp: code,
    });
  });

  app.post('/api/otp/verify', (req, res) => {
    const { phone, code } = req.body || {};
    const cleaned = String(phone || '').replace(/[^\d+]/g, '');
    const otpInput = String(code || '').trim();
    if (!cleaned || otpInput.length !== 6) {
      return res.status(400).json({ error: 'Phone number and 6-digit OTP are required.' });
    }
    const db = getDb();
    const record = db
      .prepare('SELECT * FROM otp_codes WHERE phone = ? ORDER BY id DESC LIMIT 1')
      .get(cleaned);
    if (!record) {
      return res.status(404).json({ error: 'No OTP requested for this phone number.' });
    }
    if (Date.now() > record.expires_at) {
      return res.status(400).json({ error: 'OTP has expired. Please request a new code.' });
    }
    if (record.code !== otpInput) {
      return res.status(400).json({ error: 'Invalid OTP code. Please try again.' });
    }
    db.prepare('UPDATE otp_codes SET verified = 1 WHERE id = ?').run(record.id);
    return res.json({ verified: true, phone: cleaned });
  });

  app.post('/api/enquiries', async (req, res) => {
    const {
      fullName,
      email,
      phone,
      otpVerified = false,
      serviceCategory,
      clientType = 'B2C',
      dob = '',
      queryMessage,
    } = req.body || {};
    if (!fullName || String(fullName).trim().length < 2) {
      return res.status(400).json({ error: 'Full Name is required.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
      return res.status(400).json({ error: 'A valid Email Address is required.' });
    }
    if (!phone || String(phone).replace(/\D/g, '').length < 8) {
      return res.status(400).json({ error: 'A valid Phone Number is required.' });
    }
    if (!serviceCategory) {
      return res.status(400).json({ error: 'Please select a Service Category.' });
    }
    if (!queryMessage || String(queryMessage).trim().length < 5) {
      return res.status(400).json({ error: 'Please include your query message (min 5 chars).' });
    }
    const db = getDb();
    const now = new Date().toISOString();
    const info = db
      .prepare(
        `INSERT INTO enquiries
         (full_name, email, phone, otp_verified, service_category, client_type, dob, query_message, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'NEW', ?)`
      )
      .run(
        String(fullName).trim(),
        String(email).trim(),
        String(phone).trim(),
        otpVerified ? 1 : 0,
        String(serviceCategory).trim(),
        String(clientType).trim(),
        String(dob || '').trim(),
        String(queryMessage).trim(),
        now
      );

    const enquiryId = Number(info.lastInsertRowid);
    const notifications = await dispatchAdminNotifications({
      relatedType: 'ENQUIRY',
      relatedId: enquiryId,
      subject: `New ${clientType} Enquiry: ${serviceCategory}`,
      summary: `${fullName} (${phone}, ${email}) enquired about ${serviceCategory}. Query: "${queryMessage}"`,
      clientEmail: email,
      clientPhone: phone,
      clientName: fullName,
    });

    return res.status(201).json({
      enquiry: {
        id: enquiryId,
        fullName,
        email,
        phone,
        otpVerified: Boolean(otpVerified),
        serviceCategory,
        clientType,
        status: 'NEW',
        createdAt: now,
      },
      notifications,
    });
  });

  app.post('/api/payments/create-order', async (req, res) => {
    const {
      fullName,
      email,
      phone,
      dob = '',
      serviceId,
      clientType = 'B2C',
      slotDate,
      slotTime,
      gateway = 'razorpay',
      notes = '',
    } = req.body || {};

    if (!fullName || !email || !phone || !serviceId || !slotDate || !slotTime) {
      return res.status(400).json({
        error: 'Name, email, phone, service, date, and time slot are required.',
      });
    }

    const service = SERVICES.find((s) => s.id === serviceId);
    if (!service) {
      return res.status(404).json({ error: 'Selected consultation service was not found.' });
    }

    const normalizedGateway = String(gateway).toLowerCase();
    if (!['razorpay', 'hardship_waiver'].includes(normalizedGateway)) {
      return res.status(400).json({
        error: 'Only Razorpay and the free hardship waiver are currently available.',
      });
    }

    const isFree = service.priceInr === 0 || normalizedGateway === 'hardship_waiver';
    const currency = 'INR';
    const amount = isFree ? 0 : service.priceInr;
    const referenceCode = `NNN-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    let orderId = isFree ? `WAIVER-${crypto.randomBytes(4).toString('hex').toUpperCase()}` : '';
    let razorpayKeyId;

    if (!isFree) {
      const settings = getSystemSettings();
      razorpayKeyId = settings.RAZORPAY_KEY_ID;
      const razorpaySecret = settings.RAZORPAY_KEY_SECRET;
      if (!razorpayKeyId || !razorpaySecret || razorpayKeyId.includes('Demo')) {
        return res.status(503).json({
          error: 'Razorpay is not configured. Add live Razorpay keys in Admin Settings.',
        });
      }
      try {
        const response = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString('base64')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: Math.round(amount * 100),
            currency,
            receipt: referenceCode,
            notes: { customer: String(fullName).trim(), service: service.title },
          }),
        });
        const result = await response.json();
        if (!response.ok || !result.id) {
          return res.status(502).json({
            error: result.error?.description || 'Razorpay could not create the payment order.',
          });
        }
        orderId = result.id;
      } catch {
        return res.status(502).json({ error: 'Could not connect to Razorpay. Please try again.' });
      }
    }

    const paymentStatus = isFree ? 'WAIVED_CONFIRMED' : 'ORDER_CREATED';
    const now = new Date().toISOString();

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO bookings
         (reference_code, full_name, email, phone, dob, service_id, service_title, client_type,
          slot_date, slot_time, amount, currency, payment_gateway, payment_status, payment_order_id, payment_txn_id, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        referenceCode,
        String(fullName).trim(),
        String(email).trim(),
        String(phone).trim(),
        String(dob || '').trim(),
        service.id,
        service.title,
        String(clientType),
        String(slotDate),
        String(slotTime),
        amount,
        currency,
        isFree ? 'hardship_waiver' : normalizedGateway,
        paymentStatus,
        orderId,
        isFree ? `FREE-${referenceCode}` : null,
        String(notes || '').trim(),
        now
      );

    const bookingId = Number(result.lastInsertRowid);

    let notifications = null;
    if (isFree) {
      notifications = await dispatchAdminNotifications({
        relatedType: 'BOOKING',
        relatedId: bookingId,
        subject: `Compassion Consultation Confirmed: ${referenceCode}`,
        summary: `${fullName} reserved a Free Compassion Session for "${service.title}" on ${slotDate} at ${slotTime}.`,
        clientEmail: email,
        clientPhone: phone,
        clientName: fullName,
      });
    }

    return res.status(201).json({
      booking: {
        id: bookingId,
        referenceCode,
        serviceTitle: service.title,
        slotDate,
        slotTime,
        amount,
        currency,
        gateway: isFree ? 'hardship_waiver' : normalizedGateway,
        orderId,
        paymentStatus,
        razorpayKeyId: normalizedGateway === 'razorpay' ? razorpayKeyId : undefined,
      },
      notifications,
    });
  });

  app.post('/api/payments/verify', async (req, res) => {
    const { orderId, paymentId, signature, simulatedMethod = 'Razorpay' } = req.body || {};
    if (!orderId) {
      return res.status(400).json({ error: 'Order ID is required.' });
    }

    const db = getDb();
    const booking = db
      .prepare('SELECT * FROM bookings WHERE payment_order_id = ?')
      .get(String(orderId));

    if (!booking) {
      return res.status(404).json({ error: 'Booking order not found.' });
    }

    if (booking.payment_gateway !== 'razorpay') {
      return res.status(400).json({ error: 'This payment gateway cannot be verified here.' });
    }
    if (!paymentId || !signature) {
      return res.status(400).json({ error: 'Razorpay payment verification details are required.' });
    }

    const secret = getSystemSettings().RAZORPAY_KEY_SECRET;
    const expectedSignature = crypto
      .createHmac('sha256', secret || '')
      .update(`${booking.payment_order_id}|${paymentId}`)
      .digest('hex');
    const supplied = Buffer.from(String(signature));
    const expected = Buffer.from(expectedSignature);

    if (
      !secret ||
      supplied.length !== expected.length ||
      !crypto.timingSafeEqual(supplied, expected)
    ) {
      return res.status(400).json({ error: 'Razorpay signature verification failed.' });
    }

    try {
      const paymentResponse = await fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
        {
          headers: {
            Authorization: `Basic ${Buffer.from(`${getSystemSettings().RAZORPAY_KEY_ID}:${secret}`).toString('base64')}`,
          },
        }
      );
      const payment = await paymentResponse.json();
      if (
        !paymentResponse.ok ||
        payment.status !== 'captured' ||
        payment.order_id !== booking.payment_order_id ||
        payment.amount !== Math.round(booking.amount * 100) ||
        payment.currency !== booking.currency
      ) {
        return res.status(400).json({
          error: 'Razorpay has not confirmed a captured payment for this booking.',
        });
      }
    } catch {
      return res.status(502).json({ error: 'Could not verify payment status with Razorpay.' });
    }

    const txnId = String(paymentId);
    db.prepare('UPDATE bookings SET payment_status = ?, payment_txn_id = ? WHERE id = ?').run(
      'PAID',
      txnId,
      booking.id
    );

    const notifications = await dispatchAdminNotifications({
      relatedType: 'BOOKING',
      relatedId: booking.id,
      subject: `Booking Confirmed (${booking.currency} ${booking.amount}): ${booking.reference_code}`,
      summary: `${booking.full_name} confirmed consultation for "${booking.service_title}" on ${booking.slot_date} at ${booking.slot_time}. Payment: ${booking.currency} ${booking.amount} via ${booking.payment_gateway} (${simulatedMethod}). Txn: ${txnId}`,
      clientEmail: booking.email,
      clientPhone: booking.phone,
      clientName: booking.full_name,
    });

    return res.json({
      verified: true,
      receipt: {
        referenceCode: booking.reference_code,
        orderId: booking.payment_order_id,
        transactionId: txnId,
        gateway: booking.payment_gateway,
        method: simulatedMethod,
        amount: booking.amount,
        currency: booking.currency,
        serviceTitle: booking.service_title,
        slotDate: booking.slot_date,
        slotTime: booking.slot_time,
        customerName: booking.full_name,
        customerEmail: booking.email,
        paidAt: new Date().toISOString(),
      },
      notifications,
    });
  });

  app.post('/api/chat/session', async (req, res) => {
    const {
      fullName = '',
      gender = '',
      challenge = '',
      solution = '',
      serviceArea = '',
      selectedSlot = '',
      question = '',
    } = req.body || {};
    const db = getDb();
    const now = new Date().toISOString();
    const info = db
      .prepare(
        'INSERT INTO chat_sessions (full_name, gender, challenge, solution, service_area, selected_slot, question, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        String(fullName).trim(),
        String(gender).trim(),
        challenge,
        solution,
        serviceArea,
        selectedSlot,
        String(question).trim(),
        now
      );

    let notifications = null;
    if (String(question).trim()) {
      const userLabel = [String(fullName).trim(), String(gender).trim()]
        .filter(Boolean)
        .join(', ');
      notifications = await dispatchAdminNotifications({
        relatedType: 'CHAT_QUESTION',
        relatedId: Number(info.lastInsertRowid),
        subject: 'New question from BOOT Chat',
        summary: `A visitor${userLabel ? ` (${userLabel})` : ''} asked: ${String(question).trim()} (Topic: ${serviceArea || challenge || 'General'})`,
      });
    }

    return res.status(201).json({
      id: Number(info.lastInsertRowid),
      fullName: String(fullName).trim(),
      gender: String(gender).trim(),
      challenge,
      solution,
      serviceArea,
      selectedSlot,
      question: String(question).trim(),
      createdAt: now,
      notifications,
    });
  });

  app.post('/api/students/register', (_req, res) => {
    return res.status(410).json({
      error: 'Student accounts are created after successful course payment. Start from course checkout.',
    });
  });

  app.get('/api/students/verify', (req, res) => {
    const token = String(req.query.token || '');
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).send('Invalid verification link.');
    }

    const db = getDb();
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const record = db
      .prepare(
        `SELECT user_id, expires_at
         FROM student_email_verifications
         WHERE token_hash = ?`
      )
      .get(tokenHash);

    if (!record) {
      return res.status(400).send('This verification link is invalid or has already been used.');
    }

    if (Date.now() > record.expires_at) {
      db.prepare('DELETE FROM student_email_verifications WHERE user_id = ?').run(record.user_id);
      return res.status(400).send('This verification link has expired. Please contact support.');
    }

    db.prepare(
      `UPDATE portal_users
       SET email_verified = 1
       WHERE id = ? AND role = 'STUDENT'`
    ).run(record.user_id);

    db.prepare('DELETE FROM student_email_verifications WHERE user_id = ?').run(record.user_id);

    return res.send(`
      <div style="font-family:Arial;text-align:center;padding:50px;background:#080D18;color:white;min-height:80vh">
        <h1 style="color:#E6C76B">Email Verified Successfully!</h1>
        <p>Your Nagika Student Portal account is now verified.</p>
        <a href="${CLIENT_URL}/student-login"
           style="display:inline-block;margin-top:16px;background:#E6C76B;color:#080D18;padding:12px 20px;text-decoration:none;border-radius:8px;font-weight:bold">
          Go to Student Login
        </a>
      </div>
    `);
  });

  app.post('/api/students/resend-verification', async (req, res) => {
    const normalizedEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Enter a valid email address.' });
    }

    const db = getDb();
    const student = db
      .prepare(
        `SELECT id, full_name, email, email_verified
         FROM portal_users WHERE email = ? AND role = 'STUDENT'`
      )
      .get(normalizedEmail);
    const genericMessage = 'If your account needs verification, a new link has been sent.';
    if (!student || student.email_verified) {
      return res.json({ success: true, message: genericMessage });
    }

    const previous = db
      .prepare(
        `SELECT token_hash, expires_at, created_at
         FROM student_email_verifications WHERE user_id = ?`
      )
      .get(student.id);
    if (previous && Date.now() - Date.parse(previous.created_at) < 60_000) {
      return res.status(429).json({ error: 'Please wait one minute before requesting another link.' });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const now = new Date().toISOString();
    db.prepare(
      `INSERT OR REPLACE INTO student_email_verifications
        (user_id, token_hash, expires_at, created_at)
       VALUES (?, ?, ?, ?)`
    ).run(student.id, tokenHash, Date.now() + 30 * 60 * 1000, now);

    const apiBase = (
      process.env.PUBLIC_API_URL ||
      process.env.RENDER_EXTERNAL_URL ||
      CLIENT_URL
    ).replace(/\/$/, '');
    const verificationLink = `${apiBase}/api/students/verify?token=${encodeURIComponent(rawToken)}`;

    try {
      const emailResult = await sendRealEmail({
        to: student.email,
        subject: 'Verify your Nagika Student Portal account',
        text: `Hello ${student.full_name}, verify your student account using this link: ${verificationLink}. This link expires in 30 minutes.`,
        html: `<p>Hello ${student.full_name},</p><p>Verify your student account using the link below. It expires in 30 minutes.</p><p><a href="${verificationLink}">Verify Student Account</a></p>`,
      });
      if (!emailResult.sent) throw new Error(emailResult.error || 'Email provider could not send the message.');
    } catch (error) {
      if (previous) {
        db.prepare(
          `INSERT OR REPLACE INTO student_email_verifications
            (user_id, token_hash, expires_at, created_at)
           VALUES (?, ?, ?, ?)`
        ).run(student.id, previous.token_hash, previous.expires_at, previous.created_at);
      } else {
        db.prepare('DELETE FROM student_email_verifications WHERE user_id = ?').run(student.id);
      }
      console.error('Student verification resend failed:', error);
      return res.status(503).json({
        error: 'We could not send the verification email. Please try again later.',
      });
    }

    return res.json({
      success: true,
      message: 'Verification email sent. Check your inbox and spam folder.',
    });
  });
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}
