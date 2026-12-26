import express from 'express';
import { getDb } from '../db.js';
import { getSystemSettings } from '../lib/notifications.js';

const router = express.Router();

function requireAdminKey(req, res, next) {
  const expectedKey = process.env.ADMIN_KEY || 'nakuli-admin-2026';
  const providedKey = req.headers['x-admin-key'];
  if (!providedKey || String(providedKey) !== String(expectedKey)) {
    return res.status(401).json({ error: 'Invalid admin access key.' });
  }
  return next();
}

// Track page views, unique visitors, likes, and shares
router.post('/api/analytics/event', async (req, res) => {
  const { eventType, target = '/', visitorKey = '' } = req.body || {};
  if (!['page_view', 'like', 'share'].includes(String(eventType))) {
    return res.status(400).json({ error: 'Unsupported analytics event type.' });
  }

  const db = getDb();
  const safeTarget = String(target).slice(0, 180);
  const safeVisitorKey = String(visitorKey).slice(0, 120);
  const now = new Date().toISOString();

  (await db.prepare(
    'INSERT INTO site_events (event_type, target, visitor_key, created_at) VALUES (?, ?, ?, ?)'
  ).run(String(eventType), safeTarget, safeVisitorKey, now));

  return res.status(201).json({ recorded: true });
});

// Admin dashboard data: visitor stats, leads, bookings, chat sessions, reports, settings
router.get('/api/admin/dashboard', requireAdminKey, async (_req, res) => {
  const db = getDb();

  const totalEnquiries =
    (await db.prepare('SELECT COUNT(*) AS count FROM enquiries').get())?.count || 0;
  const totalBookings =
    (await db.prepare('SELECT COUNT(*) AS count FROM bookings').get())?.count || 0;
  const paidBookings =
    (await db
      .prepare("SELECT COUNT(*) AS count FROM bookings WHERE UPPER(payment_status) = 'PAID'")
      .get())?.count || 0;
  const notificationsSent =
    (await db.prepare('SELECT COUNT(*) AS count FROM notification_logs').get())?.count || 0;
  const chatInteractions =
    (await db.prepare('SELECT COUNT(*) AS count FROM chat_sessions').get())?.count || 0;

  const pageViews =
    (await db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'page_view'")
      .get())?.count || 0;
  const uniqueVisitors =
    (await db
      .prepare(
        `SELECT COUNT(DISTINCT COALESCE(NULLIF(visitor_key, ''), CAST(id AS TEXT))) AS count
         FROM site_events
         WHERE event_type = 'page_view'`
      )
      .get())?.count || 0;
  const contentLikes =
    (await db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'like'")
      .get())?.count || 0;
  const contentShares =
    (await db
      .prepare("SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'share'")
      .get())?.count || 0;

  const enquiries = (await db
    .prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 200')
    .all());
  const bookings = (await db
    .prepare('SELECT * FROM bookings ORDER BY id DESC LIMIT 200')
    .all());
  const chatSessions = (await db
    .prepare('SELECT * FROM chat_sessions ORDER BY id DESC LIMIT 200')
    .all());
  const reports = (await db
    .prepare('SELECT * FROM user_reports ORDER BY id DESC LIMIT 200')
    .all());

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
      contentLikes,
      contentShares,
    },
    enquiries,
    bookings,
    chatSessions,
    reports,
    settings,
  });
});

// Update enquiry/lead status (NEW, CONTACTED, RESOLVED)
router.patch('/api/admin/enquiries/:id/status', requireAdminKey, async (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || '').toUpperCase();
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid enquiry ID.' });
  }
  if (!['NEW', 'CONTACTED', 'RESOLVED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const db = getDb();
  const updated = (await db
    .prepare('UPDATE enquiries SET status = ? WHERE id = ?')
    .run(status, id));

  if (updated.changes === 0) {
    return res.status(404).json({ error: 'Enquiry not found.' });
  }

  return res.json({ updated: true, id, status });
});

export default router;