const Log = require("../models/logModel");
const { checkErrorThreshold } = require("../services/alertService");
const { logToFile } = require("../utils/logger.js")

const createLog = async (req, res) => {
  try {

    const io = req.app.get("io");

    if (!req.body.message || req.body.message.length < 3) {
      return res.status(400).json({ error: "Invalid message" });
    }


    const allowedLevels = ["info", "warning", "error"];

    if (req.body.level && !allowedLevels.includes(req.body.level.toLowerCase())) {
      return res.status(400).json({ error: "Invalid log level" });
    }


    const logData = {
      message: req.body.message,
      level: req.body.level || "info",
      service: req.body.service || "general",
      timestamp: new Date()
    };


    // ✅ save to DB
    const log = await Log.create(logData);

    // ✅ write to file + emit real-time events
    logToFile(log, io);


    // ✅ ALERT CHECK (email / threshold logic)
    await checkErrorThreshold(log);

    res.status(201).json({ data: log });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get All Logs
const getLogs = async (req, res) => {
  try {
    const { level, service, keyword, startTime, endTime, page = 1, limit = 10 } = req.query;

    let filter = {};

    // Filters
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

    // Convert page & limit to numbers
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);

    const skip = (pageNumber - 1) * limitNumber;

    // Query with pagination
    const logs = await Log.find(filter)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limitNumber);

    // Total count (for frontend pagination)
    const totalLogs = await Log.countDocuments(filter);

    res.json({
      success: true,
      page: pageNumber,
      totalPages: Math.ceil(totalLogs / limitNumber),
      totalLogs,
      data: logs,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getStats = async (req, res) => {
  try {
    const logs = await Log.find();

    let level = { error: 0, warning: 0, info: 0 };
    let service = {};
    let timeline = {};

    logs.forEach((log) => {
      const lvl = log.level?.toLowerCase() || "info";

      // level
      if (lvl === "error") level.error++;
      else if (lvl === "warning") level.warning++;
      else level.info++;

      // service
      const svc = log.service || "general";
      service[svc] = (service[svc] || 0) + 1;

      // timeline
      const timeKey = new Date(log.timestamp)
        .toISOString()
        .slice(11, 16);

      timeline[timeKey] = (timeline[timeKey] || 0) + 1;
    });

    res.json({ level, service, timeline });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createLog, getLogs, getStats };