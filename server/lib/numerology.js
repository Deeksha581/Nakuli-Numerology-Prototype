import { LIFE_PATHS, SERVICES } from '../data/catalog.js';
import {
  calculateDateNumbers as calculateSharedDateNumbers,
  calculateNameNumbers as calculateSharedNameNumbers,
  calculatePersonalYear,
  reduceToSingleDigit,
} from '../../shared/numerology.js';

export { reduceToSingleDigit };

export function calculateDateNumbers(dob) {
  return calculateSharedDateNumbers(dob);
}

export function calculateNameNumbers(fullName) {
  if (!String(fullName || '').trim()) {
    return {
      pythagoreanTotal: 0,
      expressionNumber: null,
      soulUrgeTotal: 0,
      soulUrgeNumber: null,
      personalityTotal: 0,
      personalityNumber: null,
      chaldeanTotal: 0,
      chaldeanRoot: null,
    };
  }
  const numbers = calculateSharedNameNumbers(fullName);
  return {
    pythagoreanTotal: numbers.pythagoreanTotal,
    expressionNumber: numbers.expressionNumber,
    soulUrgeTotal: numbers.soulUrgeTotal,
    soulUrgeNumber: numbers.soulUrgeNumber,
    personalityTotal: numbers.personalityTotal,
    personalityNumber: numbers.personalityNumber,
    chaldeanTotal: numbers.chaldeanTotal,
    chaldeanRoot: numbers.chaldeanNumber,
  };
}

export function analyzeNumerologyProfile({ fullName, dob, focusArea }) {
  const dateNumbers = calculateDateNumbers(dob);
  const nameNumbers = calculateNameNumbers(fullName);
  const lifePathRoot = reduceToSingleDigit(dateNumbers.lifePath, false);
  const lifePathInfo = LIFE_PATHS.find((item) => item.number === lifePathRoot) || LIFE_PATHS[0];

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

  const [, monthStr, dayStr] = dob.split('-');
  const personalYear = calculatePersonalYear(
    Number(dayStr),
    Number(monthStr),
    new Date().getFullYear(),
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
