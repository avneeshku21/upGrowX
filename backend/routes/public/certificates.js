// routes/public/certificates.js — public certificate verification

const express = require("express");
const router  = express.Router();
const { verify } = require("../../controllers/public/certificatesController");

router.get("/verify/:verifyId", verify);

module.exports = router;
