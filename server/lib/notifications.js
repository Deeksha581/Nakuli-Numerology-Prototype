import nodemailer from 'nodemailer';
import { BRAND_PROFILE } from '../data/catalog.js';
import { getDb } from '../db.js';

export async function getSystemSettings() {
  const db = getDb();
  const rows = (await db.prepare('SELECT key, value FROM system_settings').all());
  const map = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  const envSmtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const envSmtpPass = process.env.SMTP_PASS || process.env.EMAIL_APP_PASSWORD;
  const envSmtpFrom = process.env.SMTP_FROM || process.env.EMAIL_FROM || process.env.EMAIL_USER;
  if (envSmtpUser) map.SMTP_USER = envSmtpUser;
  if (envSmtpPass) map.SMTP_PASS = envSmtpPass;
  if (envSmtpFrom) map.SMTP_FROM = envSmtpFrom;
  return map;
}

export async function updateSystemSettings(newSettings) {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO system_settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `);

  for (const [key, value] of Object.entries(newSettings)) {
    await stmt.run(key, String(value ?? ''), now);
  }
}

export async function sendRealEmail({ to, subject, text, html }) {
  const settings = (await getSystemSettings());
  const host = settings.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(settings.SMTP_PORT) || 587;
  const user = (settings.SMTP_USER || '').trim();
  const pass = (settings.SMTP_PASS || '').replace(/\s+/g, '');
  const from = settings.SMTP_FROM || `Nakshatra Numerology <${user || BRAND_PROFILE.email}>`;
  const resendApiKey = process.env.RESEND_API_KEY;

  if (resendApiKey) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || settings.RESEND_FROM || from,
          to: [to],
          subject,
          text,
          html,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        return {
          sent: false,
          mode: 'LIVE_FAILED',
          error: result.message || 'Email provider rejected the message.',
        };
      }
      return { sent: true, mode: 'LIVE_RESEND', id: result.id };
    } catch (error) {
      return {
        sent: false,
        mode: 'LIVE_FAILED',
        error: error instanceof Error ? error.message : 'Email provider request failed.',
      };
    }
  }

  if (!user || !pass) {
    return {
      sent: false,
      mode: 'DEV_SIMULATED',
      error: 'SMTP sender email and app password are not configured in Admin Settings.',
    };
  }

  const secure = settings.SMTP_SECURE === 'true' || port === 465;
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: !secure && port === 587,
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 30_000,
    auth: { user, pass },
  });

  try {
    const info = await transporter.sendMail({ from, to, subject, text, html });
    return { sent: true, mode: 'LIVE_SMTP', id: info.messageId };
  } catch (error) {
    const mailError = error instanceof Error ? error : new Error('SMTP delivery failed.');
    const smtpError = error && typeof error === 'object' ? error : {};
    const authenticationFailed =
      smtpError.code === 'EAUTH' || smtpError.responseCode === 535;

    return {
      sent: false,
      mode: 'LIVE_FAILED',
      error: authenticationFailed
        ? host.toLowerCase() === 'smtp.gmail.com'
          ? 'Gmail rejected SMTP authentication. Use an app password for the configured sender account, then save settings and send a test email.'
          : 'The SMTP server rejected authentication. Check the sender email and password in Admin Settings.'
        : mailError.message,
    };
  } finally {
    transporter.close();
  }
}

/**
 * Dispatches email notifications to the Admin and Client and records delivery results.
 */
export async function dispatchAdminNotifications({
  relatedType,
  relatedId,
  subject,
  summary,
  clientEmail,
  clientName,
}) {
  const db = getDb();
  const now = new Date().toISOString();
  const settings = (await getSystemSettings());
  const adminEmail = settings.ADMIN_ALERT_EMAIL || BRAND_PROFILE.email;

  // 1. Send Email to Admin
  const adminEmailResult = await sendRealEmail({
    to: adminEmail,
    subject: `[Garuda Admin Alert] ${subject}`,
    text: `Hello Admin,\n\n${summary}\n\nTimestamp: ${now}\nPlatform: ${BRAND_PROFILE.primaryDomain}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #C59B27; border-radius: 12px; background: #0F172A; color: #FAF8F5;">
        <h2 style="color: #E6C76B; margin-top: 0;">Garuda Nakuli & Nakshatra Numerology</h2>
        <p style="font-size: 14px; color: #CBD5E1;">New Notification Alert</p>
        <div style="background: #1E293B; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #C59B27;">
          <h3 style="margin: 0 0 10px 0; color: #FAF8F5;">${subject}</h3>
          <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #E2E8F0;">${summary}</p>
        </div>
        <p style="font-size: 12px; color: #94A3B8;">Bengaluru Studio: P2, 4th Floor, No. 95, Gold Signature, Mosque Road, Fraser Town, Bengaluru - 560005</p>
      </div>
    `,
  });

  // Log admin email
  (await db.prepare(`
    INSERT INTO notification_logs (channel, recipient, subject, body, related_type, related_id, status, delivery_mode, error_message, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'EMAIL',
    adminEmail,
    subject,
    `[Admin Email Alert] ${summary}`,
    relatedType,
    relatedId,
    adminEmailResult.sent ? 'DELIVERED' : 'FAILED',
    adminEmailResult.mode,
    adminEmailResult.error || null,
    now
  ));

  // 2. If client email provided, also send direct booking/enquiry receipt to Client Gmail!
  let clientEmailResult = { sent: false, mode: 'SKIPPED' };
  if (clientEmail) {
    clientEmailResult = await sendRealEmail({
      to: clientEmail,
      subject: `Confirmation: ${subject} - Garuda Nakuli & Nakshatra Numerology`,
      text: `Hello ${clientName || 'Valued Client'},\n\nThank you for reaching out to Garuda Nakuli & Nakshatra Numerology (nakshatranumerology.in).\n\n${summary}\n\nOur numerology consultant will connect with you at your designated slot.\n\nWarm regards,\nGaruda Nakuli & Nakshatra Numerology Desk\nPhone: +91 98456 10894\nEmail: info@nakshatranumerology.in`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 16px; background: #FAF8F5; color: #0F172A;">
          <div style="text-align: center; border-bottom: 2px solid #C59B27; padding-bottom: 16px; margin-bottom: 20px;">
            <h2 style="margin: 0; color: #0F172A; font-family: Georgia, serif;">Garuda Nakuli & Nakshatra Numerology</h2>
            <p style="margin: 4px 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #8F6B12;">Numerology Learning &amp; Consultation • nakshatranumerology.in</p>
          </div>
          <p style="font-size: 15px;">Dear <strong>${clientName || 'Seeker'}</strong>,</p>
          <p style="font-size: 14px; line-height: 1.6; color: #334155;">We have received your booking and details:</p>
          <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 18px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #0F172A;">${summary}</p>
          </div>
          <p style="font-size: 13px; color: #475569;">You can print or download your verified official PDF receipt from the booking confirmation page at any time.</p>
          <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #CBD5E1; font-size: 12px; color: #64748B;">
            <strong>Garuda Nakuli & Nakshatra Numerology Bengaluru Studio</strong><br />
            P2, 4th Floor, No. 95, Gold Signature, Mosque Road, Fraser Town, Bengaluru - 560005<br />
            Direct Helpline: +91 98456 10894 | Email: info@nakshatranumerology.in
          </div>
        </div>
      `,
    });

    (await db.prepare(`
      INSERT INTO notification_logs (channel, recipient, subject, body, related_type, related_id, status, delivery_mode, error_message, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'EMAIL',
      clientEmail,
      `Confirmation to Client: ${subject}`,
      `[Client Email Receipt] ${summary}`,
      relatedType,
      relatedId,
      clientEmailResult.sent ? 'DELIVERED' : 'FAILED',
      clientEmailResult.mode,
      clientEmailResult.error || null,
      now
    ));
  }

  return {
    adminEmail: { recipient: adminEmail, ...adminEmailResult },
    clientEmail: { recipient: clientEmail || null, ...clientEmailResult },
    timestamp: now,
  };
}

export async function dispatchBookingNotice({ booking, subject, message }) {
  const db = getDb();
  const now = new Date().toISOString();
  const results = [];

  if (booking.email) {
    const result = await sendRealEmail({ to: booking.email, subject, text: message });
    results.push({ channel: 'EMAIL', recipient: booking.email, ...result });
  }
  const insertLog = db.prepare(`
    INSERT INTO notification_logs
      (channel, recipient, subject, body, related_type, related_id, status, delivery_mode, error_message, created_at)
    VALUES (?, ?, ?, ?, 'BOOKING', ?, ?, ?, ?, ?)
  `);
  for (const result of results) {
    insertLog.run(
      result.channel,
      result.recipient,
      subject,
      message,
      booking.id,
      result.sent ? 'DELIVERED' : 'FAILED',
      result.mode,
      result.error || null,
      now,
    );
  }

  return results;
}
