import pg from 'pg';

const { Pool } = pg;

export const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.POSTGRES_HOST || 'localhost',
        port: Number(process.env.POSTGRES_PORT || 5432),
        user: process.env.POSTGRES_USER || 'aquascore',
        password: process.env.POSTGRES_PASSWORD || 'aquascore_pass',
        database: process.env.POSTGRES_DB || 'aquascore_db',
      }
);

export async function ensureSchema(): Promise<void> {
  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS pgcrypto;

    CREATE TABLE IF NOT EXISTS sustainability_assessments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      nama_lengkap VARCHAR(200) NOT NULL,
      email VARCHAR(200) NOT NULL DEFAULT '',
      nama_instansi VARCHAR(200) NOT NULL,
      produk_tambak VARCHAR(200) NOT NULL,
      kondisi_tambak VARCHAR(40) NOT NULL,
      lokasi_tambak VARCHAR(200),
      composite_score NUMERIC(4, 2) NOT NULL,
      category VARCHAR(32) NOT NULL,
      profile JSONB NOT NULL,
      scores JSONB NOT NULL,
      result JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE sustainability_assessments
      ADD COLUMN IF NOT EXISTS email VARCHAR(200) NOT NULL DEFAULT '';

    CREATE INDEX IF NOT EXISTS idx_assessments_created_at
      ON sustainability_assessments (created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_assessments_kondisi
      ON sustainability_assessments (kondisi_tambak);

    CREATE INDEX IF NOT EXISTS idx_assessments_category
      ON sustainability_assessments (category);
  `);
}

export async function waitForDatabase(maxAttempts = 15, delayMs = 2000): Promise<void> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await pool.query('SELECT 1');
      await ensureSchema();
      console.log('[db] PostgreSQL connected & schema ready');
      return;
    } catch (err) {
      console.warn(`[db] Connection attempt ${attempt}/${maxAttempts} failed. Retrying in ${delayMs}ms...`);
      if (attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}
