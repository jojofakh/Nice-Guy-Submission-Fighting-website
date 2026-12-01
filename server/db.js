// PostgreSQL connection pool. Settings come from server/.env
import 'dotenv/config';
import pg from 'pg';

const { Pool, types } = pg;

// Return DATE columns as plain 'YYYY-MM-DD' strings instead of JavaScript
// Dates, which would shift them by the server's time zone.
types.setTypeParser(1082, (value) => value);

export const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD
});
