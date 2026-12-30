// controllers/authController.js — single login for every role
// Order: User (admin/staff) by email → Student by email or phone

const User    = require("../models/User");
const Student = require("../models/Student");
const { sendToken, clearToken } = require("../utils/jwt");

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(401).json({ message: "Incorrect login details" });
    }

    const id = identifier.trim().toLowerCase();

    // ── 1. Try admin / staff (User model, email only) ──────────────
    const user = await User.findOne({ email: id });
    if (user) {
      if (!(await user.comparePassword(password)) || user.status !== "active") {
        return res.status(401).json({ message: "Incorrect login details" });
      }
      user.lastLoginAt = new Date();
      await user.save();
      sendToken(res, { id: user._id, role: user.role });
      return res.json({
        role: user.role,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      });
    }

    // ── 2. Try student (email or phone) ───────────────────────────
    const student = await Student.findOne({
      $or: [{ email: id }, { phone: identifier.replace(/\s/g, "") }],
    });
    if (!student) {
      return res.status(401).json({ message: "Incorrect login details" });
    }

    // Per-identifier lockout
    if (student.lockedUntil && student.lockedUntil > new Date()) {
      const mins = Math.ceil((student.lockedUntil - Date.now()) / 60_000);
      return res.status(429).json({
        message: `Too many failed attempts. Try again in ${mins} minute(s).`,
        locked: true,
      });
    }

    if (!(await student.comparePassword(password))) {
      student.loginAttempts = (student.loginAttempts || 0) + 1;
      if (student.loginAttempts >= 5) {
        student.lockedUntil  = new Date(Date.now() + 15 * 60 * 1000);
        student.loginAttempts = 0;
      }
      await student.save();
      return res.status(401).json({ message: "Incorrect login details" });
    }

    if (student.status !== "Active") {
      return res.status(401).json({ message: "Incorrect login details" });
    }

    student.loginAttempts = 0;
    student.lockedUntil   = undefined;
    await student.save();

    sendToken(res, { id: student._id, role: "student" });
    return res.json({
      role: "student",
      user: {
        id:                     student._id,
        studentId:              student.studentId,
        name:                   student.name,
        email:                  student.email,
        role:                   "student",
        requiresPasswordChange: student.isTemporaryPassword,
      },
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/logout
function logout(req, res) {
  clearToken(res);
  res.json({ message: "Logged out" });
}

// GET /api/auth/me — verify cookie and return current user
async function getMe(req, res, next) {
  try {
    const { id, role } = req.user;

    if (role === "student") {
      const s = await Student.findById(id).select("-passwordHash -loginAttempts -lockedUntil");
      if (!s) return res.status(404).json({ message: "User not found" });
      return res.json({
        id:                     s._id,
        studentId:              s.studentId,
        name:                   s.name,
        email:                  s.email,
        role:                   "student",
        requiresPasswordChange: s.isTemporaryPassword,
      });
    }

    const u = await User.findById(id).select("-passwordHash");
    if (!u) return res.status(404).json({ message: "User not found" });
    return res.json({ id: u._id, name: u.name, email: u.email, role: u.role });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/change-password
async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const { id, role } = req.user;

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: "New password must be at least 8 characters" });
    }
    if (/^\s|\s$/.test(newPassword)) {
      return res.status(400).json({ message: "Password cannot start or end with spaces" });
    }

    if (role === "student") {
      const s = await Student.findById(id);
      if (!s) return res.status(404).json({ message: "User not found" });
      if (!(await s.comparePassword(currentPassword))) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }
      s.passwordHash        = newPassword; // pre-save hook hashes it
      s.isTemporaryPassword = false;
      await s.save();
    } else {
      const u = await User.findById(id);
      if (!u) return res.status(404).json({ message: "User not found" });
      if (!(await u.comparePassword(currentPassword))) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }
      u.passwordHash = newPassword;
      await u.save();
    }

    res.json({ message: "Password updated" });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, logout, getMe, changePassword };
