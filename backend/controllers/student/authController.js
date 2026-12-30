// controllers/student/authController.js — student login, logout, change-password

const Student = require("../../models/Student");
const { sendToken, clearToken } = require("../../utils/jwt");

// POST /api/student/auth/login
async function login(req, res, next) {
  try {
    const { identifier, password } = req.body; // identifier = email or phone
    if (!identifier || !password) {
      return res.status(400).json({ message: "Identifier and password required" });
    }

    const id = identifier.trim().toLowerCase();

    // Check lockout
    const student = await Student.findOne({
      $or: [{ email: id }, { phone: identifier.replace(/\s/g, "") }],
    });

    if (!student) {
      return res.status(401).json({ message: "Incorrect login details" });
    }

    // Check if locked
    if (student.lockedUntil && student.lockedUntil > new Date()) {
      const mins = Math.ceil((student.lockedUntil - Date.now()) / 60000);
      return res.status(429).json({
        message: `Too many failed attempts. Try again in ${mins} minute(s).`,
        locked: true,
      });
    }

    const match = await student.comparePassword(password);

    if (!match) {
      student.loginAttempts = (student.loginAttempts || 0) + 1;
      if (student.loginAttempts >= 5) {
        student.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
        student.loginAttempts = 0;
      }
      await student.save();
      return res.status(401).json({ message: "Incorrect login details" });
    }

    if (student.status !== "Active") {
      return res.status(403).json({ message: "Incorrect login details" });
    }

    // Clear failed attempts on success
    student.loginAttempts = 0;
    student.lockedUntil   = undefined;
    await student.save();

    sendToken(res, { id: student._id, role: "student" });

    res.json({
      student: {
        id:                  student._id,
        studentId:           student.studentId,
        name:                student.name,
        email:               student.email,
        requiresPasswordChange: student.isTemporaryPassword,
      },
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/student/auth/logout
function logout(req, res) {
  clearToken(res);
  res.json({ message: "Logged out" });
}

// POST /api/student/auth/change-password
async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: "New password must be at least 8 characters" });
    }

    const student = await Student.findById(req.user.id);
    if (!student) return res.status(404).json({ message: "Student not found" });

    const match = await student.comparePassword(currentPassword);
    if (!match) return res.status(400).json({ message: "Current password is incorrect" });

    student.passwordHash        = newPassword; // pre-save hook hashes it
    student.isTemporaryPassword = false;
    await student.save();

    res.json({ message: "Password updated" });
  } catch (err) {
    next(err);
  }
}

// GET /api/student/auth/me
async function getMe(req, res, next) {
  try {
    const student = await Student.findById(req.user.id)
      .select("-passwordHash -loginAttempts -lockedUntil")
      .populate("programmeId", "title")
      .populate("batchId", "name")
      .populate("mentorId", "name email expertise");

    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    next(err);
  }
}

module.exports = { login, logout, changePassword, getMe };
