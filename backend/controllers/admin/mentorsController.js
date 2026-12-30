// controllers/admin/mentorsController.js — manage mentor profiles

const Mentor  = require("../../models/Mentor");
const Student = require("../../models/Student");
const { uploadBuffer, deleteImage } = require("../../utils/cloudinaryHelper");

// GET /api/admin/mentors
async function list(req, res, next) {
  try {
    const mentors = await Mentor.find().populate("batchIds", "name").sort({ createdAt: -1 });
    res.json(mentors);
  } catch (err) { next(err); }
}

// GET /api/admin/mentors/:id
async function getOne(req, res, next) {
  try {
    const mentor = await Mentor.findById(req.params.id).populate("batchIds", "name");
    if (!mentor) return res.status(404).json({ message: "Mentor not found" });
    res.json(mentor);
  } catch (err) { next(err); }
}

// POST /api/admin/mentors
async function create(req, res, next) {
  try {
    const { name, email, expertise, status } = req.body;
    if (!name || !email) return res.status(400).json({ message: "Name and email required" });

    const mentor = await Mentor.create({ name, email, expertise, status });
    res.status(201).json(mentor);
  } catch (err) { next(err); }
}

// PUT /api/admin/mentors/:id
async function update(req, res, next) {
  try {
    const { name, email, expertise, status } = req.body;
    const mentor = await Mentor.findByIdAndUpdate(
      req.params.id,
      { name, email, expertise, status },
      { new: true, runValidators: true }
    );
    if (!mentor) return res.status(404).json({ message: "Mentor not found" });
    res.json(mentor);
  } catch (err) { next(err); }
}

// DELETE /api/admin/mentors/:id
async function remove(req, res, next) {
  try {
    const mentor = await Mentor.findByIdAndDelete(req.params.id);
    if (!mentor) return res.status(404).json({ message: "Mentor not found" });

    // Remove mentor reference from their students
    await Student.updateMany({ mentorId: req.params.id }, { $unset: { mentorId: "" } });

    res.json({ message: "Mentor deleted" });
  } catch (err) { next(err); }
}

// POST /api/admin/mentors/:id/assign-student — assign this mentor to a student
async function assignStudent(req, res, next) {
  try {
    const { studentId } = req.body;
    const student = await Student.findByIdAndUpdate(
      studentId,
      { mentorId: req.params.id },
      { new: true }
    ).select("name studentId mentorId");

    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Mentor assigned", student });
  } catch (err) { next(err); }
}

// POST /api/admin/mentors/:id/photo — upload mentor photo
async function uploadPhoto(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const mentor = await Mentor.findById(req.params.id);
    if (!mentor) return res.status(404).json({ message: "Mentor not found" });

    if (mentor.photo?.publicId) await deleteImage(mentor.photo.publicId);

    const { url, publicId } = await uploadBuffer(req.file.buffer, "growmorex/mentors");
    mentor.photo = { url, publicId };
    await mentor.save();

    res.json({ url, publicId });
  } catch (err) { next(err); }
}

module.exports = { list, getOne, create, update, remove, assignStudent, uploadPhoto };
