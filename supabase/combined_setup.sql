-- ============================================================
-- SETUP COMPLET POUR MARINE FOUNDATION GLOBAL AFRICA
-- Contient le schéma et les données initiales (seed)
-- Copiez et collez l'intégralité de ce script dans l'éditeur SQL de Supabase :
-- https://supabase.com/dashboard/project/eucsoooaannqhmizycqn/sql/new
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
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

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
-- ROW LEVEL SECURITY (RLS)
-- ⚠️ NE PAS EXÉCUTER — Les politiques RLS sont désormais
--    définies dans supabase/rls_unified.sql (source de vérité unique).
--    Les politiques ci-dessous sont conservées à titre historique.
-- ============================================================

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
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

-- PUBLIC READ policies
CREATE POLICY "Public read projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Public read blog_posts" ON public.blog_posts FOR SELECT USING (true);
CREATE POLICY "Public read partners" ON public.partners FOR SELECT USING (true);
CREATE POLICY "Public read hero_slides" ON public.hero_slides FOR SELECT USING (true);
CREATE POLICY "Public read campaign_stats" ON public.campaign_stats FOR SELECT USING (true);
CREATE POLICY "Public read africa_countries" ON public.africa_countries FOR SELECT USING (true);

-- AUTHENTICATED WRITE policies
CREATE POLICY "Auth write projects" ON public.projects FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write blog_posts" ON public.blog_posts FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write partners" ON public.partners FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write hero_slides" ON public.hero_slides FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write campaign_stats" ON public.campaign_stats FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write ngo_members" ON public.ngo_members FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth read ngo_members" ON public.ngo_members FOR SELECT USING (true);
CREATE POLICY "Auth write country_leaders" ON public.country_leaders FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth read country_leaders" ON public.country_leaders FOR SELECT USING (true);
CREATE POLICY "Auth write ngo_reports" ON public.ngo_reports FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth read ngo_reports" ON public.ngo_reports FOR SELECT USING (true);
CREATE POLICY "Auth write ngo_tasks" ON public.ngo_tasks FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth read ngo_tasks" ON public.ngo_tasks FOR SELECT USING (true);
CREATE POLICY "Auth write field_surveys" ON public.field_surveys FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth read field_surveys" ON public.field_surveys FOR SELECT USING (true);
CREATE POLICY "Auth write africa_countries" ON public.africa_countries FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth manage donations" ON public.donations FOR ALL USING (auth.role() = 'authenticated');

-- PUBLIC INSERT policies
CREATE POLICY "Public insert newsletter" ON public.newsletter_subscribers FOR INSERT WITH CHECK (true);
CREATE POLICY "Auth read newsletter" ON public.newsletter_subscribers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Public insert contact" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Auth read contact" ON public.contact_messages FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Public insert join_requests" ON public.join_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Auth read join_requests" ON public.join_requests FOR SELECT USING (auth.role() = 'authenticated');
-- Pas d'insertion publique de dons : l'API backend (service_role) est seule autorisée.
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

CREATE TRIGGER set_updated_at_projects BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at_blog_posts BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at_africa_countries BEFORE UPDATE ON public.africa_countries FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ============================================================
-- DATA SEEDING
-- ============================================================

