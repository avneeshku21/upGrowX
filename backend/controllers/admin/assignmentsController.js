// controllers/admin/assignmentsController.js — create, list, grade assignments

const Assignment = require("../../models/Assignment");

async function list(req, res, next) {
  try {
    const { batchId, programmeId } = req.query;
    const filter = {};
    if (batchId)     filter.batchId     = batchId;
    if (programmeId) filter.programmeId = programmeId;

    const items = await Assignment.find(filter)
      .populate("programmeId", "title")
      .populate("batchId",     "name")
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const item = await Assignment.findById(req.params.id)
      .populate("assignedTo", "name studentId");
    if (!item) return res.status(404).json({ message: "Assignment not found" });
    res.json(item);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const { title, description, programmeId, batchId, assignedTo, deadline, totalMarks } = req.body;
    if (!title) return res.status(400).json({ message: "Title required" });

    const item = await Assignment.create({
      title, description, programmeId, batchId, assignedTo, deadline, totalMarks,
      createdBy: req.user.id,
    });
    res.status(201).json(item);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const item = await Assignment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: "Assignment not found" });
    res.json(item);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await Assignment.findByIdAndDelete(req.params.id);
    res.json({ message: "Assignment deleted" });
  } catch (err) { next(err); }
}

// PATCH /api/admin/assignments/:id/review/:studentId — grade a submission
async function reviewSubmission(req, res, next) {
  try {
    const { feedback, marks, status } = req.body;
    const item = await Assignment.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Assignment not found" });

    const sub = item.submissions.find(
      (s) => s.studentId.toString() === req.params.studentId
    );
    if (!sub) return res.status(404).json({ message: "Submission not found" });

    sub.feedback   = feedback;
    sub.marks      = marks;
    sub.status     = status || "Completed";
    sub.reviewedBy = req.user.id;
    sub.reviewedAt = new Date();

    await item.save();
    res.json(item);
  } catch (err) { next(err); }
}

module.exports = { list, getOne, create, update, remove, reviewSubmission };
