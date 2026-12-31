-- ASTRO AARADHYA – Neon PostgreSQL Production Schema
-- Safe to run multiple times (idempotent).

CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS revoked_sessions (
  token_hash VARCHAR(64) PRIMARY KEY,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_login_attempts (
  attempt_key CHAR(64) PRIMARY KEY,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  reset_at_ms BIGINT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS festival_offers (
  id SERIAL PRIMARY KEY,
  festival_name_en VARCHAR(120) NOT NULL,
  festival_name_hi VARCHAR(120),
  title_en VARCHAR(160),
  title_hi VARCHAR(160),
  subtitle_en VARCHAR(300),
  subtitle_hi VARCHAR(300),
  image_url TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  placements JSONB NOT NULL DEFAULT '["home"]'::jsonb,
  priority INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_festival_offers_active
  ON festival_offers (is_published, start_date, end_date, priority DESC);

CREATE TABLE IF NOT EXISTS site_banners (
  key VARCHAR(64) PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS service_categories (
  id VARCHAR(80) PRIMARY KEY,
  title JSONB NOT NULL,
  short_tab JSONB NOT NULL,
  tagline JSONB NOT NULL,
  description JSONB NOT NULL,
  photo TEXT NOT NULL DEFAULT '',
  photo_alt JSONB NOT NULL,
  ideal_for JSONB NOT NULL,
  booking_service_id VARCHAR(80) NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
  id VARCHAR(80) PRIMARY KEY,
  category_id VARCHAR(80) NOT NULL REFERENCES service_categories(id) ON DELETE CASCADE,
  title JSONB NOT NULL,
  summary JSONB NOT NULL,
  chart_focus JSONB NOT NULL,
  photo TEXT NOT NULL DEFAULT '',
  booking_service_id VARCHAR(80) NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_settings (
  id VARCHAR(32) PRIMARY KEY DEFAULT 'default',
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id VARCHAR(80) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  city VARCHAR(120) NOT NULL DEFAULT '',
  country VARCHAR(120) NOT NULL DEFAULT '',
  language VARCHAR(10) NOT NULL DEFAULT 'en',
  rating INTEGER NOT NULL DEFAULT 5,
  topic VARCHAR(160) NOT NULL DEFAULT '',
  comment TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faqs (
  id VARCHAR(80) PRIMARY KEY,
  faq_type VARCHAR(32) NOT NULL DEFAULT 'service',
  category VARCHAR(80) NOT NULL DEFAULT 'general',
  question JSONB NOT NULL,
  answer JSONB NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS guides (
  id VARCHAR(80) PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title JSONB NOT NULL,
  summary JSONB NOT NULL,
  content JSONB NOT NULL,
  image_url TEXT NOT NULL DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
  id VARCHAR(80) PRIMARY KEY,
  ref_id VARCHAR(40) NOT NULL,
  source VARCHAR(32) NOT NULL,
  name VARCHAR(120) NOT NULL,
  contact VARCHAR(160) NOT NULL,
  city VARCHAR(120) NOT NULL DEFAULT '',
  service_label VARCHAR(160) NOT NULL DEFAULT '',
  mode_label VARCHAR(100) NOT NULL DEFAULT '',
  preferred_date VARCHAR(40) NOT NULL DEFAULT '',
  birth_details VARCHAR(400) NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  status VARCHAR(32) NOT NULL DEFAULT 'new',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads (created_at DESC);

