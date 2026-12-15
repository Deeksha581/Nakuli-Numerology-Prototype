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
const CLIENT_URL = (
  process.env.CLIENT_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  'http://localhost:5173'
).replace(/\/$/, '');
const MEMBERSHIP_PRICE_INR = 20;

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
  const secret = process.env.SESSION_SECRET;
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
    const secret = process.env.SESSION_SECRET;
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
       WHERE id = ? AND role = 'STUDENT' AND email_verified = 1`
    )
    .get(session.sub);

  if (!student) {
    return res.status(401).json({
      error: 'Student account not found or not verified.',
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
  registerAdminAndVisitorRoutes(app, getDb);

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
// ... all your existing middleware and app.get / app.post / app.use routes above ...

app.get('/api/visitor-queries', (req, res) => {
  const queries = readVisitorQueries();
  res.json({ queries });
});

app.post('/api/visitor-queries', (req, res) => {
  const { id, author, topic, comment, createdAt } = req.body || {};
  const cleanComment = String(comment || '')
    .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[Aadhaar Redacted]')
    .trim();

  if (!cleanComment) {
    return res.status(400).json({ error: 'Comment text is required.' });
  }

  const newEntry = {
    id: String(id || `q-${Date.now()}`),
    author: String(author || 'Visitor').trim() || 'Visitor',
    topic: String(topic || 'General Question').trim() || 'General Question',
    comment: cleanComment,
    createdAt: String(createdAt || 'Just now'),
  };

  const current = readVisitorQueries();
  const updated = [newEntry, ...current];
  writeVisitorQueries(updated);

  return res.status(201).json({ query: newEntry, queries: updated });
});

app.patch('/api/visitor-queries/:id/reply', (req, res) => {
  const { id } = req.params;
  const replyText = String(req.body?.adminReply || '').trim();
  const repliedAt = String(req.body?.repliedAt || 'Admin').trim() || 'Admin';

  if (!replyText) {
    return res.status(400).json({ error: 'Admin reply text is required.' });
  }

  const current = readVisitorQueries();
  let matched = null;

  const updated = current.map((item) => {
    if (item.id === id) {
      matched = {
        ...item,
        adminReply: replyText,
        repliedAt,
      };
      return matched;
    }
    return item;
  });

  if (!matched) {
    return res.status(404).json({ error: 'Visitor query not found.' });
  }

  writeVisitorQueries(updated);
  return res.json({ query: matched, queries: updated });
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
    getDb()
      .prepare(
        'INSERT INTO site_events (event_type, target, visitor_key, created_at) VALUES (?, ?, ?, ?)'
      )
      .run(eventType, safeTarget, safeVisitorKey, new Date().toISOString());
    return res.status(201).json({ recorded: true });
  });

  app.get('/api/analytics/summary', (_req, res) => {
    const db = getDb();
    const pageViews = db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'page_view'")
      .get()?.count || 0;
    const uniqueVisitors = db
      .prepare(
        "SELECT COUNT(DISTINCT COALESCE(NULLIF(visitor_key, ''), id)) AS count FROM site_events WHERE event_type = 'page_view'"
      )
      .get()?.count || 0;
    const contentLikes = db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'like'")
      .get()?.count || 0;
    const contentShares = db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'share'")
      .get()?.count || 0;

    return res.json({
      pageViews,
      uniqueVisitors,
      contentLikes,
      contentShares,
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
      db.prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'page_view'").get()
        ?.count || 0;
    const uniqueVisitors =
      db
        .prepare(
          "SELECT COUNT(DISTINCT COALESCE(NULLIF(visitor_key, ''), id)) AS count FROM site_events WHERE event_type = 'page_view'"
        )
        .get()?.count || 0;
    const contentShares =
      db.prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'share'").get()
        ?.count || 0;
    const contentLikes =
      db.prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'like'").get()
        ?.count || 0;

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
      },
      enquiries,
      bookings,
      notifications,
      chatSessions,
      reports,
      settings,
    });
  });

  // Remaining existing routes (gallery, reviews, numerology, otp, enquiries, payments, chat, students)
  const validGalleryCategories = ['Events', 'Consultations', 'Testimonials'];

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
    if (!student.email_verified) {
      return res.status(403).json({ error: 'Please verify your email before logging in.' });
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
      .prepare('SELECT * FROM reviews WHERE status = ? ORDER BY id DESC')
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

  app.post('/api/students/register', async (req, res) => {
    try {
      const { fullName, email, phone, course, password, confirmPassword } = req.body || {};
      const name = String(fullName || '').trim();
      const normalizedEmail = String(email || '').trim().toLowerCase();
      const mobile = String(phone || '').replace(/\D/g, '');
      const selectedCourse = String(course || '').trim();

      if (name.length < 2) {
        return res.status(400).json({ error: 'Please enter your full name.' });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }
      if (!/^\d{10}$/.test(mobile)) {
        return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      }
      if (!selectedCourse) {
        return res.status(400).json({ error: 'Please select a course.' });
      }
      if (typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({ error: 'Password must contain at least 8 characters.' });
      }
      if (password !== confirmPassword) {
        return res.status(400).json({ error: 'Passwords do not match.' });
      }

      const db = getDb();
      const existing = db.prepare('SELECT id FROM portal_users WHERE email = ?').get(normalizedEmail);
      if (existing) {
        return res.status(409).json({
          error: 'An account with this email already exists. Please log in.',
        });
      }

      const now = new Date().toISOString();
      const passwordHash = hashStudentPassword(password);
      const result = db
        .prepare(
          `INSERT INTO portal_users
            (full_name, email, phone, password_hash, role, created_at,
             email_verified, course_interest)
           VALUES (?, ?, ?, ?, 'STUDENT', ?, 0, ?)`
        )
        .run(name, normalizedEmail, mobile, passwordHash, now, selectedCourse);

      const studentId = Number(result.lastInsertRowid);
      db.prepare('INSERT OR IGNORE INTO student_profiles (user_id) VALUES (?)').run(studentId);

      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = Date.now() + 30 * 60 * 1000;

      db.prepare(
        `INSERT OR REPLACE INTO student_email_verifications
          (user_id, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?)`
      ).run(studentId, tokenHash, expiresAt, now);

      const apiBase = (
        process.env.PUBLIC_API_URL ||
        process.env.RENDER_EXTERNAL_URL ||
        CLIENT_URL
      ).replace(/\/$/, '');
      const verificationLink = `${apiBase}/api/students/verify?token=${encodeURIComponent(rawToken)}`;

      try {
        await sendRealEmail({
          to: normalizedEmail,
          subject: 'Verify your Nagika Student Portal account',
          text: `Hello ${name}, verify your student account using this link: ${verificationLink}. This link expires in 30 minutes.`,
          html: `
            <div style="font-family:Arial;padding:24px;background:#080D18;color:#fff">
              <h2 style="color:#E6C76B">Nagika, Nakuli Numerology</h2>
              <p>Hello ${name},</p>
              <p>Please verify your student account by clicking below:</p>
              <p>
                <a href="${verificationLink}"
                   style="background:#E6C76B;color:#080D18;padding:12px 20px;text-decoration:none;border-radius:8px">
                  Verify Student Account
                </a>
              </p>
              <p>This link expires in 30 minutes.</p>
            </div>
          `,
        });
      } catch (emailError) {
        console.error('Student verification email failed:', emailError.message);
        return res.status(503).json({
          success: false,
          accountCreated: true,
          error:
            'Your account was created, but the verification email could not be sent. Please contact support.',
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Registration successful. Please check your email to verify your account.',
      });
    } catch (error) {
      console.error('Student registration error:', error);
      return res.status(500).json({
        error: 'Unable to complete registration. Please try again.',
      });
    }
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
const VISITOR_QUERIES_PATH = path.join(process.cwd(), 'server', 'visitor-queries.json');
const ADMIN_PASSKEY = process.env.ADMIN_DASHBOARD_PASSKEY || 'nakuli5-admin-2026';

const DEFAULT_QUERIES = [
  {
    id: 'q-home-1',
    author: 'Ananya R.',
    topic: "Women's 50% Offer",
    comment: 'How does admin verification work for the Women 50% offer on compatibility packages?',
    createdAt: 'Recently',
    adminReply: "Select Female and check the Women's 50% Offer option during verification.",
    repliedAt: 'Admin',
  },
];

function loadQueriesSafe() {
  try {
    if (!fs.existsSync(VISITOR_QUERIES_PATH)) {
      fs.writeFileSync(VISITOR_QUERIES_PATH, JSON.stringify(DEFAULT_QUERIES, null, 2), 'utf8');
      return [...DEFAULT_QUERIES];
    }
    const data = JSON.parse(fs.readFileSync(VISITOR_QUERIES_PATH, 'utf8'));
    return Array.isArray(data) ? data : [...DEFAULT_QUERIES];
  } catch (err) {
    console.error('Visitor queries file error:', err);
    return [...DEFAULT_QUERIES];
  }
}

function saveQueriesSafe(list) {
  try {
    fs.writeFileSync(VISITOR_QUERIES_PATH, JSON.stringify(list, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed saving visitor queries:', err);
  }
}

app.get('/api/visitor-queries', (req, res) => {
  res.json({ queries: loadQueriesSafe() });
});

app.post('/api/visitor-queries', (req, res) => {
  const { id, author, topic, comment, createdAt } = req.body || {};
  const cleanComment = String(comment || '').trim();
  if (!cleanComment) {
    return res.status(400).json({ error: 'Comment is required.' });
  }

  const entry = {
    id: String(id || `q-${Date.now()}`),
    author: String(author || 'Visitor').trim() || 'Visitor',
    topic: String(topic || 'General Question').trim() || 'General Question',
    comment: cleanComment,
    createdAt: String(createdAt || 'Just now'),
  };

  const updated = [entry, ...loadQueriesSafe()];
  saveQueriesSafe(updated);
  return res.status(201).json({ query: entry, queries: updated });
});

app.patch('/api/visitor-queries/:id/reply', (req, res) => {
  const replyText = String(req.body?.adminReply || '').trim();
  if (!replyText) {
    return res.status(400).json({ error: 'Reply text is required.' });
  }

  const current = loadQueriesSafe();
  let updatedItem = null;
  const updatedList = current.map((item) => {
    if (item.id === req.params.id) {
      updatedItem = { ...item, adminReply: replyText, repliedAt: 'Admin' };
      return updatedItem;
    }
    return item;
  });

  if (!updatedItem) {
    return res.status(404).json({ error: 'Query not found.' });
  }

  saveQueriesSafe(updatedList);
  return res.json({ query: updatedItem, queries: updatedList });
});

app.post('/api/analytics/event', (req, res) => {
  res.status(200).json({ ok: true });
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
