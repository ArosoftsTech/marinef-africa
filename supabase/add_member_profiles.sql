-- ============================================================
-- Migration: add_member_profiles
-- Description: Table pour les profils membres diplomates,
-- stockant les champs étendus (certifications, compétences, logs)
-- ============================================================

CREATE TABLE IF NOT EXISTS member_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT UNIQUE NOT NULL,
  name TEXT,
  email TEXT,
  phone TEXT,
  country TEXT,
  bio TEXT,
  role TEXT DEFAULT 'member',
  avatar TEXT,
  title TEXT,
  is_vip BOOLEAN DEFAULT false,
  personal_phone TEXT,
  address TEXT,
  nationality TEXT,
  registry_reference TEXT,
  member_id TEXT,
  valid_until TEXT,
  competencies JSONB DEFAULT '[]'::jsonb,
  certifications JSONB DEFAULT '[]'::jsonb,
  logs JSONB DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE member_profiles ENABLE ROW LEVEL SECURITY;

-- Users can manage their own profile
CREATE POLICY "Users can manage own member profile"
  ON member_profiles FOR ALL
  USING (auth.uid()::text = user_id)
  WITH CHECK (auth.uid()::text = user_id);

-- Public can read basic profile info
CREATE POLICY "Public can read member profiles"
  ON member_profiles FOR SELECT
  USING (true);
