// controllers/admin/announcementsController.js

const Announcement = require("../../models/Announcement");

async function list(req, res, next) {
  try {
    const items = await Announcement.find()
      .populate("targetBatchIds", "name")
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const item = await Announcement.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(item);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const item = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) { next(err); }
}

module.exports = { list, create, update, remove };
