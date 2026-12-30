// models/Assignment.js — assignment with per-student submissions

const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
  {
    studentId:   { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
    link:        String,
    submittedAt: Date,
    status:      { type: String, enum: ["Assigned", "Submitted", "Completed", "Needs Changes"], default: "Assigned" },
    feedback:    String,
    marks:       Number,
    reviewedBy:  { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt:  Date,
  },
  { _id: false }
);

const assignmentSchema = new mongoose.Schema(
  {
    title:       { type: String, required: true },
    description: String,
    programmeId: { type: mongoose.Schema.Types.ObjectId, ref: "Programme" },
    batchId:     { type: mongoose.Schema.Types.ObjectId, ref: "Batch" },
    assignedTo:  [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    deadline:    String, // "YYYY-MM-DD"
    totalMarks:  { type: Number, default: 100 },
    submissions: [submissionSchema],
    createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assignment", assignmentSchema);
