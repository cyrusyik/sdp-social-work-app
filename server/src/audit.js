const { db } = require('./db');

function logAudit(req, { staffId = null, action, targetType = null, targetId = null, details = null }) {
  try {
    db.prepare(`
      INSERT INTO audit_logs (staff_id, action, target_type, target_id, ip, details)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      staffId ?? req?.staff?.staffId ?? null,
      action,
      targetType,
      targetId != null ? String(targetId) : null,
      req?.ip || null,
      details ? JSON.stringify(details) : null,
    );
  } catch (err) {
    console.error('Audit log error:', err);
  }
}

module.exports = { logAudit };