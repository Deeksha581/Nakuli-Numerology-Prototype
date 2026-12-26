import { getDb } from './db.js';

function toVisitorQuery(row) {
  return {
    id: row.id,
    author: row.author,
    topic: row.topic,
    comment: row.comment,
    createdAt: row.created_at,
    ...(row.admin_reply
      ? { adminReply: row.admin_reply, repliedAt: row.replied_at }
      : {}),
  };
}

function registerAdminAndVisitorRoutes(app) {
  app.get('/api/visitor-queries', async (_req, res) => {
    const rows = await getDb()
      .prepare('SELECT * FROM visitor_queries ORDER BY id DESC')
      .all();
    return res.json({ queries: rows.map(toVisitorQuery) });
  });

  app.post('/api/visitor-queries', async (req, res) => {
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

    const saved = await getDb()
      .prepare(`
        INSERT INTO visitor_queries (id, author, topic, comment, created_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT (id) DO NOTHING
      `)
      .run(entry.id, entry.author, entry.topic, entry.comment, entry.createdAt);
    if (saved.changes === 0) {
      return res.status(409).json({ error: 'This visitor query already exists.' });
    }

    const rows = await getDb()
      .prepare('SELECT * FROM visitor_queries ORDER BY id DESC')
      .all();
    return res.status(201).json({ query: entry, queries: rows.map(toVisitorQuery) });
  });

  app.patch('/api/visitor-queries/:id/reply', async (req, res) => {
    const replyText = String(req.body?.adminReply || '').trim();
    if (!replyText) {
      return res.status(400).json({ error: 'Reply text is required.' });
    }

    const update = await getDb()
      .prepare(`
        UPDATE visitor_queries
        SET admin_reply = ?, replied_at = 'Admin'
        WHERE id = ?
      `)
      .run(replyText, req.params.id);
    if (update.changes === 0) {
      return res.status(404).json({ error: 'Query not found.' });
    }

    const row = await getDb()
      .prepare('SELECT * FROM visitor_queries WHERE id = ?')
      .get(req.params.id);
    const rows = await getDb()
      .prepare('SELECT * FROM visitor_queries ORDER BY id DESC')
      .all();

    return res.json({ query: toVisitorQuery(row), queries: rows.map(toVisitorQuery) });
  });
}

export { registerAdminAndVisitorRoutes };
