const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { logAudit } = require("../audit");

const escapeLike = (str) => str.replace(/[\\%_]/g, '\\$&');
const normalizeClientNames = (body = {}) => ({
  nameZh: (body.nameZh || '').trim(),
  nameEn: (body.nameEn || '').trim().replace(/\s+/g, ' ').toUpperCase(),
});

const toClientDTO = (row) => ({
  id: String(row.id),
  nameZh: row.name_zh,
  nameEn: row.name_en,
})

// GET /clients?q=陳 -> Search existing clients by Chinese and/or English name
router.get('/', (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    return res.json([]);
  }

  const terms = q.split(/\s+/).filter(Boolean).slice(0, 10);
  const conditions = terms.map(
    () => "((name_zh || ' ' || name_en) LIKE ? ESCAPE '\\' OR (name_zh || name_en) LIKE ? ESCAPE '\\')"
  );
  const params = terms.flatMap((term) => {
    const safe = `%${escapeLike(term)}%`;
    return [safe, safe];
  });

  const rows = db.prepare(`
    SELECT id, name_zh, name_en
    FROM clients
    WHERE ${conditions.join(' AND ')}
    ORDER BY id DESC
    LIMIT 50
  `).all(...params);

  const clients = rows.map((row) => ({
    id: String(row.id),
    nameZh: row.name_zh,
    nameEn: row.name_en,
  }));

  res.json(clients);
});

router.get('/duplicate', (req, res) => {
  const {nameZh, nameEn} = normalizeClientNames(req.query);
  if (!nameZh || !nameEn) {
    return res.json({ duplicate: null });
  }

  const existing = db.prepare(`
    SELECT id, name_zh, name_en
    FROM clients
    WHERE name_zh = ? AND name_en = ?
    LIMIT 1
  `).get(nameZh, nameEn);

  res.json({ duplicate: existing ? toClientDTO(existing) : null });
});

router.get('/:id', (req,res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid client id' });
  }

  const row = db.prepare(`
    SELECT id, name_zh, name_en
    FROM clients
    WHERE id = ?
  `).get(id);

  if (!row) {
    return res.status(404).json({ error: 'Client not found' });
  }

  res.json(toClientDTO(row));
})


// POST /clients -> Create a new client
router.post('/', (req, res) => {
  const { nameZh, nameEn} = normalizeClientNames(req.body);

  if (!nameZh || !nameEn) {
    return res.status(400).json({ error: 'nameZh and nameEn are required'});
  }
  if (nameZh.length > 20 || nameEn.length > 100) {
    return res.status(400).json({ error: 'Client name is too long (max 20 chinese characters and 100 english characters)'})
  }
  const duplicate = db.prepare(`
    SELECT id, name_zh, name_en
    FROM clients
    WHERE name_zh = ? AND name_en = ?
    LIMIT 1
  `).get(nameZh, nameEn);

  if (duplicate) {
    return res.status(409).json({
      error: 'Client already exists',
      existing: toClientDTO(duplicate),
    })
  }
  const result = db.prepare(`
    INSERT INTO clients (name_zh, name_en)
    VALUES (?, ?)
  `).run(nameZh, nameEn);

  logAudit(req, { action: 'client_created', targetType: 'client', targetId: result.lastInsertRowid });

  res.status(201).json({
    id: String(result.lastInsertRowid),
    nameZh,
    nameEn,
  });
});

router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid client id' });
  }
  const existing = db.prepare('SELECT id FROM clients WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Client not found' });
  }
  const { nameZh, nameEn } = normalizeClientNames(req.body);
  if (!nameZh || !nameEn) {
    return res.status(400).json({ error: 'nameZh and nameEn are required' });
  }
  if (nameZh.length > 20 || nameEn.length > 100) {
    return res.status(400).json({ error: 'Client name is too long (max 20 chinese characters and 100 english characters)'})
  }
  
  const duplicate = db.prepare(`
    SELECT id
    FROM clients
    WHERE name_zh = ? AND name_en = ? AND id != ?
    LIMIT 1
  `).get(nameZh, nameEn, id);

  if (duplicate) {
    return res.status(409).json({ error: 'Client already exists' });
  }

  db.prepare(`
    UPDATE clients
    SET name_zh = ?, name_en = ?
    WHERE id = ?
  `).run(nameZh, nameEn, id);

  logAudit(req, { action: 'client_updated', targetType: 'client', targetId: id });
  
  res.json({id: String(id), nameZh, nameEn});
});

module.exports = router;