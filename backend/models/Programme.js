// models/Programme.js — course / internship listing created by admin

const mongoose = require("mongoose");

// A single pricing track (Free / Alpha / Elite, etc.)
const trackSchema = new mongoose.Schema(
  {
    name:       String,
    tagline:    String,
    badge:      String,
    oldPrice:   String,
    offerPrice: String,
    features:   [{ label: String, included: Boolean }],
    buttonText: String,
    recommended: { type: Boolean, default: false },
    hidden:      { type: Boolean, default: false },
    order:       { type: Number, default: 0 },
  },
  { _id: false }
);

const programmeSchema = new mongoose.Schema(
  {
    title:        { type: String, required: true, trim: true },
    typeId:       { type: mongoose.Schema.Types.ObjectId, ref: "ProgrammeType" },
    category:     String,
    field:        String,
    organisation: String,
    orgLogo:      { url: String, publicId: String },

    shortDescription: String,
    overview:         String,
    duration:         String,
    mode:             { type: String, enum: ["Online", "Offline", "Hybrid"] },
    location:         String,
    department:       String,

    programmeFee: { type: { type: String, enum: ["free", "paid"] }, amount: String },

    responsibilities:    [String],
    eligibilityCriteria: [String],
    skillsRequired:      [String],
    benefits:            [String],
    learningObjectives:  [String],
    trainingStructure:   [{ period: String, topic: String }],
    selectionSteps:      [String],

    tracks:   [trackSchema],
    applyBox: { title: String, text: String, buttonText: String },

    contactEmail: String,
    contactPhone: String,
    website:      String,

    published:    { type: Boolean, default: false },
    _adminClosed: { type: Boolean, default: false },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Programme", programmeSchema);
