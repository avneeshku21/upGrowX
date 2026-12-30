// controllers/admin/certificatesController.js

const Certificate = require("../../models/Certificate");
const { generateCertId } = require("../../utils/generateId");

async function list(req, res, next) {
  try {
    const certs = await Certificate.find()
      .populate("studentId",  "name studentId")
      .populate("programmeId","title")
      .sort({ createdAt: -1 });
    res.json(certs);
  } catch (err) { next(err); }
}

async function issue(req, res, next) {
  try {
    const { studentId, programmeId, title, grade } = req.body;
    if (!studentId) return res.status(400).json({ message: "studentId required" });

    const certId  = await generateCertId(Certificate);
    const verifyId = `GM-${Date.now()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;

    const cert = await Certificate.create({
      certId, verifyId, studentId, programmeId, title, grade,
      completionStatus: "In Progress",
      approvalStatus:   "Pending",
      issuedBy: req.user.id,
    });
    res.status(201).json(cert);
  } catch (err) { next(err); }
}

async function approve(req, res, next) {
  try {
    const cert = await Certificate.findByIdAndUpdate(
      req.params.id,
      { approvalStatus: "Approved", completionStatus: "Completed", issuedOn: new Date() },
      { new: true }
    );
    if (!cert) return res.status(404).json({ message: "Certificate not found" });
    res.json(cert);
  } catch (err) { next(err); }
}

module.exports = { list, issue, approve };
