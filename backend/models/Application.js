// models/Application.js — public application to a programme/batch

const mongoose = require("mongoose");

const stepEntrySchema = new mongoose.Schema(
  {
    step:       String,
    changedBy:  String,
    changedAt:  Date,
    reason:     String,
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    programmeId: { type: mongoose.Schema.Types.ObjectId, ref: "Programme" },
    batchId:     { type: mongoose.Schema.Types.ObjectId, ref: "Batch" },

    // Applicant details (pre-enrolment — no Student doc yet)
    fullName: { type: String, required: true, trim: true },
    email:    { type: String, required: true, lowercase: true },
    phone:    String,
    college:  String,
    course:   String,
    year:     String,
    coverLetter: String,
    plan:     String, // selected pricing track name

    // Workflow
    status: {
      type: String,
      enum: ["Pending", "Under Review", "Shortlisted", "Interview", "Selected", "Approved", "Rejected"],
      default: "Pending",
    },
    stepHistory: [stepEntrySchema],

    // Set to true once admin creates a Student login from this application
    loginCreated: { type: Boolean, default: false },
    studentId:    { type: mongoose.Schema.Types.ObjectId, ref: "Student" },

    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
