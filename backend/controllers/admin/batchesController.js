// controllers/admin/batchesController.js — manage batches

const Batch = require("../../models/Batch");

async function list(req, res, next) {
  try {
    const { programmeId, mentor } = req.query;
    const filter = {};
    if (programmeId) filter.programmeId = programmeId;
    if (mentor)      filter.mentorId    = mentor;

    const batches = await Batch.find(filter)
      .populate("programmeId", "title")
      .populate("mentorId", "name")
      .sort({ createdAt: -1 });
    res.json(batches);
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const batch = await Batch.findById(req.params.id)
      .populate("programmeId", "title")
      .populate("mentorId", "name email");
    if (!batch) return res.status(404).json({ message: "Batch not found" });
    res.json(batch);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const batch = await Batch.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(batch);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const batch = await Batch.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!batch) return res.status(404).json({ message: "Batch not found" });
    res.json(batch);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await Batch.findByIdAndDelete(req.params.id);
    res.json({ message: "Batch deleted" });
  } catch (err) { next(err); }
}

module.exports = { list, getOne, create, update, remove };
