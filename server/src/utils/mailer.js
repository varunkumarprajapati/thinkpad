const nm = require("nodemailer");
const { env } = require("../config/env.ts");

const transporter = nm.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: env.EMAIL_ID,
    pass: env.EMAIL_PASSWORD,
  },
});

module.exports = transporter;
