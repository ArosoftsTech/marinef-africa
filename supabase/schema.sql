-- ============================================================
-- MARINE FOUNDATION GLOBAL AFRICA — Supabase Schema
-- Projet: eucsoooaannqhmizycqn.supabase.co
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: projects
-- ============================================================
CREATE TABLE IF NOT EXISTS public.projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  sponsor TEXT,
  budget TEXT,
  duration TEXT,
  beneficiaries TEXT,
  location TEXT,
  general_overview TEXT,
  components JSONB DEFAULT '[]',
  progress INTEGER DEFAULT 0,
  image TEXT,
  category TEXT,
  gallery JSONB DEFAULT '[]',
  gantt JSONB DEFAULT '[]',
  financials JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: blog_posts
-- ============================================================
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  excerpt TEXT,
  content TEXT,
  category TEXT,
  date DATE,
  author TEXT,
  image TEXT,
  read_time TEXT,
  likes INTEGER DEFAULT 0,
  comments JSONB DEFAULT '[]',
  status TEXT DEFAULT 'Publié',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: partners
-- ============================================================
CREATE TABLE IF NOT EXISTS public.partners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('institutionnel', 'financier', 'technique', 'media')),
  logo TEXT,
  website TEXT,
  benefits JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: hero_slides
-- ============================================================
CREATE TABLE IF NOT EXISTS public.hero_slides (
  id TEXT PRIMARY KEY,
  image_url TEXT NOT NULL,
  title TEXT,
  subtitle TEXT,
  description TEXT,
  primary_btn_text TEXT,
  secondary_btn_text TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: campaign_stats
-- ============================================================
CREATE TABLE IF NOT EXISTS public.campaign_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  capitaux NUMERIC DEFAULT 0,
  bourses_count INTEGER DEFAULT 0,
  agricultrices_count INTEGER DEFAULT 0,
  audit_notes TEXT,
  funding_distribution JSONB DEFAULT '[]',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: ngo_members
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ngo_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT CHECK (role IN ('moderator','agent','member','cooperative','president','investigator','leadership','diplomate','representant_region')),
  email TEXT UNIQUE,
  phone TEXT,
  organization TEXT,
  photo TEXT,
  region TEXT,
  status TEXT CHECK (status IN ('active','inactive')) DEFAULT 'active',
  registered_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: country_leaders
-- ============================================================
CREATE TABLE IF NOT EXISTS public.country_leaders (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT,
  email TEXT UNIQUE,
  phone TEXT,
  photo TEXT,
  hub_responsible TEXT,
  status TEXT CHECK (status IN ('active','suspended')) DEFAULT 'active',
  assigned_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: ngo_reports
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ngo_reports (
  id TEXT PRIMARY KEY,
  member_id TEXT REFERENCES public.ngo_members(id) ON DELETE SET NULL,
  member_name TEXT,
  member_role TEXT,
  title TEXT NOT NULL,
  content TEXT,
  date DATE DEFAULT CURRENT_DATE,
  region TEXT,
  status TEXT CHECK (status IN ('pending','reviewed')) DEFAULT 'pending',
  evidence_photo TEXT, -- base64 geotagged image
  evidence_coords TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: ngo_tasks
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ngo_tasks (
  id TEXT PRIMARY KEY,
  assigned_to_id TEXT REFERENCES public.ngo_members(id) ON DELETE SET NULL,
  assigned_to_name TEXT,
  title TEXT NOT NULL,
  description TEXT,
  region TEXT,
  due_date DATE,
  status TEXT CHECK (status IN ('todo','in_progress','completed')) DEFAULT 'todo',
  urgency TEXT CHECK (urgency IN ('low','medium','high')),
  created_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: field_surveys
-- ============================================================
CREATE TABLE IF NOT EXISTS public.field_surveys (
  id TEXT PRIMARY KEY,
  investigator_id TEXT REFERENCES public.ngo_members(id) ON DELETE SET NULL,
  investigator_name TEXT,
  respondent_group TEXT,
  region TEXT,
  subject TEXT CHECK (subject IN ('water_access','solar_energy','female_microfinance','school_bikes')),
  opinion_text TEXT,
  satisfaction_level INTEGER CHECK (satisfaction_level BETWEEN 1 AND 5),
  date DATE DEFAULT CURRENT_DATE,
  location_coords TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: africa_countries
-- ============================================================
CREATE TABLE IF NOT EXISTS public.africa_countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  capital TEXT,
  population TEXT,
  coastal BOOLEAN DEFAULT FALSE,
  region TEXT,
  status TEXT DEFAULT 'active',
  leader_name TEXT,
  leader_title TEXT,
  projects_count INTEGER DEFAULT 0,
  description TEXT,
  flag_emoji TEXT,
  website TEXT,
  coordinates JSONB, -- {lat, lng}
  marinef_name TEXT,
  flag TEXT,
  hq TEXT,
  creation_date TEXT,
  president TEXT,
  x REAL DEFAULT 50,
  y REAL DEFAULT 50,
  contact_email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: blog_comments (Realtime-enabled)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.blog_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id TEXT NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  text TEXT NOT NULL,
  date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster lookups by post_id
CREATE INDEX IF NOT EXISTS idx_blog_comments_post_id ON public.blog_comments(post_id);

-- Enable Realtime for blog_comments (checking if it is already added to avoid errors)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'blog_comments'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.blog_comments;
  END IF;
END
$$;

-- RLS: public can insert, anyone can read
ALTER TABLE public.blog_comments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read blog_comments" ON public.blog_comments;
CREATE POLICY "Public read blog_comments" ON public.blog_comments FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public insert blog_comments" ON public.blog_comments;
CREATE POLICY "Public insert blog_comments" ON public.blog_comments FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Auth delete blog_comments" ON public.blog_comments;
CREATE POLICY "Auth delete blog_comments" ON public.blog_comments FOR DELETE USING (auth.role() = 'authenticated');

-- ============================================================
-- TABLE: donations
-- ============================================================
CREATE TABLE IF NOT EXISTS public.donations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donor_name TEXT,
  email TEXT,
  amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'EUR',
  project TEXT,
  frequency TEXT CHECK (frequency IN ('once','monthly')) DEFAULT 'once',
  payment_method TEXT,
  stripe_session_id TEXT,
  receipt_number TEXT UNIQUE,
  status TEXT DEFAULT 'pending',
  date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: newsletter_subscribers
-- ============================================================
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  language TEXT DEFAULT 'FR',
  subscribed_at TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);

-- ============================================================
-- TABLE: contact_messages
-- ============================================================
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id TEXT UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  dome TEXT DEFAULT 'abidjan',
  language TEXT DEFAULT 'FR',
  status TEXT DEFAULT 'unread',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: join_requests
-- ============================================================
CREATE TABLE IF NOT EXISTS public.join_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_code TEXT UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  country TEXT,
  skills JSONB DEFAULT '[]',
  skills_detail TEXT,
  preferred_area TEXT,
  availability TEXT,
  role_interest TEXT,
  motivation TEXT,
  organization TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: timeline_events (Ligne de vie de la fondation)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.timeline_events (
  id TEXT PRIMARY KEY,
  year TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  image TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ⚠️ NE PAS EXÉCUTER — Les politiques RLS sont désormais
--    définies dans supabase/rls_unified.sql (source de vérité unique).
--    Les politiques ci-dessous sont conservées à titre historique.
-- ============================================================

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ngo_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.country_leaders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ngo_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ngo_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.africa_countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.join_requests ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ policies (lecture publique sur données vitrines)
DROP POLICY IF EXISTS "Public read projects" ON public.projects;
CREATE POLICY "Public read projects" ON public.projects FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read blog_posts" ON public.blog_posts;
CREATE POLICY "Public read blog_posts" ON public.blog_posts FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read partners" ON public.partners;
CREATE POLICY "Public read partners" ON public.partners FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read hero_slides" ON public.hero_slides;
CREATE POLICY "Public read hero_slides" ON public.hero_slides FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read campaign_stats" ON public.campaign_stats;
CREATE POLICY "Public read campaign_stats" ON public.campaign_stats FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read africa_countries" ON public.africa_countries;
CREATE POLICY "Public read africa_countries" ON public.africa_countries FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read timeline_events" ON public.timeline_events;
CREATE POLICY "Public read timeline_events" ON public.timeline_events FOR SELECT USING (true);

-- PUBLIC WRITE policies (dashboard admin)
DROP POLICY IF EXISTS "Public write timeline_events" ON public.timeline_events;
CREATE POLICY "Public write timeline_events" ON public.timeline_events FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public update timeline_events" ON public.timeline_events;
CREATE POLICY "Public update timeline_events" ON public.timeline_events FOR UPDATE USING (true);
DROP POLICY IF EXISTS "Public delete timeline_events" ON public.timeline_events;
CREATE POLICY "Public delete timeline_events" ON public.timeline_events FOR DELETE USING (true);

-- AUTHENTICATED WRITE policies (écriture seulement pour admin)
DROP POLICY IF EXISTS "Auth write projects" ON public.projects;
CREATE POLICY "Auth write projects" ON public.projects FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth write blog_posts" ON public.blog_posts;
CREATE POLICY "Auth write blog_posts" ON public.blog_posts FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth write partners" ON public.partners;
CREATE POLICY "Auth write partners" ON public.partners FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth write hero_slides" ON public.hero_slides;
CREATE POLICY "Auth write hero_slides" ON public.hero_slides FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth write campaign_stats" ON public.campaign_stats;
CREATE POLICY "Auth write campaign_stats" ON public.campaign_stats FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth write ngo_members" ON public.ngo_members;
CREATE POLICY "Auth write ngo_members" ON public.ngo_members FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth read ngo_members" ON public.ngo_members;
CREATE POLICY "Auth read ngo_members" ON public.ngo_members FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write country_leaders" ON public.country_leaders;
CREATE POLICY "Auth write country_leaders" ON public.country_leaders FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth read country_leaders" ON public.country_leaders;
CREATE POLICY "Auth read country_leaders" ON public.country_leaders FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write ngo_reports" ON public.ngo_reports;
CREATE POLICY "Auth write ngo_reports" ON public.ngo_reports FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth read ngo_reports" ON public.ngo_reports;
CREATE POLICY "Auth read ngo_reports" ON public.ngo_reports FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write ngo_tasks" ON public.ngo_tasks;
CREATE POLICY "Auth write ngo_tasks" ON public.ngo_tasks FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth read ngo_tasks" ON public.ngo_tasks;
CREATE POLICY "Auth read ngo_tasks" ON public.ngo_tasks FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write field_surveys" ON public.field_surveys;
CREATE POLICY "Auth write field_surveys" ON public.field_surveys FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth read field_surveys" ON public.field_surveys;
CREATE POLICY "Auth read field_surveys" ON public.field_surveys FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write africa_countries" ON public.africa_countries;
CREATE POLICY "Auth write africa_countries" ON public.africa_countries FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth manage donations" ON public.donations;
CREATE POLICY "Auth manage donations" ON public.donations FOR ALL USING (auth.role() = 'authenticated');

-- PUBLIC INSERT policies (soumission publique de formulaires)
DROP POLICY IF EXISTS "Public insert newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Public insert newsletter" ON public.newsletter_subscribers FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Auth read newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Auth read newsletter" ON public.newsletter_subscribers FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Public insert contact" ON public.contact_messages;
CREATE POLICY "Public insert contact" ON public.contact_messages FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Auth read contact" ON public.contact_messages;
CREATE POLICY "Auth read contact" ON public.contact_messages FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Public insert join_requests" ON public.join_requests;
CREATE POLICY "Public insert join_requests" ON public.join_requests FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Auth read join_requests" ON public.join_requests;
CREATE POLICY "Auth read join_requests" ON public.join_requests FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Public insert donations" ON public.donations;
-- Les dons sont créés par l'API backend (service_role), jamais par le client.
-- Voir migrations 016 et 018.

-- ============================================================
-- TRIGGERS: updated_at auto-update
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at_projects ON public.projects;
CREATE TRIGGER set_updated_at_projects BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_blog_posts ON public.blog_posts;
CREATE TRIGGER set_updated_at_blog_posts BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_africa_countries ON public.africa_countries;
CREATE TRIGGER set_updated_at_africa_countries BEFORE UPDATE ON public.africa_countries FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_timeline_events ON public.timeline_events;
CREATE TRIGGER set_updated_at_timeline_events BEFORE UPDATE ON public.timeline_events FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- TABLE: organigram_members (Organigramme)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.organigram_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  photo TEXT,
  department TEXT,
  level INTEGER DEFAULT 1,
  parent_id TEXT,
  sort_order INTEGER DEFAULT 0,
  short_bio TEXT,
  full_bio TEXT,
  linkedin_url TEXT,
  facebook_url TEXT,
  x_url TEXT,
  instagram_url TEXT,
  email_public BOOLEAN NOT NULL DEFAULT false,
  phone_public BOOLEAN NOT NULL DEFAULT false,
  visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Migration 014 : colonnes ajoutées aux installations existantes
ALTER TABLE public.organigram_members
  ADD COLUMN IF NOT EXISTS short_bio     TEXT,
  ADD COLUMN IF NOT EXISTS full_bio      TEXT,
  ADD COLUMN IF NOT EXISTS linkedin_url  TEXT,
  ADD COLUMN IF NOT EXISTS facebook_url  TEXT,
  ADD COLUMN IF NOT EXISTS x_url         TEXT,
  ADD COLUMN IF NOT EXISTS instagram_url TEXT,
  ADD COLUMN IF NOT EXISTS email_public  BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS phone_public  BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS visible       BOOLEAN NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_organigram_members_order
  ON public.organigram_members (visible, sort_order);

ALTER TABLE public.organigram_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read organigram_members" ON public.organigram_members FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public write organigram_members" ON public.organigram_members;
CREATE POLICY "Public write organigram_members" ON public.organigram_members FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public update organigram_members" ON public.organigram_members;
CREATE POLICY "Public update organigram_members" ON public.organigram_members FOR UPDATE USING (true);
DROP POLICY IF EXISTS "Public delete organigram_members" ON public.organigram_members;
CREATE POLICY "Public delete organigram_members" ON public.organigram_members FOR DELETE USING (true);

DROP TRIGGER IF EXISTS set_updated_at_organigram_members ON public.organigram_members;
CREATE TRIGGER set_updated_at_organigram_members BEFORE UPDATE ON public.organigram_members FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- TABLE: reports (Rapports annuels & techniques)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.reports (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL CHECK (category IN ('annual', 'technical')),
  file_name TEXT NOT NULL,
  file_size TEXT,
  file_url TEXT,
  year TEXT NOT NULL,
  date TEXT,
  badge TEXT,
  color TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read reports" ON public.reports;
CREATE POLICY "Public read reports" ON public.reports FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public write reports" ON public.reports;
CREATE POLICY "Public write reports" ON public.reports FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public update reports" ON public.reports;
CREATE POLICY "Public update reports" ON public.reports FOR UPDATE USING (true);
DROP POLICY IF EXISTS "Public delete reports" ON public.reports;
CREATE POLICY "Public delete reports" ON public.reports FOR DELETE USING (true);

DROP TRIGGER IF EXISTS set_updated_at_reports ON public.reports;
CREATE TRIGGER set_updated_at_reports BEFORE UPDATE ON public.reports FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Migration: add file_url column to reports (safe to re-run)
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS file_url TEXT;

-- ============================================================
-- TABLE: governance_council (Conseil de Gouvernance)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.governance_council (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  bio TEXT,
  photo TEXT,
  email TEXT,
  phone TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.governance_council ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read governance_council" ON public.governance_council;
CREATE POLICY "Public read governance_council" ON public.governance_council FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public write governance_council" ON public.governance_council;
CREATE POLICY "Public write governance_council" ON public.governance_council FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public update governance_council" ON public.governance_council;
CREATE POLICY "Public update governance_council" ON public.governance_council FOR UPDATE USING (true);
DROP POLICY IF EXISTS "Public delete governance_council" ON public.governance_council;
CREATE POLICY "Public delete governance_council" ON public.governance_council FOR DELETE USING (true);

DROP TRIGGER IF EXISTS set_updated_at_governance_council ON public.governance_council;
CREATE TRIGGER set_updated_at_governance_council BEFORE UPDATE ON public.governance_council FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- TABLE: mission_orders (Ordres de Mission)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.mission_orders (
  id TEXT PRIMARY KEY,
  order_number TEXT,
  title TEXT NOT NULL,
  description TEXT,
  objectives TEXT,
  assigned_to_id TEXT,
  assigned_to_name TEXT,
  region TEXT,
  start_date TEXT,
  end_date TEXT,
  budget TEXT,
  transport TEXT,
  accommodation TEXT,
  status TEXT DEFAULT 'draft',
  created_date TEXT,
  approved_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.mission_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read mission_orders" ON public.mission_orders;
CREATE POLICY "Public read mission_orders" ON public.mission_orders FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write mission_orders" ON public.mission_orders;
CREATE POLICY "Auth write mission_orders" ON public.mission_orders FOR ALL USING (auth.role() = 'authenticated');

DROP TRIGGER IF EXISTS set_updated_at_mission_orders ON public.mission_orders;
CREATE TRIGGER set_updated_at_mission_orders BEFORE UPDATE ON public.mission_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- TABLE: member_cards (Cartes Membres)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.member_cards (
  id TEXT PRIMARY KEY,
  card_number TEXT,
  member_id TEXT,
  member_name TEXT,
  member_role TEXT,
  photo_url TEXT,
  valid_from TEXT,
  valid_until TEXT,
  status TEXT DEFAULT 'active',
  issued_date TEXT,
  issued_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.member_cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read member_cards" ON public.member_cards;
CREATE POLICY "Public read member_cards" ON public.member_cards FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write member_cards" ON public.member_cards;
CREATE POLICY "Auth write member_cards" ON public.member_cards FOR ALL USING (auth.role() = 'authenticated');

DROP TRIGGER IF EXISTS set_updated_at_member_cards ON public.member_cards;
CREATE TRIGGER set_updated_at_member_cards BEFORE UPDATE ON public.member_cards FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- TABLE: card_requests (Demandes de Cartes)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.card_requests (
  id TEXT PRIMARY KEY,
  member_id TEXT,
  member_name TEXT,
  member_role TEXT,
  status TEXT DEFAULT 'pending',
  requested_date TEXT,
  processed_date TEXT,
  processed_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.card_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read card_requests" ON public.card_requests;
CREATE POLICY "Public read card_requests" ON public.card_requests FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write card_requests" ON public.card_requests;
CREATE POLICY "Auth write card_requests" ON public.card_requests FOR ALL USING (auth.role() = 'authenticated');

DROP TRIGGER IF EXISTS set_updated_at_card_requests ON public.card_requests;
CREATE TRIGGER set_updated_at_card_requests BEFORE UPDATE ON public.card_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- TABLE: transactions (Grand-Livre Financier)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id TEXT PRIMARY KEY,
  donor TEXT,
  sum TEXT,
  gateway TEXT,
  date TEXT,
  status TEXT,
  target TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read transactions" ON public.transactions;
CREATE POLICY "Public read transactions" ON public.transactions FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write transactions" ON public.transactions;
CREATE POLICY "Auth write transactions" ON public.transactions FOR ALL USING (auth.role() = 'authenticated');

DROP TRIGGER IF EXISTS set_updated_at_transactions ON public.transactions;
CREATE TRIGGER set_updated_at_transactions BEFORE UPDATE ON public.transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
