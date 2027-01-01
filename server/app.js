import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { getKundli, matchKundli, Observer } from '@prisri/jyotish';
import { registerAdminAndVisitorRoutes } from './adminVisitorPatch.js';
import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';

import {
  BRAND_PROFILE,
  LIFE_PATHS,
  MEDIA_ITEMS,
  SERVICES,
  getAvailableSlots,
} from './data/catalog.js';
import {
  isMarriageCompatibilityPlanId,
  MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE,
  MARRIAGE_COMPATIBILITY_PRICING,
} from '../shared/pricing.js';
import { parseLocalBirthDateTime } from '../shared/kundali-matching.js';
import { getDb } from './db.js';
import {
  dispatchAdminNotifications,
  dispatchBookingNotice,
  getSystemSettings,
  sendRealEmail,
} from './lib/notifications.js';
import { analyzeNumerologyProfile } from './lib/numerology.js';

const ADMIN_KEY = process.env.ADMIN_KEY || process.env.ADMIN_DASHBOARD_PASSKEY ||
  (process.env.NODE_ENV === 'production' ? '' : 'nakuli5-admin-2026');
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
const CALCULATOR_UNLOCK_PRICE_INR = 20;
const COMPATIBILITY_OFFER_EXPIRY_SETTING = 'MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE';
const STUDENT_COURSE_CATALOG = {
  'Numerology Basics': { price: 999, level: 'Beginner' },
  'Advanced Numerology': { price: 2999, level: 'Advanced' },
  'Chaldean Numerology': { price: 2499, level: 'Specialist' },
  'Vedic Numerology': { price: 2499, level: 'Specialist' },
  'Lo Shu Grid': { price: 1499, level: 'Specialist' },
};

function getDateOnlyExpiryTimestamp(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const startOfDate = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(startOfDate.getTime()) || startOfDate.toISOString().slice(0, 10) !== date) {
    return null;
  }
  return Date.parse(`${date}T23:59:59.999+05:30`);
}

