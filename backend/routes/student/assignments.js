// routes/student/assignments.js — /api/student/assignments
const express = require("express");
const router  = express.Router();
const ctrl    = require("../../controllers/student/assignmentsController");
const { protect, studentOnly } = require("../../middleware/auth");

router.use(protect, studentOnly);
router.get  ("/",          ctrl.list);
router.post ("/:id/submit", ctrl.submit);

module.exports = router;
