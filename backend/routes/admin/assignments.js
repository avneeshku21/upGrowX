// routes/admin/assignments.js — /api/admin/assignments
const express = require("express");
const router  = express.Router();
const ctrl    = require("../../controllers/admin/assignmentsController");
const { protect, staffOnly, superOnly } = require("../../middleware/auth");

router.use(protect, staffOnly);
router.get   ("/",                               ctrl.list);
router.get   ("/:id",                            ctrl.getOne);
router.post  ("/",                               ctrl.create);
router.put   ("/:id",                            ctrl.update);
router.delete("/:id",                            superOnly, ctrl.remove);
router.patch ("/:id/review/:studentId",          ctrl.reviewSubmission);

module.exports = router;
