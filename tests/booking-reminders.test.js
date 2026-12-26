import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAppointmentTimestamp,
  getDueReminderWindow,
} from '../server/lib/booking-reminders.js';

test('appointment times are interpreted in Indian Standard Time', () => {
  assert.equal(
    new Date(getAppointmentTimestamp('2026-12-27', '10:30 AM IST')).toISOString(),
    '2026-12-27T05:00:00.000Z',
  );
  assert.equal(getAppointmentTimestamp('2026-02-31', '10:30 AM IST'), null);
  assert.equal(getAppointmentTimestamp('2026-12-27', '13:30 PM IST'), null);
});

test('reminders are sent once in the 24-hour and 1-hour windows', () => {
  assert.equal(getDueReminderWindow(25 * 60), null);
  assert.equal(getDueReminderWindow(24 * 60).type, '24_HOURS');
  assert.equal(getDueReminderWindow(2 * 60).type, '24_HOURS');
  assert.equal(getDueReminderWindow(60).type, '1_HOUR');
  assert.equal(getDueReminderWindow(1).type, '1_HOUR');
  assert.equal(getDueReminderWindow(0), null);
});
