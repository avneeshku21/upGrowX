// models/Announcement.js — notices pushed to students

const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema(
  {
    title:   { type: String, required: true },
    body:    { type: String, required: true },
    type:    { type: String, enum: ["info", "notice", "warning"], default: "info" },

    // If empty, all students see it; otherwise only students in these batches
    targetBatchIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Batch" }],

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Announcement", announcementSchema);
