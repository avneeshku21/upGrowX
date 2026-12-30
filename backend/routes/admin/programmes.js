// routes/admin/programmes.js — /api/admin/programme-types, /api/admin/programmes, /api/admin/batches

const express  = require("express");
const router   = express.Router();
const typesCtrl = require("../../controllers/admin/programmeTypesController");
const progCtrl  = require("../../controllers/admin/programmesController");
const batchCtrl = require("../../controllers/admin/batchesController");
const { protect, adminOnly, superOnly, staffOnly } = require("../../middleware/auth");
const upload   = require("../../middleware/upload");

// Programme Types
router.get   ("/types",        protect, staffOnly, typesCtrl.list);
router.post  ("/types",        protect, adminOnly, typesCtrl.create);
router.put   ("/types/:id",    protect, adminOnly, typesCtrl.update);
router.delete("/types/:id",    protect, superOnly, typesCtrl.remove);

// Programmes
router.get   ("/",             protect, staffOnly, progCtrl.list);
router.get   ("/:id",          protect, staffOnly, progCtrl.getOne);
router.post  ("/",             protect, adminOnly, progCtrl.create);
router.put   ("/:id",          protect, adminOnly, progCtrl.update);
router.delete("/:id",          protect, superOnly, progCtrl.remove);
router.post  ("/:id/logo",     protect, adminOnly, upload.single("logo"), progCtrl.uploadLogo);

// Batches
router.get   ("/batches",      protect, staffOnly, batchCtrl.list);
router.get   ("/batches/:id",  protect, staffOnly, batchCtrl.getOne);
router.post  ("/batches",      protect, adminOnly, batchCtrl.create);
router.put   ("/batches/:id",  protect, adminOnly, batchCtrl.update);
router.delete("/batches/:id",  protect, superOnly, batchCtrl.remove);

module.exports = router;
