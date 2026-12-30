// models/SupportTicket.js — student support requests

const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    subject:   { type: String, required: true },
    message:   { type: String, required: true },
    category:  { type: String, enum: ["Technical", "Payment", "Academic", "Other"], default: "Other" },
    status:    { type: String, enum: ["Open", "In Progress", "Resolved", "Closed"], default: "Open" },
    response:   String,
    respondedAt:Date,
    respondedBy:{ type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SupportTicket", ticketSchema);
