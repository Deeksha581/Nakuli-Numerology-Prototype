
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

export async function sendRealEmail({ to, subject, text, html }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    throw new Error('Email settings are missing');
  }

  return transporter.sendMail({
    from: `"Nagika, Nakuli Numerology" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
    html,
  });
}
