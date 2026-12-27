const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { logAudit } = require("../audit");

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

const toIsoUtc = (ts) => (ts ? `${ts.replace(' ', 'T')}Z` : ts);

const normalizeDate = (raw) => {
  const s = (raw || '').trim().replace(/\//g, '-');
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
};

const isValidIsoUtc = (raw) => {
  if (!raw) return false;
  const d = new Date(raw);
  return !Number.isNaN(d.getTime());
};

const collectAnswerText = (value, out = []) => {
  if (typeof value === 'string') {
    out.push(value);
  } else if (typeof value === 'number') {
    out.push(String(value));
  } else if (Array.isArray(value)) {
    for (const item of value) collectAnswerText(item, out);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectAnswerText(v, out);
  }
  return out;
};

// POST /records -> Save a submitted form
router.post('/', (req, res) => {
  const rawFormId = typeof req.body.formId === 'string' ? req.body.formId.trim() : '';
  const formId = normalizeFormId(rawFormId);
  const clientId = Number(req.body.clientId);
  const answers = req.body.answers;

  if (!formId || !FORM_TITLES[formId] || !Number.isInteger(clientId) || !answers || typeof answers != 'object' || Array.isArray(answers)) {
    return res.status(400).json({ error: 'formId, valid clientId, and answers are required' });
  }

  const clientExists = db.prepare(`SELECT id FROM clients WHERE id = ?`).get(clientId);
  if (!clientExists) { return res.status(404).json({ error: 'Client not found' })};

  const staffId = req.staff?.staffId || null;

  const result = db.prepare(`
    INSERT INTO records (form_id, client_id, staff_id, answers)
    VALUES (?, ?, ?, ?)
  `).run(formId, clientId, staffId, JSON.stringify(answers));

  logAudit(req, { action: 'record_created', targetType: 'record', targetId: result.lastInsertRowid, details: { formId, clientId } });

  res.status(201).json({
    id: String(result.lastInsertRowid),
    formId,
    clientId: String(clientId),
    status: 'ongoing',
  });
});

// GET /records?tab=form&formId=...&clientId=...&keyword=...&createdFrom=...&createdBefore=...
router.get('/', (req, res) => {
  const tab = req.query.tab === 'client' ? 'client' : 'form';
  const formId = normalizeFormId((req.query.formId || '').trim());
  const clientIdParam = (req.query.clientId || '').trim();
  const keyword = (req.query.keyword || '').trim().toLowerCase();
  const createdFrom = (req.query.createdFrom || '').trim();
  const createdBefore = (req.query.createdBefore || '').trim();
  const rawStart = (req.query.startDate || '').trim();
  const rawEnd = (req.query.endDate || '').trim();

  if ((createdFrom && !isValidIsoUtc(createdFrom)) || (createdBefore && !isValidIsoUtc(createdBefore))) {
    return res.status(400).json({ error: 'Invalid ISO date boundary' });
  }

  const startDate = rawStart ? normalizeDate(rawStart) : null;
  const endDate = rawEnd ? normalizeDate(rawEnd) : null;
  if ((rawStart && !startDate) || (rawEnd && !endDate)) {
    return res.status(400).json({ error: 'Invalid date format (use YYYY-MM-DD)' });
  }

  const conditions = ['r.staff_id = ?'];
  const params = [req.staff.staffId];

  if (tab === 'form' && formId) {
    conditions.push('r.form_id = ?');
    params.push(formId);
  } else if (tab === 'client') {
    const clientId = Number(clientIdParam);
    if (!clientIdParam || !Number.isInteger(clientId)) {
      return res.json([]); // strict: require a valid picked clientId
    }
    conditions.push('r.client_id = ?');
    params.push(clientId);
  }

  // Prefer exact UTC boundaries computed from the phone's local timezone
  if (createdFrom || createdBefore) {
    if (createdFrom) {
      conditions.push('r.created_at >= datetime(?)');
      params.push(createdFrom);
    }
    if (createdBefore) {
      conditions.push('r.created_at < datetime(?)');
      params.push(createdBefore);
    }
  } else if (startDate && endDate) {
    const [from, to] = startDate <= endDate ? [startDate, endDate] : [endDate, startDate];
    conditions.push("date(r.created_at, 'localtime') BETWEEN ? AND ?");
    params.push(from, to);
  } else if (startDate) {
    conditions.push("date(r.created_at, 'localtime') = ?");
    params.push(startDate);
  } else if (endDate) {
    conditions.push("date(r.created_at, 'localtime') <= ?");
    params.push(endDate);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  let rows = db.prepare(`
    SELECT
      r.id,
      r.form_id,
      r.status,
      r.answers,
      r.created_at,
      r.updated_at,
      c.name_zh,
      c.name_en
    FROM records r
    JOIN clients c ON r.client_id = c.id
    ${whereClause}
    ORDER BY r.updated_at DESC, r.id DESC
  `).all(...params);

  if (keyword) {
    rows = rows.filter((row) => {
      try {
        const values = collectAnswerText(JSON.parse(row.answers));
        return values.some((text) => text.toLowerCase().includes(keyword));
      } catch {
        return false;
      }
    });
  }

  const results = rows.map((row) => ({
    id: String(row.id),
    formId: row.form_id,
    formTitle: FORM_TITLES[row.form_id] || row.form_id,
    clientName: `${row.name_zh} ${row.name_en}`,
    status: row.status,
    updatedAt: toIsoUtc(row.updated_at),
    createdAt: toIsoUtc(row.created_at),
  }));

  res.json(results);
});

// GET /records/:id  -> View one full record (including answers)
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid record id'});
  }

  const row = db.prepare(`
    SELECT
      r.id,
      r.form_id,
      r.client_id,
      r.staff_id,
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
  if (row.staff_id !== req.staff.staffId){
    logAudit(req, { action: 'record_access_denied', targetType: 'record', targetId: id });
    return res.status(403).json({ error: 'Only the creator can view this record'});
  }

  logAudit(req, { action: 'record_viewed', targetType: 'record', targetId: id });
  res.json({
    id: String(row.id),
    formId: row.form_id,
    formTitle: FORM_TITLES[row.form_id] || row.form_id,
    clientId: String(row.client_id),
    clientName: `${row.name_zh} ${row.name_en}`,
    status: row.status,
    answers: JSON.parse(row.answers),
    createdAt: toIsoUtc(row.created_at),
    updatedAt: toIsoUtc(row.updated_at),
  });
});

// PATCH /records/:id -> Update an existing record's answers and/or status
router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid record id'});
  }
  const { answers, status } = req.body;

  const existing = db.prepare('SELECT id, staff_id, answers, status FROM records WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Record not found' });
  }
  if (existing.staff_id !== req.staff.staffId) {
    logAudit(req, { action: 'record_access_denied', targetType: 'record', targetId: id });
    return res.status(403).json({ error: 'Only the creator can edit this record'});
  }
  const hasAnswers = answers !== undefined;
  const hasStatus = status !== undefined;

  if (!hasAnswers && !hasStatus) {
    return res.status(400).json({ error: 'answers or status is required' });
  }

  if (hasAnswers && (!answers || typeof answers !== 'object' || Array.isArray(answers))) {
    return res.status(400).json({ error: 'answers must be an object' });
  }

  if (hasStatus && status !== 'ongoing' && status !== 'closed') {
    return res.status(400).json({ error: 'status must be ongoing or closed' });
  }

  const nextAnswers = hasAnswers ? JSON.stringify(answers) : existing.answers;
  const nextStatus = hasStatus ? status : existing.status;

  db.prepare(`
    UPDATE records
    SET answers = ?, status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(nextAnswers, nextStatus, id);

  const updated = db.prepare('SELECT updated_at FROM records WHERE id = ?').get(id);

  logAudit(req, { action: 'record_updated', targetType: 'record', targetId: id, details: {status: nextStatus}});

  res.json({
    id: String(id),
    status: nextStatus,
    updatedAt: toIsoUtc(updated.updated_at),
  });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)){
    return res.status(400).json({error : 'Invalid record id'});
  }
  const existing = db.prepare('SELECT id, staff_id FROM records WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json( {error: 'Record not found'});
  }
  if (existing.staff_id !== req.staff.staffId) {
    logAudit(req, { action: 'record_access_denied', targetType: 'record', targetId: id });
    return res.status(403).json({error: 'Only the creator can delete this record'});
  }

  db.prepare('DELETE FROM records WHERE id = ? AND staff_id = ?').run(id, req.staff.staffId);

  logAudit(req, { action: 'record_deleted', targetType: 'record', targetId: id });

  res.json({ deleted: true, id: String(id)});
})

module.exports = router;