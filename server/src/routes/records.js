const express = require('express');
const router = express.Router();
const { db } = require('../db');

const FORM_ALIASES = {
  'visit-prep': 'visit-prep',
  '實地探訪督導–事前預備工作紙': 'visit-prep',
  '實地探訪督導-事前預備工作紙': 'visit-prep',
  'group-template': 'group-template',
  '優勢模式小組督導範本': 'group-template',
  '優勝模式小組督導範本': 'group-template',
  'empowerment-plan': 'empowerment-plan',
  '我的個人充權計劃': 'empowerment-plan',
  'advantage-eval': 'advantage-eval',
  '優勢評估表': 'advantage-eval',
};

const FORM_TITLES = {
  'visit-prep': '實地探訪督導–事前預備工作紙',
  'group-template': '優勢模式小組督導範本',
  'empowerment-plan': '我的個人充權計劃',
  'advantage-eval': '優勢評估表',
};

const normalizeFormId = (id) => ( id ? FORM_ALIASES[id] || id : null);

// POST /records -> Save a submitted form
router.post('/', (req, res) => {
  const formId = normalizeFormId((req.body.formId || '').trim());
  const clientId = Number(req.body.clientId);
  const answers = req.body.answers;

  if (!formId || !Number.isInteger(clientId) || !answers || typeof answers != 'object') {
    return res.status(400).json({ error: 'formId, valid clientId, and answers are required' });
  }

  const clientExists = db.prepare(`SELECT id FROM clients WHERE id = ?`).get(clientId);
  if (!clientExists) { return res.status(404).json({ error: 'Client not found' })};

  const result = db.prepare(`
    INSERT INTO records (form_id, client_id, answers)
    VALUES (?, ?, ?)
  `).run(formId, clientId, JSON.stringify(answers));

  res.status(201).json({
    id: String(result.lastInsertRowid),
    formId,
    clientId: String(clientId),
    status: 'ongoing',
  });
});

// GET /records?tab=form&formId=...&q=...  -> Search records
router.get('/', (req, res) => {
  const tab = req.query.tab === 'client' ? 'client' : 'form';
  const formId = normalizeFormId((req.query.formId || '').trim());
  const q = (req.query.q || '').trim();

  const conditions = [];
  const params = [];

  if (tab === 'form' && formId) {
    conditions.push('r.form_id = ?');
    params.push(formId);
  } else if (tab === 'client' && q) {
    conditions.push('(c.name_zh LIKE ? OR c.name_en LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const rows = db.prepare(`
    SELECT
      r.id,
      r.form_id,
      r.status,
      r.created_at,
      r.updated_at,
      c.name_zh,
      c.name_en
    FROM records r
    JOIN clients c ON r.client_id = c.id
    ${whereClause}
    ORDER BY r.updated_at DESC, r.id DESC  
  `).all(...params);

  const results = rows.map((row) => ({
    id: String(row.id),
    formId: row.form_id,
    formTitle: FORM_TITLES[row.form_id] || row.form_id,
    clientName: `${row.name_zh} ${row.name_en}`,
    status: row.status,
    updatedAt: row.updated_at.slice(0, 10),
    createdAt: row.created_at.slice(0, 10),
  }));

  res.json(results);
});


// GET /records/:id  -> View one full record (including answers)
router.get('/:id', (req, res) => {
  const row = db.prepare(`
    SELECT
      r.id,
      r.form_id,
      r.client_id,
      r.status,
      r.answers,
      r.created_at,
      r.updated_at,
      c.name_zh,
      c.name_en
    FROM records r
    JOIN clients c ON r.client_id = c.id
    WHERE r.id = ?
  `).get(Number(req.params.id));
  if (!row) {
    return res.status(404).json({ error: 'Record not found' });
  }
  res.json({
    id: String(row.id),
    formId: row.form_id,
    formTitle: FORM_TITLES[row.form_id] || row.form_id,
    clientId: String(row.client_id),
    clientName: `${row.name_zh} ${row.name_en}`,
    status: row.status,
    answers: JSON.parse(row.answers),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
});

module.exports = router;