// models/Batch.js — a scheduled run of a Programme

const mongoose = require("mongoose");

const batchSchema = new mongoose.Schema(
  {
    name:               { type: String, required: true },
    label:              String, // e.g. "Batch 7"
    programmeId:        { type: mongoose.Schema.Types.ObjectId, ref: "Programme", required: true },
    mentorId:           { type: mongoose.Schema.Types.ObjectId, ref: "Mentor" },

    startDate:          String, // "YYYY-MM-DD"
    endDate:            String,
    applicationDeadline: String,
    seats:              { type: Number, default: 0 },

    fee:     { type: { type: String, enum: ["free", "paid"] }, amount: String },
    stipend: { type: { type: String, enum: ["unpaid", "paid"] }, amount: String, period: String },

    mode:     { type: String, enum: ["Online", "Offline", "Hybrid"] },
    location: String,

    published:    { type: Boolean, default: false },
    _adminClosed: { type: Boolean, default: false },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Batch", batchSchema);
