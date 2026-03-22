// app.js
const express = require("express");
const morgan = require("morgan");
const passport = require("./config/passport");

const authRoutes = require("./routes/auth");
const logRoutes = require("./routes/logRoutes");
const anomalyRoutes = require("./routes/anomaly");
const protect = require("./middleware/authMiddleware");

const app = express();

// Middleware
app.use(express.json());
app.use(morgan("dev"));
app.use(passport.initialize());

// Routes
app.use("/auth", authRoutes);
app.use("/api/logs", protect, logRoutes);
app.use("/api/anomalies", protect, anomalyRoutes);

app.get("/", (req, res) => {
  res.send("API is running...");
});

module.exports = app;