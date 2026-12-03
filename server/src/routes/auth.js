const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../db');

// POST /auth/login -> Verify staffId + password and return a JWT token
router.post('/login', (req, res) => {
  const staffId = (req.body.staffId || '').trim();
  const password = req.body.password || '';

  if (!staffId || !password) {
    return res.status(400).json({ error: 'staffId and password are required'});
  }

  const staff = db.prepare(`
    SELECT id, staff_id, name, password_hash
    FROM staff
    WHERE staff_id = ?
  `).get(staffId);

  if(!staff || !bcrypt.compareSync(password, staff.password_hash)) {
    return res.status(401).json({ error: 'Invalid staff ID or password'});
  }

  const token = jwt.sign(
    { id: staff.id, staffId: staff.staff_id, name: staff.name },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  res.json({
    token,
    staff: {
      id: String(staff.id),
      staffId: staff.staff_id,
      name: staff.name,
    },
  });
});

module.exports = router;