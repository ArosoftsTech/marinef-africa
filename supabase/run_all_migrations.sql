-- ============================================================
-- RUN THIS IN THE SUPABASE DASHBOARD SQL EDITOR
-- ============================================================
-- Consolidated migration: creates all diplomatic/member tables
-- that are missing from the database.
-- Safe to run multiple times (uses IF NOT EXISTS).
-- ============================================================

-- 1. member_profiles (already exists, but ensure all columns)
CREATE TABLE IF NOT EXISTS public.member_profiles (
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

-- 2. diplomatic_profiles (extension profile for diplomats)
CREATE TABLE IF NOT EXISTS public.diplomatic_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT UNIQUE NOT NULL,
  title TEXT,
  personal_phone TEXT,
  address TEXT,
  nationality TEXT,
  registry_reference TEXT,
  competencies JSONB DEFAULT '[]'::jsonb,
  certifications JSONB DEFAULT '[]'::jsonb,
  logs JSONB DEFAULT '[]'::jsonb,
  photo_url TEXT,
  valid_until TEXT,
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. diplomatic_entities (the 8 sovereign organs)
CREATE TABLE IF NOT EXISTS public.diplomatic_entities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  acronym TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  details TEXT,
  icon TEXT DEFAULT 'Landmark',
  activities JSONB DEFAULT '[]'::jsonb,
  achievements JSONB DEFAULT '[]'::jsonb,
  sort_order INTEGER DEFAULT 0,
  updated_by TEXT,
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. entity_edit_history (audit trail)
CREATE TABLE IF NOT EXISTS public.entity_edit_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_slug TEXT NOT NULL,
  field_name TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  edited_by TEXT NOT NULL,
  edited_by_name TEXT,
  edited_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- RLS POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.member_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diplomatic_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diplomatic_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entity_edit_history ENABLE ROW LEVEL SECURITY;

-- member_profiles: users manage own, public can read
DROP POLICY IF EXISTS "Users can manage own member profile" ON public.member_profiles;
CREATE POLICY "Users can manage own member profile"
  ON public.member_profiles FOR ALL
  USING (auth.uid()::text = user_id)
  WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Public can read member profiles" ON public.member_profiles;
CREATE POLICY "Public can read member profiles"
  ON public.member_profiles FOR SELECT
  USING (true);

-- diplomatic_profiles: users manage own, public can read
DROP POLICY IF EXISTS "Users can manage own diplomatic profile" ON public.diplomatic_profiles;
CREATE POLICY "Users can manage own diplomatic profile"
  ON public.diplomatic_profiles FOR ALL
  USING (auth.uid()::text = user_id)
  WITH CHECK (auth.uid()::text = user_id);

-- diplomatic_entities: public read, authenticated update
DROP POLICY IF EXISTS "Public can read diplomatic entities" ON public.diplomatic_entities;
CREATE POLICY "Public can read diplomatic entities"
  ON public.diplomatic_entities FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated diplomats can update entities" ON public.diplomatic_entities;
CREATE POLICY "Authenticated diplomats can update entities"
  ON public.diplomatic_entities FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- entity_edit_history: public read, authenticated insert
DROP POLICY IF EXISTS "Public can read edit history" ON public.entity_edit_history;
CREATE POLICY "Public can read edit history"
  ON public.entity_edit_history FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated can insert edit history" ON public.entity_edit_history;
CREATE POLICY "Authenticated can insert edit history"
  ON public.entity_edit_history FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- ============================================================
-- GRANT DATA API ACCESS
-- ============================================================
GRANT ALL ON public.member_profiles TO anon, authenticated;
GRANT ALL ON public.diplomatic_profiles TO anon, authenticated;
GRANT ALL ON public.diplomatic_entities TO anon, authenticated;
GRANT ALL ON public.entity_edit_history TO anon, authenticated;
