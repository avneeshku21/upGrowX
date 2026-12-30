// models/Attendance.js — one record per student per session day

const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    batchId:   { type: mongoose.Schema.Types.ObjectId, ref: "Batch" },
    date:      { type: String, required: true }, // "YYYY-MM-DD"
    session:   String,                            // session title
    status:    { type: String, enum: ["Present", "Late", "Absent"], default: "Present" },
    markedBy:  { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// Prevent duplicate record for same student + date
attendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", attendanceSchema);
