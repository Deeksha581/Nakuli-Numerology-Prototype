import fs from 'node:fs';
import path from 'node:path';

function registerAdminAndVisitorRoutes(app, getDb) {
  const VISITOR_QUERIES_PATH = path.join(process.cwd(), 'server', 'visitor-queries.json');

  const VALID_KEYS = new Set(
    [
      process.env.ADMIN_KEY,
      process.env.ADMIN_DASHBOARD_PASSKEY,
      'nakuli-admin-2026',
      'nakuli5-admin-2026',
    ]
      .filter(Boolean)
      .map((k) => String(k).trim())
  );

  const defaultQueries = [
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
      const dir = path.dirname(VISITOR_QUERIES_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      if (!fs.existsSync(VISITOR_QUERIES_PATH)) {
        fs.writeFileSync(VISITOR_QUERIES_PATH, JSON.stringify(defaultQueries, null, 2), 'utf8');
        return [...defaultQueries];
      }
      const raw = fs.readFileSync(VISITOR_QUERIES_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [...defaultQueries];
    } catch (err) {
      console.error('Visitor queries load error:', err);
      return [...defaultQueries];
    }
  }

  function saveQueriesSafe(list) {
    try {
      fs.writeFileSync(VISITOR_QUERIES_PATH, JSON.stringify(list, null, 2), 'utf8');
    } catch (err) {
      console.error('Visitor queries save error:', err);
    }
  }

  function safeCount(db, sql) {
    try {
      return db.prepare(sql).get()?.count || 0;
    } catch {
      return 0;
    }
  }

  function safeRows(db, sql) {
    try {
      return db.prepare(sql).all();
    } catch {
      return [];
    }
  }

  // Admin dashboard route (registered first so it never 404s)
  app.get('/api/admin/dashboard', (req, res) => {
    const provided = String(
      req.headers['x-admin-key'] || req.headers['x-admin-passkey'] || req.query.key || ''
    ).trim();

    if (!VALID_KEYS.has(provided)) {
      return res.status(401).json({ error: 'Invalid admin access key.' });
    }

    const db = typeof getDb === 'function' ? getDb() : null;

    return res.json({
      stats: {
        totalEnquiries: db ? safeCount(db, 'SELECT COUNT(*) AS count FROM enquiries') : 0,
        totalBookings: db ? safeCount(db, 'SELECT COUNT(*) AS count FROM bookings') : 0,
        paidBookings: db
          ? safeCount(db, "SELECT COUNT(*) AS count FROM bookings WHERE payment_status = 'PAID'")
          : 0,
        notificationsSent: db ? safeCount(db, 'SELECT COUNT(*) AS count FROM notification_logs') : 0,
        chatInteractions: db ? safeCount(db, 'SELECT COUNT(*) AS count FROM chat_sessions') : 0,
        pageViews: db
          ? safeCount(db, "SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'page_view'")
          : 0,
        uniqueVisitors: db
          ? safeCount(
              db,
              "SELECT COUNT(DISTINCT COALESCE(NULLIF(visitor_key, ''), id)) AS count FROM site_events WHERE event_type = 'page_view'"
            )
          : 0,
        contentShares: db
          ? safeCount(db, "SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'share'")
          : 0,
        contentLikes: db
          ? safeCount(db, "SELECT COUNT(*) AS count FROM site_events WHERE event_type = 'like'")
          : 0,
      },
      enquiries: db ? safeRows(db, 'SELECT * FROM enquiries ORDER BY id DESC LIMIT 100') : [],
      bookings: db ? safeRows(db, 'SELECT * FROM bookings ORDER BY id DESC LIMIT 100') : [],
      notifications: db
        ? safeRows(db, 'SELECT * FROM notification_logs ORDER BY id DESC LIMIT 100')
        : [],
      chatSessions: db ? safeRows(db, 'SELECT * FROM chat_sessions ORDER BY id DESC LIMIT 100') : [],
      reports: db ? safeRows(db, 'SELECT * FROM user_reports ORDER BY id DESC LIMIT 100') : [],
      settings: {
        ADMIN_ALERT_EMAIL: process.env.EMAIL_USER || '',
        ADMIN_ALERT_PHONE: '',
        SMTP_HOST: 'smtp.gmail.com',
        SMTP_PORT: '587',
        SMTP_USER: process.env.EMAIL_USER || '',
        SMTP_PASS: process.env.EMAIL_APP_PASSWORD || '',
        SMTP_FROM: process.env.EMAIL_USER || '',
        WHATSAPP_NUMBER: '919845610894',
      },
    });
  });

  // Visitor Queries routes
  app.get('/api/visitor-queries', (_req, res) => {
    return res.json({ queries: loadQueriesSafe() });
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

}

export { registerAdminAndVisitorRoutes };
