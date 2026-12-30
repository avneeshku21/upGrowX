// routes/public/applications.js — /api/public/applications

const express = require("express");
const router  = express.Router();
const ctrl    = require("../../controllers/public/applicationsController");

router.post("/", ctrl.submit);

module.exports = router;
