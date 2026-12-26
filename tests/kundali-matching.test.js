import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { parseLocalBirthDateTime } from '../shared/kundali-matching.js';

process.env.DB_PATH = ':memory:';

test('local birth time and UTC offset are converted to the correct UTC instant', () => {
  const date = parseLocalBirthDateTime({
    date: '1994-06-12',
    time: '06:30',
    utcOffset: '+05:30',
  });

  assert.equal(date.toISOString(), '1994-06-12T01:00:00.000Z');
});

test('invalid birth dates, times, and offsets are rejected', () => {
  assert.throws(
    () =>
      parseLocalBirthDateTime({
        date: '2001-02-29',
        time: '06:30',
        utcOffset: '+05:30',
      }),
    /valid birth date/i,
  );
  assert.throws(
    () =>
      parseLocalBirthDateTime({
        date: '1994-06-12',
        time: '24:00',
        utcOffset: '+05:30',
      }),
    /24-hour/i,
  );
  assert.throws(
    () =>
      parseLocalBirthDateTime({
        date: '1994-06-12',
        time: '06:30',
        utcOffset: '+14:30',
      }),
    /UTC offset/i,
  );
});

test('Kundali matching API returns the eight Lahiri Ashtakoota scores', async (t) => {
  const app = createApp();
  const server = app.listen(0);
  const baseUrl = `http://localhost:${server.address().port}`;
  t.after(() => server.close());

  const response = await fetch(`${baseUrl}/api/kundali/match`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      groom: {
        date: '1994-06-12',
        time: '06:30',
        utcOffset: '+05:30',
      },
      bride: {
        date: '1996-08-25',
        time: '11:15',
        utcOffset: '+05:30',
      },
    }),
  });
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.ayanamsa, 'Lahiri');
  assert.equal(result.maxScore, 36);
  assert.equal(result.score, 27);
  assert.equal('verdict' in result, false);
  assert.equal('manglik' in result, false);
  assert.equal(result.kootas.length, 8);
  assert.equal(
    result.kootas.reduce((sum, koota) => sum + koota.maxScore, 0),
    36,
  );
  assert.equal(
    result.kootas.reduce((sum, koota) => sum + koota.score, 0),
    result.score,
  );
});

test('Kundali matching API returns a validation error for an invalid offset', async (t) => {
  const app = createApp();
  const server = app.listen(0);
  const baseUrl = `http://localhost:${server.address().port}`;
  t.after(() => server.close());

  const response = await fetch(`${baseUrl}/api/kundali/match`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      groom: {
        date: '1994-06-12',
        time: '06:30',
        utcOffset: '+05:30',
      },
      bride: {
        date: '1996-08-25',
        time: '11:15',
        utcOffset: '+14:30',
      },
    }),
  });
  const error = await response.json();

  assert.equal(response.status, 400);
  assert.match(error.error, /UTC offset/i);
});
