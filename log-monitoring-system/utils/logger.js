const fs = require("fs");

let stats = {
  total: 0,
  error: 0,
  warning: 0,
  info: 0
};

let serviceStats = {};
let timelineStats = {};

// ✅ Update level stats
const updateStats = (log) => {
  stats.total++;

  const level = log.level?.toLowerCase() || "info";

  if (level === "error") stats.error++;
  else if (level === "warning") stats.warning++;
  else stats.info++;
};

// ✅ Update service stats
const updateServiceStats = (log) => {
  const service = log.service || "general";
  serviceStats[service] = (serviceStats[service] || 0) + 1;
};

// ✅ Update timeline stats
const updateTimelineStats = (log) => {
  const timeKey = new Date(log.timestamp)
    .toISOString()
    .slice(11, 16); // HH:MM

  timelineStats[timeKey] = (timelineStats[timeKey] || 0) + 1;
};

const getSystemStatus = () => {
  if (stats.error > 10) return "critical";
  if (stats.warning > 5) return "warning";
  return "healthy";
};

const logToFile = (log, io) => {
  log.level = log.level?.toLowerCase() || "info";

  // file write
  fs.appendFile("logs.txt", JSON.stringify(log) + "\n", (err) => {
    if (err) console.error("File write error:", err);
  });

  // ✅ update all stats
  updateStats(log);
  updateServiceStats(log);
  updateTimelineStats(log);

  const status = getSystemStatus();

  // 🔥 EXISTING EVENT (keep it)
  io.emit("log_update", { log, stats, status });

  // 🔥 NEW EVENTS FOR VISUALS
  io.emit("stats:level", {
    error: stats.error,
    warning: stats.warning,
    info: stats.info
  });

  io.emit("stats:service", serviceStats);

  io.emit("stats:timeline", timelineStats);
};

module.exports = { logToFile };