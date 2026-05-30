import "dotenv/config";
import nodemailer from "nodemailer";

export const isEmailConfigured = Boolean(
  process.env.GOOGLE_USER &&
  process.env.GOOGLE_CLIENT_SECRET &&
  process.env.GOOGLE_REFRESH_TOKEN &&
  process.env.GOOGLE_CLIENT_ID
);

const transporter = isEmailConfigured
  ? nodemailer.createTransport({
      service: "gmail",
      auth: {
        type: "OAuth2",
        user: process.env.GOOGLE_USER,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
        clientId: process.env.GOOGLE_CLIENT_ID,
      },
    })
  : null;

if (transporter) {
  transporter
    .verify()
    .then(() => {
      console.log("Ready to send emails");
    })
    .catch((err) => {
      console.log(err);
    });
}

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!transporter) {
    throw new Error("Email service is not configured");
  }

  const mailOptions = {
    from: process.env.GOOGLE_USER,
    to,
    subject,
    html,
    text,
  };

  const details = await transporter.sendMail(mailOptions);
  console.log(details);
};