function normalizeCompatibilityOfferPhone(phone) {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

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

function isUniqueConstraintViolation(error) {
  return error?.code === '23505' ||
    String(error?.message || '').includes('UNIQUE constraint failed');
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

function createPortalToken(studentId, role) {
  const secret = STUDENT_SESSION_SECRET;
  if (!secret) {
    throw new Error('SESSION_SECRET is not configured.');
  }

  const payload = Buffer.from(
    JSON.stringify({
      sub: studentId,
      role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    })
  ).toString('base64url');

  const signature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');

  return `${payload}.${signature}`;
}

function createStudentToken(studentId) {
  return createPortalToken(studentId, 'STUDENT');
}

function readPortalToken(token, role) {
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
    if (data.role !== role || !Number.isInteger(data.sub) || data.exp < Date.now()) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

function readStudentToken(token) {
  return readPortalToken(token, 'STUDENT');
}

async function requireStudent(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  const session = readStudentToken(token);

  if (!session) {
    return res.status(401).json({
      error: 'Please log in to access your student account.',
    });
  }

  const student = (await getDb()
    .prepare(
      `SELECT id, full_name, email, phone, course_interest, role
       FROM portal_users
       WHERE id = ? AND role = 'STUDENT'`
    )
    .get(session.sub));

  if (!student) {
    return res.status(401).json({
      error: 'Student account not found.',
    });
  }

  req.student = student;
  return next();
}

async function requireCustomer(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  const session = readPortalToken(token, 'CUSTOMER');
  if (!session) {
    return res.status(401).json({ error: 'Please log in to access your customer wallet.' });
  }
  const customer = (await getDb().prepare(`
    SELECT id, full_name, email, phone, role
    FROM portal_users
    WHERE id = ? AND role = 'CUSTOMER'
  `).get(session.sub));
  if (!customer) return res.status(401).json({ error: 'Customer account not found.' });
  req.customer = customer;
  return next();
}

const GALLERY_UPLOAD_DIR = path.resolve(
  process.env.GALLERY_UPLOAD_DIR || 'uploads/gallery'
);
const cloudinaryConfigured = Boolean(process.env.CLOUDINARY_URL);
if (!cloudinaryConfigured) fs.mkdirSync(GALLERY_UPLOAD_DIR, { recursive: true });

if (cloudinaryConfigured) {
  const cloudinaryUrl = new URL(process.env.CLOUDINARY_URL);
  cloudinary.config({
    cloud_name: cloudinaryUrl.hostname,
    api_key: decodeURIComponent(cloudinaryUrl.username),
    api_secret: decodeURIComponent(cloudinaryUrl.password),
    secure: true,
  });
}

const allowedImageTypes = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const galleryStorage = cloudinaryConfigured
  ? multer.memoryStorage()
  : multer.diskStorage({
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

async function uploadGalleryImage(file) {
  if (!cloudinaryConfigured) {
    return { imageUrl: `/uploads/gallery/${file.filename}`, publicId: null };
  }

  const upload = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'nakuli/gallery', resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        if (!result?.secure_url || !result.public_id) {
          return reject(new Error('Cloudinary did not return an uploaded image URL.'));
        }
        return resolve(result);
      }
    );
    stream.end(file.buffer);
  });

  return { imageUrl: upload.secure_url, publicId: upload.public_id };
}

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

async function getBookableSlots(db = getDb(), excludeBookingId = null) {
  const reserved = (await db.prepare(`
    SELECT slot_date, slot_time FROM bookings
    WHERE appointment_status IN ('CONFIRMED', 'PENDING_PAYMENT')
    AND (CAST(? AS INTEGER) IS NULL OR id != ?)
  `).all(excludeBookingId, excludeBookingId));
  const reservedKeys = new Set(reserved.map((booking) => `${booking.slot_date}|${booking.slot_time}`));

  return getAvailableSlots().map((slot) => ({
    ...slot,
    available: slot.available && !reservedKeys.has(`${slot.date}|${slot.time}`),
  }));
}

async function isBookableSlot(db, slotDate, slotTime, excludeBookingId = null) {
  return (await getBookableSlots(db, excludeBookingId)).some(
    (slot) => slot.available && slot.date === slotDate && slot.time === slotTime,
  );
}

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  const database = getDb();
  if (database.runWithContext) {
    app.use((req, res, next) => database.runWithContext(() => {
      res.on('close', () => {
        database.rollbackOpenTransaction().catch((error) => {
          console.error('Failed to roll back an unfinished request transaction:', error);
        });
      });
      next();
    }));
  }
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

  const retiredPaymentRoutes = new Set([
    '/api/membership/create-order',
    '/api/membership/verify',
    '/api/payments/create-order',
    '/api/payments/verify',
    '/api/students/course-order',
    '/api/students/course-payment/verify',
    '/api/students/additional-course-order',
    '/api/students/additional-course-payment/verify',
    '/api/students/wallet/recharge-order',
    '/api/students/wallet/recharge/verify',
    '/api/customers/wallet/recharge-order',
    '/api/customers/wallet/recharge/verify',
  ]);
  app.use((req, res, next) => {
    if (req.method === 'POST' && (
      retiredPaymentRoutes.has(req.path) ||
      req.path === '/api/otp/send' ||
      req.path === '/api/otp/verify'
    )) {
      return res.status(410).json({
        error: req.path.startsWith('/api/otp/')
          ? 'SMS verification is temporarily unavailable. Please submit your enquiry without phone verification.'
          : 'Online checkout is temporarily unavailable. Submit a booking request and the team will contact you.',
      });
    }
    next();
  });

  if (!cloudinaryConfigured) app.use('/uploads/gallery', express.static(GALLERY_UPLOAD_DIR));

  app.get('/api/health', async (_req, res) => {
    const db = getDb();
    const row = (await db.prepare('SELECT 1 AS ok').get());
    res.json({
      status: 'ok',
      dbConnected: Boolean(row?.ok),
      brand: BRAND_PROFILE.name,
      domain: BRAND_PROFILE.primaryDomain,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/public/compatibility-offer', async (_req, res) => {
    const settings = (await getSystemSettings());
    const expiresOn =
      settings[COMPATIBILITY_OFFER_EXPIRY_SETTING] ||
      MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE;
    const expiryTimestamp = getDateOnlyExpiryTimestamp(expiresOn);
    if (expiryTimestamp === null) {
      console.error('Marriage compatibility offer expiry date is invalid:', expiresOn);
      return res.status(500).json({ error: 'The compatibility offer is temporarily unavailable.' });
    }
    return res.json({ expiresOn, active: expiryTimestamp >= Date.now() });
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

  app.get('/api/slots', async (_req, res) => {
    res.json({ slots: (await getBookableSlots()) });
  });

  app.get('/api/zoom-sessions', async (_req, res) => {
    const db = getDb();
    const now = new Date().toISOString();
    const sessions = (await db.prepare(`
      SELECT s.id, s.title, s.description, s.starts_at, s.duration_minutes, s.capacity,
        s.capacity - COUNT(CASE WHEN b.status = 'BOOKED' THEN 1 END) AS spots_remaining
      FROM zoom_sessions s
      LEFT JOIN zoom_session_bookings b ON b.session_id = s.id
      WHERE s.status = 'OPEN' AND s.starts_at > ?
      GROUP BY s.id
      HAVING s.capacity - COUNT(CASE WHEN b.status = 'BOOKED' THEN 1 END) > 0
      ORDER BY s.starts_at ASC
    `).all(now));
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
      (await db.exec('BEGIN IMMEDIATE'));
      session = (await db.prepare("SELECT * FROM zoom_sessions WHERE id = ? AND status = 'OPEN'").get(Number(req.params.id)));
      if (!session || new Date(session.starts_at).getTime() <= Date.now()) {
        (await db.exec('ROLLBACK'));
        return res.status(404).json({ error: 'This Zoom session is no longer available.' });
      }
      const booked = (await db.prepare("SELECT COUNT(*) AS count FROM zoom_session_bookings WHERE session_id = ? AND status = 'BOOKED'").get(session.id)).count;
      if (booked >= session.capacity) {
        (await db.exec('ROLLBACK'));
        return res.status(409).json({ error: 'This Zoom session is full.' });
      }
      const now = new Date().toISOString();
      const result = (await db.prepare(`
        INSERT INTO zoom_session_bookings (session_id, full_name, email, phone, question, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(session.id, name, normalizedEmail, mobile, String(question).trim().slice(0, 1500), now));
      bookingId = Number(result.lastInsertRowid);
      (await db.exec('COMMIT'));
    } catch (error) {
      try { (await db.exec('ROLLBACK')); } catch {}
      if (isUniqueConstraintViolation(error)) {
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

  app.post('/api/admin/zoom-sessions', requireAdmin, async (req, res) => {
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
    const info = (await getDb().prepare(`
      INSERT INTO zoom_sessions (title, description, starts_at, duration_minutes, capacity, meeting_url, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(String(title).trim().slice(0, 120), String(description).trim().slice(0, 1000), parsedDate.toISOString(), duration, seats, zoomUrl.toString(), new Date().toISOString()));
    return res.status(201).json({ id: Number(info.lastInsertRowid), created: true });
  });

  app.get('/api/admin/zoom-sessions', requireAdmin, async (_req, res) => {
    const db = getDb();
    const sessions = (await db.prepare(`
      SELECT s.*, COUNT(CASE WHEN b.status = 'BOOKED' THEN 1 END) AS booked_count
      FROM zoom_sessions s LEFT JOIN zoom_session_bookings b ON b.session_id = s.id
      GROUP BY s.id ORDER BY s.starts_at DESC LIMIT 100
    `).all()).map(async (session) => ({
      ...session,
      attendees: (await db.prepare("SELECT full_name, email, phone, question, status, created_at FROM zoom_session_bookings WHERE session_id = ? ORDER BY created_at DESC").all(session.id)),
    }));
    return res.json({ sessions });
  });

  app.get('/api/media', async (_req, res) => {
    const gallery = (await getDb()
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
      .all())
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

  app.post('/api/media/membership-requests', async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const paymentReference = String(req.body?.paymentReference || '').trim();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Provide a valid email address.' });
    }
    if (!/^[A-Za-z0-9 _.-]{4,120}$/.test(paymentReference)) {
      return res.status(400).json({ error: 'Enter the UPI transaction reference from your payment app.' });
    }

    const db = getDb();
    const existing = (await db.prepare(`
      SELECT id, status FROM media_membership_requests
      WHERE email = ? AND status = 'PENDING'
      ORDER BY requested_at DESC LIMIT 1
    `).get(email));
    if (existing) return res.json({ id: existing.id, status: existing.status, alreadyRequested: true });
    const approved = (await db.prepare(`
      SELECT 1 FROM media_membership_requests
      WHERE email = ? AND status = 'APPROVED'
      LIMIT 1
    `).get(email));
    if (approved) {
      return res.status(409).json({ error: 'This email already has an approved membership. Use the access code sent by email.' });
    }
    const now = new Date().toISOString();
    const result = (await db.prepare(`
      INSERT INTO media_membership_requests
        (email, payment_reference, status, requested_at)
      VALUES (?, ?, 'PENDING', ?)
    `).run(email, paymentReference, now));
    const id = Number(result.lastInsertRowid);
    await dispatchAdminNotifications({
      relatedType: 'MEDIA_MEMBERSHIP',
      relatedId: id,
      subject: `YouTube membership payment review #${id}`,
      summary: `A YouTube membership request for ₹${MEMBERSHIP_PRICE_INR} was submitted by ${email}. UPI transaction reference: ${paymentReference}. Verify the payment in the UPI account before approving access.`,
      clientName: 'YouTube Member',
    });
    return res.status(201).json({ id, status: 'PENDING', alreadyRequested: false });
  });

  app.post('/api/media/member-pass/verify', async (req, res) => {
    const token = String(req.body?.token || '').trim();
    if (token.length !== 64) return res.json({ valid: false });
    const pass = (await getDb().prepare(`
      SELECT 1 FROM media_membership_requests
      WHERE access_token = ? AND status = 'APPROVED'
    `).get(token));
    return res.json({ valid: Boolean(pass) });
  });

  app.post('/api/calculator-unlock-requests', async (req, res) => {
    const gateId = String(req.body?.gateId || '').trim();
    const amountInr = Number(req.body?.amountInr);
    const paymentReference = String(req.body?.paymentReference || '').trim();
    if (!/^[A-Za-z0-9._-]{1,120}$/.test(gateId)) {
      return res.status(400).json({ error: 'Choose a valid calculator download.' });
    }
    if (!Number.isSafeInteger(amountInr) || amountInr !== CALCULATOR_UNLOCK_PRICE_INR) {
      return res.status(400).json({ error: `The calculator download price is ₹${CALCULATOR_UNLOCK_PRICE_INR}.` });
    }
    if (!/^[A-Za-z0-9 _.-]{4,120}$/.test(paymentReference)) {
      return res.status(400).json({ error: 'Enter the UPI transaction reference from your payment app.' });
    }

    const db = getDb();
    const existing = await db.prepare(
      'SELECT id FROM calculator_unlock_requests WHERE payment_reference = ?'
    ).get(paymentReference);
    if (existing) return res.status(409).json({ error: 'This UPI transaction reference has already been submitted.' });

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    let result;
    try {
      result = await db.prepare(`
        INSERT INTO calculator_unlock_requests
          (gate_id, amount_inr, payment_reference, token_hash, requested_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(gateId, CALCULATOR_UNLOCK_PRICE_INR, paymentReference, tokenHash, new Date().toISOString());
    } catch (error) {
      if (isUniqueConstraintViolation(error)) {
        return res.status(409).json({ error: 'This UPI transaction reference has already been submitted.' });
      }
      throw error;
    }

    const id = Number(result.lastInsertRowid);
    const notifications = await dispatchAdminNotifications({
      relatedType: 'CALCULATOR_UNLOCK',
      relatedId: id,
      subject: `Calculator download payment review #${id}`,
      summary: `Review a ₹${CALCULATOR_UNLOCK_PRICE_INR} calculator unlock request for ${gateId}. UPI transaction reference: ${paymentReference}. Verify payment in the AUM Capital account before approving.`,
      clientName: 'Calculator download user',
    });
    return res.status(201).json({ id, token, status: 'PENDING', notifications });
  });

  app.post('/api/calculator-unlock-requests/:id/status', async (req, res) => {
    const id = Number(req.params.id);
    const token = String(req.body?.token || '').trim();
    if (!Number.isSafeInteger(id) || id < 1 || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(404).json({ error: 'Payment request not found.' });
    }
    const request = await getDb().prepare(`
      SELECT status, token_hash FROM calculator_unlock_requests WHERE id = ?
    `).get(id);
    if (!request) return res.status(404).json({ error: 'Payment request not found.' });
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expectedHash = Buffer.from(request.token_hash, 'hex');
    const suppliedHash = Buffer.from(tokenHash, 'hex');
    if (expectedHash.length !== suppliedHash.length || !crypto.timingSafeEqual(expectedHash, suppliedHash)) {
      return res.status(404).json({ error: 'Payment request not found.' });
    }
    return res.json({ status: request.status });
  });

  // ==========================================
  // ₹20 YOUTUBE MEMBERSHIP ORDER & VERIFICATION
  // ==========================================
  app.post('/api/membership/create-order', async (req, res) => {
    const { email = '', phone = '', visitorKey = '' } = req.body || {};
    const settings = (await getSystemSettings());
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

    const settings = (await getSystemSettings());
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
  app.post('/api/analytics/event', async (req, res) => {
    const { eventType, target = '/', visitorKey = '' } = req.body || {};
    if (!['page_view', 'share', 'like'].includes(eventType)) {
      return res.status(400).json({ error: 'Unsupported analytics event.' });
    }
    const safeTarget = String(target).slice(0, 160);
    const safeVisitorKey = String(visitorKey).slice(0, 100);
    const environment = getAnalyticsEnvironment();
    const publicTrafficEnvironment = 'live';
    (await getDb()
      .prepare(
        'INSERT INTO site_events (event_type, target, visitor_key, created_at, environment) VALUES (?, ?, ?, ?, ?)'
      )
      .run(eventType, safeTarget, safeVisitorKey, new Date().toISOString(), environment));
    return res.status(201).json({ recorded: true });
  });

  app.get('/api/analytics/summary', async (_req, res) => {
    const db = getDb();
    const environment = getAnalyticsEnvironment();
    const publicTrafficEnvironment = 'live';
    const pageViews = (await db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'page_view' AND environment = ?")
      .get(publicTrafficEnvironment))?.count || 0;
    const uniqueVisitors = (await db
      .prepare(
        "SELECT COUNT(DISTINCT COALESCE(NULLIF(visitor_key, ''), CAST(id AS TEXT))) AS count FROM site_events WHERE event_type = 'page_view' AND environment = ?"
      )
      .get(publicTrafficEnvironment))?.count || 0;
    const contentLikes = (await db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'like' AND environment = ?")
      .get(publicTrafficEnvironment))?.count || 0;
    const contentShares = (await db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'share' AND environment = ?")
      .get(publicTrafficEnvironment))?.count || 0;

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
  app.post('/api/reports', async (req, res) => {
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
    const result = (await getDb()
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
      ));
    return res.status(201).json({ id: Number(result.lastInsertRowid), saved: true });
  });

  // ==========================================
  // ADMIN DASHBOARD (INCLUDES VIEWERS, LIKES, SHARES & REPORTS)
  // ==========================================
  app.get('/api/admin/dashboard', requireAdmin, async (_req, res) => {
    const db = getDb();
    const analyticsEnvironment = getAnalyticsEnvironment();
    const publicTrafficEnvironment = 'live';

    const totalEnquiries = (await db.prepare('SELECT COUNT(*) AS count FROM enquiries').get())?.count || 0;
    const totalBookings = (await db.prepare('SELECT COUNT(*) AS count FROM bookings').get())?.count || 0;
    const paidBookings =
      (await db.prepare("SELECT COUNT(*) AS count FROM bookings WHERE payment_status = 'PAID'").get())
        ?.count || 0;
    const notificationsSent =
      (await db.prepare('SELECT COUNT(*) AS count FROM notification_logs').get())?.count || 0;
    const chatInteractions =
      (await db.prepare('SELECT COUNT(*) AS count FROM chat_sessions').get())?.count || 0;
    const pageViews =
      (await db.prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'page_view' AND environment = ?").get(publicTrafficEnvironment))
        ?.count || 0;
    const uniqueVisitors =
      (await db
        .prepare(
          "SELECT COUNT(DISTINCT COALESCE(NULLIF(visitor_key, ''), CAST(id AS TEXT))) AS count FROM site_events WHERE event_type = 'page_view' AND environment = ?"
        )
        .get(publicTrafficEnvironment))?.count || 0;
    const contentShares =
      (await db.prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'share' AND environment = ?").get(publicTrafficEnvironment))
        ?.count || 0;
    const contentLikes =
      (await db.prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'like' AND environment = ?").get(publicTrafficEnvironment))
        ?.count || 0;
    const totalStudents = (await db.prepare("SELECT COUNT(*) AS count FROM portal_users WHERE role = 'STUDENT'").get())?.count || 0;
    const trafficSince = new Date();
    trafficSince.setUTCDate(trafficSince.getUTCDate() - 6);
    const trafficRows = (await db.prepare(`
      SELECT id, visitor_key, created_at
      FROM site_events
      WHERE event_type = 'page_view' AND environment = ? AND created_at >= ?
      ORDER BY created_at
    `).all(publicTrafficEnvironment, trafficSince.toISOString().slice(0, 10)));
    const trafficByDay = new Map();
    for (const event of trafficRows) {
      const day = event.created_at.slice(0, 10);
      let traffic = trafficByDay.get(day);
      if (!traffic) {
        traffic = { day, pageViews: 0, visitors: new Set() };
        trafficByDay.set(day, traffic);
      }
      traffic.pageViews += 1;
      traffic.visitors.add(event.visitor_key || String(event.id));
    }
    const dailyTraffic = Array.from(trafficByDay.values(), ({ day, pageViews, visitors }) => ({
      day,
      pageViews,
      visitors: visitors.size,
    }));
    const topPages = (await db.prepare(`
      SELECT target AS path, COUNT(*) AS views
      FROM site_events WHERE event_type = 'page_view' AND environment = ?
      GROUP BY target ORDER BY views DESC LIMIT 6
    `).all(publicTrafficEnvironment));

    const enquiries = (await db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 100').all());
    const bookings = (await db.prepare('SELECT * FROM bookings ORDER BY id DESC LIMIT 100').all());
    const notifications = (await db
      .prepare('SELECT * FROM notification_logs ORDER BY id DESC LIMIT 100')
      .all());
    const chatSessions = (await db
      .prepare('SELECT * FROM chat_sessions ORDER BY id DESC LIMIT 100')
      .all());
    const reports = (await db.prepare('SELECT * FROM user_reports ORDER BY id DESC LIMIT 100').all());
    const coursePaymentRequests = (await db.prepare(`
      SELECT r.id, r.student_id AS studentId, r.course_name AS courseName,
        r.amount_inr AS amountInr, r.status, r.admin_note AS adminNote,
        r.requested_at AS requestedAt, p.full_name AS studentName, p.email AS studentEmail
      FROM student_course_payment_requests r
      JOIN portal_users p ON p.id = r.student_id
      ORDER BY r.requested_at DESC LIMIT 100
    `).all());
    const mediaMembershipRequests = (await db.prepare(`
      SELECT id, email, payment_reference AS paymentReference, status,
        requested_at AS requestedAt
      FROM media_membership_requests
      ORDER BY requested_at DESC LIMIT 100
    `).all());
    const calculatorUnlockRequests = (await db.prepare(`
      SELECT id, gate_id AS gateId, amount_inr AS amountInr,
        payment_reference AS paymentReference, status, requested_at AS requestedAt
      FROM calculator_unlock_requests
      ORDER BY requested_at DESC LIMIT 100
    `).all());
    const settings = (await getSystemSettings());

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
      coursePaymentRequests,
      mediaMembershipRequests,
      calculatorUnlockRequests,
      analytics: { mode: analyticsEnvironment, dailyTraffic, topPages },
      settings,
    });
  });

  app.get('/api/admin/course-payment-requests', requireAdmin, async (_req, res) => {
    const requests = (await getDb().prepare(`
      SELECT r.id, r.student_id AS studentId, r.course_name AS courseName,
        r.amount_inr AS amountInr, r.status, r.admin_note AS adminNote,
        r.requested_at AS requestedAt, p.full_name AS studentName, p.email AS studentEmail
      FROM student_course_payment_requests r
      JOIN portal_users p ON p.id = r.student_id
      ORDER BY r.requested_at DESC LIMIT 100
    `).all());
    return res.json({ requests });
  });

  app.patch('/api/admin/course-payment-requests/:id', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const status = String(req.body?.status || '').toUpperCase();
    const adminNote = String(req.body?.adminNote || '').trim().slice(0, 500);
    if (!Number.isSafeInteger(id) || id < 1 || !['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ error: 'Choose a valid course request and decision.' });
    }

    const db = getDb();
    const request = (await db.prepare(`
      SELECT r.*, p.full_name, p.email
      FROM student_course_payment_requests r
      JOIN portal_users p ON p.id = r.student_id
      WHERE r.id = ?
    `).get(id));
    if (!request) return res.status(404).json({ error: 'Course payment request not found.' });
    if (request.status !== 'PENDING') {
      return res.status(409).json({ error: 'This course request has already been reviewed.' });
    }

    (await db.exec('BEGIN IMMEDIATE'));
    try {
      if (status === 'APPROVED') {
        const paymentId = `manual-course-request-${id}`;
        (await db.prepare(`
          INSERT INTO student_course_enrollments
            (student_id, course_name, enrolled_at, payment_id, order_id, amount_inr)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(
          request.student_id,
          request.course_name,
          new Date().toISOString(),
          paymentId,
          paymentId,
          request.amount_inr,
        ));
        (await db.prepare('UPDATE portal_users SET course_interest = ? WHERE id = ?')
          .run(request.course_name, request.student_id));
      }
      (await db.prepare(`
        UPDATE student_course_payment_requests
        SET status = ?, admin_note = ?, reviewed_at = ?
        WHERE id = ? AND status = 'PENDING'
      `).run(status, adminNote, new Date().toISOString(), id));
      (await db.exec('COMMIT'));
    } catch (error) {
      (await db.exec('ROLLBACK'));
      if (isUniqueConstraintViolation(error)) {
        return res.status(409).json({ error: 'The student already has access to this course.' });
      }
      throw error;
    }

    const subject = status === 'APPROVED'
      ? `Course access approved: ${request.course_name}`
      : `Course request update: ${request.course_name}`;
    const message = status === 'APPROVED'
      ? `Hello ${request.full_name}, your manual payment was confirmed and access to ${request.course_name} is now available.`
      : `Hello ${request.full_name}, your request for ${request.course_name} was not approved yet.${adminNote ? ` Note: ${adminNote}` : ''}`;
    await dispatchBookingNotice({
      booking: { id: request.id, email: request.email },
      subject,
      message,
    });
    return res.json({ updated: true, status });
  });

  app.patch('/api/admin/media-membership-requests/:id', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const status = String(req.body?.status || '').toUpperCase();
    if (!Number.isSafeInteger(id) || id < 1 || !['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ error: 'Choose a valid membership request and decision.' });
    }

    const db = getDb();
    const request = (await db.prepare('SELECT * FROM media_membership_requests WHERE id = ?').get(id));
    if (!request) return res.status(404).json({ error: 'Membership request not found.' });
    if (request.status !== 'PENDING') {
      return res.status(409).json({ error: 'This membership request has already been reviewed.' });
    }

    const accessToken = status === 'APPROVED' ? crypto.randomBytes(32).toString('hex') : null;
    const updated = (await db.prepare(`
      UPDATE media_membership_requests
      SET status = ?, access_token = ?, reviewed_at = ?
      WHERE id = ? AND status = 'PENDING'
    `).run(status, accessToken, new Date().toISOString(), id));
    if (updated.changes !== 1) {
      return res.status(409).json({ error: 'This membership request was already updated.' });
    }

    const message = status === 'APPROVED'
      ? `Your YouTube membership payment was confirmed. Use this access code on the Videos & Gallery page: ${accessToken}`
      : 'Your YouTube membership payment request could not be approved. Please contact us if you believe this is an error.';
    const notifications = await dispatchBookingNotice({
      booking: { id, email: request.email },
      subject: status === 'APPROVED' ? 'YouTube membership approved' : 'YouTube membership request update',
      message,
    });
    const emailDelivered = notifications.some((notification) => notification.sent);
    return res.json({
      updated: true,
      status,
      emailDelivered,
      accessCode: status === 'APPROVED' && !emailDelivered ? accessToken : undefined,
    });
  });

  app.patch('/api/admin/calculator-unlock-requests/:id', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const status = String(req.body?.status || '').toUpperCase();
    if (!Number.isSafeInteger(id) || id < 1 || !['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ error: 'Choose a valid calculator payment request and decision.' });
    }

    const db = getDb();
    const request = await db.prepare(
      'SELECT id, status FROM calculator_unlock_requests WHERE id = ?'
    ).get(id);
    if (!request) return res.status(404).json({ error: 'Calculator payment request not found.' });
    if (request.status !== 'PENDING') {
      return res.status(409).json({ error: 'This calculator payment request has already been reviewed.' });
    }

    const updated = await db.prepare(`
      UPDATE calculator_unlock_requests
      SET status = ?, reviewed_at = ?
      WHERE id = ? AND status = 'PENDING'
    `).run(status, new Date().toISOString(), id);
    if (updated.changes !== 1) {
      return res.status(409).json({ error: 'This calculator payment request was already updated.' });
    }
    return res.json({ updated: true, status });
  });

  app.patch('/api/admin/bookings/:id', requireAdmin, async (req, res) => {
    const bookingId = Number(req.params.id);
    if (!Number.isSafeInteger(bookingId) || bookingId < 1) {
      return res.status(400).json({ error: 'A valid booking ID is required.' });
    }

    const db = getDb();
    const booking = (await db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId));
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });
    if (booking.appointment_status === 'CANCELLED') {
      return res.status(409).json({ error: 'This booking is already cancelled.' });
    }

    const { action, slotDate, slotTime } = req.body || {};
    let subject;
    let message;
    if (action === 'mark_paid') {
      if (booking.payment_gateway !== 'manual' || booking.appointment_status !== 'PENDING_PAYMENT') {
        return res.status(409).json({ error: 'Only pending manual-payment bookings can be confirmed this way.' });
      }
      const confirmed = (await db.prepare(`
        UPDATE bookings SET payment_status = 'PAID', appointment_status = 'CONFIRMED'
        WHERE id = ? AND payment_gateway = 'manual' AND appointment_status = 'PENDING_PAYMENT'
      `).run(bookingId));
      if (confirmed.changes !== 1) {
        return res.status(409).json({ error: 'This booking was already updated.' });
      }
      subject = `Manual payment confirmed: ${booking.reference_code}`;
      message = `Hello ${booking.full_name}, we have confirmed your payment for ${booking.service_title}. Your consultation is confirmed for ${booking.slot_date} at ${booking.slot_time}.`;
    } else if (action === 'cancel') {
      const cancelled = (await db.prepare(`
        UPDATE bookings SET appointment_status = 'CANCELLED'
        WHERE id = ? AND appointment_status != 'CANCELLED'
      `).run(bookingId));
      if (cancelled.changes !== 1) {
        return res.status(409).json({ error: 'This booking has already been cancelled.' });
      }
      subject = `Consultation cancelled: ${booking.reference_code}`;
      message = `Hello ${booking.full_name}, your consultation for ${booking.service_title} on ${booking.slot_date} at ${booking.slot_time} has been cancelled. Contact us if you need help. Paid bookings are not automatically refunded; please contact support to discuss a refund.`;
    } else if (action === 'reschedule') {
      if (booking.appointment_status !== 'CONFIRMED') {
        return res.status(409).json({ error: 'Only confirmed appointments can be rescheduled.' });
      }
      if (typeof slotDate !== 'string' || typeof slotTime !== 'string') {
        return res.status(400).json({ error: 'Choose an available date and time.' });
      }
      if (slotDate === booking.slot_date && slotTime === booking.slot_time) {
        return res.json({ updated: true, booking });
      }

      (await db.exec('BEGIN IMMEDIATE'));
      try {
        if (!(await isBookableSlot(db, slotDate, slotTime, bookingId))) {
          (await db.exec('ROLLBACK'));
          return res.status(409).json({ error: 'That appointment time is unavailable. Choose another slot.' });
        }
        (await db.prepare('UPDATE bookings SET slot_date = ?, slot_time = ? WHERE id = ?')
          .run(slotDate, slotTime, bookingId));
        (await db.exec('COMMIT'));
      } catch (error) {
        (await db.exec('ROLLBACK'));
        console.error('Appointment reschedule failed:', error);
        return res.status(500).json({ error: 'Could not reschedule this appointment.' });
      }
      subject = `Consultation rescheduled: ${booking.reference_code}`;
      message = `Hello ${booking.full_name}, your consultation for ${booking.service_title} has been rescheduled from ${booking.slot_date} at ${booking.slot_time} to ${slotDate} at ${slotTime}.`;
    } else {
      return res.status(400).json({ error: 'Choose cancel or reschedule.' });
    }

    const notifications = await dispatchBookingNotice({ booking, subject, message });
    const updated = (await db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId));
    return res.json({ updated: true, booking: updated, notifications });
  });

  app.post('/api/admin/test-email', requireAdmin, async (req, res) => {
    const toEmail = String(req.body?.toEmail || '').trim().toLowerCase();
    if (toEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
      return res.status(400).json({ error: 'Provide a valid recipient email address.' });
    }

    const subject = 'Admin email delivery test';
    const text = 'This test message confirms the configured email provider can deliver Admin alerts.';
    const result = await sendRealEmail({ to: toEmail, subject, text });
    (await getDb().prepare(`
      INSERT INTO notification_logs
        (channel, recipient, subject, body, related_type, status, delivery_mode, error_message, created_at)
      VALUES ('EMAIL', ?, ?, ?, 'ADMIN_TEST', ?, ?, ?, ?)
    `).run(
      toEmail,
      subject,
      text,
      result.sent ? 'DELIVERED' : 'FAILED',
      result.mode,
      result.error || null,
      new Date().toISOString(),
    ));
    return res.json(result);
  });

  app.post('/api/admin/settings', requireAdmin, async (req, res) => {
    const allowedSettings = [
      'ADMIN_ALERT_EMAIL',
      'SMTP_HOST',
      'SMTP_PORT',
      'SMTP_USER',
      'SMTP_PASS',
      'SMTP_FROM',
      'WHATSAPP_NUMBER',
      COMPATIBILITY_OFFER_EXPIRY_SETTING,
    ];
    const supplied = req.body || {};
    const entries = allowedSettings
      .filter((key) => Object.hasOwn(supplied, key))
      .map((key) => [key, supplied[key]]);
    if (!entries.length || entries.some(([, value]) => typeof value !== 'string')) {
      return res.status(400).json({ error: 'Provide valid admin settings to save.' });
    }
    const adminEmailEntry = entries.find(([key]) => key === 'ADMIN_ALERT_EMAIL');
    if (adminEmailEntry && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmailEntry[1].trim())) {
      return res.status(400).json({ error: 'Enter a valid Admin alert email address.' });
    }
    const expiryEntry = entries.find(([key]) => key === COMPATIBILITY_OFFER_EXPIRY_SETTING);
    if (expiryEntry && getDateOnlyExpiryTimestamp(expiryEntry[1]) === null) {
      return res.status(400).json({ error: 'Enter a valid compatibility offer expiry date.' });
    }

    const db = getDb();
    const now = new Date().toISOString();
    try {
      (await db.exec('BEGIN IMMEDIATE'));
      const saveSetting = db.prepare(`
        INSERT INTO system_settings (key, value, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
      `);
      for (const [key, value] of entries) {
        saveSetting.run(key, value.trim(), now);
      }
      (await db.exec('COMMIT'));
      return res.json({ success: true, message: 'Settings saved.' });
    } catch (error) {
      try { (await db.exec('ROLLBACK')); } catch {}
      console.error('Admin settings update failed:', error);
      return res.status(500).json({ error: 'Could not save admin settings.' });
    }
  });

  app.get('/api/numerologists', async (_req, res) => {
    const numerologists = (await getDb().prepare(`
      SELECT id, name, title, bio, photo_url AS photoUrl, specialties, display_order AS displayOrder
      FROM numerologist_profiles
      WHERE active = 1
      ORDER BY display_order, name
    `).all());
    return res.json({ numerologists });
  });

  app.get('/api/admin/numerologists', requireAdmin, async (_req, res) => {
    const numerologists = (await getDb().prepare(`
      SELECT id, name, title, bio, photo_url AS photoUrl, email, phone, specialties,
        active, display_order AS displayOrder
      FROM numerologist_profiles
      ORDER BY display_order, id
    `).all());
    return res.json({ numerologists });
  });

  app.post('/api/admin/numerologists', requireAdmin, async (req, res) => {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const title = String(body.title || '').trim();
    const bio = String(body.bio || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const specialties = String(body.specialties || '').trim();
    const photoUrl = String(body.photoUrl || '').trim();
    const displayOrder = Number(body.displayOrder || 0);
    if (name.length < 2 || name.length > 120 || title.length > 120 || bio.length > 2000 ||
      email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
      phone.length > 40 || specialties.length > 500 || photoUrl.length > 500 ||
      !Number.isInteger(displayOrder) || displayOrder < 0 || displayOrder > 9999) {
      return res.status(400).json({ error: 'Enter a valid name and check the profile field lengths.' });
    }
    const now = new Date().toISOString();
    const result = (await getDb().prepare(`
      INSERT INTO numerologist_profiles
        (name, title, bio, photo_url, email, phone, specialties, active, display_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
    `).run(name, title, bio, photoUrl, email, phone, specialties, displayOrder, now, now));
    return res.status(201).json({ id: Number(result.lastInsertRowid), created: true });
  });

  app.patch('/api/admin/numerologists/:id', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const active = req.body?.active;
    if (!Number.isInteger(id) || id < 1 || typeof active !== 'boolean') {
      return res.status(400).json({ error: 'A valid profile id and active status are required.' });
    }
    const result = (await getDb().prepare(`
      UPDATE numerologist_profiles SET active = ?, updated_at = ? WHERE id = ?
    `).run(active ? 1 : 0, new Date().toISOString(), id));
    if (!result.changes) return res.status(404).json({ error: 'Numerologist profile not found.' });
    return res.json({ updated: true, active });
  });

  app.get('/api/admin/students', requireAdmin, async (_req, res) => {
    const db = getDb();
    const students = (await db.prepare(`
      SELECT id, full_name AS fullName, email, phone, course_interest AS courseInterest,
             created_at AS createdAt
      FROM portal_users
      WHERE role = 'STUDENT'
      ORDER BY created_at DESC
    `).all());
    const enrollmentRows = (await db.prepare(`
      SELECT e.student_id AS studentId, e.course_name AS courseName,
             e.enrolled_at AS enrolledAt, e.amount_inr AS amountInr,
             p.module_key AS moduleKey, p.completed_at AS completedAt
      FROM student_course_enrollments e
      LEFT JOIN student_module_progress p
        ON p.student_id = e.student_id AND p.course_name = e.course_name
      ORDER BY e.enrolled_at DESC, p.completed_at
    `).all());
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

  app.get('/api/admin/student-content', requireAdmin, async (_req, res) => {
    const rows = (await getDb().prepare('SELECT course_name AS courseName, module_key AS moduleKey, content_json AS contentJson, updated_at AS updatedAt FROM student_course_content ORDER BY course_name, module_key').all());
    return res.json({ overrides: rows.map((row) => ({ ...row, content: JSON.parse(row.contentJson) })) });
  });

  app.put('/api/admin/student-content', requireAdmin, async (req, res) => {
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
    const existing = (await db.prepare('SELECT content_json FROM student_course_content WHERE course_name = ? AND module_key = ?').get(courseName, moduleKey));
    let merged = {};
    if (existing) {
      try { merged = JSON.parse(existing.content_json); } catch { /* replace malformed legacy content */ }
    }
    const saved = { ...merged, ...cleaned };
    (await db.prepare(`INSERT INTO student_course_content (course_name, module_key, content_json, updated_at)
      VALUES (?, ?, ?, ?) ON CONFLICT(course_name, module_key) DO UPDATE SET content_json = excluded.content_json, updated_at = excluded.updated_at`)
      .run(courseName, moduleKey, JSON.stringify(saved), new Date().toISOString()));
    return res.json({ saved: true, content: saved });
  });

  app.get('/api/students/content', async (_req, res) => {
    const rows = (await getDb().prepare('SELECT course_name AS courseName, module_key AS moduleKey, content_json AS contentJson FROM student_course_content').all());
    const overrides = {};
    for (const row of rows) {
      try {
        overrides[`${row.courseName}:${row.moduleKey}`] = JSON.parse(row.contentJson);
      } catch { /* ignore malformed content and preserve the built-in lesson */ }
    }
    return res.json({ overrides });
  });

  app.get('/api/admin/announcements', requireAdmin, async (_req, res) => {
    const announcements = (await getDb().prepare(`
      SELECT id, title, body, created_at AS createdAt
      FROM student_announcements ORDER BY id DESC LIMIT 100
    `).all());
    return res.json({ announcements });
  });

  app.post('/api/admin/announcements', requireAdmin, async (req, res) => {
    const title = String(req.body?.title || '').trim();
    const body = String(req.body?.body || '').trim();
    if (title.length < 3 || title.length > 120 || body.length < 3 || body.length > 3000) {
      return res.status(400).json({ error: 'Enter an announcement title (3–120 characters) and message (3–3000 characters).' });
    }
    const createdAt = new Date().toISOString();
    const result = (await getDb().prepare('INSERT INTO student_announcements (title, body, created_at) VALUES (?, ?, ?)').run(title, body, createdAt));
    return res.status(201).json({ announcement: { id: Number(result.lastInsertRowid), title, body, createdAt } });
  });

  app.get('/api/admin/certificates', requireAdmin, async (_req, res) => {
    const requests = (await getDb().prepare(`
      SELECT r.id, r.student_id AS studentId, u.full_name AS studentName,
             u.email, r.course_name AS courseName, r.status,
             r.certificate_code AS certificateCode, r.admin_note AS adminNote,
             r.requested_at AS requestedAt, r.reviewed_at AS reviewedAt
      FROM student_certificate_requests r
      JOIN portal_users u ON u.id = r.student_id
      ORDER BY CASE r.status WHEN 'PENDING' THEN 0 ELSE 1 END, r.requested_at DESC
    `).all());
    return res.json({ requests });
  });

  app.patch('/api/admin/certificates/:id', requireAdmin, async (req, res) => {
    const requestId = Number(req.params.id);
    const status = String(req.body?.status || '').toUpperCase();
    const adminNote = String(req.body?.adminNote || '').trim().slice(0, 1000);
    if (!Number.isSafeInteger(requestId) || !['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ error: 'Choose approve or reject for a valid certificate request.' });
    }
    const db = getDb();
    const existing = (await db.prepare('SELECT id, status, certificate_code FROM student_certificate_requests WHERE id = ?').get(requestId));
    if (!existing) return res.status(404).json({ error: 'Certificate request not found.' });
    if (existing.status !== 'PENDING') return res.status(409).json({ error: 'This certificate request has already been reviewed.' });
    const certificateCode = status === 'APPROVED'
      ? `NN-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
      : null;
    (await db.prepare(`UPDATE student_certificate_requests
      SET status = ?, certificate_code = ?, admin_note = ?, reviewed_at = ? WHERE id = ?`)
      .run(status, certificateCode, adminNote || null, new Date().toISOString(), requestId));
    return res.json({ updated: true, status, certificateCode });
  });

  app.get('/api/students/announcements', requireStudent, async (_req, res) => {
    const announcements = (await getDb().prepare(`
      SELECT id, title, body, created_at AS createdAt
      FROM student_announcements ORDER BY id DESC LIMIT 30
    `).all());
    return res.json({ announcements });
  });

  app.get('/api/students/certificate', requireStudent, async (req, res) => {
    const courseName = String(req.query.course || '').trim();
    const db = getDb();
    const enrolled = (await db.prepare('SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?').get(req.student.id, courseName));
    if (!enrolled) return res.status(403).json({ error: 'You are not enrolled in this course.' });
    const certificate = (await db.prepare(`
      SELECT status, certificate_code AS certificateCode, admin_note AS adminNote,
             requested_at AS requestedAt, reviewed_at AS reviewedAt
      FROM student_certificate_requests WHERE student_id = ? AND course_name = ?
    `).get(req.student.id, courseName)) || null;
    return res.json({ certificate });
  });

  app.post('/api/students/certificate-request', requireStudent, async (req, res) => {
    const courseName = String(req.body?.courseName || '').trim();
    const allowedModules = studentModuleKeys[courseName];
    if (!allowedModules) return res.status(400).json({ error: 'Select one of your enrolled courses.' });
    const db = getDb();
    const enrolled = (await db.prepare('SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?').get(req.student.id, courseName));
    if (!enrolled) return res.status(403).json({ error: 'You are not enrolled in this course.' });
    const completed = (await db.prepare('SELECT module_key FROM student_module_progress WHERE student_id = ? AND course_name = ?').all(req.student.id, courseName)).map((row) => row.module_key);
    if (!allowedModules.every((key) => completed.includes(key))) {
      return res.status(400).json({ error: 'Complete all course modules before requesting certificate review.' });
    }
    const existing = (await db.prepare('SELECT id, status FROM student_certificate_requests WHERE student_id = ? AND course_name = ?').get(req.student.id, courseName));
    if (existing?.status === 'APPROVED' || existing?.status === 'PENDING') {
      return res.json({ status: existing.status, alreadyRequested: true });
    }
    const requestedAt = new Date().toISOString();
    if (existing) {
      (await db.prepare(`UPDATE student_certificate_requests SET status = 'PENDING', certificate_code = NULL,
        admin_note = NULL, requested_at = ?, reviewed_at = NULL WHERE id = ?`).run(requestedAt, existing.id));
    } else {
      (await db.prepare(`INSERT INTO student_certificate_requests (student_id, course_name, status, requested_at)
        VALUES (?, ?, 'PENDING', ?)`).run(req.student.id, courseName, requestedAt));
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
    if ((await getDb().prepare("SELECT id FROM portal_users WHERE email = ? AND role = 'STUDENT'").get(normalizedEmail))) {
      return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
    }

    const settings = (await getSystemSettings());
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

  app.get('/api/students/enrollments', requireStudent, async (_req, res) => {
    const rows = (await getDb().prepare(`
      SELECT course_name AS courseName, enrolled_at AS enrolledAt,
        amount_inr AS amountInr
      FROM student_course_enrollments
      WHERE student_id = ?
      ORDER BY enrolled_at, course_name
    `).all(_req.student.id));
    return res.json({ enrollments: rows });
  });

  app.get('/api/students/course-payment-requests', requireStudent, async (req, res) => {
    const requests = (await getDb().prepare(`
      SELECT id, course_name AS courseName, amount_inr AS amountInr,
        status, requested_at AS requestedAt, admin_note AS adminNote
      FROM student_course_payment_requests
      WHERE student_id = ?
      ORDER BY requested_at DESC
    `).all(req.student.id));
    return res.json({ requests });
  });

  app.post('/api/students/course-payment-requests', requireStudent, async (req, res) => {
    const courseName = String(req.body?.course || '').trim();
    let catalog;
    try {
      catalog = getStudentCourseCatalog();
    } catch (error) {
      return res.status(503).json({ error: error.message });
    }
    const course = catalog.find((item) => item.title === courseName);
    if (!course) return res.status(400).json({ error: 'Select a valid course.' });

    const db = getDb();
    if ((await db.prepare(`
      SELECT 1 FROM student_course_enrollments
      WHERE student_id = ? AND course_name = ?
    `).get(req.student.id, courseName))) {
      return res.status(409).json({ error: 'You already have access to this course.' });
    }

    let existing = (await db.prepare(`
      SELECT id, status FROM student_course_payment_requests
      WHERE student_id = ? AND course_name = ?
    `).get(req.student.id, courseName));
    const requestedAt = new Date().toISOString();
    if (existing?.status === 'PENDING') {
      return res.json({ id: existing.id, status: 'PENDING', alreadyRequested: true });
    }
    if (existing) {
      (await db.prepare(`
        UPDATE student_course_payment_requests
        SET amount_inr = ?, status = 'PENDING', admin_note = NULL, requested_at = ?, reviewed_at = NULL
        WHERE id = ?
      `).run(course.priceInr, requestedAt, existing.id));
    } else {
      const inserted = (await db.prepare(`
        INSERT INTO student_course_payment_requests
          (student_id, course_name, amount_inr, status, requested_at)
        VALUES (?, ?, ?, 'PENDING', ?)
      `).run(req.student.id, courseName, course.priceInr, requestedAt));
      existing = { id: Number(inserted.lastInsertRowid), status: 'PENDING' };
    }

    const notifications = await dispatchAdminNotifications({
      relatedType: 'COURSE_PAYMENT_REQUEST',
      relatedId: existing.id,
      subject: `Manual course payment request: ${courseName}`,
      summary: `${req.student.full_name} (${req.student.email}) requested access to ${courseName}. Guide price: ₹${course.priceInr}. Contact the student to arrange payment; access is not granted until an admin confirms receipt.`,
      clientEmail: req.student.email,
      clientName: req.student.full_name,
    });
    return res.status(201).json({
      id: existing.id,
      status: 'PENDING',
      alreadyRequested: false,
      notifications,
    });
  });

  app.get('/api/students/wallet', requireStudent, async (req, res) => {
    const db = getDb();
    const account = (await db.prepare(
      'SELECT balance_paise AS balancePaise FROM wallet_accounts WHERE user_id = ?'
    ).get(req.student.id));
    if (!account) {
      (await db.prepare(
        'INSERT INTO wallet_accounts (user_id, balance_paise, updated_at) VALUES (?, 0, ?)'
      ).run(req.student.id, new Date().toISOString()));
    }
    const transactions = (await db.prepare(`
      SELECT id, type, amount_paise AS amountPaise, status, description,
        payment_order_id AS paymentOrderId, created_at AS createdAt
      FROM wallet_transactions
      WHERE user_id = ?
      ORDER BY id DESC
      LIMIT 20
    `).all(req.student.id));
    const balance = account?.balancePaise || 0;
    return res.json({ balancePaise: balance, transactions });
  });

  app.post('/api/students/wallet/recharge-order', requireStudent, async (req, res) => {
    const amount = Number(req.body?.amount);
    if (!Number.isInteger(amount) || amount < 500 || amount > 50000) {
      return res.status(400).json({ error: 'Choose a recharge amount from ₹500 to ₹50,000.' });
    }
    const settings = (await getSystemSettings());
    const keyId = settings.RAZORPAY_KEY_ID;
    const secret = settings.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret || keyId.includes('Demo')) {
      return res.status(503).json({ error: 'Razorpay is not configured. The wallet recharge cannot be opened yet.' });
    }
    const receipt = `WAL-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
    try {
      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount * 100,
          currency: 'INR',
          receipt,
          notes: {
            purpose: 'wallet-recharge',
            studentId: String(req.student.id),
            email: req.student.email,
          },
        }),
      });
      const order = await response.json();
      if (!response.ok || !order.id) {
        return res.status(502).json({ error: order.error?.description || 'Could not start wallet recharge.' });
      }
      const db = getDb();
      (await db.prepare(`
        INSERT INTO wallet_transactions
          (user_id, type, amount_paise, status, description, payment_order_id, created_at)
        VALUES (?, 'CREDIT', ?, 'PENDING', 'Wallet recharge', ?, ?)
      `).run(req.student.id, amount * 100, order.id, new Date().toISOString()));
      return res.status(201).json({ orderId: order.id, amount, currency: 'INR', razorpayKeyId: keyId });
    } catch {
      return res.status(502).json({ error: 'Could not connect to Razorpay.' });
    }
  });

  app.post('/api/students/wallet/recharge/verify', requireStudent, async (req, res) => {
    const { orderId, paymentId, signature } = req.body || {};
    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ error: 'Payment verification details are missing.' });
    }
    const settings = (await getSystemSettings());
    const secret = settings.RAZORPAY_KEY_SECRET;
    const keyId = settings.RAZORPAY_KEY_ID;
    const expected = crypto.createHmac('sha256', secret || '').update(`${orderId}|${paymentId}`).digest();
    const supplied = Buffer.from(String(signature), 'hex');
    if (!secret || supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
      return res.status(400).json({ error: 'Wallet payment signature verification failed.' });
    }

    try {
      const auth = `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}`;
      const [paymentResponse, orderResponse] = await Promise.all([
        fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: auth } }),
        fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, { headers: { Authorization: auth } }),
      ]);
      const [payment, order] = await Promise.all([paymentResponse.json(), orderResponse.json()]);
      if (!paymentResponse.ok || !orderResponse.ok || payment.status !== 'captured' ||
        payment.order_id !== orderId || order.id !== orderId ||
        order.notes?.purpose !== 'wallet-recharge' ||
        order.notes?.studentId !== String(req.student.id) ||
        payment.amount !== order.amount || payment.currency !== 'INR') {
        return res.status(400).json({ error: 'Payment is not captured for this wallet recharge.' });
      }
      const db = getDb();
      const pending = (await db.prepare(`
        SELECT id, amount_paise AS amountPaise
        FROM wallet_transactions
        WHERE user_id = ? AND payment_order_id = ? AND status = 'PENDING'
      `).get(req.student.id, orderId));
      if (!pending) return res.status(409).json({ error: 'This recharge is already completed or could not be found.' });
      if (pending.amountPaise !== order.amount) return res.status(400).json({ error: 'Recharge amount mismatch.' });

      (await db.exec('BEGIN IMMEDIATE'));
      try {
        const updated = (await db.prepare(`
          UPDATE wallet_transactions
          SET status = 'COMPLETED', payment_txn_id = ?
          WHERE id = ? AND status = 'PENDING'
        `).run(paymentId, pending.id));
        if (updated.changes !== 1) {
          (await db.exec('ROLLBACK'));
          return res.status(409).json({ error: 'This recharge has already been completed.' });
        }
        (await db.prepare(`
          INSERT INTO wallet_accounts (user_id, balance_paise, updated_at)
          VALUES (?, ?, ?)
          ON CONFLICT(user_id) DO UPDATE SET
            balance_paise = balance_paise + excluded.balance_paise,
            updated_at = excluded.updated_at
        `).run(req.student.id, pending.amountPaise, new Date().toISOString()));
        (await db.exec('COMMIT'));
      } catch (error) {
        (await db.exec('ROLLBACK'));
        throw error;
      }
      const account = (await db.prepare(
        'SELECT balance_paise AS balancePaise FROM wallet_accounts WHERE user_id = ?'
      ).get(req.student.id));
      return res.json({ balancePaise: account.balancePaise });
    } catch {
      return res.status(502).json({ error: 'Could not verify wallet recharge.' });
    }
  });

  app.post('/api/students/active-course', requireStudent, async (req, res) => {
    const courseName = String(req.body?.course || '').trim();
    const db = getDb();
    const enrollment = (await db.prepare(`
      SELECT course_name FROM student_course_enrollments
      WHERE student_id = ? AND course_name = ?
    `).get(req.student.id, courseName));
    if (!enrollment) return res.status(403).json({ error: 'You are not enrolled in this course yet.' });
    (await db.prepare('UPDATE portal_users SET course_interest = ? WHERE id = ?')
      .run(courseName, req.student.id));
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
    if ((await db.prepare('SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?')
      .get(req.student.id, courseName))) {
      return res.status(409).json({ error: 'You already have access to this course.' });
    }
    const settings = (await getSystemSettings());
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

  app.post('/api/students/course-wallet-purchase', requireStudent, async (req, res) => {
    const courseName = String(req.body?.course || '').trim();
    let catalog;
    try { catalog = getStudentCourseCatalog(); }
    catch (error) { return res.status(503).json({ error: error.message }); }
    const selected = catalog.find((item) => item.title === courseName);
    if (!selected) return res.status(400).json({ error: 'Select a valid course.' });

    const db = getDb();
    const transactionId = `wallet-course-${crypto.randomBytes(8).toString('hex')}`;
    (await db.exec('BEGIN IMMEDIATE'));
    try {
      if ((await db.prepare('SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?')
        .get(req.student.id, courseName))) {
        (await db.exec('ROLLBACK'));
        return res.status(409).json({ error: 'You already have access to this course.' });
      }
      const account = (await db.prepare(
        'SELECT balance_paise AS balancePaise FROM wallet_accounts WHERE user_id = ?'
      ).get(req.student.id));
      const courseAmountPaise = selected.priceInr * 100;
      if (!account || account.balancePaise < courseAmountPaise) {
        (await db.exec('ROLLBACK'));
        return res.status(402).json({ error: 'Your wallet balance is not enough for this course. Recharge your wallet first.' });
      }

      const now = new Date().toISOString();
      (await db.prepare(`
        INSERT INTO student_course_enrollments
          (student_id, course_name, enrolled_at, payment_id, order_id, amount_inr)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(req.student.id, courseName, now, transactionId, transactionId, selected.priceInr));
      (await db.prepare(`
        UPDATE wallet_accounts SET balance_paise = balance_paise - ?, updated_at = ?
        WHERE user_id = ?
      `).run(courseAmountPaise, now, req.student.id));
      (await db.prepare(`
        INSERT INTO wallet_transactions
          (user_id, type, amount_paise, status, description, payment_txn_id, created_at)
        VALUES (?, 'DEBIT', ?, 'COMPLETED', ?, ?, ?)
      `).run(req.student.id, courseAmountPaise, `Course purchase: ${courseName}`, transactionId, now));
      (await db.prepare('UPDATE portal_users SET course_interest = ? WHERE id = ?')
        .run(courseName, req.student.id));
      (await db.exec('COMMIT'));
      const updatedAccount = (await db.prepare(
        'SELECT balance_paise AS balancePaise FROM wallet_accounts WHERE user_id = ?'
      ).get(req.student.id));
      return res.status(201).json({ course: courseName, balancePaise: updatedAccount.balancePaise });
    } catch (error) {
      (await db.exec('ROLLBACK'));
      throw error;
    }
  });

  app.post('/api/students/additional-course-payment/verify', requireStudent, async (req, res) => {
    const courseName = String(req.body?.course || '').trim();
    const { orderId, paymentId, signature } = req.body || {};
    const db = getDb();
    if (!STUDENT_COURSE_CATALOG[courseName]) return res.status(400).json({ error: 'Select a valid course.' });
    if (!orderId || !paymentId || !signature) return res.status(400).json({ error: 'Payment verification details are missing.' });
    if ((await db.prepare('SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?')
      .get(req.student.id, courseName))) {
      return res.status(409).json({ error: 'You already have access to this course.' });
    }

    const settings = (await getSystemSettings());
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
      (await db.exec('BEGIN IMMEDIATE'));
      try {
        (await db.prepare(`INSERT INTO student_course_enrollments
          (student_id, course_name, enrolled_at, payment_id, order_id, amount_inr)
          VALUES (?, ?, ?, ?, ?, ?)`)
          .run(req.student.id, courseName, now, paymentId, orderId, selected.priceInr));
        (await db.prepare('UPDATE portal_users SET course_interest = ? WHERE id = ?')
          .run(courseName, req.student.id));
        (await db.exec('COMMIT'));
      } catch (error) {
        (await db.exec('ROLLBACK'));
        if (isUniqueConstraintViolation(error)) {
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
    const settings = (await getSystemSettings());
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
      (await db.exec('BEGIN IMMEDIATE'));
      try {
        if ((await db.prepare("SELECT id FROM portal_users WHERE email = ? AND role = 'STUDENT'").get(normalizedEmail))) {
          (await db.exec('ROLLBACK'));
          return res.status(409).json({ error: 'Payment was received, but this email already has an account. Please log in or contact support.' });
        }
        const now = new Date().toISOString();
        const result = (await db.prepare(`INSERT INTO portal_users
          (full_name, email, phone, password_hash, role, created_at, email_verified, course_interest)
          VALUES (?, ?, ?, ?, 'STUDENT', ?, 1, ?)`)
          .run(name, normalizedEmail, mobile, hashStudentPassword(password), now, selectedCourse));
        const studentId = Number(result.lastInsertRowid);
        (await db.prepare('INSERT OR IGNORE INTO student_profiles (user_id) VALUES (?)').run(studentId));
        (await db.prepare(`INSERT INTO student_course_enrollments
          (student_id, course_name, enrolled_at, payment_id, order_id, amount_inr)
          VALUES (?, ?, ?, ?, ?, ?)`)
          .run(studentId, selectedCourse, now, paymentId, orderId, order.amount / 100));
        const token = createStudentToken(studentId);
        (await db.exec('COMMIT'));
        return res.status(201).json({
          success: true,
          token,
          student: { id: studentId, full_name: name, email: normalizedEmail, phone: mobile, course_interest: selectedCourse, role: 'STUDENT' },
          payment: { course: selectedCourse, amountInr: order.amount / 100, paymentId },
        });
      } catch (error) {
        (await db.exec('ROLLBACK'));
        throw error;
      }
    } catch (error) {
      console.error('Course payment verification failed:', error);
      return res.status(502).json({ error: 'Could not verify the course payment. Please contact support before retrying checkout.' });
    }
  });

  app.post('/api/students/login', async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) {
      return res.status(400).json({ error: 'Enter your email and password.' });
    }

    const student = (await getDb()
      .prepare(
        `SELECT id, full_name, email, phone, course_interest, role,
                password_hash, email_verified
         FROM portal_users
         WHERE email = ? AND role = 'STUDENT'`
      )
      .get(email));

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

  app.post('/api/customers/register', async (req, res) => {
    const name = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').replace(/\D/g, '');
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (name.length < 2 || name.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^\d{10}$/.test(phone) || password.length < 8) {
      return res.status(400).json({ error: 'Enter your name, a valid email, 10-digit phone, and password with at least 8 characters.' });
    }
    if (!STUDENT_SESSION_SECRET) {
      return res.status(503).json({ error: 'Customer sign-up is temporarily unavailable because the session secret is not configured.' });
    }
    const db = getDb();
    if ((await db.prepare('SELECT id FROM portal_users WHERE email = ?').get(email))) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in with that account.' });
    }
    try {
      (await db.exec('BEGIN IMMEDIATE'));
      const now = new Date().toISOString();
      const created = (await db.prepare(`
        INSERT INTO portal_users
          (full_name, email, phone, password_hash, role, created_at, email_verified)
        VALUES (?, ?, ?, ?, 'CUSTOMER', ?, 1)
      `).run(name, email, phone, hashStudentPassword(password), now));
      const customerId = Number(created.lastInsertRowid);
      (await db.prepare(`
        INSERT INTO wallet_accounts (user_id, balance_paise, updated_at) VALUES (?, 0, ?)
      `).run(customerId, now));
      const token = createPortalToken(customerId, 'CUSTOMER');
      (await db.exec('COMMIT'));
      return res.status(201).json({
        token,
        customer: { id: customerId, full_name: name, email, phone, role: 'CUSTOMER' },
      });
    } catch (error) {
      try { (await db.exec('ROLLBACK')); } catch { /* No transaction remained open. */ }
      if (isUniqueConstraintViolation(error)) {
        return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      }
      console.error('Customer registration failed:', error);
      return res.status(500).json({ error: 'Could not create the customer account.' });
    }
  });

  app.post('/api/customers/login', async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) return res.status(400).json({ error: 'Enter your email and password.' });
    const customer = (await getDb().prepare(`
      SELECT id, full_name, email, phone, password_hash
      FROM portal_users WHERE email = ? AND role = 'CUSTOMER'
    `).get(email));
    if (!customer || !verifyStudentPassword(password, customer.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    try {
      const token = createPortalToken(Number(customer.id), 'CUSTOMER');
      return res.json({
        token,
        customer: {
          id: Number(customer.id),
          full_name: customer.full_name,
          email: customer.email,
          phone: customer.phone,
          role: 'CUSTOMER',
        },
      });
    } catch (error) {
      console.error('Customer login session error:', error);
      return res.status(503).json({ error: 'Customer login is temporarily unavailable.' });
    }
  });

  app.get('/api/customers/wallet', requireCustomer, async (req, res) => {
    const db = getDb();
    const account = (await db.prepare(
      'SELECT balance_paise AS balancePaise FROM wallet_accounts WHERE user_id = ?'
    ).get(req.customer.id));
    if (!account) {
      (await db.prepare('INSERT INTO wallet_accounts (user_id, balance_paise, updated_at) VALUES (?, 0, ?)')
        .run(req.customer.id, new Date().toISOString()));
    }
    const transactions = (await db.prepare(`
      SELECT id, type, amount_paise AS amountPaise, status, description, created_at AS createdAt
      FROM wallet_transactions WHERE user_id = ? ORDER BY id DESC LIMIT 20
    `).all(req.customer.id));
    return res.json({ balancePaise: account?.balancePaise || 0, transactions });
  });

  app.post('/api/customers/wallet/recharge-order', requireCustomer, async (req, res) => {
    const amount = Number(req.body?.amount);
    if (!Number.isInteger(amount) || amount < 500 || amount > 50000) {
      return res.status(400).json({ error: 'Choose a recharge amount from ₹500 to ₹50,000.' });
    }
    const settings = (await getSystemSettings());
    const keyId = settings.RAZORPAY_KEY_ID;
    const secret = settings.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret || keyId.includes('Demo')) {
      return res.status(503).json({ error: 'Razorpay is not configured. Customer wallet recharge is unavailable.' });
    }
    const receipt = `CUSWAL-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
    try {
      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount * 100,
          currency: 'INR',
          receipt,
          notes: { purpose: 'customer-wallet-recharge', customerId: String(req.customer.id), email: req.customer.email },
        }),
      });
      const order = await response.json();
      if (!response.ok || !order.id) {
        return res.status(502).json({ error: order.error?.description || 'Could not start wallet recharge.' });
      }
      (await getDb().prepare(`
        INSERT INTO wallet_transactions
          (user_id, type, amount_paise, status, description, payment_order_id, created_at)
        VALUES (?, 'CREDIT', ?, 'PENDING', 'Customer wallet recharge', ?, ?)
      `).run(req.customer.id, amount * 100, order.id, new Date().toISOString()));
      return res.status(201).json({ orderId: order.id, amount, currency: 'INR', razorpayKeyId: keyId });
    } catch {
      return res.status(502).json({ error: 'Could not connect to Razorpay.' });
    }
  });

  app.post('/api/customers/wallet/recharge/verify', requireCustomer, async (req, res) => {
    const { orderId, paymentId, signature } = req.body || {};
    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ error: 'Payment verification details are missing.' });
    }
    const settings = (await getSystemSettings());
    const secret = settings.RAZORPAY_KEY_SECRET;
    const keyId = settings.RAZORPAY_KEY_ID;
    const expected = crypto.createHmac('sha256', secret || '').update(`${orderId}|${paymentId}`).digest();
    const supplied = Buffer.from(String(signature), 'hex');
    if (!secret || supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
      return res.status(400).json({ error: 'Wallet payment signature verification failed.' });
    }
    try {
      const auth = `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}`;
      const [paymentResponse, orderResponse] = await Promise.all([
        fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: auth } }),
        fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, { headers: { Authorization: auth } }),
      ]);
      const [payment, order] = await Promise.all([paymentResponse.json(), orderResponse.json()]);
      if (!paymentResponse.ok || !orderResponse.ok || payment.status !== 'captured' ||
        payment.order_id !== orderId || order.id !== orderId ||
        order.notes?.purpose !== 'customer-wallet-recharge' ||
        order.notes?.customerId !== String(req.customer.id) ||
        payment.amount !== order.amount || payment.currency !== 'INR') {
        return res.status(400).json({ error: 'Payment is not captured for this customer wallet recharge.' });
      }
      const db = getDb();
      const pending = (await db.prepare(`
        SELECT id, amount_paise AS amountPaise FROM wallet_transactions
        WHERE user_id = ? AND payment_order_id = ? AND status = 'PENDING'
      `).get(req.customer.id, orderId));
      if (!pending) return res.status(409).json({ error: 'This recharge is already completed or could not be found.' });
      if (pending.amountPaise !== order.amount) return res.status(400).json({ error: 'Recharge amount mismatch.' });
      (await db.exec('BEGIN IMMEDIATE'));
      try {
        const updated = (await db.prepare(`
          UPDATE wallet_transactions SET status = 'COMPLETED', payment_txn_id = ?
          WHERE id = ? AND status = 'PENDING'
        `).run(paymentId, pending.id));
        if (updated.changes !== 1) {
          (await db.exec('ROLLBACK'));
          return res.status(409).json({ error: 'This recharge has already been completed.' });
        }
        (await db.prepare(`
          INSERT INTO wallet_accounts (user_id, balance_paise, updated_at) VALUES (?, ?, ?)
          ON CONFLICT(user_id) DO UPDATE SET
            balance_paise = balance_paise + excluded.balance_paise,
            updated_at = excluded.updated_at
        `).run(req.customer.id, pending.amountPaise, new Date().toISOString()));
        (await db.exec('COMMIT'));
      } catch (error) {
        (await db.exec('ROLLBACK'));
        throw error;
      }
      const account = (await db.prepare('SELECT balance_paise AS balancePaise FROM wallet_accounts WHERE user_id = ?')
        .get(req.customer.id));
      return res.json({ balancePaise: account.balancePaise });
    } catch {
      return res.status(502).json({ error: 'Could not verify wallet recharge.' });
    }
  });

  app.post('/api/customers/wallet/book', requireCustomer, async (req, res) => {
    const {
      serviceId,
      clientType = 'B2C',
      slotDate,
      slotTime,
      dob = '',
      notes = '',
      requestId,
      packageId: requestedPackageId = '',
    } = req.body || {};
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(requestId || ''))) {
      return res.status(400).json({ error: 'A valid booking request ID is required.' });
    }
    const service = SERVICES.find((item) => item.id === String(serviceId || '').trim());
    if (!service || typeof slotDate !== 'string' || typeof slotTime !== 'string' ||
      !slotDate.trim() || !slotTime.trim() ||
      !['B2C', 'B2B'].includes(clientType) ||
      (dob && typeof dob !== 'string') || (notes && typeof notes !== 'string')) {
      return res.status(400).json({ error: 'Choose a valid consultation and available time slot.' });
    }
    if (service.priceInr <= 0) {
      return res.status(400).json({ error: 'Free consultations do not need wallet payment.' });
    }
    const packageId = String(requestedPackageId || '').trim().toLowerCase();
    let selectedPackage = null;
    if (packageId) {
      if (service.id !== 'marriage-horoscope-compatibility' || !isMarriageCompatibilityPlanId(packageId)) {
        return res.status(400).json({ error: 'Select a valid package for this consultation.' });
      }
      selectedPackage = MARRIAGE_COMPATIBILITY_PRICING[packageId];
    }
    const amount = selectedPackage?.standardPriceInr ?? service.priceInr;
    const serviceTitle = selectedPackage ? `${service.title} — ${selectedPackage.name} Package` : service.title;
    const referenceCode = `NNN-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const transactionId = `WALLET-${crypto.randomBytes(8).toString('hex')}`;
    const db = getDb();
    (await db.exec('BEGIN IMMEDIATE'));
    let bookingId;
    try {
      const previous = (await db.prepare(`
        SELECT b.id, b.reference_code AS referenceCode, b.service_title AS serviceTitle,
          b.slot_date AS slotDate, b.slot_time AS slotTime, b.amount, b.currency,
          b.payment_order_id AS orderId, b.payment_status AS paymentStatus
        FROM customer_wallet_booking_requests r
        JOIN bookings b ON b.id = r.booking_id
        WHERE r.user_id = ? AND r.request_id = ?
      `).get(req.customer.id, requestId));
      if (previous) {
        (await db.exec('COMMIT'));
        const account = (await db.prepare('SELECT balance_paise AS balancePaise FROM wallet_accounts WHERE user_id = ?')
          .get(req.customer.id));
        return res.json({
          booking: { ...previous, gateway: 'wallet' },
          balancePaise: account.balancePaise,
        });
      }
      if (!(await isBookableSlot(db, slotDate, slotTime))) {
        (await db.exec('ROLLBACK'));
        return res.status(400).json({ error: 'That consultation slot is no longer available. Please choose another slot.' });
      }
      const account = (await db.prepare('SELECT balance_paise FROM wallet_accounts WHERE user_id = ?')
        .get(req.customer.id));
      if (!account || account.balance_paise < amount * 100) {
        (await db.exec('ROLLBACK'));
        return res.status(402).json({ error: 'Your wallet balance is not enough for this consultation. Recharge your wallet first.' });
      }
      const now = new Date().toISOString();
      const booking = (await db.prepare(`
        INSERT INTO bookings
          (reference_code, full_name, email, phone, dob, service_id, service_title, client_type,
           slot_date, slot_time, amount, currency, payment_gateway, payment_status,
           payment_order_id, payment_txn_id, notes, created_at, appointment_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'INR', 'wallet', 'PAID', ?, ?, ?, ?, 'CONFIRMED')
      `).run(
        referenceCode, req.customer.full_name, req.customer.email, req.customer.phone || '',
        String(dob || '').trim().slice(0, 20), service.id, serviceTitle, clientType, slotDate, slotTime,
        amount, transactionId, transactionId, String(notes || '').trim().slice(0, 2000), now,
      ));
      bookingId = Number(booking.lastInsertRowid);
      (await db.prepare(`
        INSERT INTO customer_wallet_booking_requests (user_id, request_id, booking_id, created_at)
        VALUES (?, ?, ?, ?)
      `).run(req.customer.id, requestId, bookingId, now));
      (await db.prepare('UPDATE wallet_accounts SET balance_paise = balance_paise - ?, updated_at = ? WHERE user_id = ?')
        .run(amount * 100, now, req.customer.id));
      (await db.prepare(`
        INSERT INTO wallet_transactions
          (user_id, type, amount_paise, status, description, payment_txn_id, created_at)
        VALUES (?, 'DEBIT', ?, 'COMPLETED', ?, ?, ?)
      `).run(req.customer.id, amount * 100, `Consultation booking: ${serviceTitle}`, transactionId, now));
      (await db.exec('COMMIT'));
    } catch (error) {
      (await db.exec('ROLLBACK'));
      console.error('Customer wallet booking failed:', error);
      return res.status(500).json({ error: 'Could not complete the wallet booking.' });
    }
    const notifications = await dispatchAdminNotifications({
      relatedType: 'BOOKING',
      relatedId: bookingId,
      subject: `Wallet Booking Paid: ${referenceCode}`,
      summary: `${req.customer.full_name} booked "${serviceTitle}" on ${slotDate} at ${slotTime} using their wallet.`,
      clientEmail: req.customer.email,
      clientPhone: req.customer.phone || undefined,
      clientName: req.customer.full_name,
    });
    const account = (await db.prepare('SELECT balance_paise AS balancePaise FROM wallet_accounts WHERE user_id = ?')
      .get(req.customer.id));
    return res.status(201).json({
      booking: { id: bookingId, referenceCode, serviceTitle, slotDate, slotTime, amount, currency: 'INR', gateway: 'wallet', orderId: transactionId, paymentStatus: 'PAID' },
      balancePaise: account.balancePaise,
      notifications,
    });
  });

  app.get('/api/students/progress', requireStudent, async (req, res) => {
    const courseName = String(req.query.course || req.student.course_interest || '').trim();
    const enrolled = (await getDb().prepare(`
      SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?
    `).get(req.student.id, courseName));
    if (!enrolled) return res.status(403).json({ error: 'You are not enrolled in this course.' });
    const rows = (await getDb().prepare(
      'SELECT module_key FROM student_module_progress WHERE student_id = ? AND course_name = ? ORDER BY completed_at'
    ).all(req.student.id, courseName));
    return res.json({ completedModules: rows.map((row) => row.module_key) });
  });

  app.post('/api/students/progress', requireStudent, async (req, res) => {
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
    if (!(await db.prepare(`SELECT 1 FROM student_course_enrollments WHERE student_id = ? AND course_name = ?`)
      .get(req.student.id, courseName))) {
      return res.status(403).json({ error: 'You are not enrolled in this course.' });
    }
    if (req.body.completed) {
      (await db.prepare(`INSERT INTO student_module_progress
        (student_id, course_name, module_key, completed_at) VALUES (?, ?, ?, ?)
        ON CONFLICT (student_id, course_name, module_key)
        DO UPDATE SET completed_at = excluded.completed_at`)
        .run(req.student.id, courseName, moduleKey, new Date().toISOString()));
    } else {
      (await db.prepare('DELETE FROM student_module_progress WHERE student_id = ? AND course_name = ? AND module_key = ?')
        .run(req.student.id, courseName, moduleKey));
    }
    return res.json({ saved: true });
  });

  app.get('/api/admin/gallery', requireAdmin, async (_req, res) => {
    const gallery = (await getDb()
      .prepare(
        `SELECT id, title, category, caption, image_url AS imageUrl, created_at AS createdAt
         FROM gallery_media ORDER BY id DESC`
      )
      .all());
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
    async (req, res) => {
      const { title, category, caption = '' } = req.body;
      if (!req.file) {
        return res.status(400).json({ error: 'Please select an image.' });
      }
      if (!title?.trim() || !validGalleryCategories.includes(category)) {
        if (req.file.path) fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: 'Please provide a title and valid category.' });
      }
      const uploaded = await uploadGalleryImage(req.file);
      const createdAt = new Date().toISOString();
      let result;
      try {
        result = await getDb()
          .prepare(
            `INSERT INTO gallery_media (title, category, caption, image_url, created_at)
             VALUES (?, ?, ?, ?, ?)`
          )
          .run(title.trim(), category, String(caption).trim(), uploaded.imageUrl, createdAt);
      } catch (error) {
        if (uploaded.publicId) {
          try {
            await cloudinary.uploader.destroy(uploaded.publicId, { resource_type: 'image' });
          } catch (cleanupError) {
            console.error('Failed to clean up an unreferenced Cloudinary gallery image:', cleanupError);
          }
        }
        throw error;
      }

      return res.status(201).json({
        success: true,
        id: Number(result.lastInsertRowid),
        imageUrl: uploaded.imageUrl,
      });
    }
  );

  app.get('/api/reviews', async (_req, res) => {
    const rows = (await getDb()
      .prepare('SELECT * FROM reviews WHERE status = ? AND is_demo = 0 ORDER BY id DESC')
      .all('APPROVED'));
    res.json({ reviews: rows });
  });

  app.post('/api/reviews', async (req, res) => {
    const { authorName, serviceTitle, rating = 5, comment, location = 'Bengaluru' } = req.body || {};
    if (!authorName || !comment) {
      return res.status(400).json({ error: 'Author name and review comment are required.' });
    }
    const now = new Date().toISOString();
    const info = (await getDb()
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
      ));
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
    const otpInsert = (await getDb()
      .prepare(
        'INSERT INTO otp_codes (phone, code, expires_at, verified, created_at) VALUES (?, ?, ?, 0, ?)'
      )
      .run(cleaned, code, expiresAt, now));

    const smsResult = await sendRealSms({
      to: cleaned,
      message: `Your Garuda Nakuli & Nakshatra Numerology verification code is: ${code}. Valid for 5 minutes.`,
    });

    if (process.env.NODE_ENV === 'production' && !smsResult.sent) {
      (await getDb().prepare('DELETE FROM otp_codes WHERE id = ?').run(otpInsert.lastInsertRowid));
      return res.status(503).json({
        error: 'SMS delivery is not configured or is temporarily unavailable. Please try again later.',
      });
    }

    return res.json({
      message: 'Verification OTP generated.',
      phone: cleaned,
      expiresInSeconds: 300,
      deliveryMode: smsResult.mode,
      ...(process.env.NODE_ENV === 'production' ? {} : { demoOtp: code }),
    });
  });

  app.post('/api/otp/verify', async (req, res) => {
    const { phone, code } = req.body || {};
    const cleaned = String(phone || '').replace(/[^\d+]/g, '');
    const otpInput = String(code || '').trim();
    if (!cleaned || otpInput.length !== 6) {
      return res.status(400).json({ error: 'Phone number and 6-digit OTP are required.' });
    }
    const db = getDb();
    const record = (await db
      .prepare('SELECT * FROM otp_codes WHERE phone = ? ORDER BY id DESC LIMIT 1')
      .get(cleaned));
    if (!record) {
      return res.status(404).json({ error: 'No OTP requested for this phone number.' });
    }
    if (Date.now() > record.expires_at) {
      return res.status(400).json({ error: 'OTP has expired. Please request a new code.' });
    }
    if (record.code !== otpInput) {
      return res.status(400).json({ error: 'Invalid OTP code. Please try again.' });
    }
    (await db.prepare('UPDATE otp_codes SET verified = 1 WHERE id = ?').run(record.id));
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
      compatibilityOfferRequested = false,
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
    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedPhone = normalizeCompatibilityOfferPhone(phone);
    let info;
    if (compatibilityOfferRequested === true) {
      if (!String(serviceCategory).toLowerCase().includes('marriage compatibility')) {
        return res.status(400).json({ error: 'The compatibility offer can only be requested for marriage compatibility.' });
      }
      const settings = (await getSystemSettings());
      const expiresOn =
        settings[COMPATIBILITY_OFFER_EXPIRY_SETTING] ||
        MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE;
      const expiryTimestamp = getDateOnlyExpiryTimestamp(expiresOn);
      if (expiryTimestamp === null) {
        console.error('Marriage compatibility offer expiry date is invalid:', expiresOn);
        return res.status(500).json({ error: 'The compatibility offer is temporarily unavailable.' });
      }
      if (expiryTimestamp < Date.now()) {
        return res.status(410).json({ error: 'The compatibility offer has expired.' });
      }

      try {
        (await db.exec('BEGIN IMMEDIATE'));
        info = (await db.prepare(
          `INSERT INTO enquiries
           (full_name, email, phone, otp_verified, service_category, client_type, dob, query_message, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'NEW', ?)`
        ).run(
          String(fullName).trim(),
          String(email).trim(),
          String(phone).trim(),
          otpVerified ? 1 : 0,
          String(serviceCategory).trim(),
          String(clientType).trim(),
          String(dob || '').trim(),
          String(queryMessage).trim(),
          now
        ));
        (await db.prepare(`
          INSERT INTO compatibility_offer_requests
            (normalized_email, normalized_phone, enquiry_id, expires_at, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          normalizedEmail,
          normalizedPhone,
          Number(info.lastInsertRowid),
          expiresOn,
          now
        ));
        (await db.exec('COMMIT'));
      } catch (error) {
        try { (await db.exec('ROLLBACK')); } catch {}
        if (isUniqueConstraintViolation(error)) {
          return res.status(409).json({
            error: 'The 50% offer can only be requested once per email address and phone number.',
          });
        }
        console.error('Compatibility offer request failed:', error);
        return res.status(500).json({ error: 'Unable to submit the compatibility offer request.' });
      }
    } else {
      info = (await db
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
        ));
    }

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

  app.post('/api/kundali/match', (req, res) => {
    let groomBirthDateTime;
    let brideBirthDateTime;
    try {
      groomBirthDateTime = parseLocalBirthDateTime(req.body?.groom);
      brideBirthDateTime = parseLocalBirthDateTime(req.body?.bride);
    } catch (error) {
      return res.status(400).json({
        error: error instanceof Error ? error.message : 'Enter valid birth details.',
      });
    }

    try {
      // Ashtakoota scores use geocentric Moon placements; location-dependent chart results are not returned.
      const observer = new Observer(0, 0, 0);
      const config = { ayanamsa: 'lahiri', houseSystem: 'whole_sign' };
      const groom = getKundli(groomBirthDateTime, observer, config);
      const bride = getKundli(brideBirthDateTime, observer, config);
      const match = matchKundli(groom, bride);

      return res.json({
        system: 'Ashtakoota Guna Milan',
        ayanamsa: 'Lahiri',
        score: match.ashtakoot.totalScore,
        maxScore: 36,
        groomMoon: {
          rashi: groom.planets.Moon.rashiName,
          nakshatra: groom.planets.Moon.nakshatra,
        },
        brideMoon: {
          rashi: bride.planets.Moon.rashiName,
          nakshatra: bride.planets.Moon.nakshatra,
        },
        kootas: match.ashtakoot.kootas.map((koota) => ({
          name: koota.name,
          score: koota.score,
          maxScore: koota.maxScore,
          groom: koota.boy,
          bride: koota.girl,
          details: koota.description,
          area: koota.area,
        })),
      });
    } catch (error) {
      console.error('Kundali Ashtakoota calculation failed:', error);
      return res.status(500).json({
        error: 'Could not calculate the Guna Milan score. Please verify the birth details and try again.',
      });
    }
  });

  app.post('/api/bookings/manual', async (req, res) => {
    const {
      fullName,
      email,
      phone,
      dob = '',
      serviceId,
      packageId: requestedPackageId = '',
      clientType = 'B2C',
      slotDate,
      slotTime,
      notes = '',
    } = req.body || {};

    if (!fullName || !email || !phone || !serviceId ||
        typeof slotDate !== 'string' || typeof slotTime !== 'string' || !slotDate || !slotTime) {
      return res.status(400).json({
        error: 'Name, email, phone, service, date, and time slot are required.',
      });
    }
    if (!(await isBookableSlot(getDb(), slotDate, slotTime))) {
      return res.status(409).json({ error: 'That consultation slot is unavailable. Please choose another time.' });
    }

    const service = SERVICES.find((s) => s.id === serviceId);
    if (!service) {
      return res.status(404).json({ error: 'Selected consultation service was not found.' });
    }

    const packageId = String(requestedPackageId || '').trim().toLowerCase();
    let selectedPackage = null;
    if (packageId) {
      if (
        service.id !== 'marriage-horoscope-compatibility' ||
        !isMarriageCompatibilityPlanId(packageId)
      ) {
        return res.status(400).json({ error: 'Select a valid package for this service.' });
      }
      selectedPackage = MARRIAGE_COMPATIBILITY_PRICING[packageId];
    }
    const bookingServiceTitle = selectedPackage
      ? `${service.title} — ${selectedPackage.name} Package`
      : service.title;

    const isFree = service.priceInr === 0;
    const currency = 'INR';
    const amount = isFree
      ? 0
      : selectedPackage?.standardPriceInr ?? service.priceInr;
    const referenceCode = `NNN-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    let orderId = isFree ? `WAIVER-${crypto.randomBytes(4).toString('hex').toUpperCase()}` : '';
    const paymentStatus = isFree ? 'WAIVED_CONFIRMED' : 'AWAITING_PAYMENT';
    const now = new Date().toISOString();

    const db = getDb();
    (await db.exec('BEGIN IMMEDIATE'));
    let bookingId;
    try {
      if (!(await isBookableSlot(db, String(slotDate), String(slotTime)))) {
        (await db.exec('ROLLBACK'));
        return res.status(409).json({ error: 'That consultation slot has just been booked. Please choose another time.' });
      }
      const result = (await db.prepare(
        `INSERT INTO bookings
         (reference_code, full_name, email, phone, dob, service_id, service_title, client_type,
          slot_date, slot_time, amount, currency, payment_gateway, payment_status, payment_order_id,
          payment_txn_id, notes, created_at, appointment_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        referenceCode,
        String(fullName).trim(),
        String(email).trim(),
        String(phone).trim(),
        String(dob || '').trim(),
        service.id,
        bookingServiceTitle,
        String(clientType),
        String(slotDate),
        String(slotTime),
        amount,
        currency,
        isFree ? 'hardship_waiver' : 'manual',
        paymentStatus,
        orderId || null,
        isFree ? `FREE-${referenceCode}` : null,
        String(notes || '').trim(),
        now,
        isFree ? 'CONFIRMED' : 'PENDING_PAYMENT'
      ));
      bookingId = Number(result.lastInsertRowid);
      (await db.exec('COMMIT'));
    } catch (error) {
      (await db.exec('ROLLBACK'));
      console.error('Consultation booking could not reserve its slot:', error);
      return res.status(500).json({ error: 'Could not reserve the selected consultation slot.' });
    }

    let notifications = null;
    if (isFree) {
      notifications = await dispatchAdminNotifications({
        relatedType: 'BOOKING',
        relatedId: bookingId,
        subject: `Compassion Consultation Confirmed: ${referenceCode}`,
        summary: `${fullName} reserved a Free Compassion Session for "${bookingServiceTitle}" on ${slotDate} at ${slotTime}.`,
        clientEmail: email,
        clientName: fullName,
      });
    } else {
      notifications = await dispatchAdminNotifications({
        relatedType: 'BOOKING_REQUEST',
        relatedId: bookingId,
        subject: `New consultation request: ${referenceCode}`,
        summary: `${fullName} requested "${bookingServiceTitle}" on ${slotDate} at ${slotTime}. Fee: ₹${amount}. Payment has not been received; please contact the customer to arrange payment.`,
        clientEmail: email,
        clientName: fullName,
      });
    }

    return res.status(201).json({
      booking: {
        id: bookingId,
        referenceCode,
        serviceTitle: bookingServiceTitle,
        slotDate,
        slotTime,
        amount,
        currency,
        gateway: isFree ? 'hardship_waiver' : 'manual',
        orderId: orderId || undefined,
        paymentStatus,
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
    const booking = (await db
      .prepare('SELECT * FROM bookings WHERE payment_order_id = ?')
      .get(String(orderId)));

    if (!booking) {
      return res.status(404).json({ error: 'Booking order not found.' });
    }

    if (booking.payment_gateway !== 'razorpay') {
      return res.status(400).json({ error: 'This payment gateway cannot be verified here.' });
    }
    if (booking.appointment_status === 'CANCELLED') {
      return res.status(409).json({ error: 'This booking was cancelled. Please contact support if you completed a payment.' });
    }
    if (!paymentId || !signature) {
      return res.status(400).json({ error: 'Razorpay payment verification details are required.' });
    }

    const secret = (await getSystemSettings()).RAZORPAY_KEY_SECRET;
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
            Authorization: `Basic ${Buffer.from(`${(await getSystemSettings()).RAZORPAY_KEY_ID}:${secret}`).toString('base64')}`,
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
    const confirmation = (await db.prepare(`
      UPDATE bookings
      SET payment_status = ?, payment_txn_id = ?, appointment_status = ?
      WHERE id = ? AND appointment_status != 'CANCELLED'
    `).run(
      'PAID',
      txnId,
      'CONFIRMED',
      booking.id
    ));
    if (confirmation.changes !== 1) {
      return res.status(409).json({
        error: 'This booking was cancelled while payment was being verified. Please contact support.',
      });
    }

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
    const info = (await db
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
      ));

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
    const name = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').replace(/\D/g, '');
    const course = String(req.body?.course || '').trim();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{10}$/.test(phone) || !Object.hasOwn(STUDENT_COURSE_CATALOG, course) || password.length < 8) {
      return res.status(400).json({ error: 'Enter your name, valid email, 10-digit phone, select a course, and use a password with at least 8 characters.' });
    }
    if (!STUDENT_SESSION_SECRET) {
      return res.status(503).json({ error: 'Student sign-up is temporarily unavailable because the session secret is not configured.' });
    }

    const db = getDb();
    if ((await db.prepare("SELECT id FROM portal_users WHERE email = ? AND role = 'STUDENT'").get(email))) {
      return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
    }

    try {
      (await db.exec('BEGIN IMMEDIATE'));
      const now = new Date().toISOString();
      const result = (await db.prepare(`INSERT INTO portal_users
        (full_name, email, phone, password_hash, role, created_at, email_verified, course_interest)
        VALUES (?, ?, ?, ?, 'STUDENT', ?, 1, ?)`)
        .run(name, email, phone, hashStudentPassword(password), now, course));
      const studentId = Number(result.lastInsertRowid);
      (await db.prepare('INSERT OR IGNORE INTO student_profiles (user_id) VALUES (?)').run(studentId));
      const token = createStudentToken(studentId);
      (await db.exec('COMMIT'));
      return res.status(201).json({
        success: true,
        token,
        student: { id: studentId, full_name: name, email, phone, course_interest: course, role: 'STUDENT' },
        message: 'Your student account is ready. Course enrollment and payment can be completed later.',
      });
    } catch (error) {
      try { (await db.exec('ROLLBACK')); } catch { /* No transaction remained open. */ }
      if (isUniqueConstraintViolation(error)) {
        return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
      }
      console.error('Student registration failed:', error);
      return res.status(500).json({ error: 'Could not create the student account. Please try again.' });
    }
  });

  app.get('/api/students/verify', async (req, res) => {
    const token = String(req.query.token || '');
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).send('Invalid verification link.');
    }

    const db = getDb();
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const record = (await db
      .prepare(
        `SELECT user_id, expires_at
         FROM student_email_verifications
         WHERE token_hash = ?`
      )
      .get(tokenHash));

    if (!record) {
      return res.status(400).send('This verification link is invalid or has already been used.');
    }

    if (Date.now() > record.expires_at) {
      (await db.prepare('DELETE FROM student_email_verifications WHERE user_id = ?').run(record.user_id));
      return res.status(400).send('This verification link has expired. Please contact support.');
    }

    (await db.prepare(
      `UPDATE portal_users
       SET email_verified = 1
       WHERE id = ? AND role = 'STUDENT'`
    ).run(record.user_id));

    (await db.prepare('DELETE FROM student_email_verifications WHERE user_id = ?').run(record.user_id));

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
    const student = (await db
      .prepare(
        `SELECT id, full_name, email, email_verified
         FROM portal_users WHERE email = ? AND role = 'STUDENT'`
      )
      .get(normalizedEmail));
    const genericMessage = 'If your account needs verification, a new link has been sent.';
    if (!student || student.email_verified) {
      return res.json({ success: true, message: genericMessage });
    }

    const previous = (await db
      .prepare(
        `SELECT token_hash, expires_at, created_at
         FROM student_email_verifications WHERE user_id = ?`
      )
      .get(student.id));
    if (previous && Date.now() - Date.parse(previous.created_at) < 60_000) {
      return res.status(429).json({ error: 'Please wait one minute before requesting another link.' });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const now = new Date().toISOString();
    (await db.prepare(
      `INSERT INTO student_email_verifications
        (user_id, token_hash, expires_at, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET
         token_hash = excluded.token_hash,
         expires_at = excluded.expires_at,
         created_at = excluded.created_at`
    ).run(student.id, tokenHash, Date.now() + 30 * 60 * 1000, now));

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
        (await db.prepare(
          `INSERT INTO student_email_verifications
            (user_id, token_hash, expires_at, created_at)
           VALUES (?, ?, ?, ?)
           ON CONFLICT (user_id) DO UPDATE SET
             token_hash = excluded.token_hash,
             expires_at = excluded.expires_at,
             created_at = excluded.created_at`
        ).run(student.id, previous.token_hash, previous.expires_at, previous.created_at));
      } else {
        (await db.prepare('DELETE FROM student_email_verifications WHERE user_id = ?').run(student.id));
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
