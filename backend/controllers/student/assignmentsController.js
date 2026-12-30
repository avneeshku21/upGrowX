// controllers/student/assignmentsController.js — student submits assignment

const Assignment = require("../../models/Assignment");

// GET /api/student/assignments — assignments assigned to this student
async function list(req, res, next) {
  try {
    const items = await Assignment.find({ assignedTo: req.user.id })
      .populate("programmeId", "title")
      .populate("batchId", "name")
      .sort({ deadline: 1 });
    res.json(items);
  } catch (err) { next(err); }
}

// POST /api/student/assignments/:id/submit
async function submit(req, res, next) {
  try {
    const { link } = req.body;
    const item = await Assignment.findOne({ _id: req.params.id, assignedTo: req.user.id });
    if (!item) return res.status(404).json({ message: "Assignment not found" });

    // Update or create submission record
    const idx = item.submissions.findIndex(
      (s) => s.studentId.toString() === req.user.id
    );
    const subData = {
      studentId:   req.user.id,
      link,
      submittedAt: new Date(),
      status:      "Submitted",
    };

    if (idx >= 0) {
      item.submissions[idx] = { ...item.submissions[idx], ...subData };
    } else {
      item.submissions.push(subData);
    }

    await item.save();
    res.json({ message: "Submitted", submission: item.submissions.find((s) => s.studentId.toString() === req.user.id) });
  } catch (err) { next(err); }
}

module.exports = { list, submit };
