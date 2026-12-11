import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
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
  updateSystemSettings,
} from './lib/notifications.js';
import { analyzeNumerologyProfile } from './lib/numerology.js';

const ADMIN_KEY = process.env.ADMIN_KEY || 'nakuli-admin-2026';

// Student password hashing using Node.js built-in crypto.
function hashStudentPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

function verifyStudentPassword(password, storedHash) {
  try {
    const [algorithm, salt, originalHash] = storedHash.split('$');

    if (algorithm !== 'scrypt' || !salt || !originalHash) {
      return false;
    }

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

// Signed login token. Set SESSION_SECRET in your environment.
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

    const data = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    );

    if (
      data.role !== 'STUDENT' ||
      !Number.isInteger(data.sub) ||
      data.exp < Date.now()
    ) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

function requireStudent(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ')
    ? authorization.slice(7)
    : '';

  const session = readStudentToken(token);

  if (!session) {
    return res.status(401).json({
      error: 'Please log in to access your student account.',
    });
  }

  const student = getDb()
    .prepare(`
      SELECT id, full_name, email, phone, course_interest, role
      FROM portal_users
      WHERE id = ? AND role = 'STUDENT' AND email_verified = 1
    `)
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

  if (providedKey !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Invalid admin access key.' });
  }

  next();
}

export function createApp() {

  const app = express();
  app.use(express.json({ limit: '2mb' }));
    // Allow frontend to communicate with backend
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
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

 app.get('/api/media', (_req, res) => {
  const gallery = getDb()
    .prepare(`
      SELECT
        id,
        title,
        category,
        caption,
        image_url AS imageUrl
      FROM gallery_media
      ORDER BY id DESC
    `)
    .all()
    .map((item) => ({
      ...item,
      id: String(item.id),
    }));

  res.json({
    ...MEDIA_ITEMS,
    gallery,
  });
});

const validGalleryCategories = [
  'Events',
  'Consultations',
  'Testimonials',
];

// Get gallery images in the admin panel
app.get('/api/admin/gallery', requireAdmin, (_req, res) => {
  const gallery = getDb()
    .prepare(`
      SELECT
        id,
        title,
        category,
        caption,
        image_url AS imageUrl,
        created_at AS createdAt
      FROM gallery_media
      ORDER BY id DESC
    `)
    .all();

  res.json({ gallery });
});

// Upload a new gallery image
app.post(
  '/api/admin/gallery',
  requireAdmin,
  (req, res, next) => {
    galleryUpload.single('image')(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          error: error.message || 'Image upload failed.',
        });
      }
      next();
    });
  },
  (req, res) => {
    const { title, category, caption = '' } = req.body;

    if (!req.file) {
      return res.status(400).json({
        error: 'Please select an image.',
      });
    }

    if (
      !title?.trim() ||
      !validGalleryCategories.includes(category)
    ) {
      fs.unlinkSync(req.file.path);

      return res.status(400).json({
        error: 'Please provide a title and valid category.',
      });
    }

    const imageUrl = `/uploads/gallery/${req.file.filename}`;
    const createdAt = new Date().toISOString();

    const result = getDb()
      .prepare(`
        INSERT INTO gallery_media
          (title, category, caption, image_url, created_at)
        VALUES (?, ?, ?, ?, ?)
      `)
      .run(
        title.trim(),
        category,
        String(caption).trim(),
        imageUrl,
        createdAt
      );

    return res.status(201).json({
      success: true,
      id: Number(result.lastInsertRowid),
      imageUrl,
    });
  }
);

  app.get('/api/reviews', (_req, res) => {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM reviews WHERE status = ? ORDER BY id DESC').all('APPROVED');
    res.json({ reviews: rows });
  });

  app.post('/api/reviews', (req, res) => {
    const { authorName, serviceTitle, rating = 5, comment, location = 'Bengaluru' } = req.body || {};
    if (!authorName || !comment) {
      return res.status(400).json({ error: 'Author name and review comment are required.' });
    }
    const db = getDb();
    const now = new Date().toISOString();
    const stmt = db.prepare(`
      INSERT INTO reviews (author_name, service_title, rating, comment, location, status, created_at)
      VALUES (?, ?, ?, ?, ?, 'APPROVED', ?)
    `);
    const info = stmt.run(authorName.trim(), (serviceTitle || 'General Consultation').trim(), Math.min(5, Math.max(1, Number(rating))), comment.trim(), location.trim(), now);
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

    const db = getDb();
    db.prepare(
      'INSERT INTO otp_codes (phone, code, expires_at, verified, created_at) VALUES (?, ?, ?, 0, ?)'
    ).run(cleaned, code, expiresAt, now);

    // Send real SMS if Twilio configured, otherwise log delivery mode
    const smsResult = await sendRealSms({
      to: cleaned,
      message: `Your Nagaika, Nakuli Numerology verification code is: ${code}. Valid for 5 minutes.`,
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
    if (!['razorpay', 'cashfree', 'paypal', 'hardship_waiver'].includes(normalizedGateway)) {
      return res.status(400).json({
        error:
          'Unsupported payment gateway. Use Razorpay or Cashfree (India), PayPal (International), or Hardship Waiver.',
      });
    }

    const isFree = service.priceInr === 0 || normalizedGateway === 'hardship_waiver';
    const currency = isFree ? 'INR' : normalizedGateway === 'paypal' ? 'USD' : 'INR';
    const amount = isFree ? 0 : currency === 'USD' ? service.priceUsd : service.priceInr;
    const referenceCode = `NNN-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const orderId = isFree
      ? `WAIVER-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
      : `${normalizedGateway.toUpperCase()}-ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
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
        razorpayKeyId: normalizedGateway === 'razorpay' ? (getSystemSettings().RAZORPAY_KEY_ID || 'rzp_test_NagaikaDemo') : undefined,
      },
      notifications,
    });
  });

  app.post('/api/payments/verify', async (req, res) => {
    const { orderId, simulatedMethod = 'UPI / Card' } = req.body || {};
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

    const txnId = `TXN-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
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

  app.post('/api/chat/session', (req, res) => {
    const { challenge = '', solution = '', serviceArea = '', selectedSlot = '' } = req.body || {};
    const db = getDb();
    const now = new Date().toISOString();
    const info = db
      .prepare(
        'INSERT INTO chat_sessions (challenge, solution, service_area, selected_slot, created_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(challenge, solution, serviceArea, selectedSlot, now);

    return res.status(201).json({
      id: Number(info.lastInsertRowid),
      challenge,
      solution,
      serviceArea,
      selectedSlot,
      createdAt: now,
    });
  });

  // ==========================================
  // STUDENT REGISTRATION
  // ==========================================
  app.post('/api/students/register', async (req, res) => {
    try {
      const {
        fullName,
        email,
        phone,
        course,
        password,
        confirmPassword,
      } = req.body || {};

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

      const existing = db
        .prepare('SELECT id FROM portal_users WHERE email = ?')
        .get(normalizedEmail);

      if (existing) {
        return res.status(409).json({
          error: 'An account with this email already exists. Please log in.',
        });
      }

      const now = new Date().toISOString();
      const passwordHash = hashStudentPassword(password);

      const result = db.prepare(`
        INSERT INTO portal_users
          (full_name, email, phone, password_hash, role, created_at,
           email_verified, course_interest)
        VALUES (?, ?, ?, ?, 'STUDENT', ?, 0, ?)
      `).run(
        name,
        normalizedEmail,
        mobile,
        passwordHash,
        now,
        selectedCourse
      );

      const studentId = Number(result.lastInsertRowid);

      db.prepare(`
        INSERT OR IGNORE INTO student_profiles (user_id)
        VALUES (?)
      `).run(studentId);

      // Create a one-time email verification token.
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = Date.now() + 30 * 60 * 1000;

      db.prepare(`
        INSERT OR REPLACE INTO student_email_verifications
          (user_id, token_hash, expires_at, created_at)
        VALUES (?, ?, ?, ?)
      `).run(studentId, tokenHash, expiresAt, now);

      const apiBase = (
        process.env.PUBLIC_API_URL || 'http://localhost:3001'
      ).replace(/\/$/, '');

      const verificationLink =
        `${apiBase}/api/students/verify?token=${encodeURIComponent(rawToken)}`;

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
          error: 'Your account was created, but the verification email could not be sent. Please contact support.',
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

  // ==========================================
  // VERIFY STUDENT EMAIL
  // ==========================================
  app.get('/api/students/verify', (req, res) => {
    const token = String(req.query.token || '');

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).send('Invalid verification link.');
    }

    const db = getDb();
    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const record = db.prepare(`
      SELECT user_id, expires_at
      FROM student_email_verifications
      WHERE token_hash = ?
    `).get(tokenHash);

    if (!record) {
      return res.status(400).send('This verification link is invalid or has already been used.');
    }

    if (Date.now() > record.expires_at) {
      db.prepare('DELETE FROM student_email_verifications WHERE user_id = ?')
        .run(record.user_id);

      return res.status(400).send('This verification link has expired. Please contact support.');
    }

    db.prepare(`
      UPDATE portal_users
      SET email_verified = 1
      WHERE id = ? AND role = 'STUDENT'
    `).run(record.user_id);

    db.prepare('DELETE FROM student_email_verifications WHERE user_id = ?')
      .run(record.user_id);

    return res.send(`
      <div style="font-family:Arial;text-align:center;padding:50px;background:#080D18;color:white;min-height:80vh">
        <h1 style="color:#E6C76B">Email Verified Successfully!</h1>
        <p>Your Nagika Student Portal account is now verified.</p>
        <a href="http://localhost:5173/student-login"
           style="display:inline-block;margin-top:20px;padding:12px 22px;background:#E6C76B;color:#080D18;text-decoration:none;border-radius:8px">
          Go to Student Login
        </a>
      </div>
    `);
  });

  // ==========================================
  // STUDENT LOGIN
  // ==========================================
  app.post('/api/students/login', (req, res) => {
    try {
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = req.body?.password;

      if (!email || typeof password !== 'string' || !password) {
        return res.status(400).json({
          error: 'Email and password are required.',
        });
      }

      const student = getDb().prepare(`
        SELECT id, full_name, email, phone, password_hash,
               email_verified, course_interest, role
        FROM portal_users
        WHERE email = ? AND role = 'STUDENT'
      `).get(email);

      if (!student || !verifyStudentPassword(password, student.password_hash)) {
        return res.status(401).json({
          error: 'Invalid email or password.',
        });
      }

      if (!student.email_verified) {
        return res.status(403).json({
          error: 'Please verify your email before logging in.',
        });
      }

      const token = createStudentToken(student.id);

      return res.json({
        success: true,
        message: 'Login successful.',
        token,
        student: {
          id: student.id,
          fullName: student.full_name,
          email: student.email,
          phone: student.phone,
          course: student.course_interest,
        },
      });
    } catch (error) {
      console.error('Student login error:', error);
      return res.status(500).json({
        error: 'Unable to log in. Please try again.',
      });
    }
  });

  // ==========================================
  // CURRENT STUDENT PROFILE
  // ==========================================
  app.get('/api/students/me', requireStudent, (req, res) => {
    return res.json({
      success: true,
      student: {
        id: req.student.id,
        fullName: req.student.full_name,
        email: req.student.email,
        phone: req.student.phone,
        course: req.student.course_interest,
        role: req.student.role,
      },
    });
  });
  app.get('/api/admin/dashboard', (req, res) => {
    const providedKey = req.headers['x-admin-key'] || req.query.key;
    if (providedKey !== ADMIN_KEY) {
      return res.status(401).json({ error: 'Invalid admin access key.' });
    }

    const db = getDb();
    const enquiries = db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 50').all();
    const bookings = db.prepare('SELECT * FROM bookings ORDER BY id DESC LIMIT 50').all();
    const notifications = db
      .prepare('SELECT * FROM notification_logs ORDER BY id DESC LIMIT 50')
      .all();
    const chatSessions = db
      .prepare('SELECT * FROM chat_sessions ORDER BY id DESC LIMIT 30')
      .all();
    const settings = getSystemSettings();

    // Mask sensitive pass in response
    const maskedSettings = { ...settings };
    if (maskedSettings.SMTP_PASS) {
      maskedSettings.SMTP_PASS = '••••••••••••';
    }
    if (maskedSettings.TWILIO_AUTH_TOKEN) {
      maskedSettings.TWILIO_AUTH_TOKEN = '••••••••••••';
    }
    if (maskedSettings.RAZORPAY_KEY_SECRET) {
      maskedSettings.RAZORPAY_KEY_SECRET = '••••••••••••';
    }

    return res.json({
      stats: {
        totalEnquiries: enquiries.length,
        totalBookings: bookings.length,
        paidBookings: bookings.filter((b) => b.payment_status === 'PAID').length,
        notificationsSent: notifications.length,
        chatInteractions: chatSessions.length,
      },
      enquiries,
      bookings,
      notifications,
      chatSessions,
      settings: maskedSettings,
    });
  });

  app.post('/api/admin/settings', (req, res) => {
    const providedKey = req.headers['x-admin-key'];
    if (providedKey !== ADMIN_KEY) {
      return res.status(401).json({ error: 'Invalid admin access key.' });
    }
    const incoming = req.body || {};
    // Don't overwrite password with masked value
    const toUpdate = { ...incoming };
    if (toUpdate.SMTP_PASS === '••••••••••••') {
      delete toUpdate.SMTP_PASS;
    }
    if (toUpdate.TWILIO_AUTH_TOKEN === '••••••••••••') {
      delete toUpdate.TWILIO_AUTH_TOKEN;
    }
    if (toUpdate.RAZORPAY_KEY_SECRET === '••••••••••••') {
      delete toUpdate.RAZORPAY_KEY_SECRET;
    }

    updateSystemSettings(toUpdate);
    res.json({ success: true, message: 'Settings saved successfully.' });
  });

  app.post('/api/admin/test-email', async (req, res) => {
    const providedKey = req.headers['x-admin-key'];
    if (providedKey !== ADMIN_KEY) {
      return res.status(401).json({ error: 'Invalid admin access key.' });
    }
    const { toEmail } = req.body || {};
    if (!toEmail) {
      return res.status(400).json({ error: 'Recipient email is required.' });
    }

    const result = await sendRealEmail({
      to: toEmail,
      subject: 'Test Email from Nagaika, Nakuli Numerology',
      text: `This is a live test email from your Nagaika Numerology platform (numerologybangalore.in). Your SMTP email gateway is working!`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background: #0F172A; color: #FAF8F5; border-radius: 12px; border: 1px solid #C59B27;">
          <h2 style="color: #E6C76B; margin: 0 0 10px;">Nagaika, Nakuli Numerology</h2>
          <p style="color: #10B981; font-weight: bold;">✔ Live SMTP Gateway Verification Succeeded!</p>
          <p style="color: #CBD5E1;">This email confirms that your Gmail / SMTP configuration on <strong>numerologybangalore.in</strong> is active and delivering live messages to your inbox.</p>
        </div>
      `,
    });

    res.json(result);
  });

  app.patch('/api/admin/enquiries/:id', (req, res) => {
    const providedKey = req.headers['x-admin-key'];
    if (providedKey !== ADMIN_KEY) {
      return res.status(401).json({ error: 'Invalid admin access key.' });
    }
    const { status } = req.body || {};
    if (!['NEW', 'IN_REVIEW', 'SCHEDULED', 'CLOSED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    const db = getDb();
    const info = db
      .prepare('UPDATE enquiries SET status = ? WHERE id = ?')
      .run(status, Number(req.params.id));

    if (info.changes === 0) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }
    return res.json({ updated: true, id: Number(req.params.id), status });
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}
