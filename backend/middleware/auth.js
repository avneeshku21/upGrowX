// middleware/auth.js — JWT verification and role guards

const jwt = require("jsonwebtoken");

// Verify JWT from httpOnly cookie.  Attaches req.user = { id, role }.
function protect(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ message: "Not authenticated" });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Token invalid or expired" });
  }
}

// Allow only the listed roles.  Use after protect().
function allow(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
}

// Shortcuts
const adminOnly   = allow("superadmin", "admin");
const superOnly   = allow("superadmin");
const staffOnly   = allow("superadmin", "admin", "it-team");
const mentorOnly  = allow("mentor");
const studentOnly = allow("student");

module.exports = { protect, allow, adminOnly, superOnly, staffOnly, mentorOnly, studentOnly };
