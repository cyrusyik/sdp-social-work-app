const express = require('express');
const router = express.Router();
const { db } = require('../db');

// GET /clients?q=陳 -> Search existing clients by Chinese and/or English name
router.get('/', (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    return res.json([]);
  }

  const terms = q.split(/\s+/).filter(Boolean).slice(0, 10);
  const conditions = terms.map(
    () => "((name_zh || ' ' || name_en) LIKE ? OR (name_zh || name_en) LIKE ?)"
  );
  const params = terms.flatMap((term) => [`%${term}%`, `%${term}%`]);

  const rows = db.prepare(`
    SELECT id, name_zh, name_en
    FROM clients
    WHERE ${conditions.join(' AND ')}
    ORDER BY id DESC
  `).all(...params);

  // Convert database snake_case columns into the camelCase format the frontend expects
  const clients = rows.map((row) => ({
    id: String(row.id),
    nameZh: row.name_zh,
    nameEn: row.name_en,
  }));

  res.json(clients);
});

// POST /clients -> Create a new client
router.post('/', (req, res) => {
  const nameZh = (req.body.nameZh || '').trim();
  const nameEn = (req.body.nameEn || '').trim().replace(/\s+/g, ' ').toUpperCase();

  if (!nameZh || !nameEn) {
    return res.status(400).json({ error: 'nameZh and nameEn are required'});
  }

  const result = db.prepare(`
    INSERT INTO clients (name_zh, name_en)
    VALUES (?, ?)
  `).run(nameZh, nameEn);

  res.status(201).json({
    id: String(result.lastInsertRowid),
    nameZh,
    nameEn,
  });
});

module.exports = router;