import { getDb } from '../db.js';
import { dispatchBookingNotice } from './notifications.js';

const REMINDER_WINDOWS_MINUTES = [
  { type: '24_HOURS', minutes: 24 * 60 },
  { type: '1_HOUR', minutes: 60 },
];

export function getAppointmentTimestamp(date, time) {
  const match = /^(\d{1,2}):(\d{2})\s(AM|PM)\sIST$/i.exec(time);
  if (!match || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;

  const hourValue = Number(match[1]);
  if (hourValue < 1 || hourValue > 12) return null;
  let hour = hourValue % 12;
  if (match[3].toUpperCase() === 'PM') hour += 12;
  const minute = Number(match[2]);
  if (minute > 59) return null;
  const [year, month, day] = date.split('-').map(Number);
  const timestamp = Date.UTC(year, month - 1, day, hour, minute) - 330 * 60_000;
  const check = new Date(timestamp + 330 * 60_000).toISOString().slice(0, 10);
  return check === date ? timestamp : null;
}

export function getDueReminderWindow(minutesUntil) {
  if (minutesUntil <= 0) return null;
  return REMINDER_WINDOWS_MINUTES.find(
    (item) => minutesUntil <= item.minutes &&
      (item.type === '1_HOUR' || minutesUntil > REMINDER_WINDOWS_MINUTES[1].minutes),
  ) || null;
}

export async function sendDueBookingReminders(now = Date.now()) {
  const db = getDb();
  const bookings = (await db.prepare(`
    SELECT id, reference_code, full_name, email, phone, service_title, slot_date, slot_time
    FROM bookings
    WHERE appointment_status = 'CONFIRMED'
    ORDER BY slot_date, slot_time
    LIMIT 500
  `).all());

  for (const booking of bookings) {
    const startsAt = getAppointmentTimestamp(booking.slot_date, booking.slot_time);
    if (startsAt === null) continue;
    const minutesUntil = (startsAt - now) / 60_000;
    const window = getDueReminderWindow(minutesUntil);
    if (!window) continue;

    const scheduleKey = `${booking.slot_date}|${booking.slot_time}`;
    const reminder = (await db.prepare(`
      SELECT status FROM booking_reminders
      WHERE booking_id = ? AND reminder_type = ? AND schedule_key = ?
    `).get(booking.id, window.type, scheduleKey));
    if (reminder?.status === 'DELIVERED' || reminder?.status === 'FAILED') continue;

    const nowIso = new Date(now).toISOString();
    (await db.prepare(`
      INSERT OR IGNORE INTO booking_reminders
        (booking_id, reminder_type, schedule_key, delivery_mode, status, created_at)
      VALUES (?, ?, ?, 'PENDING', 'PENDING', ?)
    `).run(booking.id, window.type, scheduleKey, nowIso));

    const result = await dispatchBookingNotice({
      booking,
      subject: `Appointment reminder (${window.type === '24_HOURS' ? '24 hours' : '1 hour'}): ${booking.reference_code}`,
      message: `Reminder: your consultation for ${booking.service_title} is scheduled for ${booking.slot_date} at ${booking.slot_time}. Please contact us if you need assistance.`,
    });
    const delivered = result.some((channel) => channel.sent);
    const deliveryMode = result.map((channel) => channel.mode).join(',');
    const errors = result.filter((channel) => channel.error).map((channel) => channel.error).join('; ');
    (await db.prepare(`
      UPDATE booking_reminders SET status = ?, delivery_mode = ?, error_message = ?
      WHERE booking_id = ? AND reminder_type = ? AND schedule_key = ?
    `).run(
      delivered ? 'DELIVERED' : 'FAILED',
      deliveryMode || 'NO_CHANNEL',
      errors || null,
      booking.id,
      window.type,
      scheduleKey,
    ));
  }
}
