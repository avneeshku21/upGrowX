// controllers/student/portalController.js — student's own data (profile, attendance, fees, certs, announcements, sessions, tickets)

const Student       = require("../../models/Student");
const Attendance    = require("../../models/Attendance");
const FeeRecord     = require("../../models/FeeRecord");
const Certificate   = require("../../models/Certificate");
const Announcement  = require("../../models/Announcement");
const MentorSession = require("../../models/MentorSession");
const SupportTicket = require("../../models/SupportTicket");
const { uploadBuffer, deleteImage } = require("../../utils/cloudinaryHelper");

// GET /api/student/profile
async function getProfile(req, res, next) {
  try {
    const student = await Student.findById(req.user.id)
      .select("-passwordHash -loginAttempts -lockedUntil")
      .populate("programmeId", "title")
      .populate("batchId",     "name")
      .populate("mentorId",    "name email expertise photo");
    if (!student) return res.status(404).json({ message: "Not found" });
    res.json(student);
  } catch (err) { next(err); }
}

// PATCH /api/student/profile — update editable fields only
async function updateProfile(req, res, next) {
  try {
    const editable = ["college", "course", "year", "board", "skills", "linkedin", "github"];
    const updates  = {};
    for (const k of editable) {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    }
    const student = await Student.findByIdAndUpdate(req.user.id, updates, { new: true })
      .select("-passwordHash");
    res.json(student);
  } catch (err) { next(err); }
}

// POST /api/student/profile/photo
async function uploadPhoto(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: "No file" });
    const student = await Student.findById(req.user.id);
    if (student.photo?.publicId) await deleteImage(student.photo.publicId);
    const { url, publicId } = await uploadBuffer(req.file.buffer, "growmorex/students");
    student.photo = { url, publicId };
    await student.save();
    res.json({ url });
  } catch (err) { next(err); }
}

// GET /api/student/attendance
async function getAttendance(req, res, next) {
  try {
    const records = await Attendance.find({ studentId: req.user.id }).sort({ date: -1 });
    res.json(records);
  } catch (err) { next(err); }
}

// GET /api/student/fees
async function getFees(req, res, next) {
  try {
    const record = await FeeRecord.findOne({ studentId: req.user.id })
      .populate("programmeId", "title");
    res.json(record || null);
  } catch (err) { next(err); }
}

// GET /api/student/certificates
async function getCertificates(req, res, next) {
  try {
    const certs = await Certificate.find({ studentId: req.user.id, approvalStatus: "Approved" })
      .populate("programmeId", "title");
    res.json(certs);
  } catch (err) { next(err); }
}

// GET /api/student/announcements
async function getAnnouncements(req, res, next) {
  try {
    const student = await Student.findById(req.user.id).select("batchId");
    const items = await Announcement.find({
      $or: [
        { targetBatchIds: { $size: 0 } },        // global
        { targetBatchIds: student.batchId },      // batch-specific
      ],
    }).sort({ createdAt: -1 }).limit(20);
    res.json(items);
  } catch (err) { next(err); }
}

// GET /api/student/mentor-sessions
async function getMentorSessions(req, res, next) {
  try {
    const sessions = await MentorSession.find({ studentId: req.user.id })
      .populate("mentorId", "name")
      .sort({ date: 1 });
    res.json(sessions);
  } catch (err) { next(err); }
}

// GET /api/student/tickets
async function getTickets(req, res, next) {
  try {
    const tickets = await SupportTicket.find({ studentId: req.user.id }).sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) { next(err); }
}

// POST /api/student/tickets
async function createTicket(req, res, next) {
  try {
    const { subject, message, category } = req.body;
    if (!subject || !message) return res.status(400).json({ message: "Subject and message required" });
    const ticket = await SupportTicket.create({ studentId: req.user.id, subject, message, category });
    res.status(201).json(ticket);
  } catch (err) { next(err); }
}

// PATCH /api/student/tickets/:id — student can close their own ticket
async function updateTicket(req, res, next) {
  try {
    const ticket = await SupportTicket.findOneAndUpdate(
      { _id: req.params.id, studentId: req.user.id },
      { status: req.body.status },
      { new: true }
    );
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json(ticket);
  } catch (err) { next(err); }
}

// PATCH /api/student/activity — push today to activityDates
async function logActivity(req, res, next) {
  try {
    const today = new Date().toISOString().slice(0, 10);
    await Student.findByIdAndUpdate(req.user.id, { $addToSet: { activityDates: today } });
    res.json({ date: today });
  } catch (err) { next(err); }
}

module.exports = {
  getProfile, updateProfile, uploadPhoto,
  getAttendance, getFees, getCertificates,
  getAnnouncements, getMentorSessions,
  getTickets, createTicket, updateTicket,
  logActivity,
};
