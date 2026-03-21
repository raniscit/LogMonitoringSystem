const express = require("express");
const passport = require("./config/passport");
const connectDB = require("./config/db");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const logRoutes = require("./routes/logRoutes");
const anomalyRoutes = require("./routes/anomaly");

const app = express();

// middleware
app.use(express.json());
app.use(passport.initialize());

// routes
app.use("/auth", authRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/anomalies", anomalyRoutes);

app.get("/", (req, res) => {
  res.send("API running...");
});

// D
connectDB();

// server
app.listen(3000, () => console.log("Server running on port 3000"));