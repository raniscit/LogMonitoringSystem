const mongoose = require("mongoose");

const logSchema = new mongoose.Schema({
  level: {
    type: String,
    enum: ["info", "warning", "error"],
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  service: {
    type: String,
    default: "general",
  },
  timestamp: {
    type: Date,
    default: Date.now,
    expires: 60 * 60 * 24 * 7   //7 days in seconds
  },
});

module.exports = mongoose.model("Log", logSchema);