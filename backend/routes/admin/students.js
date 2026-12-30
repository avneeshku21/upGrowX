// routes/admin/students.js — /api/admin/students

const express = require("express");
const router  = express.Router();
const ctrl    = require("../../controllers/admin/studentsController");
const { protect, staffOnly, superOnly } = require("../../middleware/auth");
const upload  = require("../../middleware/upload");

// All student routes require admin/it-team access
router.use(protect, staffOnly);

router.get  ("/",              ctrl.list);
router.get  ("/:id",           ctrl.getOne);
router.patch("/:id",           ctrl.update);
router.delete("/:id",          superOnly, ctrl.remove);
router.post ("/:id/reset-password", superOnly, ctrl.resetPassword);
router.post ("/:id/photo",     upload.single("photo"), ctrl.uploadPhoto);

module.exports = router;
