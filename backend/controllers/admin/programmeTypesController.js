// controllers/admin/programmeTypesController.js

const ProgrammeType = require("../../models/ProgrammeType");

async function list(req, res, next) {
  try {
    const types = await ProgrammeType.find().sort({ order: 1 });
    res.json(types);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const { slug, name, hidden, order } = req.body;
    if (!slug || !name) return res.status(400).json({ message: "Slug and name required" });
    const type = await ProgrammeType.create({ slug, name, hidden, order });
    res.status(201).json(type);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const type = await ProgrammeType.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!type) return res.status(404).json({ message: "Type not found" });
    res.json(type);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await ProgrammeType.findByIdAndDelete(req.params.id);
    res.json({ message: "Type deleted" });
  } catch (err) { next(err); }
}

module.exports = { list, create, update, remove };
