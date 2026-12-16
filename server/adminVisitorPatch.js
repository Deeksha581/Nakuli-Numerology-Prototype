import fs from 'node:fs';
import path from 'node:path';

function registerAdminAndVisitorRoutes(app) {
  const VISITOR_QUERIES_PATH = path.join(process.cwd(), 'server', 'visitor-queries.json');

  const defaultQueries = [];
  const sampleQueryIds = new Set(['q-home-1', 'q-home-2']);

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
      return Array.isArray(parsed) ? parsed.filter((item) => !sampleQueryIds.has(item.id)) : [];
    } catch (err) {
      console.error('Visitor queries load error:', err);
      return [];
    }
  }

  function saveQueriesSafe(list) {
    try {
      fs.writeFileSync(VISITOR_QUERIES_PATH, JSON.stringify(list, null, 2), 'utf8');
    } catch (err) {
      console.error('Visitor queries save error:', err);
    }
  }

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