-- HERO SLIDES
INSERT INTO public.hero_slides (id, image_url, title, subtitle, description, primary_btn_text, secondary_btn_text, sort_order) VALUES
('slide1', 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&q=80&w=1600', 'Marine Foundation Global – Africa', 'Abidjan, Cocody · Côte d''Ivoire', 'Pacific Era For Ocean Civilizations', 'Découvrir nos projets', 'Faire un Don d''Impact', 1),
('slide2', 'https://images.unsplash.com/photo-1489710437720-ebb67ec84dd2?auto=format&fit=crop&q=80&w=1600', 'Bourses d''Éducation d''Excellence', 'Programme National de Bourses CFAE', 'Financement intégral des fournitures et dotation en bicyclettes pour des milliers de jeunes élèves', 'Voir notre Impact Éducatif', 'Devenir Sponsor', 2),
('slide3', 'https://images.unsplash.com/photo-1504150558240-0b4fd8946624?auto=format&fit=crop&q=80&w=1600', 'Énergies Hydroliennes Navales', 'Souveraineté Énergétique des Côtes d''Ivoire', 'Distribution d''hydroliennes Waterotor de 20kW et amélioration des cliniques de secours côtier HDA', 'Découvrir la Technologie', 'Participer au Financement', 3)
ON CONFLICT (id) DO NOTHING;

-- PROJECTS
INSERT INTO public.projects (id, name, title, sponsor, budget, duration, beneficiaries, location, general_overview, components, progress, image, category, gallery, gantt, financials) VALUES
('fefa', 'FEFA', 'Femmes Entrepreneures Francophones d''Afrique', 'OIF – "La Francophonie avec Elles"', '450 000 EUR', '36 mois', '1 000 femmes', 'Côte d''Ivoire (Abidjan, Bouaké, Yamoussoukro)', 'Le projet FEFA vise à stimuler l''autonomie économique des femmes entrepreneures dans l''espace francophone africain.', '["Formation intensive en gestion financière et marketing digital","Accès facilité aux microcrédits via la Marine Bank of Development (MBD)","Mentorat individuel par des expertes et chefs d''entreprises chevronnés","Mise en réseau de coopératives de femmes francophones d''Afrique de l''Ouest"]', 72, 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800', 'Entreprenariat', '["https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=600","https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=600"]', '[{"id":"1","task":"Diagnostic & Sélection","phase":"Préparation","start":0,"duration":4,"progress":100},{"id":"2","task":"Formations Collectives","phase":"Exécution","start":3,"duration":12,"progress":95}]', '[{"name":"Microcrédits distribués","value":200000,"color":"#C9A84C"},{"name":"Formations & Logistique","value":130000,"color":"#0D2B45"}]'),
('cfae', 'CFAE', 'Chaque Fille à l''École', 'Banque Mondiale / UNICEF / AFD', '850 000 EUR', '48 mois', '2 000 jeunes filles', '6 villes importantes de l''intérieur de la Côte d''Ivoire', 'L''initiative Chaque Fille à l''École lutte contre la déscolarisation des jeunes filles en milieu rural et périurbain.', '["Financement de bourses d''études d''excellence de la 6ème à la Terminale","Fourniture de kits scolaires, manuels officiels et bicyclettes de transport","Subventions directes d''appui aux familles vulnérables","Sensibilisation communautaire contre les mariages précoces"]', 85, 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=800', 'Éducation', '["https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=600"]', '[{"id":"1","task":"Cartographie des bénéficiaires","phase":"Prep","start":0,"duration":6,"progress":100}]', '[{"name":"Bourses directes étudiantes","value":450000,"color":"#C9A84C"},{"name":"Kits & Matériel de transport","value":220000,"color":"#0D2B45"}]'),
('fct', 'FCT', 'Femmes, Coopératives et Terre', 'Banque Mondiale – IDA', '1 200 000 EUR', '48 mois', '5 000 femmes / 50 coopératives', 'Côte d''Ivoire – Portée nationale', 'Ce programme historique aide les femmes rurales à acquérir leur souveraineté économique.', '["Structuration juridique et gouvernance de 50 coopératives agricoles","Formations techniques sur l''agriculture durable","Accompagnement juridique pour la sécurisation foncière","Équipements de mécanisation légère"]', 45, 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=800', 'Environnement & Foncier', '[]', '[]', '[{"name":"Sécurisation Foncier rural","value":480000,"color":"#C9A84C"},{"name":"Équipements agricoles","value":380000,"color":"#0D2B45"}]'),
('sod_project', 'SOD', 'Sea of Dreams – Dômes d''Abri d''Urgence', 'UNICEF / Marine Foundation Africa', '320 000 EUR', '24 mois', '350 mères et enfants protégés', 'Côte d''Ivoire (Littoral d''Abidjan et Grand-Bassam)', 'Le projet Sea of Dreams construit et déploie des dômes d''hébergement éco-conçus et autonomes.', '["Construction de dômes bioclimatiques thermo-isolants","Électrification décentralisée par malles solaires off-grid","Assistance psycho-sociale et ateliers d''affirmation de soi","Infrastructures sanitaires et accès à l''eau potable"]', 90, 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=800', 'Hébergement', '[]', '[]', '[{"name":"Matériaux bioclimatiques dômes","value":160000,"color":"#C9A84C"}]'),
('hda_project', 'HDA Caravanes', 'Health Development Agency – Caravanes Médicales d''Urgence', 'Ministère de la Santé de Côte d''Ivoire / HDA Solutions', '580 000 EUR', '36 mois', '12 500 consultations gratuites dispensées', '6 régions isolées de l''intérieur et du littoral ivoirien', 'Les Caravanes de Santé Mobile parcourent les terroirs isolés de Côte d''Ivoire pour offrir gratuitement de la médecine générale.', '["Déploiement de cliniques mobiles motorisées","Campagnes bimensuelles d''immunisation infantile","Distribution gratuite de trousses de premiers soins","Dépistages gynécologiques d''urgence"]', 71, 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800', 'Soigner', '[]', '[]', '[{"name":"Véhicules cliniques et carburant","value":280000,"color":"#C9A84C"}]')
ON CONFLICT (id) DO NOTHING;

-- PARTNERS
INSERT INTO public.partners (id, name, type, logo, website) VALUES
('oif', 'OIF – Secrétariat de la Francophonie', 'institutionnel', 'OIF', 'https://www.francophonie.org'),
('unicef', 'UNICEF Afrique', 'institutionnel', 'UNICEF', 'https://www.unicef.org'),
('afd', 'AFD – Agence Française de Développement', 'financier', 'AFD', 'https://www.afd.fr'),
('wb', 'Groupe de la Banque Mondiale', 'financier', 'Banque Mondiale', 'https://www.worldbank.org'),
('govci', 'Gouvernement de Côte d''Ivoire', 'institutionnel', 'Ministère Famille / Femme CI', 'https://www.gouv.ci'),
('mbd_p', 'Marine Bank of Development Corp.', 'financier', 'MBD Financial', '#'),
('ida_wb', 'Association Internationale de Développement (IDA)', 'financier', 'IDA - BM', 'https://ida.worldbank.org'),
('waterotor_co', 'Waterotor Energy Technologies Inc.', 'technique', 'Waterotor Corp', 'https://waterotor.com'),
('hda_tech', 'Health Development Solutions', 'technique', 'HDA Diagnostics', '#'),
('rtici', 'RTI - Radiodiffusion Télévision Ivoirienne', 'media', 'RTI Group', 'https://www.rti.ci'),
('fratmat', 'Fraternité Matin Newspaper', 'media', 'Fratmat', 'https://www.fratmat.info')
ON CONFLICT (id) DO NOTHING;

-- CAMPAIGN STATS
INSERT INTO public.campaign_stats (capitaux, bourses_count, agricultrices_count, audit_notes, funding_distribution) VALUES
(2512400, 500, 1240, 'Conforme OIF / BM audits', '[{"label":"Composante 1 : Microfinance agricole féminine & bornages MBD/FCT","count":1250000},{"label":"Composante 2 : Bourses scolaires & distribution vélos CFAE","count":850000},{"label":"Composante 3 : Énergies hydroliennes Waterotor & cliniques HDA","count":412400}]');

-- NGO MEMBERS
INSERT INTO public.ngo_members (id, name, role, email, phone, organization, status, registered_date) VALUES
('member1', 'Adama Traoré', 'moderator', 'adama.traore@marinefoundation.org', '+225 07 48 29 10 11', 'Secrétariat Abidjan Cocody', 'active', '2026-01-15'),
('member2', 'Awa Diallo', 'agent', 'awa.diallo@marinefoundation.org', '+225 05 11 22 33 44', 'Coopérative Féminine de Bouaké', 'active', '2026-03-22'),
('member3', 'Dr. Koffi Charles', 'member', 'koffi.charles@academia.ci', '+225 01 99 88 77 66', 'Comité Scientifique Hydrologique', 'active', '2025-11-02'),
('member4', 'Coopérative Vivrière MBD de Daloa', 'cooperative', 'coop.mbd.daloa@fefa-afrique.org', '+225 44 55 66 77', 'Réseau Microfinance Souveraine', 'active', '2026-02-10'),
('member5', 'Présidente Aminata Touré', 'president', 'aminata.toure@coop-daloa.org', '+225 05 99 11 00 22', 'Union des Coopératives du Littoral', 'active', '2026-04-01')
ON CONFLICT (id) DO NOTHING;

-- COUNTRY LEADERS
INSERT INTO public.country_leaders (id, name, country, email, phone, hub_responsible, status, assigned_date) VALUES
('leader1', 'Amadou Sall', 'Sénégal', 'amadou.sall@marinefoundation.sen', '+221 77 555 44 33', 'Hub Central Côte d''Ivoire', 'active', '2026-02-18'),
('leader2', 'Mariama Sylla', 'Guinée', 'mariama.sylla@marinefoundation.gn', '+224 622 11 22 33', 'Hub Central Côte d''Ivoire', 'active', '2026-03-05'),
('leader3', 'Ibrahim Keïta', 'Mali', 'ibrahim.keita@marinefoundation.ml', '+223 66 11 22 33', 'Hub Central Côte d''Ivoire', 'active', '2026-04-12'),
('leader4', 'Chantal Bongo', 'Gabon', 'chantal.bongo@marinefoundation.ga', '+241 07 44 55 66', 'Hub Central Côte d''Ivoire', 'active', '2026-05-01')
ON CONFLICT (id) DO NOTHING;

-- NGO REPORTS
INSERT INTO public.ngo_reports (id, member_id, member_name, member_role, title, content, date, region, status) VALUES
('report1', 'member2', 'Awa Diallo', 'agent', 'Visite de délimitation foncière et cadastre', 'La délimitation provisoire des terres de la coopérative de Logouata (3.5 hectares) a été menée à bien.', '2026-06-05', 'Gagnoa (Logouata)', 'reviewed'),
('report2', 'member1', 'Adama Traoré', 'moderator', 'Coordination distribution bicyclettes Bouaké', 'Nous avons coordonné la réception de 115 bicyclettes CFAE au secrétariat de Bouaké.', '2026-06-08', 'Bouaké (Gbébékro)', 'pending')
ON CONFLICT (id) DO NOTHING;

-- NGO TASKS
INSERT INTO public.ngo_tasks (id, assigned_to_id, assigned_to_name, title, description, region, due_date, status, urgency, created_date) VALUES
('task1', 'member2', 'Awa Diallo', 'Sondage microfinance FEFA', 'Vérifier la bonne distribution des microcrédits d''impact auprès des productrices de Gagnoa.', 'Gagnoa', '2026-06-25', 'in_progress', 'medium', '2026-06-10'),
('task2', 'member1', 'Adama Traoré', 'Valider le rapport d''ingénierie Waterotor', 'Vérifier les raccordements électriques de la turbine de Grand-Bassam.', 'Grand-Bassam', '2026-06-18', 'todo', 'high', '2026-06-10')
ON CONFLICT (id) DO NOTHING;

-- FIELD SURVEYS
INSERT INTO public.field_surveys (id, investigator_id, investigator_name, respondent_group, region, subject, opinion_text, satisfaction_level, date, location_coords) VALUES
('survey1', 'member2', 'Awa Diallo', 'Mères de familles littorales', 'Grand-Bassam', 'water_access', 'L''accès à l''eau salubre reste la priorité n°1 pour nos foyers.', 4, '2026-06-09', '5.2104, -3.7383'),
('survey2', 'member2', 'Awa Diallo', 'Association des Jeunes Filles de Koun-Fao', 'Bondoukou', 'school_bikes', 'Grâce aux vélos de la fondation, la scolarité de 35 filles a été sauvée cette année.', 5, '2026-06-11', '7.4819, -3.2504')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- TABLE: member_profiles (Profils Membres étendus)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.member_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.member_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read member_profiles" ON public.member_profiles;
CREATE POLICY "Public read member_profiles" ON public.member_profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write member_profiles" ON public.member_profiles;
CREATE POLICY "Auth write member_profiles" ON public.member_profiles FOR ALL USING (auth.role() = 'authenticated');

-- ============================================================
-- TABLE: member_cards (Cartes Membres officielles)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.member_cards (
  id TEXT PRIMARY KEY,
  card_number TEXT NOT NULL UNIQUE,
  member_id TEXT NOT NULL,
  member_name TEXT NOT NULL,
  member_role TEXT NOT NULL,
  photo_url TEXT,
  valid_from DATE DEFAULT CURRENT_DATE,
  valid_until DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  issued_date DATE DEFAULT CURRENT_DATE,
  issued_by TEXT DEFAULT 'Administration Centrale',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.member_cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read member_cards" ON public.member_cards;
CREATE POLICY "Public read member_cards" ON public.member_cards FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write member_cards" ON public.member_cards;
CREATE POLICY "Auth write member_cards" ON public.member_cards FOR ALL USING (auth.role() = 'authenticated');

-- SEED MEMBER CARDS
INSERT INTO public.member_cards (id, card_number, member_id, member_name, member_role, photo_url, valid_from, valid_until, status, issued_date, issued_by, notes) VALUES
('card1', 'MF-CARD-001', 'member1', 'Adama Traoré', 'moderator', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150', '2026-01-15', '2027-01-15', 'active', '2026-01-15', 'Administration Centrale', 'Carte de modérateur principal'),
('card2', 'MF-CARD-002', 'member2', 'Awa Diallo', 'agent', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150', '2026-03-22', '2027-03-22', 'active', '2026-03-22', 'Administration Centrale', 'Agent de liaison - Bouaké')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- TABLE: card_requests (Demandes de Cartes Membres)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.card_requests (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL,
  member_name TEXT NOT NULL,
  member_role TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  requested_date DATE DEFAULT CURRENT_DATE,
  processed_date DATE,
  processed_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.card_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read card_requests" ON public.card_requests;
CREATE POLICY "Public read card_requests" ON public.card_requests FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public insert card_requests" ON public.card_requests;
CREATE POLICY "Public insert card_requests" ON public.card_requests FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Auth write card_requests" ON public.card_requests;
CREATE POLICY "Auth write card_requests" ON public.card_requests FOR ALL USING (auth.role() = 'authenticated');

-- ============================================================
-- TABLE: qr_scan_logs (Journal des Scans & Partages de QR Code)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.qr_scan_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  card_id TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('scan', 'share', 'download_png')),
  user_agent TEXT,
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.qr_scan_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anonymous insert for qr_scan_logs" ON public.qr_scan_logs;
CREATE POLICY "Allow anonymous insert for qr_scan_logs" ON public.qr_scan_logs FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Auth read qr_scan_logs" ON public.qr_scan_logs;
CREATE POLICY "Auth read qr_scan_logs" ON public.qr_scan_logs FOR SELECT USING (auth.role() = 'authenticated');

-- ============================================================
-- RPC FUNCTION: verify_public_card
-- ============================================================
CREATE OR REPLACE FUNCTION public.verify_public_card(p_card_id TEXT)
RETURNS TABLE (
  id TEXT,
  card_number TEXT,
  member_name TEXT,
  member_role TEXT,
  photo_url TEXT,
  valid_from DATE,
  valid_until DATE,
  status TEXT,
  is_expired BOOLEAN,
  notes TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.qr_scan_logs (card_id, event_type) VALUES (p_card_id, 'scan');
  RETURN QUERY
  SELECT 
    mc.id, mc.card_number, mc.member_name, mc.member_role, mc.photo_url,
    mc.valid_from, mc.valid_until, mc.status,
    (mc.valid_until IS NOT NULL AND mc.valid_until < CURRENT_DATE) AS is_expired,
    mc.notes
  FROM public.member_cards mc
  WHERE mc.id = p_card_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_public_card(TEXT) TO anon, authenticated;
