const Log = require("../models/logModel");
const { checkErrorThreshold } = require("../services/alertService");

const createLog = async (req, res) => {
  try {

    if (!req.body.message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const log = await Log.create({
      message: req.body.message,
      level: req.body.level || "info"
    });

    // ALERT CHECK
    await checkErrorThreshold(log);

    res.status(201).json({ data: log });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get All Logs
const getLogs = async (req, res) => {
  try {
    const { level, service, keyword, startTime, endTime } = req.query;

    let filter = {};

    if (level) filter.level = level;
    if (service) filter.service = service;

    if (keyword) {
      filter.$or = [
        { message: { $regex: keyword, $options: "i" } },
        { service: { $regex: keyword, $options: "i" } },
      ];
    }

    if (startTime && endTime) {
      filter.timestamp = {
        $gte: new Date(startTime),
        $lte: new Date(endTime),
      };
    }

    const logs = await Log.find(filter).sort({ timestamp: -1 });

    res.json({
      success: true,
      data: logs,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createLog, getLogs };