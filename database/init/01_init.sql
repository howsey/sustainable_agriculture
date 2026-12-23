-- AquaScore ASC & BAP Sustainability Scoring
-- Initial PostgreSQL Schema

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS sustainability_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_lengkap VARCHAR(200) NOT NULL,
  email VARCHAR(200) NOT NULL DEFAULT '',
  nama_instansi VARCHAR(200) NOT NULL,
  produk_tambak VARCHAR(200) NOT NULL,
  kondisi_tambak VARCHAR(40) NOT NULL CHECK (kondisi_tambak IN ('tradisional', 'semi_intensif', 'intensif')),
  lokasi_tambak VARCHAR(200),
  composite_score NUMERIC(4, 2) NOT NULL CHECK (composite_score >= 1.00 AND composite_score <= 5.00),
  category VARCHAR(32) NOT NULL,
  profile JSONB NOT NULL,
  scores JSONB NOT NULL,
  result JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assessments_created_at
  ON sustainability_assessments (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_assessments_kondisi
  ON sustainability_assessments (kondisi_tambak);

CREATE INDEX IF NOT EXISTS idx_assessments_category
  ON sustainability_assessments (category);
