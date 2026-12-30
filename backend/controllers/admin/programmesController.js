// controllers/admin/programmesController.js — full CRUD for programmes

const Programme = require("../../models/Programme");
const { uploadBuffer, deleteImage } = require("../../utils/cloudinaryHelper");

// GET /api/admin/programmes  (also used by public with published filter)
async function list(req, res, next) {
  try {
    const { type, published, search } = req.query;
    const filter = {};
    if (type)      filter.typeId   = type;
    if (published) filter.published = published === "true";
    if (search)    filter.title    = { $regex: search, $options: "i" };

    const programmes = await Programme.find(filter)
      .populate("typeId", "name slug")
      .sort({ createdAt: -1 });
    res.json(programmes);
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const prog = await Programme.findById(req.params.id).populate("typeId", "name slug");
    if (!prog) return res.status(404).json({ message: "Programme not found" });
    res.json(prog);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const prog = await Programme.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(prog);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const prog = await Programme.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!prog) return res.status(404).json({ message: "Programme not found" });
    res.json(prog);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const prog = await Programme.findByIdAndDelete(req.params.id);
    if (!prog) return res.status(404).json({ message: "Programme not found" });
    if (prog.orgLogo?.publicId) await deleteImage(prog.orgLogo.publicId);
    res.json({ message: "Programme deleted" });
  } catch (err) { next(err); }
}

// POST /api/admin/programmes/:id/logo
async function uploadLogo(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const prog = await Programme.findById(req.params.id);
    if (!prog) return res.status(404).json({ message: "Programme not found" });

    if (prog.orgLogo?.publicId) await deleteImage(prog.orgLogo.publicId);

    const { url, publicId } = await uploadBuffer(req.file.buffer, "growmorex/programmes");
    prog.orgLogo = { url, publicId };
    await prog.save();

    res.json({ url, publicId });
  } catch (err) { next(err); }
}

module.exports = { list, getOne, create, update, remove, uploadLogo };
