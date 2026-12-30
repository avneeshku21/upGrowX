// models/MentorSession.js — scheduled 1:1 session between mentor and student

const mongoose = require("mongoose");

const mentorSessionSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    mentorId:  { type: mongoose.Schema.Types.ObjectId, ref: "Mentor",  required: true },
    title:     String,
    date:      String, // "YYYY-MM-DD"
    time:      String, // "3:00 PM"
    duration:  String, // "60 min"
    link:      String, // Meet / Zoom URL
    status:    { type: String, enum: ["Scheduled", "Completed", "Cancelled"], default: "Scheduled" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MentorSession", mentorSessionSchema);
