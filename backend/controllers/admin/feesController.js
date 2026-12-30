// controllers/admin/feesController.js

const FeeRecord = require("../../models/FeeRecord");

// GET /api/admin/fees — list all fee records
async function list(req, res, next) {
  try {
    const records = await FeeRecord.find()
      .populate("studentId", "name studentId email")
      .populate("programmeId", "title")
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (err) { next(err); }
}

async function getByStudent(req, res, next) {
  try {
    const record = await FeeRecord.findOne({ studentId: req.params.studentId })
      .populate("programmeId", "title");
    res.json(record || null);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const record = await FeeRecord.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(record);
  } catch (err) { next(err); }
}

// PATCH /api/admin/fees/:id/payment — add or update a payment entry
async function addPayment(req, res, next) {
  try {
    const record = await FeeRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ message: "Fee record not found" });
    record.payments.push(req.body);
    await record.save();
    res.json(record);
  } catch (err) { next(err); }
}

module.exports = { list, getByStudent, create, addPayment };

