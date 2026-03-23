// server.js
require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");

const app = require("./app");
const connectDB = require("./config/db");

// Connect DB
connectDB();

// Create HTTP server
const server = http.createServer(app);

// Attach Socket.IO
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// Make io accessible everywhere
app.set("io", io);

// Socket connection
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // TEST EVENT
  socket.emit("status", { message: "Connected to server" });

  socket.emit("stats", {
    users: Math.floor(Math.random() * 100),
    logs: Math.floor(Math.random() * 50)
  });
  // TEST EVENT


  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});