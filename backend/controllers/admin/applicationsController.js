// controllers/admin/applicationsController.js — manage applications

const Application = require("../../models/Application");
const Student     = require("../../models/Student");
const { generateStudentId } = require("../../utils/generateId");

// GET /api/admin/applications
async function list(req, res, next) {
  try {
    const { status, programmeId, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && status !== "All") filter.status = status;
    if (programmeId) filter.programmeId = programmeId;
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { email:    { $regex: search, $options: "i" } },
      ];
    }

    const apps = await Application.find(filter)
      .populate("programmeId", "title")
      .populate("batchId", "name")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Application.countDocuments(filter);
    res.json({ applications: apps, total, page: Number(page) });
  } catch (err) { next(err); }
}

// GET /api/admin/applications/:id
async function getOne(req, res, next) {
  try {
    const app = await Application.findById(req.params.id)
      .populate("programmeId", "title selectionSteps")
      .populate("batchId", "name startDate");
    if (!app) return res.status(404).json({ message: "Application not found" });
    res.json(app);
  } catch (err) { next(err); }
}

// PATCH /api/admin/applications/:id/status — move through workflow steps
async function updateStatus(req, res, next) {
  try {
    const { status, reason } = req.body;
    if (!status) return res.status(400).json({ message: "Status required" });

    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: "Application not found" });

    app.stepHistory.push({
      step:      status,
      changedBy: req.user.id,
      changedAt: new Date(),
      reason:    reason || "",
    });
    app.status    = status;
    app.updatedBy = req.user.id;
    await app.save();

    res.json(app);
  } catch (err) { next(err); }
}

// POST /api/admin/applications/:id/create-login — approve + create Student account
// SuperAdmin only
async function createLogin(req, res, next) {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: "Application not found" });
    if (app.loginCreated) return res.status(400).json({ message: "Login already created" });

    // Generate temp password
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#!";
    let tempPass = "";
    for (let i = 0; i < 10; i++) tempPass += chars[Math.floor(Math.random() * chars.length)];

    const studentId = await generateStudentId(Student);

    const student = await Student.create({
      studentId,
      name:          app.fullName,
      email:         app.email,
      phone:         app.phone,
      programmeId:   app.programmeId,
      batchId:       app.batchId,
      enrollDate:    new Date().toISOString().slice(0, 10),
      passwordHash:  tempPass, // pre-save hook hashes it
      isTemporaryPassword: true,
      applicationId: app._id,
      createdBy:     req.user.id,
    });

    // Mark application as approved
    app.loginCreated = true;
    app.studentId    = student._id;
    app.status       = "Approved";
    app.stepHistory.push({ step: "Approved", changedBy: req.user.id, changedAt: new Date(), reason: "Login created" });
    await app.save();

    // Return temp password ONCE — never stored in plaintext
    res.json({
      message:      "Student account created",
      studentId:    student.studentId,
      tempPassword: tempPass,
    });
  } catch (err) { next(err); }
}

module.exports = { list, getOne, updateStatus, createLogin };
