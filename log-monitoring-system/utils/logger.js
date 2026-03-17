const fs = require("fs");

const logToFile = (message) => {
  fs.appendFile("logs.txt", message + "\n", (err) => {
    if (err) console.error("File write error:", err);
  });
};

module.exports = { logToFile };