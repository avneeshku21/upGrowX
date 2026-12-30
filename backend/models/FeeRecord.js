// models/FeeRecord.js — fee payments for one student's programme

const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    amount:    Number,
    date:      String,
    mode:      String, // UPI, Net Banking, etc.
    reference: String,
    status:    { type: String, enum: ["Paid", "Pending", "Failed", "Refunded"], default: "Pending" },
    receipt:   String,
  },
  { _id: false }
);

const feeRecordSchema = new mongoose.Schema(
  {
    studentId:  { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    programmeId:{ type: mongoose.Schema.Types.ObjectId, ref: "Programme" },
    totalFee:   Number,
    payments:   [paymentSchema],
    createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FeeRecord", feeRecordSchema);
