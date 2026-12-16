import net from 'node:net';
import tls from 'node:tls';
import { BRAND_PROFILE } from '../data/catalog.js';
import { getDb } from '../db.js';

export function getSystemSettings() {
  const db = getDb();
  const rows = db.prepare('SELECT key, value FROM system_settings').all();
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

export function updateSystemSettings(newSettings) {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO system_settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `);

  for (const [key, value] of Object.entries(newSettings)) {
    stmt.run(key, String(value ?? ''), now);
  }
}

/**
 * Lightweight, zero-external-dependency SMTP client for sending real emails via Gmail or custom SMTP server
 */
export async function sendRealEmail({ to, subject, text, html }) {
  const settings = getSystemSettings();
  const host = settings.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(settings.SMTP_PORT) || 587;
  const user = (settings.SMTP_USER || '').trim();
  const pass = (settings.SMTP_PASS || '').replace(/\s+/g, '');
  const from = settings.SMTP_FROM || `Nagaika Numerology <${user || BRAND_PROFILE.email}>`;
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
      error: 'SMTP user and password not configured in Admin Settings. Email saved to notification audit log.',
    };
  }

  return new Promise((resolve) => {
    let socket = null;
    let step = 0;
    let authStep = 0;
    let isTls = port === 465;

    function cleanup(result) {
      if (socket) {
        socket.destroy();
        socket = null;
      }
      resolve(result);
    }

    const timer = setTimeout(() => {
      cleanup({ sent: false, mode: 'LIVE_FAILED', error: 'SMTP connection timed out (15s)' });
    }, 15000);

    const onData = (chunk) => {
      const response = chunk.toString();
      const code = response.slice(0, 3);

      if (code.startsWith('4') || code.startsWith('5')) {
        clearTimeout(timer);
        return cleanup({ sent: false, mode: 'LIVE_FAILED', error: `SMTP server error: ${response.trim()}` });
      }

      if (step === 0 && code === '220') {
        socket.write(`EHLO localhost\r\n`);
        step = 1;
      } else if (step === 1 && code === '250') {
        if (!isTls && port !== 465) {
          socket.write(`STARTTLS\r\n`);
          step = 2;
        } else {
          startAuth();
        }
      } else if (step === 2 && code === '220') {
        // Upgrade socket to TLS
        socket.removeAllListeners('data');
        const tlsSocket = tls.connect({
          socket,
          host,
          rejectUnauthorized: false,
        });

        socket = tlsSocket;
        socket.on('data', onData);
        socket.on('error', (err) => {
          clearTimeout(timer);
          cleanup({ sent: false, mode: 'LIVE_FAILED', error: err.message });
        });

        isTls = true;
        socket.write(`EHLO localhost\r\n`);
        step = 3;
      } else if (step === 3 && code === '250') {
        startAuth();
      } else if (step === 4) {
        if (authStep === 0 && code === '334') {
          socket.write(`${Buffer.from(user).toString('base64')}\r\n`);
          authStep = 1;
        } else if (authStep === 1 && code === '334') {
          socket.write(`${Buffer.from(pass).toString('base64')}\r\n`);
          authStep = 2;
        } else if (authStep === 2 && code === '235') {
          const fromAddress = from.includes('<') ? from.match(/<([^>]+)>/)?.[1] || user : from;
          socket.write(`MAIL FROM:<${fromAddress}>\r\n`);
          step = 5;
        }
      } else if (step === 5 && code === '250') {
        socket.write(`RCPT TO:<${to}>\r\n`);
        step = 6;
      } else if (step === 6 && code === '250') {
        socket.write(`DATA\r\n`);
        step = 7;
      } else if (step === 7 && code === '354') {
        const bodyContent = html || text || '';
        const isHtml = Boolean(html);
        const mimeMessage = [
          `From: ${from}`,
          `To: ${to}`,
          `Subject: ${subject}`,
          `Date: ${new Date().toUTCString()}`,
          `MIME-Version: 1.0`,
          `Content-Type: ${isHtml ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8'}`,
          '',
          bodyContent,
          '.\r\n',
        ].join('\r\n');

        socket.write(mimeMessage);
        step = 8;
      } else if (step === 8 && code === '250') {
        socket.write(`QUIT\r\n`);
        clearTimeout(timer);
        cleanup({ sent: true, mode: 'LIVE_DISPATCHED', host, to });
      }
    };

    function startAuth() {
      step = 4;
      authStep = 0;
      socket.write(`AUTH LOGIN\r\n`);
    }

    try {
      if (isTls) {
        socket = tls.connect(port, host, { rejectUnauthorized: false });
      } else {
        socket = net.connect(port, host);
      }

      socket.on('data', onData);
      socket.on('error', (err) => {
        clearTimeout(timer);
        cleanup({ sent: false, mode: 'LIVE_FAILED', error: err.message });
      });
    } catch (err) {
      clearTimeout(timer);
      cleanup({ sent: false, mode: 'LIVE_FAILED', error: err.message });
    }
  });
}

