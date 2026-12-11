import { LIFE_PATHS, SERVICES } from '../data/catalog.js';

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

export function reduceToSingleDigit(num, preserveMaster = false) {
  let n = Math.abs(Number(num)) || 0;
  while (n > 9) {
    if (preserveMaster && (n === 11 || n === 22 || n === 33)) {
      return n;
    }
    n = String(n)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return n;
}

export function calculateDateNumbers(dob) {
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    throw new Error('Date of birth must be in YYYY-MM-DD format.');
  }
  const [yearStr, monthStr, dayStr] = dob.split('-');
  const day = Number(dayStr);
  const month = Number(monthStr);
  const year = Number(yearStr);

  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) {
    throw new Error('Please enter a valid date of birth.');
  }

  const mulank = reduceToSingleDigit(day, false);
  const allDigitsSum = dob
    .replaceAll('-', '')
    .split('')
    .reduce((acc, ch) => acc + Number(ch), 0);
  const masterOrRoot = reduceToSingleDigit(allDigitsSum, true);
  const lifePath = reduceToSingleDigit(allDigitsSum, false);

  return {
    mulank,
    bhagyank: lifePath,
    lifePath,
    masterNumber: masterOrRoot > 9 ? masterOrRoot : null,
  };
}

export function calculateNameNumbers(fullName) {
  const cleaned = String(fullName || '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');

  if (!cleaned) {
    return { pythagoreanTotal: 0, expressionNumber: null, chaldeanTotal: 0, chaldeanRoot: null };
  }

  let pyth = 0;
  let chald = 0;
  for (const ch of cleaned) {
    pyth += PYTHAGOREAN_MAP[ch] || 0;
    chald += CHALDEAN_MAP[ch] || 0;
  }

  return {
    pythagoreanTotal: pyth,
    expressionNumber: reduceToSingleDigit(pyth, false),
    chaldeanTotal: chald,
    chaldeanRoot: reduceToSingleDigit(chald, false),
  };
}

export function analyzeNumerologyProfile({ fullName, dob, focusArea }) {
  const dateNumbers = calculateDateNumbers(dob);
  const nameNumbers = calculateNameNumbers(fullName);
  const lifePathInfo = LIFE_PATHS.find((item) => item.number === dateNumbers.lifePath) || LIFE_PATHS[0];

  const focusServiceMap = {
    career: 'career-guidance',
    job: 'job-guidance',
    corporate: 'corporate-consultation',
    marriage: 'marriage-horoscope-compatibility',
    naming: 'naming-consultation',
    finance: 'corporate-consultation',
    property: 'housewarming-griha-pravesh',
  };

  const targetServiceId = focusServiceMap[focusArea] || lifePathInfo.recommendedServiceId;
  const recommendedService =
    SERVICES.find((s) => s.id === targetServiceId) || SERVICES[0];

  const currentYearDigits = String(new Date().getFullYear())
    .split('')
    .reduce((a, b) => a + Number(b), 0);
  const [, monthStr, dayStr] = dob.split('-');
  const personalYear = reduceToSingleDigit(
    Number(dayStr) + Number(monthStr) + currentYearDigits,
    false
  );

  return {
    fullName: fullName?.trim() || 'Guest Seeker',
    dob,
    ...dateNumbers,
    ...nameNumbers,
    personalYear,
    lifePathProfile: lifePathInfo,
    recommendedService: {
      id: recommendedService.id,
      title: recommendedService.title,
      priceInr: recommendedService.priceInr,
      priceUsd: recommendedService.priceUsd,
    },
  };
}
