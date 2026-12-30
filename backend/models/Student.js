// models/Student.js — enrolled student + auth in one document

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const studentSchema = new mongoose.Schema(
  {
    // Auto-generated readable ID like GM2025001
    studentId: { type: String, unique: true },

    // Personal info
    name:   { type: String, required: true, trim: true },
    email:  { type: String, required: true, unique: true, lowercase: true },
    phone:  { type: String },
    photo:  { url: String, publicId: String },

    // Education
    college: String,
    course:  String,
    year:    String,
    board:   String,

    // Skills & social
    skills:   [String],
    linkedin: String,
    github:   String,
    resume:   { url: String, publicId: String },

    // Enrolment
    programmeId: { type: mongoose.Schema.Types.ObjectId, ref: "Programme" },
    batchId:     { type: mongoose.Schema.Types.ObjectId, ref: "Batch" },
    enrollDate:  Date,
    status:      { type: String, enum: ["Active", "Completed", "Suspended"], default: "Active" },
    progress:    { type: Number, default: 0, min: 0, max: 100 },
    activityDates: [String], // ISO date strings "YYYY-MM-DD"

    // Assigned mentor
    mentorId: { type: mongoose.Schema.Types.ObjectId, ref: "Mentor" },

    // Auth
    passwordHash:        { type: String, required: true },
    isTemporaryPassword: { type: Boolean, default: true },
    loginAttempts:       { type: Number, default: 0 },
    lockedUntil:         { type: Date },

    // Link back to the application that created this student
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },
    createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// Hash before save
studentSchema.pre("save", async function (next) {
  if (!this.isModified("passwordHash")) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

studentSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

module.exports = mongoose.model("Student", studentSchema);