/**
 * Lightweight SMS dispatcher supporting Twilio API or simulated dev mode
 */
export async function sendRealSms({ to, message }) {
  const settings = getSystemSettings();
  const sid = settings.TWILIO_ACCOUNT_SID;
  const token = settings.TWILIO_AUTH_TOKEN;
  const fromPhone = settings.TWILIO_PHONE_NUMBER;

  if (!sid || !token || !fromPhone) {
    return {
      sent: false,
      mode: 'DEV_SIMULATED',
      error: 'Twilio SMS credentials not configured in Admin Settings. SMS logged to database audit.',
    };
  }

  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;
    const auth = Buffer.from(`${sid}:${token}`).toString('base64');
    const params = new URLSearchParams({
      To: to,
      From: fromPhone,
      Body: message,
    });

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = await res.json();
    if (res.ok) {
      return { sent: true, mode: 'LIVE_DISPATCHED', sid: data.sid };
    } else {
      return { sent: false, mode: 'LIVE_FAILED', error: data.message || `Twilio error ${res.status}` };
    }
  } catch (err) {
    return { sent: false, mode: 'LIVE_FAILED', error: err.message };
  }
}

/**
 * Dispatches notifications to BOTH the Admin and the Client, recording the exact delivery mode (LIVE vs SIMULATED)
 */
