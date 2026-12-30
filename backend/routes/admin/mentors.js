// routes/admin/mentors.js — /api/admin/mentors

const express = require("express");
const router  = express.Router();
const ctrl    = require("../../controllers/admin/mentorsController");
const { protect, adminOnly, superOnly, staffOnly } = require("../../middleware/auth");
const upload  = require("../../middleware/upload");

router.use(protect, staffOnly);

router.get  ("/",           ctrl.list);
router.get  ("/:id",        ctrl.getOne);
router.post ("/",           adminOnly, ctrl.create);
router.put  ("/:id",        adminOnly, ctrl.update);
router.delete("/:id",       superOnly, ctrl.remove);
router.post ("/:id/assign-student", adminOnly, ctrl.assignStudent);
router.post ("/:id/photo",  adminOnly, upload.single("photo"), ctrl.uploadPhoto);

module.exports = router;
