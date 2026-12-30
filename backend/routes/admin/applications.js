// routes/admin/applications.js — /api/admin/applications

const express = require("express");
const router  = express.Router();
const ctrl    = require("../../controllers/admin/applicationsController");
const { protect, staffOnly, superOnly } = require("../../middleware/auth");

router.use(protect, staffOnly);

router.get  ("/",                   ctrl.list);
router.get  ("/:id",                ctrl.getOne);
router.patch("/:id/status",         ctrl.updateStatus);
router.post ("/:id/create-login",   superOnly, ctrl.createLogin);

module.exports = router;
