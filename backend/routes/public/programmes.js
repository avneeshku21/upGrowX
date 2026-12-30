// routes/public/programmes.js — public programme listing (no auth)

const express  = require("express");
const router   = express.Router();
const Programme = require("../../models/Programme");
const Batch     = require("../../models/Batch");

// GET /api/public/programmes — published programmes
router.get("/", async (req, res, next) => {
  try {
    const { type, search } = req.query;
    const filter = { published: true };
    if (type)   filter.typeId = type;
    if (search) filter.title  = { $regex: search, $options: "i" };

    const programmes = await Programme.find(filter)
      .populate("typeId", "name slug")
      .sort({ createdAt: -1 });
    res.json(programmes);
  } catch (err) { next(err); }
});

// GET /api/public/programmes/:id
router.get("/:id", async (req, res, next) => {
  try {
    const prog = await Programme.findOne({ _id: req.params.id, published: true })
      .populate("typeId", "name slug");
    if (!prog) return res.status(404).json({ message: "Programme not found" });

    // Also return open batches for this programme
    const batches = await Batch.find({ programmeId: prog._id, published: true });
    res.json({ programme: prog, batches });
  } catch (err) { next(err); }
});

module.exports = router;
