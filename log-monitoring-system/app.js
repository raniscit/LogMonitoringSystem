const express = require("express");
const morgan = require("morgan");

const logRoutes = require("./routes/logRoutes");

const app = express();

// Middleware
app.use(express.json());
app.use(morgan("dev"));

// Routes
app.use("/api/logs", logRoutes);

app.get("/", (req, res) => {
  res.send("API is running...");
});

module.exports = app;