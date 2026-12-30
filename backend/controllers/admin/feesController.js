// controllers/admin/feesController.js

const FeeRecord = require("../../models/FeeRecord");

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

module.exports = { getByStudent, create, addPayment };
