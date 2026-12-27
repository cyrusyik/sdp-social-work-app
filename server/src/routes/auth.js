const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { db } = require("../db");
const { requireAuth } = require("../middleware/auth");
const { logAudit } = require("../audit");

// POST /auth/login -> Verify staffId + password and return a JWT token
router.post("/login", (req, res) => {
  const staffId = (req.body.staffId || "").trim();
  const password = req.body.password || "";

  if (!staffId || !password) {
    return res.status(400).json({ error: "staffId and password are required" });
  }

  const staff = db
    .prepare(
      `
    SELECT id, staff_id, name, password_hash, token_version
    FROM staff
    WHERE staff_id = ?
  `,
    )
    .get(staffId);

  if (!staff || !bcrypt.compareSync(password, staff.password_hash)) {
    logAudit(req, {
      staffId,
      action: "login_failed",
      targetType: "staff",
      targetId: staffId,
    });
    return res.status(401).json({ error: "Invalid staff ID or password" });
  }

  const token = jwt.sign(
    {
      id: staff.id,
      staffId: staff.staff_id,
      name: staff.name,
      tokenVersion: staff.token_version,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );

  logAudit(req, {
    staffId: staff.staff_id,
    action: "login_success",
    targetType: "staff",
    targetId: staff.staff_id,
  });
  res.json({
    token,
    staff: {
      id: String(staff.id),
      staffId: staff.staff_id,
      name: staff.name,
    },
  });
});

router.get("/me", requireAuth, (req, res) => {
  const staff = db
    .prepare(
      `
    SELECT id, staff_id, name
    FROM staff
    WHERE staff_id = ?  
  `,
    )
    .get(req.staff.staffId);

  if (!staff) {
    return res.status(404).json({ error: "Staff not found" });
  }

  res.json({
    id: String(staff.id),
    staffId: staff.staff_id,
    name: staff.name,
  });
});

router.patch("/password", requireAuth, (req, res) => {
  const currentPassword = req.body.currentPassword || "";
  const newPassword = req.body.newPassword || "";

  if (!currentPassword || !newPassword) {
    return res
      .status(400)
      .json({ error: "currentPassword and newPassword are required" });
  }
  if (
    newPassword.length < 8 ||
    !/[A-Za-z]/.test(newPassword) ||
    !/\d/.test(newPassword)
  ) {
    return res
      .status(400)
      .json({
        error:
          "New password must be at least 8 characters and include letters and numbers",
      });
  }

  if (newPassword === currentPassword) {
    return res
      .status(400)
      .json({ error: "New password must different from current password" });
  }

  const staff = db
    .prepare(
      `
    SELECT id, staff_id, name, password_hash, token_version
    FROM staff
    WHERE staff_id = ?
  `,
    )
    .get(req.staff.staffId);

  if (!staff || !bcrypt.compareSync(currentPassword, staff.password_hash)) {
    return res.status(400).json({ error: "Current password is incorrect" });
  }

  const nextVersion = staff.token_version + 1;
  const nextHash = bcrypt.hashSync(newPassword, 10);

  db.prepare(
    `UPDATE staff SET password_hash = ?, token_version = ? WHERE id = ?`,
  ).run(nextHash, nextVersion, staff.id);

  const freshToken = jwt.sign(
    {
      id: staff.id,
      staffId: staff.staff_id,
      name: staff.name,
      tokenVersion: nextVersion,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );

  logAudit(req, {
    action: "password_changed",
    targetType: "staff",
    targetId: staff.staff_id,
  });
  res.json({ updated: true, token: freshToken });
});

module.exports = router;
