// controllers/admin/studentsController.js — manage students

const Student  = require("../../models/Student");
const { uploadBuffer, deleteImage } = require("../../utils/cloudinaryHelper");

// GET /api/admin/students
async function list(req, res, next) {
  try {
    const { search = "", programme, status, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (search) {
      filter.$or = [
        { name:      { $regex: search, $options: "i" } },
        { email:     { $regex: search, $options: "i" } },
        { studentId: { $regex: search, $options: "i" } },
      ];
    }
    if (status && status !== "All") filter.status = status;

    const students = await Student.find(filter)
      .select("-passwordHash -loginAttempts -lockedUntil")
      .populate("programmeId", "title")
      .populate("batchId", "name")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Student.countDocuments(filter);
    res.json({ students, total, page: Number(page) });
  } catch (err) {
    next(err);
  }
}

// GET /api/admin/students/:id
async function getOne(req, res, next) {
  try {
    const student = await Student.findById(req.params.id)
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

// PATCH /api/admin/students/:id — update status, progress, mentor, batch
async function update(req, res, next) {
  try {
    const allowed = ["status", "progress", "mentorId", "batchId", "skills", "linkedin", "github"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const student = await Student.findByIdAndUpdate(req.params.id, updates, { new: true })
      .select("-passwordHash");

    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/admin/students/:id — superadmin only
async function remove(req, res, next) {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student deleted" });
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/students/:id/reset-password — superadmin only
async function resetPassword(req, res, next) {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });

    // Generate temp password
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#!";
    let temp = "";
    for (let i = 0; i < 10; i++) temp += chars[Math.floor(Math.random() * chars.length)];

    student.passwordHash        = temp; // hook hashes it
    student.isTemporaryPassword = true;
    student.loginAttempts       = 0;
    student.lockedUntil         = undefined;
    await student.save();

    // Return the plaintext temp password ONCE — never stored
    res.json({ tempPassword: temp });
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/students/:id/photo — upload student photo
async function uploadPhoto(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });

    // Delete old photo from Cloudinary
    if (student.photo?.publicId) await deleteImage(student.photo.publicId);

    const { url, publicId } = await uploadBuffer(req.file.buffer, "growmorex/students");
    student.photo = { url, publicId };
    await student.save();

    res.json({ url, publicId });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getOne, update, remove, resetPassword, uploadPhoto };
