const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const uploadController = require("../controllers/uploadController");

router.post(
  "/upload",
  upload.fields([
    { name: "planilha1", maxCount: 1 },
    { name: "planilha2", maxCount: 1 },
  ]),
  uploadController.processarPlanilhas.bind(uploadController)
);

module.exports = router;
