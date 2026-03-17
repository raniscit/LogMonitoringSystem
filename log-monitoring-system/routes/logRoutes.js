const express = require("express");
const router = express.Router();

const { createLog, getLogs } = require("../controllers/logController");

router.post("/", createLog);   // Create log
router.get("/", getLogs);      // Get all logs

module.exports = router;