// controllers/public/applicationsController.js — public application submit

const Application = require("../../models/Application");
const Programme   = require("../../models/Programme");

// POST /api/public/applications — anyone can apply
async function submit(req, res, next) {
  try {
    const { programmeId, batchId, fullName, email, phone, college, course, year, coverLetter, plan } = req.body;

    if (!fullName || !email || !programmeId) {
      return res.status(400).json({ message: "Name, email and programme are required" });
    }

    // Check programme exists
    const prog = await Programme.findById(programmeId);
    if (!prog) return res.status(404).json({ message: "Programme not found" });

    // Prevent duplicate applications
    const existing = await Application.findOne({ programmeId, email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: "You have already applied to this programme" });
    }

    const app = await Application.create({
      programmeId, batchId,
      fullName: fullName.trim(),
      email:    email.toLowerCase(),
      phone, college, course, year, coverLetter, plan,
      stepHistory: [{ step: "Pending", changedAt: new Date(), changedBy: "public" }],
    });

    res.status(201).json({ message: "Application submitted", id: app._id });
  } catch (err) { next(err); }
}

module.exports = { submit };
