import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDateNumbers,
  calculateLoShuCounts,
  calculateNameNumbers,
  calculatePersonalYear,
  calculateVehicleNumber,
} from '../shared/numerology.js';

test('birth-date core numbers preserve Life Path masters and distinguish Birthday from Mulank', () => {
  const result = calculateDateNumbers('1995-08-15');

  assert.equal(result.birthdayNumber, 15);
  assert.equal(result.mulank, 6);
  assert.equal(result.lifePath, 11);
  assert.equal(result.bhagyank, 11);
  assert.equal(result.attitudeNumber, 5);
  assert.equal(result.masterNumber, 11);
});

test('name chart calculates Expression, Soul Urge, Personality, and Chaldean values', () => {
  const result = calculateNameNumbers('ROHAN');

  assert.equal(result.pythagoreanTotal, 29);
  assert.equal(result.expressionNumber, 11);
  assert.equal(result.soulUrgeTotal, 7);
  assert.equal(result.soulUrgeNumber, 7);
  assert.equal(result.personalityTotal, 22);
  assert.equal(result.personalityNumber, 22);
  assert.equal(result.chaldeanTotal, 20);
  assert.equal(result.chaldeanNumber, 2);
});

test('Personal Year reduces master totals to a single digit', () => {
  assert.equal(calculatePersonalYear(15, 8, 2026), 6);
});

test('Lo Shu counts actual date digits and excludes zero', () => {
  assert.deepEqual(calculateLoShuCounts('1995-08-15'), {
    1: 2, 2: 0, 3: 0, 4: 0, 5: 2, 6: 0, 7: 0, 8: 1, 9: 2,
  });
});

test('vehicle number reduces registration digits and rejects registrations without digits', () => {
  assert.deepEqual(calculateVehicleNumber('KA 03 MJ 1234'), {
    digits: '031234',
    total: 13,
    number: 4,
  });
  assert.throws(() => calculateVehicleNumber('KARNATAKA'), /containing digits/i);
});

test('invalid and unsupported inputs are rejected rather than reduced to misleading results', () => {
  assert.throws(() => calculateDateNumbers('2026-02-29'), /valid date of birth/i);
  assert.throws(() => calculateNameNumbers('José'), /English letters/i);
});
