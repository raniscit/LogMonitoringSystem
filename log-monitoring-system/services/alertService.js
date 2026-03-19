const Log = require("../models/logModel");
const nodemailer = require("nodemailer");

const sendEmail = async (service, count) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL,
    to: process.env.EMAIL,
    subject: "🚨 High Error Alert",
    text: `Service ${service} has ${count} errors in last 1 minute`,
  });
};

let lastAlertTime = 0; 

const checkErrorThreshold = async (log) => {
  if (log.level !== "error") return;

  const oneMinuteAgo = new Date(Date.now() - 60 * 1000);

  const errorCount = await Log.countDocuments({
    level: "error",
    service: log.service,
    timestamp: { $gte: oneMinuteAgo },
  });
  

  if (errorCount >= 10 && Date.now() - lastAlertTime > 60000) {
    console.log("🚨 ALERT: Too many errors!");
    console.log(`Service: ${log.service}`);
    console.log(`Errors in last 1 min: ${errorCount}`);
    lastAlertTime = Date.now();

    // ✅ CALL EMAIL FUNCTION HERE
    await sendEmail(log.service, errorCount);
  }
};

module.exports = { checkErrorThreshold };