"use strict";
import nodemailer from "nodemailer";
import { emailConfig } from "../config/configEnv.js";
import { BRAND } from "../config/brand.js";

export async function sendEmail(to, subject, text, html) {
  if (!emailConfig.user || !emailConfig.pass) {
    return { skipped: true, reason: "SMTP no configurado" };
  }

  const transporter = nodemailer.createTransport({
    service: emailConfig.service,
    auth: {
      user: emailConfig.user,
      pass: emailConfig.pass,
    },
  });

  const mailOptions = {
    from: `"${BRAND.name}" <${emailConfig.user}>`,
    to,
    subject,
    text,
    html,
  };

  await transporter.sendMail(mailOptions);
  return mailOptions;
}
