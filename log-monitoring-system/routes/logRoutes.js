const express = require("express");
const router = express.Router();

const { createLog, getLogs,getStats } = require("../controllers/logController");

router.post("/createLog", createLog);   // Create log
router.get("/getLog", getLogs);      // Get all logs
router.get("/stats", getStats);

module.exports = router;