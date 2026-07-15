const jwt = require("jsonwebtoken");
const JWT_SECRET = "supersecret";

function auth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing token" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // id + role
    next();
  } catch {
    return res.status(403).json({ message: "Invalid token" });
  }
}

// Middleware เช็ค admin role โดยเฉพาะ (ใช้ต่อจาก auth)
function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

module.exports = auth;
module.exports.adminOnly = adminOnly;
