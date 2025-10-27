const express = require("express");
const router = express.Router();
const path = require("path");
const config = require("../config/app.config");

router.get("/", (req, res) => {
  res.sendFile(path.join(config.publicDir, "index.html"));
});

router.get("/recibo", (req, res) => {
  res.sendFile(path.join(config.publicDir, "recibo.html"));
});

module.exports = router;
