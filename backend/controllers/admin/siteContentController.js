// controllers/admin/siteContentController.js — hero, about, contact CMS

const SiteContent = require("../../models/SiteContent");
const { uploadBuffer, deleteImage } = require("../../utils/cloudinaryHelper");

// GET /api/admin/site-content/:key
async function get(req, res, next) {
  try {
    const doc = await SiteContent.findOne({ key: req.params.key });
    res.json(doc ? doc.data : null);
  } catch (err) { next(err); }
}

// PUT /api/admin/site-content/:key — upsert
async function upsert(req, res, next) {
  try {
    const doc = await SiteContent.findOneAndUpdate(
      { key: req.params.key },
      { data: req.body, updatedBy: req.user.id },
      { upsert: true, new: true }
    );
    res.json(doc.data);
  } catch (err) { next(err); }
}

// POST /api/admin/site-content/hero/image/:field — upload boy/girl hero image
// field = "boyImage" | "girlImage"
async function uploadHeroImage(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const doc = await SiteContent.findOne({ key: "hero" });
    const existing = doc?.data?.[req.params.field];

    // Delete old image from Cloudinary if stored as publicId
    if (existing?.publicId) await deleteImage(existing.publicId);

    const { url, publicId } = await uploadBuffer(req.file.buffer, "growmorex/hero");

    // Persist URL back into hero data
    const heroData = doc?.data || {};
    heroData[req.params.field] = { url, publicId };

    await SiteContent.findOneAndUpdate(
      { key: "hero" },
      { data: heroData, updatedBy: req.user.id },
      { upsert: true }
    );

    res.json({ url, publicId });
  } catch (err) { next(err); }
}

module.exports = { get, upsert, uploadHeroImage };
