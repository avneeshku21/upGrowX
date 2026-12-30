// controllers/admin/attendanceController.js

const Attendance = require("../../models/Attendance");

// GET /api/admin/attendance?studentId=&batchId=
async function list(req, res, next) {
  try {
    const { studentId, batchId } = req.query;
    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (batchId)   filter.batchId   = batchId;

    const records = await Attendance.find(filter)
      .populate("studentId", "name studentId")
      .sort({ date: -1 });
    res.json(records);
  } catch (err) { next(err); }
}

// POST /api/admin/attendance — mark one record
async function mark(req, res, next) {
  try {
    const { studentId, batchId, date, session, status } = req.body;
    if (!studentId || !date) return res.status(400).json({ message: "studentId and date required" });

    // Upsert — allow updating an existing record for same day
    const record = await Attendance.findOneAndUpdate(
      { studentId, date },
      { batchId, session, status, markedBy: req.user.id },
      { upsert: true, new: true }
    );
    res.json(record);
  } catch (err) { next(err); }
}

// PATCH /api/admin/attendance/:id
async function update(req, res, next) {
  try {
    const record = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json(record);
  } catch (err) { next(err); }
}

module.exports = { list, mark, update };
