import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : new Pool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_NAME || 'insurance_demo',
      user: process.env.DB_USER || 'insurance_app',
      password: process.env.DB_PASSWORD,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined
    });

const here = path.dirname(fileURLToPath(import.meta.url));
try {
  const sql = await fs.readFile(path.resolve(here, '../db/init.sql'), 'utf8');
  await pool.query(sql);
  console.log('Database schema migration completed.');
} catch (error) {
  console.error('Database migration failed:', error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
