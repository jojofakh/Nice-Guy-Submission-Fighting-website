// Creates the database named in .env (if needed), then loads schema.sql and
// seed.sql. Run with: npm run setup
// Warning: this resets the tables, so anything saved in them is lost.
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import pg from 'pg';

const settings = {
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD
};
const database = process.env.PGDATABASE;

if (!database || !/^[a-z_][a-z0-9_]*$/.test(database)) {
  console.error('Set PGDATABASE in server/.env to a simple name such as ngsf.');
  process.exit(1);
}

try {
  // 1. Create the database, connecting to the default "postgres" one first.
  const admin = new pg.Client({ ...settings, database: 'postgres' });
  await admin.connect();
  const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [database]);
  if (exists.rowCount === 0) {
    await admin.query(`CREATE DATABASE ${database}`);
    console.log(`Created database "${database}".`);
  }
  await admin.end();

  // 2. Build the tables and load the starting data.
  const client = new pg.Client({ ...settings, database });
  await client.connect();
  const dir = new URL('.', import.meta.url);
  await client.query(await readFile(new URL('schema.sql', dir), 'utf8'));
  await client.query(await readFile(new URL('seed.sql', dir), 'utf8'));

  const counts = await client.query(`
    SELECT (SELECT count(*) FROM profiles) AS profiles,
           (SELECT count(*) FROM classes) AS classes,
           (SELECT count(*) FROM announcements) AS announcements,
           (SELECT count(*) FROM attendance) AS attendance`);
  console.log('Database ready:', counts.rows[0]);
  await client.end();
} catch (error) {
  console.error('Setup failed:', error.message);
  process.exitCode = 1;
}
