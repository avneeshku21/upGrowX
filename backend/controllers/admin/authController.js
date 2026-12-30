// controllers/admin/authController.js — admin login, logout, /me

const User = require("../../models/User");
const { sendToken, clearToken } = require("../../utils/jwt");

// POST /api/admin/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.status !== "active") {
      return res.status(403).json({ message: "Account disabled" });
    }

    // Update last login time
    user.lastLoginAt = new Date();
    await user.save();

    sendToken(res, { id: user._id, role: user.role });

    res.json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/auth/logout
function logout(req, res) {
  clearToken(res);
  res.json({ message: "Logged out" });
}

// GET /api/admin/auth/me
async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select("-passwordHash");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    next(err);
  }
}

module.exports = { login, logout, getMe };
