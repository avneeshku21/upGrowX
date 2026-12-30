// controllers/admin/mentorSessionsController.js

const MentorSession = require("../../models/MentorSession");

async function list(req, res, next) {
  try {
    const { studentId, mentorId } = req.query;
    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (mentorId)  filter.mentorId  = mentorId;

    const sessions = await MentorSession.find(filter)
      .populate("studentId", "name studentId")
      .populate("mentorId",  "name")
      .sort({ date: 1 });
    res.json(sessions);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const session = await MentorSession.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(session);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const session = await MentorSession.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.json(session);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await MentorSession.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) { next(err); }
}

module.exports = { list, create, update, remove };
