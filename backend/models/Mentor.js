// models/Mentor.js — mentor / trainer profile

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const mentorSchema = new mongoose.Schema(
  {
    name:      { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String }, // optional — only if mentor gets portal login
    expertise: { type: String },
    photo:     { url: String, publicId: String },
    batchIds:  [{ type: mongoose.Schema.Types.ObjectId, ref: "Batch" }],
    status:    { type: String, enum: ["Active", "Inactive"], default: "Active" },
  },
  { timestamps: true }
);

mentorSchema.pre("save", async function (next) {
  if (!this.isModified("passwordHash") || !this.passwordHash) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

mentorSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

module.exports = mongoose.model("Mentor", mentorSchema);
