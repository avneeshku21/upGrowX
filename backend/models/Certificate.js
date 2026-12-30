// models/Certificate.js — issued certificates with public verification

const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    certId:     { type: String, unique: true }, // GM-CERT-2025-001
    studentId:  { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    programmeId:{ type: mongoose.Schema.Types.ObjectId, ref: "Programme" },

    title:   String,
    grade:   { type: String, enum: ["Distinction", "Merit", "Pass"] },
    issuedOn: Date,
    verifyId: { type: String, unique: true }, // public-facing ID for /verify page

    completionStatus: { type: String, enum: ["In Progress", "Completed"], default: "In Progress" },
    approvalStatus:   { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },

    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Certificate", certificateSchema);
