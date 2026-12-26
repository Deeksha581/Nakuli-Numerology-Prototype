import test from 'node:test';
import assert from 'node:assert/strict';
import {
  translatePostgresQuery,
  translatePostgresRunQuery,
  translatePostgresSchema,
} from '../server/postgres.js';

test('PostgreSQL query translation preserves placeholders and camel-case aliases', () => {
  assert.equal(
    translatePostgresQuery('SELECT created_at AS createdAt FROM bookings WHERE id = ?'),
    'SELECT created_at AS "createdAt" FROM bookings WHERE id = $1'
  );
});

test('ignored inserts use PostgreSQL conflict handling and return inserted rows', () => {
  assert.equal(
    translatePostgresRunQuery('INSERT OR IGNORE INTO student_profiles (user_id) VALUES (?)'),
    'INSERT INTO student_profiles (user_id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING *'
  );
});

test('SQLite auto-increment primary keys become PostgreSQL serial keys', () => {
  assert.equal(
    translatePostgresSchema('CREATE TABLE bookings (id INTEGER PRIMARY KEY AUTOINCREMENT)'),
    'CREATE TABLE bookings (id SERIAL PRIMARY KEY)'
  );
});
