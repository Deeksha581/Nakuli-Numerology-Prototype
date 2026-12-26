import { getDateParts } from './numerology.js';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const UTC_OFFSET_PATTERN = /^([+-])(\d{2}):([0-5]\d)$/;

export function parseLocalBirthDateTime(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('Enter the birth date, local time, and UTC offset.');
  }

  const { date, time, utcOffset } = input;
  const parts = typeof date === 'string' ? getDateParts(date) : null;
  if (!parts) throw new Error('Enter a valid birth date from 1900 through today.');

  const timeMatch = typeof time === 'string' ? TIME_PATTERN.exec(time) : null;
  if (!timeMatch) throw new Error('Enter the local birth time in 24-hour HH:MM format.');

  const offsetMatch =
    typeof utcOffset === 'string' ? UTC_OFFSET_PATTERN.exec(utcOffset) : null;
  if (!offsetMatch) {
    throw new Error('Enter the UTC offset at birth, such as +05:30 for India.');
  }

  const offsetHours = Number(offsetMatch[2]);
  const offsetMinutesPart = Number(offsetMatch[3]);
  if (
    offsetHours > 14 ||
    (offsetHours === 14 && offsetMinutesPart > 0) ||
    (offsetMatch[1] === '-' &&
      (offsetHours > 12 || (offsetHours === 12 && offsetMinutesPart > 0)))
  ) {
    throw new Error('Enter a UTC offset between -12:00 and +14:00.');
  }

  const direction = offsetMatch[1] === '+' ? 1 : -1;
  const utcOffsetMinutes =
    direction * (offsetHours * 60 + offsetMinutesPart);
  const utcDate = new Date(
    Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      Number(timeMatch[1]),
      Number(timeMatch[2]),
    ) -
      utcOffsetMinutes * 60_000,
  );

  if (utcDate.getTime() > Date.now()) {
    throw new Error('Birth date and time cannot be in the future.');
  }

  return utcDate;
}
