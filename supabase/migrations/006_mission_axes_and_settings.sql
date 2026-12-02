-- ============================================================
-- MIGRATION 006 : AXES D'ACTION, SETTINGS & FONDATIONS ADMIN
-- Marine Foundation Africa — Supabase PostgreSQL
-- ============================================================

-- ============================================================
-- 1. TABLE : public.mission_axes
-- Les 5 axes d'action de la fondation (modifiables depuis l'admin)
-- ============================================================

DO $$ BEGIN
  CREATE TYPE public.axe_category AS ENUM (
    'hebergement',
    'soigner',
    'instruire',
    'entreprendre',
    'preserver'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.axe_status AS ENUM (
    'draft',
    'published',
    'archived'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.mission_axes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category public.axe_category NOT NULL,
  title_fr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_fr TEXT,
  description_en TEXT,
  icon TEXT NOT NULL, -- icône lucide-react nom (ex: "Shield", "HeartPulse")
  sort_order INTEGER DEFAULT 0,
  status public.axe_status DEFAULT 'published',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour le tri et le filtrage
CREATE INDEX IF NOT EXISTS idx_mission_axes_category ON public.mission_axes (category);
CREATE INDEX IF NOT EXISTS idx_mission_axes_sort ON public.mission_axes (sort_order);
CREATE INDEX IF NOT EXISTS idx_mission_axes_status ON public.mission_axes (status);

-- Trigger de mise à jour automatique du timestamp
CREATE OR REPLACE FUNCTION public.set_mission_axes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_mission_axes_updated_at ON public.mission_axes;
CREATE TRIGGER trg_mission_axes_updated_at
  BEFORE UPDATE ON public.mission_axes
  FOR EACH ROW EXECUTE FUNCTION public.set_mission_axes_updated_at();

-- Insertion des 5 axes initiaux (repris à l'identique du code actuel)
INSERT INTO public.mission_axes (category, title_fr, title_en, description_fr, description_en, icon, sort_order, status)
VALUES
  ('hebergement', 'Héberger', 'Housing', 'Construire des structures d''accueil dignes et intégrées. À travers Sea of Dreams, nous offrons un abri sécurisé aux communautés côtières.', 'Build dignified and integrated accommodation structures. Through Sea of Dreams, we secure shelter for coastal communities.', 'Shield', 1, 'published'),
  ('soigner', 'Soigner', 'Heal', 'Apporter la médecine d''urgence au cœur des terroirs grâce aux caravanes gratuites de la Health Development Agency (HDA).', 'Bring emergency medicine to the heart of rural areas through the free caravans of the Health Development Agency (HDA).', 'HeartPulse', 2, 'published'),
  ('instruire', 'Instruire', 'Educate', 'Faire émerger l''excellence africaine grâce aux bourses CFAE et aux formations en biotechnologies marines de Global University.', 'Make African excellence emerge through CFAE scholarships and marine biotechnology training from Global University.', 'GraduationCap', 3, 'published'),
  ('entreprendre', 'Entreprendre', 'Entrepreneur', 'Promouvoir l''entrepreneuriat féminin grâce aux microcrédits solidaires FEFA et au mentorat des coopératives de pêche.', 'Promote women entrepreneurship through solidary FEFA microcredits and mentorship of fishing cooperatives.', 'TrendingUp', 4, 'published'),
  ('preserver', 'Préserver', 'Preserve', 'Garantir la souveraineté écologique : protection des mangroves, électrification solaire et conservation de la biodiversité marine.', 'Guarantee ecological sovereignty: mangrove protection, solar electrification and marine biodiversity conservation.', 'Leaf', 5, 'published')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 2. TABLE : public.pages_libres
-- Pages statiques modifiables (About, Mentions légales, Charte, etc.)
-- ============================================================

DO $$ BEGIN
  CREATE TYPE public.page_type AS ENUM (
    'about',
    'legal',
    'privacy',
    'contact',
    'other'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.pages_libres (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_type public.page_type NOT NULL UNIQUE,
  title_fr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  slug_fr TEXT NOT NULL, -- URL slug en français (ex: /a-propos)
  slug_en TEXT NOT NULL, -- URL slug en anglais (ex: /about)
  contenu_html_fr TEXT DEFAULT '', -- Contenu HTML riche
  contenu_html_en TEXT DEFAULT '', -- Contenu HTML riche en anglais
  actif BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  meta_title_fr TEXT,
  meta_description_fr TEXT,
  meta_title_en TEXT,
  meta_description_en TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les recherches par type et slug
CREATE INDEX IF NOT EXISTS idx_pages_libres_type ON public.pages_libres (page_type);
CREATE INDEX IF NOT EXISTS idx_pages_libres_slug_fr ON public.pages_libres (slug_fr);
CREATE INDEX IF NOT EXISTS idx_pages_libres_slug_en ON public.pages_libres (slug_en);
CREATE INDEX IF NOT EXISTS idx_pages_libres_actif ON public.pages_libres (actif);

-- Trigger de mise à jour automatique du timestamp
CREATE OR REPLACE FUNCTION public.set_pages_libres_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_pages_libres_updated_at ON public.pages_libres;
CREATE TRIGGER trg_pages_libres_updated_at
  BEFORE UPDATE ON public.pages_libres
  FOR EACH ROW EXECUTE FUNCTION public.set_pages_libres_updated_at();

-- Insertion des pages de base (repris à l'identique du site actuel)
INSERT INTO public.pages_libres (page_type, title_fr, title_en, slug_fr, slug_en, contenu_html_fr, contenu_html_en, actif, sort_order)
VALUES
  ('about', 'À propos de Marine Foundation Africa', 'About Marine Foundation Africa',
   '/a-propos', '/about',
   '<p>Marine Foundation Africa agit pour la souveraineté africaine via cinq axes : santé, éducation, entrepreneuriat féminin et écologie côtière. Depuis notre siège à Cocody, Abidjan, nous unissons finance éthique, technologies marines et élévation sociale.</p>',
   '<p>Marine Foundation Africa works for African sovereignty through five axes: health, education, women entrepreneurship and coastal ecology. From our headquarters in Cocody, Abidjan, we unite ethical finance, marine technologies and social elevation.</p>',
   true, 1),

  ('legal', 'Mentions légales', 'Legal Notice',
   '/mentions-légales', '/legal',
   '<p>Les présentes mentions légales régissent l''utilisation du site Marine Foundation Africa. La fondation est enregistrée en Côte d''Ivoire sous le numéro...</p>',
   '<p>The present legal terms govern the use of the Marine Foundation Africa website. The foundation is registered in Côte d''Ivoire under number...</p>',
   true, 2),

  ('privacy', 'Charte de confidentialité', 'Privacy Policy',
   '/charte-de-confidentialité', '/privacy',
   '<p>La présente charte de confidentialité décrit la façon dont Marine Foundation Africa collecte, utilise et protège vos données personnelles.</p>',
   '<p>The present privacy charter describes how Marine Foundation Africa collects, uses and protects your personal data.</p>',
   true, 3),

  ('contact', 'Contact', 'Contact',
   '/contact', '/contact',
   '<p>Vous pouvez nous joindre par email à contact@marinefoundation.org ou par téléphone au +225 22 23 24 25.</p>',
   '<p>You can reach us at contact@marinefoundation.org or by phone at +225 22 23 24 25.</p>',
   true, 4)
ON CONFLICT (page_type) DO NOTHING;

-- ============================================================
-- 3. TABLE : public.testimonials
-- Témoignages modifiables depuis l'administration
-- ============================================================

DO $$ BEGIN
  CREATE TYPE public.testimonial_status AS ENUM (
    'draft',
    'published',
    'archived'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_fr TEXT NOT NULL,
  quote_en TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT,
  photo_url TEXT,
  sort_order INTEGER DEFAULT 0,
  status public.testimonial_status DEFAULT 'published',
  actif BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger de mise à jour automatique du timestamp
CREATE OR REPLACE FUNCTION public.set_testimonials_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_testimonials_updated_at ON public.testimonials;
CREATE TRIGGER trg_testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.set_testimonials_updated_at();

-- Insertion des 5 témoignages initiaux (repris à l'identique du code actuel)
INSERT INTO public.testimonials (quote_fr, quote_en, name, role, photo_url, sort_order, status, actif)
VALUES
  ('Grâce à l''appui financier de la Marine Bank of Development (MBD) et des conseils fonciers de la fondation, notre coopérative maraîchère de Bouaké produit désormais trois fois plus. Les femmes ont enfin une voix reconnue au village.',
   'Thanks to the financial support of the Marine Bank of Development (MBD) and the foundation''s land advice, our market garden cooperative in Bouaké now produces three times as much. Women finally have a recognized voice in the village.',
   'Awa Sangaré', 'Présidente Co-op Maraîchère d''Anono, Bénéficiaire FCT',
   'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=300', 1, 'published', true),

  ('Ma fille cadette Amélie a reçu une bourse scolaire d''excellence de la fondation qui couvre l''entièreté de ses manuels scolaires et frais d''inscription au collège de Daloa. Elle rentre à la maison fière avec sa bicyclette d''élève.',
   'My youngest daughter Amélie received an excellence scholarship from the foundation covering all her school textbooks and college registration fees in Daloa. She returns home proud with her student bicycle.',
   'Koffi François-Xavier', 'Planteur de cacao, Père de 4 filles, Bénéficiaire CFAE',
   'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300', 2, 'published', true),

  ('Nous devions marcher plus de six kilomètres pour accéder au premier dispensation médical. La caravane mobile de la Health Development Agency vient désormais vacciner et dépister nos nourrissons au centre du village toutes les deux semaines.',
   'We had to walk more than six kilometers to access the first medical dispensary. The Health Development Agency mobile caravan now vaccinates and screens our infants at the village center every two weeks.',
   'Mariam Diallo', 'Jeune mère de famille à Gagnoa, Bénéficiaire HDA',
   'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=300', 3, 'published', true),

  ('Le projet FEFA (Femmes Entrepreneuses Francophones d''Afrique) m''a permis d''acquérir de nouvelles machines de transformation agro-alimentaire à Yamoussoukro, créant 14 emplois directs pour les femmes de notre terroir.',
   'The FEFA (Women Entrepreneurs of Africa) project has allowed me to acquire new agro-processing machines in Yamoussoukro, creating 14 direct jobs for women in our community.',
   'Fatoumata Koné', 'CEO de Savane Bio & Trésorière FEFA, Yamoussoukro',
   'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300', 4, 'published', true),

  ('Le Sea Campus Universal d''Abidjan m''a formé en droit des mers et océanographie opérationnelle. Aujourd''hui, je contribue à l''analyse de notre souveraineté littorale et la préservation de notre littoral.',
   'The Sea Campus Universal in Abidjan trained me in maritime law and operational oceanography. Today, I contribute to the analysis of our maritime sovereignty and the preservation of our coastline.',
   'Dr. Salimata Touré', 'Diplômée Sea Campus, Chercheuse & Consultante d''État',
   'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&q=80&w=300', 5, 'published', true)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 4. TABLE : public.charte_impact
-- Charte d''impact et besoins de financement
-- ============================================================

CREATE TABLE IF NOT EXISTS public.charte_impact (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_fr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_fr TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  besoin_financement TEXT, -- Montant en EUR ou description
  sort_order INTEGER DEFAULT 0,
  actif BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger de mise à jour automatique du timestamp
CREATE OR REPLACE FUNCTION public.set_charte_impact_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_charte_impact_updated_at ON public.charte_impact;
CREATE TRIGGER trg_charte_impact_updated_at
  BEFORE UPDATE ON public.charte_impact
  FOR EACH ROW EXECUTE FUNCTION public.set_charte_impact_updated_at();

-- Insertion de la charte initiale (reprise du HomeCharter.tsx)
INSERT INTO public.charte_impact (title_fr, title_en, description_fr, description_en, besoin_financement, sort_order, actif)
VALUES
  ('Équité certifiée', 'Certified Equity',
   'Chaque programme implique la parité de gestion. 100% des fonds MBD de coopératives sont rattachés directement à des femmes.',
   'Every program involves management parity. 100% of MBD cooperative funds are directly allocated to women.',
   NULL, 1, true),

  ('Zéro déchet & zéro épargne stérile',
   'Zero Waste & Zero Idle Savings',
   'Les excédents de change sont investis à 100% dans des bourses d''études scientifiques urgentes.',
   'Exchange surpluses are 100% invested in urgent science scholarships.',
   NULL, 2, true),

  ('Audit décentralisé',
   'Decentralized Audit',
   'Publication biannuelle des registres et de la feuille de route opérationnelle visée par le secrétariat général d''Abidjan.',
   'Bi-annual publication of registers and operational roadmap approved by the Abidjan secretariat.',
   NULL, 3, true)

ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 5. TABLE : public.audit_log
-- Journal d''audit de toutes les modifications admin
-- ============================================================

CREATE TABLE IF NOT EXISTS public.audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_name TEXT NOT NULL, -- Nom de la table modifiée
  record_id TEXT NOT NULL, -- ID de l'enregistrement modifié (texte : UUID ou id applicatif)
  action TEXT NOT NULL, -- 'UPSERT', 'DELETE', 'MEDIA_UPLOAD', 'MEDIA_UPDATE', 'MEDIA_DELETE'
  old_values JSONB DEFAULT '{}'::jsonb, -- Anciennes valeurs (pour UPDATE/DELETE)
  new_values JSONB DEFAULT '{}'::jsonb, -- Nouvelles valeurs
  edited_by TEXT, -- Email de l'admin qui a modifié (NULL = système/service_role)
  edited_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address INET, -- Adresse IP de la modification (optionnel)
  user_agent TEXT -- User-agent du navigateur (optionnel)
);

-- Index pour les requêtes de audit
CREATE INDEX IF NOT EXISTS idx_audit_log_table ON public.audit_log (table_name);
CREATE INDEX IF NOT EXISTS idx_audit_log_edited_at ON public.audit_log (edited_at);
CREATE INDEX IF NOT EXISTS idx_audit_log_edited_by ON public.audit_log (edited_by);

-- ============================================================
-- 6. TABLE : public.settings
-- Identité, coordonnées, réseaux sociaux, SEO par défaut
-- ============================================================

CREATE TABLE IF NOT EXISTS public.settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  -- Identité de la fondation
  nom_fr TEXT DEFAULT 'Marine Foundation Africa',
  nom_en TEXT DEFAULT 'Marine Foundation Africa',
  slogan_fr TEXT DEFAULT 'Souveraineté africaine via l''impact concret',
  slogan_en TEXT DEFAULT 'African Sovereignty Through Concrete Impact',
  logo_url TEXT, -- URL du logo (public Supabase storage)
  logo_light_url TEXT, -- Logo mode clair (optionnel)
  logo_dark_url TEXT, -- Logo mode sombre (optionnel)
  favicon_url TEXT, -- URL du favicon

  -- Coordonnées
  adresse_fr TEXT,
  adresse_en TEXT,
  telephone_fr TEXT DEFAULT '+225 22 23 24 25',
  telephone_en TEXT DEFAULT '+225 22 23 24 25',
  email_fr TEXT DEFAULT 'contact@marinefoundation.org',
  email_en TEXT DEFAULT 'contact@marinefoundation.org',
  horaires_fr TEXT,
  horaires_en TEXT,

  -- Réseaux sociaux
  reseaux_sociaux JSONB DEFAULT '{"twitter":"","facebook":"","linkedin":"","instagram":"","youtube":""}'::jsonb,

  -- SEO par défaut
  seo_title_fr TEXT DEFAULT 'Marine Foundation Africa - Souveraineté africaine',
  seo_title_en TEXT DEFAULT 'Marine Foundation Africa - African Sovereignty',
  seo_description_fr TEXT DEFAULT 'Marine Foundation Africa agit pour la souveraineté africaine via cinq axes : santé, éducation, entrepreneuriat féminin et écologie côtière.',
  seo_description_en TEXT DEFAULT 'Marine Foundation Africa works for African sovereignty through five axes: health, education, women entrepreneurship and coastal ecology.',
  seo_image_url TEXT, -- URL image partagée (Open Graph)

  -- Paramètres divers
  mode_maintenance BOOLEAN DEFAULT false,
  bandeau_annonce TEXT DEFAULT '', -- Texte du bandeau d'annonce
  bandeau_actif BOOLEAN DEFAULT false,
  dates_bandeau_debut TIMESTAMPTZ,
  dates_bandeau_fin TIMESTAMPTZ,

  -- Métadonnées de suivi
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Il ne peut y avoir qu'une seule ligne de settings
ALTER TABLE public.settings ADD CONSTRAINT single_settings CHECK (id = '00000000-0000-0000-0000-000000000001');

-- Trigger de mise à jour automatique du timestamp
CREATE OR REPLACE FUNCTION public.set_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_settings_updated_at ON public.settings;
CREATE TRIGGER trg_settings_updated_at
  BEFORE UPDATE ON public.settings
  FOR EACH ROW EXECUTE FUNCTION public.set_settings_updated_at();

-- Insertion des settings initiaux (repris du code actuel)
INSERT INTO public.settings (id, nom_fr, nom_en, slogan_fr, slogan_en, telephone_fr, telephone_en, email_fr, email_en, seo_title_fr, seo_title_en, seo_description_fr, seo_description_en)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'Marine Foundation Africa', 'Marine Foundation Africa',
   'Souveraineté africaine via l''impact concret', 'African Sovereignty Through Concrete Impact',
   '+225 22 23 24 25', '+225 22 23 24 25',
   'contact@marinefoundation.org', 'contact@marinefoundation.org',
   'Marine Foundation Africa - Souveraineté africaine',
   'Marine Foundation Africa - African Sovereignty',
   'Marine Foundation Africa agit pour la souveraineté africaine via cinq axes : santé, éducation, entrepreneuriat féminin et écologie côtière.',
   'Marine Foundation Africa works for African sovereignty through five axes: health, education, women entrepreneurship and coastal ecology.')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 7. FONCTION ADMIN
-- NOTE : la vérification des droits admin est assurée par la fonction
-- existante public.is_admin() (migration 004) — claim JWT 'admin' OU
-- rôle members ('direction' | 'president'). Aucune fonction dupliquée.
-- ============================================================

-- ============================================================
-- 8. VUE : public.settings_view
-- Vue simplifiée pour le frontend (sans champs sensibles)
-- ============================================================

CREATE OR REPLACE VIEW public.settings_view AS
SELECT
  id,
  nom_fr, nom_en,
  slogan_fr, slogan_en,
  logo_url,
  telephone_fr, telephone_en,
  email_fr, email_en,
  seo_title_fr, seo_title_en,
  seo_description_fr, seo_description_en,
  seo_image_url,
  mode_maintenance,
  bandeau_annonce,
  bandeau_actif,
  reseaux_sociaux
FROM public.settings;

-- ============================================================
-- RÉSULTAT
-- ============================================================
SELECT 'Migration 006 — Axes, Settings, Testimonials, Charter & Audit Log appliquée avec succès ✓' AS status;