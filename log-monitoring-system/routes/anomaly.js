// routes/anomaly.js
const express = require("express");
const Log = require("../models/logModel"); // make sure your log schema exists
const router = express.Router();

// GET /api/anomalies
router.get("/", async (req, res) => {
  try {
    // Step 1: Aggregate logs per minute
    const logsPerMinute = await Log.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" },
            hour: { $hour: "$createdAt" },
            minute: { $minute: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1, "_id.hour": 1, "_id.minute": 1 } }
    ]);

    if (!logsPerMinute.length) return res.json({ message: "No logs found." });

    // Step 2: Calculate mean and standard deviation
    const counts = logsPerMinute.map(l => l.count);
    const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
    const std = Math.sqrt(counts.map(x => (x - mean) ** 2).reduce((a, b) => a + b, 0) / counts.length);

    // Step 3: Detect anomalies (Z-score > 2)
    const anomalies = logsPerMinute.filter(l => {
      const z = (l.count - mean) / std;
      return Math.abs(z) > 2; // threshold can be tuned
    });

    res.json({
      totalLogs: logsPerMinute.length,
      mean,
      std,
      anomalies
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;