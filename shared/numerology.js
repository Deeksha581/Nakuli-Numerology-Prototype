const MASTER_NUMBERS = new Set([11, 22, 33]);

const PYTHAGOREAN_MAP = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const CHALDEAN_MAP = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

export function reduceToSingleDigit(value, preserveMaster = false) {
  let number = Math.abs(Number(value)) || 0;
  while (number > 9) {
    if (preserveMaster && MASTER_NUMBERS.has(number)) return number;
    number = String(number)
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return number;
}

export function sumDigits(value) {
  return String(value)
    .replace(/\D/g, '')
    .split('')
    .reduce((sum, digit) => sum + Number(digit), 0);
}

export function getDateParts(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    year < 1900 ||
    year > today.getFullYear() ||
    value > todayString ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function calculateDateNumbers(dateOfBirth) {
  const parts = getDateParts(dateOfBirth);
  if (!parts) throw new Error('Enter a valid date of birth.');

  const dateTotal = sumDigits(dateOfBirth);
  const lifePath = reduceToSingleDigit(dateTotal, true);
  const attitudeNumber = reduceToSingleDigit(parts.day + parts.month, true);

  return {
    ...parts,
    birthdayNumber: parts.day,
    mulank: reduceToSingleDigit(parts.day),
    lifePath,
    bhagyank: lifePath,
    masterNumber: MASTER_NUMBERS.has(lifePath) ? lifePath : null,
    attitudeNumber,
    dateTotal,
  };
}

export function calculatePersonalYear(day, month, year) {
  return reduceToSingleDigit(day + month + sumDigits(year), false);
}

function calculateNameNumber(letters, map, preserveMaster) {
  const total = [...letters].reduce((sum, letter) => sum + map[letter], 0);
  return {
    total,
    number: total > 0 ? reduceToSingleDigit(total, preserveMaster) : null,
  };
}

export function calculateNameNumbers(name) {
  const rawName = String(name || '').toUpperCase();
  if (/[^A-Z\s.'’-]/i.test(rawName)) {
    throw new Error('Use English letters A–Z for name calculations.');
  }
  const letters = rawName.replace(/[^A-Z]/g, '');
  if (!letters) throw new Error('Enter a name using English letters A–Z.');

  const vowels = [...letters].filter((letter) => 'AEIOU'.includes(letter)).join('');
  const consonants = [...letters].filter((letter) => !'AEIOU'.includes(letter)).join('');
  const pythagorean = calculateNameNumber(letters, PYTHAGOREAN_MAP, true);
  const soulUrge = calculateNameNumber(vowels, PYTHAGOREAN_MAP, true);
  const personality = calculateNameNumber(consonants, PYTHAGOREAN_MAP, true);
  const chaldean = calculateNameNumber(letters, CHALDEAN_MAP, true);

  return {
    pythagoreanTotal: pythagorean.total,
    expressionNumber: pythagorean.number,
    soulUrgeTotal: soulUrge.total,
    soulUrgeNumber: soulUrge.number,
    personalityTotal: personality.total,
    personalityNumber: personality.number,
    chaldeanTotal: chaldean.total,
    chaldeanNumber: chaldean.number,
  };
}

export function calculateLoShuCounts(dateOfBirth) {
  if (!getDateParts(dateOfBirth)) throw new Error('Enter a valid date of birth.');
  const counts = Object.fromEntries(
    Array.from({ length: 9 }, (_, index) => [index + 1, 0]),
  );
  for (const digit of dateOfBirth.replace(/\D/g, '')) {
    const number = Number(digit);
    if (number >= 1 && number <= 9) counts[number] += 1;
  }
  return counts;
}

export function calculateVehicleNumber(registration) {
  const digits = String(registration || '').replace(/\D/g, '');
  if (!digits) throw new Error('Enter a vehicle registration containing digits.');

  const total = sumDigits(digits);
  return {
    digits,
    total,
    number: reduceToSingleDigit(total),
  };
}
