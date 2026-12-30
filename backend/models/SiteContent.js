// models/SiteContent.js — CMS content for hero, about, contact sections

const mongoose = require("mongoose");

const siteContentSchema = new mongoose.Schema(
  {
    // Unique key: "hero", "about", "contact"
    key:  { type: String, required: true, unique: true },
    data: { type: mongoose.Schema.Types.Mixed }, // flexible JSON per section
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SiteContent", siteContentSchema);