export async function dispatchAdminNotifications({
  relatedType,
  relatedId,
  subject,
  summary,
  clientEmail,
  clientPhone,
  clientName,
}) {
  const db = getDb();
  const now = new Date().toISOString();
  const settings = getSystemSettings();
  const adminEmail = settings.ADMIN_ALERT_EMAIL || BRAND_PROFILE.email;
  const adminPhone = settings.ADMIN_ALERT_PHONE || BRAND_PROFILE.phone;

  // 1. Send Email to Admin
  const adminEmailResult = await sendRealEmail({
    to: adminEmail,
    subject: `[Nagaika Admin Alert] ${subject}`,
    text: `Hello Admin,\n\n${summary}\n\nTimestamp: ${now}\nPlatform: ${BRAND_PROFILE.primaryDomain}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #C59B27; border-radius: 12px; background: #0F172A; color: #FAF8F5;">
        <h2 style="color: #E6C76B; margin-top: 0;">Nagaika, Nakuli, Nakshatra Numerology</h2>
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
  db.prepare(`
    INSERT INTO notification_logs (channel, recipient, subject, body, related_type, related_id, status, delivery_mode, error_message, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'EMAIL',
    adminEmail,
    subject,
    `[Admin Email Alert] ${summary}`,
    relatedType,
    relatedId,
    adminEmailResult.sent ? 'DELIVERED' : 'DISPATCHED',
    adminEmailResult.mode,
    adminEmailResult.error || null,
    now
  );

  // 2. If client email provided, also send direct booking/enquiry receipt to Client Gmail!
  let clientEmailResult = { sent: false, mode: 'SKIPPED' };
  if (clientEmail) {
    clientEmailResult = await sendRealEmail({
      to: clientEmail,
      subject: `Confirmation: ${subject} - Nagaika, Nakuli, Nakshatra Numerology`,
      text: `Hello ${clientName || 'Valued Client'},\n\nThank you for reaching out to Nagaika, Nakuli, Nakshatra Numerology (numerologybangalore.in).\n\n${summary}\n\nOur numerology consultant will connect with you at your designated slot.\n\nWarm regards,\nNagaika, Nakuli, Nakshatra Numerology Desk\nPhone: +91 98456 10894\nEmail: contact@numerologybangalore.in`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 16px; background: #FAF8F5; color: #0F172A;">
          <div style="text-align: center; border-bottom: 2px solid #C59B27; padding-bottom: 16px; margin-bottom: 20px;">
            <h2 style="margin: 0; color: #0F172A; font-family: Georgia, serif;">Nagaika, Nakuli, Nakshatra Numerology</h2>
            <p style="margin: 4px 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #8F6B12;">Numerology Learning &amp; Consultation • numerologybangalore.in</p>
          </div>
          <p style="font-size: 15px;">Dear <strong>${clientName || 'Seeker'}</strong>,</p>
          <p style="font-size: 14px; line-height: 1.6; color: #334155;">We have received your booking and details:</p>
          <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 18px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #0F172A;">${summary}</p>
          </div>
          <p style="font-size: 13px; color: #475569;">You can print or download your verified official PDF receipt from the booking confirmation page at any time.</p>
          <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #CBD5E1; font-size: 12px; color: #64748B;">
            <strong>Nagaika, Nakuli, Nakshatra Numerology Bengaluru Studio</strong><br />
            P2, 4th Floor, No. 95, Gold Signature, Mosque Road, Fraser Town, Bengaluru - 560005<br />
            Direct Helpline: +91 98456 10894 | Email: contact@numerologybangalore.in
          </div>
        </div>
      `,
    });

    db.prepare(`
      INSERT INTO notification_logs (channel, recipient, subject, body, related_type, related_id, status, delivery_mode, error_message, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'EMAIL',
      clientEmail,
      `Confirmation to Client: ${subject}`,
      `[Client Email Receipt] ${summary}`,
      relatedType,
      relatedId,
      clientEmailResult.sent ? 'DELIVERED' : 'DISPATCHED',
      clientEmailResult.mode,
      clientEmailResult.error || null,
      now
    );
  }

  // 3. Send SMS to Admin
  const adminSmsResult = await sendRealSms({
    to: adminPhone,
    message: `[Nagaika Alert] ${subject}. ${summary.slice(0, 100)}`,
  });

  db.prepare(`
    INSERT INTO notification_logs (channel, recipient, subject, body, related_type, related_id, status, delivery_mode, error_message, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'SMS',
    adminPhone,
    subject,
    `[Admin SMS Alert] ${summary}`,
    relatedType,
    relatedId,
    adminSmsResult.sent ? 'DELIVERED' : 'DISPATCHED',
    adminSmsResult.mode,
    adminSmsResult.error || null,
    now
  );

  // 4. Send SMS to Client if phone number provided
  let clientSmsResult = { sent: false, mode: 'SKIPPED' };
  if (clientPhone) {
    clientSmsResult = await sendRealSms({
      to: clientPhone,
      message: `Nagaika Numerology: We received your ${relatedType.toLowerCase()} (${subject}). We will connect at your scheduled time. Helpline: +919845610894`,
    });

    db.prepare(`
      INSERT INTO notification_logs (channel, recipient, subject, body, related_type, related_id, status, delivery_mode, error_message, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'SMS',
      clientPhone,
      `Client SMS: ${subject}`,
      `[Client SMS Receipt] ${summary}`,
      relatedType,
      relatedId,
      clientSmsResult.sent ? 'DELIVERED' : 'DISPATCHED',
      clientSmsResult.mode,
      clientSmsResult.error || null,
      now
    );
  }

  return {
    adminEmail: { recipient: adminEmail, ...adminEmailResult },
    adminSms: { recipient: adminPhone, ...adminSmsResult },
    clientEmail: { recipient: clientEmail || null, ...clientEmailResult },
    clientSms: { recipient: clientPhone || null, ...clientSmsResult },
    timestamp: now,
  };
}
