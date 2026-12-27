const jwt = require("jsonwebtoken");
const { db } = require("../db");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res
      .status(401)
      .json({ error: "Missing or invalid Authorization header" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const staff = db
      .prepare("SELECT token_version FROM staff WHERE staff_id = ?")
      .get(payload.staffId);
    if (!staff || staff.token_version !== payload.tokenVersion) {
      return res.status(401).json({ error: "Token has been revoked" });
    }
    req.staff = payload;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = { requireAuth };
