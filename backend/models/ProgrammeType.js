// models/ProgrammeType.js — Summer Training, Internship Programme, etc.

const mongoose = require("mongoose");

const programmeTypeSchema = new mongoose.Schema({
  slug:   { type: String, required: true, unique: true }, // e.g. "summer"
  name:   { type: String, required: true },               // "Summer Training"
  hidden: { type: Boolean, default: false },
  order:  { type: Number, default: 0 },
});

module.exports = mongoose.model("ProgrammeType", programmeTypeSchema);
