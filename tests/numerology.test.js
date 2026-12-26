import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateDateNumbers, calculateNameNumbers, analyzeNumerologyProfile, reduceToSingleDigit } from '../server/lib/numerology.js';
import { LIFE_PATHS, SERVICES } from '../server/data/catalog.js';

test('reduceToSingleDigit reduces numbers correctly', () => {
  assert.equal(reduceToSingleDigit(28), 1); // 2+8 = 10 -> 1+0 = 1
  assert.equal(reduceToSingleDigit(11, true), 11); // Master number preserved
  assert.equal(reduceToSingleDigit(22, true), 22);
  assert.equal(reduceToSingleDigit(33, true), 33);
  assert.equal(reduceToSingleDigit(11, false), 2);
});

test('calculateDateNumbers preserves the Life Path master number and returns Mulank separately', () => {
  // DOB: 1995-08-15 -> Day 15 -> Mulank 6
  // Digits: 1+9+9+5+0+8+1+5 = 38 -> 3+8 = 11
  const res = calculateDateNumbers('1995-08-15');
  assert.equal(res.mulank, 6);
  assert.equal(res.birthdayNumber, 15);
  assert.equal(res.lifePath, 11);
  assert.equal(res.bhagyank, 11);
  assert.equal(res.masterNumber, 11);
  assert.equal(res.attitudeNumber, 5);
});

test('calculateNameNumbers computes Pythagorean and Chaldean values', () => {
  const res = calculateNameNumbers('ROHAN');
  assert.equal(res.pythagoreanTotal, 29);
  assert.equal(res.expressionNumber, 11);
  assert.equal(res.soulUrgeNumber, 7);
  assert.equal(res.personalityNumber, 22);
  assert.equal(res.chaldeanTotal, 20);
  assert.equal(res.chaldeanRoot, 2);
});

test('analyzeNumerologyProfile integrates full profile and recommendations', () => {
  const profile = analyzeNumerologyProfile({
    fullName: 'Rohan Sharma',
    dob: '1990-05-24',
    focusArea: 'career'
  });

  assert.equal(profile.fullName, 'Rohan Sharma');
  assert.equal(profile.dob, '1990-05-24');
  assert.equal(profile.mulank, 6); // 2+4 = 6
  assert.ok(profile.lifePath >= 1 && profile.lifePath <= 9);
  assert.ok(profile.personalYear >= 1 && profile.personalYear <= 9);
  assert.ok(profile.recommendedService.id);
});

test('Catalog contains all 12 specified services and 9 life paths', () => {
  assert.equal(SERVICES.length, 12);
  assert.equal(LIFE_PATHS.length, 9);

  // Check key services explicitly
  const titles = SERVICES.map(s => s.title);
  assert.ok(titles.includes('Marriage Horoscope & Compatibility'));
  assert.ok(titles.includes('Kundli Matching'));
  assert.ok(titles.includes('Housewarming / Griha Pravesh'));
  assert.ok(titles.includes('Corporate Consultation'));
  assert.ok(titles.includes('Free Consultation for People in Need'));
  assert.ok(titles.includes('Naming Consultation'));
  assert.ok(titles.includes('Job Guidance'));
  assert.ok(titles.includes('Career Guidance'));
  assert.ok(titles.includes('Personal Numerology Reading'));
  assert.ok(titles.includes('Birth-Date Number Analysis'));
  assert.ok(titles.includes('Personal Horoscope Consultation'));
  assert.ok(titles.includes('Important-Date Consultation'));
});
