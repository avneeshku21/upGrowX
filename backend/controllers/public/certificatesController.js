// controllers/public/certificatesController.js — public verify endpoint

const Certificate = require("../../models/Certificate");

// GET /api/public/certificates/verify/:verifyId
async function verify(req, res, next) {
  try {
    const cert = await Certificate.findOne({ verifyId: req.params.verifyId })
      .populate("studentId",  "name")
      .populate("programmeId","title");

    if (!cert) return res.status(404).json({ message: "Certificate not found" });

    res.json({
      valid:       cert.approvalStatus === "Approved",
      certId:      cert.certId,
      verifyId:    cert.verifyId,
      studentName: cert.studentId?.name,
      programme:   cert.programmeId?.title,
      title:       cert.title,
      grade:       cert.grade,
      issuedOn:    cert.issuedOn,
    });
  } catch (err) { next(err); }
}

module.exports = { verify };
