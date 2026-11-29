import nodemailer from 'nodemailer';
import { env } from '../config/env';

function isSmtpConfigured(): boolean {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
}

function createTransporter() {
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

export async function sendInquiryNotificationEmail(payload: {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  inquiryType: string;
  interestedDivision: string;
  interestedProduct: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  if (!isSmtpConfigured()) {
    return false;
  }
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: env.smtp.from,
      to: env.smtp.notifyEmail,
      replyTo: payload.email,
      subject: `[Apex Inquiry] ${payload.subject || payload.inquiryType} — ${payload.fullName}`,
      text: [
        `New Corporate Inquiry Submitted`,
        `Name: ${payload.fullName}`,
        `Company: ${payload.companyName || 'N/A'}`,
        `Email: ${payload.email}`,
        `Phone: ${payload.phone || 'N/A'}`,
        `Country: ${payload.country || 'N/A'}`,
        `Inquiry Type: ${payload.inquiryType}`,
        `Interested Division: ${payload.interestedDivision || 'N/A'}`,
        `Interested Product: ${payload.interestedProduct || 'N/A'}`,
        ``,
        `Message:`,
        payload.message,
      ].join('\n'),
    });
    return true;
  } catch {
    return false;
  }
}

export async function sendPasswordResetEmail(toEmail: string, resetUrl: string): Promise<boolean> {
  if (!isSmtpConfigured()) {
    return false;
  }
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: env.smtp.from,
      to: toEmail,
      subject: 'Apex Holdings CMS — Password Reset Request',
      text: `You requested a password reset for the Apex Holdings Admin Dashboard.\n\nReset link (valid for 30 minutes):\n${resetUrl}\n\nIf you did not request this, please ignore this email.`,
    });
    return true;
  } catch {
    return false;
  }
}
