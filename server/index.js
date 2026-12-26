import 'dotenv/config';
import { createApp } from './app.js';
import { getDb } from './db.js';
import { sendDueBookingReminders } from './lib/booking-reminders.js';

const PORT = Number(process.env.PORT) || 3001;

if (process.env.NODE_ENV === 'production') {
  const adminKey = process.env.ADMIN_KEY || process.env.ADMIN_DASHBOARD_PASSKEY || '';
  const sessionSecret = process.env.SESSION_SECRET || '';
  if (adminKey.length < 32 || /replace-with|nakuli5-admin/i.test(adminKey)) {
    throw new Error('Production requires a unique ADMIN_KEY of at least 32 characters.');
  }
  if (sessionSecret.length < 32 || sessionSecret === adminKey) {
    throw new Error('Production requires a separate SESSION_SECRET of at least 32 characters.');
  }
  if (!process.env.DATABASE_URL) {
    throw new Error('Production requires DATABASE_URL for persistent PostgreSQL storage.');
  }
  if (!process.env.CLOUDINARY_URL) {
    throw new Error('Production requires CLOUDINARY_URL for persistent gallery uploads.');
  }
}

await getDb().ready;
const app = createApp();

const server = app.listen(PORT, () => {
  console.log(
    `Garuda Nakuli & Nakshatra Numerology API server listening on http://localhost:${PORT}`
  );
});
// Keep the HTTP listener referenced for the lifetime of the dev/API process.
// This also makes the behavior explicit under Node's watch runner.
server.ref();
// Node 24's watch runner may otherwise observe a clean early exit in some
// Windows terminal environments; keep the API process alive while serving.
const keepApiProcessAlive = setInterval(() => {}, 60_000);
keepApiProcessAlive.ref();

let remindersRunning = false;
const runBookingReminders = async () => {
  if (remindersRunning) return;
  remindersRunning = true;
  try {
    await sendDueBookingReminders();
  } catch (error) {
    console.error('Appointment reminder run failed:', error);
  } finally {
    remindersRunning = false;
  }
};
void runBookingReminders();
const bookingReminderTimer = setInterval(() => void runBookingReminders(), 5 * 60_000);
bookingReminderTimer.unref();
