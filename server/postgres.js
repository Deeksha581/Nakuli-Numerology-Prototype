import pg from 'pg';
import { AsyncLocalStorage } from 'node:async_hooks';

const { Pool, types } = pg;

types.setTypeParser(20, Number);

export function translatePostgresQuery(sql) {
  let query = sql.trim();
  const ignoreConflict = /^\s*INSERT\s+OR\s+IGNORE\s+INTO\b/i.test(query);

  query = query.replace(/^\s*INSERT\s+OR\s+IGNORE\s+INTO\b/i, 'INSERT INTO');
  let parameterIndex = 0;
  query = query.replace(/\?/g, () => `$${++parameterIndex}`);
  query = query.replace(
    /\bAS\s+([a-z_][a-z0-9_]*[A-Z][a-zA-Z0-9_]*)\b/g,
    'AS "$1"'
  );

  if (ignoreConflict && !/\bON\s+CONFLICT\b/i.test(query)) {
    query += ' ON CONFLICT DO NOTHING';
  }

  return query;
}

export function translatePostgresRunQuery(sql) {
  const query = translatePostgresQuery(sql);
  return /^\s*INSERT\b/i.test(query) && !/\bRETURNING\b/i.test(query)
    ? `${query} RETURNING *`
    : query;
}

export function createPostgresDatabase(connectionString) {
  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
  });
  const transactionContext = new AsyncLocalStorage();

  const database = {
    pool,
    ready: Promise.resolve(),

    prepare(sql) {
      return {
        get: async (...parameters) => {
          await database.ready;
          const result = await database.query(translatePostgresQuery(sql), parameters);
          return result.rows[0];
        },
        all: async (...parameters) => {
          await database.ready;
          const result = await database.query(translatePostgresQuery(sql), parameters);
          return result.rows;
        },
        run: async (...parameters) => {
          await database.ready;
          const result = await database.query(translatePostgresRunQuery(sql), parameters);
          return {
            changes: result.rowCount || 0,
            lastInsertRowid: result.rows[0]?.id ?? null,
          };
        },
      };
    },

    async query(sql, parameters) {
      const client = transactionContext.getStore()?.client;
      return (client || pool).query(sql, parameters);
    },

    runWithContext(callback) {
      return transactionContext.run({ client: null }, callback);
    },

    async rollbackOpenTransaction() {
      const context = transactionContext.getStore();
      if (!context?.client) return;
      const client = context.client;
      context.client = null;
      try {
        await client.query('ROLLBACK');
      } finally {
        client.release();
      }
    },

    async exec(sql) {
      await database.ready;
      const command = sql.trim().toUpperCase();
      const context = transactionContext.getStore();

      if (command === 'BEGIN IMMEDIATE' || command === 'BEGIN') {
        if (!context || context.client) {
          throw new Error('Database transaction context is unavailable or already active.');
        }
        context.client = await pool.connect();
        try {
          await context.client.query('BEGIN');
        } catch (error) {
          context.client.release();
          context.client = null;
          throw error;
        }
        return;
      }

      if (command === 'COMMIT' || command === 'ROLLBACK') {
        if (!context?.client) {
          throw new Error('No active database transaction to finish.');
        }
        const client = context.client;
        context.client = null;
        try {
          await client.query(command);
        } finally {
          client.release();
        }
        return;
      }

      await database.query(sql);
    },

    async close() {
      await pool.end();
    },
  };

  return database;
}

export function translatePostgresSchema(sql) {
  const idempotentSchema = sql.replace(
    /^(\s*CREATE\s+(?:TABLE|(?:UNIQUE\s+)?INDEX)\s+)(?!IF\s+NOT\s+EXISTS\b)/i,
    '$1IF NOT EXISTS '
  );
  return idempotentSchema.replace(
    /\bINTEGER\s+PRIMARY\s+KEY\s+AUTOINCREMENT\b/gi,
    'SERIAL PRIMARY KEY'
  );
}
