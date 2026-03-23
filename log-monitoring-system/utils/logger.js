const fs = require("fs");

let stats = {
  total: 0,
  error: 0,
  warning: 0,
  info: 0
};

// ✅ Fix: normalize level using log object (NOT req)
const updateStats = (log) => {
  stats.total++;

  const level = log.level?.toLowerCase() || "info";

  if (level === "error") stats.error++;
  else if (level === "warning") stats.warning++;
  else stats.info++;
};

const getSystemStatus = () => {
  if (stats.error > 10) return "critical";
  if (stats.warning > 5) return "warning";
  return "healthy";
};

const logToFile = (log, io) => {
  // ✅ Normalize log level here (best place)
  log.level = log.level?.toLowerCase() || "info";

  // ✅ Async file write (non-blocking)
  fs.appendFile("logs.txt", JSON.stringify(log) + "\n", (err) => {
    if (err) console.error("File write error:", err);
  });

  // ✅ update stats
  updateStats(log);

  const status = getSystemStatus();

  // ✅ emit structured event
  console.log("Emitting log_update", { log, stats, status });
  io.emit("log_update", { log, stats, status });
};

module.exports = { logToFile };