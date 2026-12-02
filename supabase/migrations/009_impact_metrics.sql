-- ============================================================
-- MIGRATION 009 : CHIFFRES CLÉS, INDICATEURS D'IMPACT & BARRES
-- Marine Foundation Africa — Supabase PostgreSQL
-- ============================================================
-- Rend éditables depuis la console admin :
--   1. impact_stats    — chiffres clés du bandeau d'accueil (HomeStatsBanner)
--   2. impact_metrics  — indicateurs d'impact animés (ImpactMetrics)
--   3. impact_progress — barres de progression "Suivi des financements" (HomeCharter)
--
-- Données initiales reprises À L'IDENTIQUE du code actuel.
-- Conventions RLS identiques à la migration 007 :
--   - Lecture publique : lignes actives uniquement
--   - Écriture : admin uniquement via public.is_admin()
-- ============================================================

-- ============================================================
-- 1. TABLE : public.impact_stats — chiffres clés du bandeau
-- ============================================================

CREATE TABLE IF NOT EXISTS public.impact_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  value TEXT NOT NULL,            -- valeur affichée (ex: "8 000+")
  label_fr TEXT NOT NULL,
  label_en TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Users', -- nom de composant lucide-react
  sort_order INTEGER DEFAULT 0,
  actif BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_impact_stats_sort ON public.impact_stats (sort_order);
CREATE INDEX IF NOT EXISTS idx_impact_stats_actif ON public.impact_stats (actif);

CREATE OR REPLACE FUNCTION public.set_impact_stats_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_impact_stats_updated_at ON public.impact_stats;
CREATE TRIGGER trg_impact_stats_updated_at
  BEFORE UPDATE ON public.impact_stats
  FOR EACH ROW EXECUTE FUNCTION public.set_impact_stats_updated_at();

-- Chiffres clés initiaux (repris à l'identique de HomeStatsBanner.tsx)
INSERT INTO public.impact_stats (value, label_fr, label_en, icon, sort_order, actif)
VALUES
  ('8 000+', 'Bénéficiaires directs', 'Direct beneficiaries', 'Users', 1, true),
  ('128', 'Communautés accompagnées', 'Communities supported', 'Globe', 2, true),
  ('5', 'Axes d’action', 'Action areas', 'Compass', 3, true),
  ('3', 'Projets d’urgence actifs', 'Active emergency projects', 'Activity', 4, true)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 2. TABLE : public.impact_metrics — indicateurs animés (count-up)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.impact_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  label_fr TEXT NOT NULL,
  label_en TEXT NOT NULL,
  target_value INTEGER NOT NULL,  -- valeur finale de l'animation
  suffix TEXT DEFAULT '',         -- suffixe affiché (ex: "+")
  icon TEXT NOT NULL DEFAULT 'Users',
  description_fr TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  actif BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_impact_metrics_sort ON public.impact_metrics (sort_order);
CREATE INDEX IF NOT EXISTS idx_impact_metrics_actif ON public.impact_metrics (actif);

CREATE OR REPLACE FUNCTION public.set_impact_metrics_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_impact_metrics_updated_at ON public.impact_metrics;
CREATE TRIGGER trg_impact_metrics_updated_at
  BEFORE UPDATE ON public.impact_metrics
  FOR EACH ROW EXECUTE FUNCTION public.set_impact_metrics_updated_at();

-- Indicateurs initiaux (repris à l'identique de ImpactMetrics.tsx)
INSERT INTO public.impact_metrics (label_fr, label_en, target_value, suffix, icon, description_fr, description_en, sort_order, actif)
VALUES
  ('Femmes autonomes', 'Empowered women', 4250, '+', 'Users',
   'Mères de famille et micro-entrepreneuses financées et formées via la coopérative FCT et la Marine Bank of Development.',
   'Mothers and micro-entrepreneurs financed and trained via the FCT cooperative and the Marine Bank of Development.', 1, true),

  ('Projets terrain finalisés', 'Completed field projects', 32, '', 'CheckSquare',
   'Aménagements d’habitats d’urgence, adduction d’eau salubre, installations solaires et cliniques mobiles gratuites achevés.',
   'Emergency housing developments, clean water supply, solar installations and free mobile clinics completed.', 2, true),

  ('Communautés impactées', 'Communities impacted', 128, '', 'Target',
   'Localités littorales d’Abidjan et villages coopératifs de brousse en Côte d’Ivoire rattachés au réseau d’excellence.',
   'Coastal localities of Abidjan and cooperative villages in Côte d’Ivoire attached to the excellence network.', 3, true),

  ('Bourses de scolarité octroyées', 'Scholarships granted', 980, '+', 'GraduationCap',
   'Parcours et manuels du collège au master financés intégralement par notre Comité de Solidarité Académique CFAE.',
   'Academic paths and textbooks from middle school to master''s fully funded by our CFAE Academic Solidarity Committee.', 4, true)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 3. TABLE : public.impact_progress — barres "Suivi des financements"
-- ============================================================

CREATE TABLE IF NOT EXISTS public.impact_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  label_fr TEXT NOT NULL,
  label_en TEXT NOT NULL,
  pct INTEGER NOT NULL CHECK (pct >= 0 AND pct <= 100), -- pourcentage d'objectifs atteints
  dark BOOLEAN DEFAULT false,     -- variante de couleur de la barre (bg-[#1A4A6B])
  sort_order INTEGER DEFAULT 0,
  actif BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_impact_progress_sort ON public.impact_progress (sort_order);
CREATE INDEX IF NOT EXISTS idx_impact_progress_actif ON public.impact_progress (actif);

CREATE OR REPLACE FUNCTION public.set_impact_progress_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_impact_progress_updated_at ON public.impact_progress;
CREATE TRIGGER trg_impact_progress_updated_at
  BEFORE UPDATE ON public.impact_progress
  FOR EACH ROW EXECUTE FUNCTION public.set_impact_progress_updated_at();

-- Barres initiales (reprises à l'identique de HomeCharter.tsx)
INSERT INTO public.impact_progress (label_fr, label_en, pct, dark, sort_order, actif)
VALUES
  ('Scolarisation des filles (bourses, équipements, manuels)', 'Girls schooling (scholarships, equipment, textbooks)', 85, false, 1, true),
  ('Microcrédits de démarrage MBD', 'MBD start-up microloans', 72, false, 2, true),
  ('Sécurisation de la souveraineté foncière rurale (FCT)', 'Securing rural land tenure sovereignty (FCT)', 45, true, 3, true)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 4. RLS — lecture publique (actives), écriture admin
-- ============================================================

ALTER TABLE public.impact_stats ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read active impact_stats" ON public.impact_stats;
CREATE POLICY "Public read active impact_stats" ON public.impact_stats
  FOR SELECT USING (actif = true OR public.is_admin());
DROP POLICY IF EXISTS "Admin insert impact_stats" ON public.impact_stats;
CREATE POLICY "Admin insert impact_stats" ON public.impact_stats
  FOR INSERT WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Admin update impact_stats" ON public.impact_stats;
CREATE POLICY "Admin update impact_stats" ON public.impact_stats
  FOR UPDATE USING (public.is_admin());
DROP POLICY IF EXISTS "Admin delete impact_stats" ON public.impact_stats;
CREATE POLICY "Admin delete impact_stats" ON public.impact_stats
  FOR DELETE USING (public.is_admin());

ALTER TABLE public.impact_metrics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read active impact_metrics" ON public.impact_metrics;
CREATE POLICY "Public read active impact_metrics" ON public.impact_metrics
  FOR SELECT USING (actif = true OR public.is_admin());
DROP POLICY IF EXISTS "Admin insert impact_metrics" ON public.impact_metrics;
CREATE POLICY "Admin insert impact_metrics" ON public.impact_metrics
  FOR INSERT WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Admin update impact_metrics" ON public.impact_metrics;
CREATE POLICY "Admin update impact_metrics" ON public.impact_metrics
  FOR UPDATE USING (public.is_admin());
DROP POLICY IF EXISTS "Admin delete impact_metrics" ON public.impact_metrics;
CREATE POLICY "Admin delete impact_metrics" ON public.impact_metrics
  FOR DELETE USING (public.is_admin());

ALTER TABLE public.impact_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read active impact_progress" ON public.impact_progress;
CREATE POLICY "Public read active impact_progress" ON public.impact_progress
  FOR SELECT USING (actif = true OR public.is_admin());
DROP POLICY IF EXISTS "Admin insert impact_progress" ON public.impact_progress;
CREATE POLICY "Admin insert impact_progress" ON public.impact_progress
  FOR INSERT WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Admin update impact_progress" ON public.impact_progress;
CREATE POLICY "Admin update impact_progress" ON public.impact_progress
  FOR UPDATE USING (public.is_admin());
DROP POLICY IF EXISTS "Admin delete impact_progress" ON public.impact_progress;
CREATE POLICY "Admin delete impact_progress" ON public.impact_progress
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- 5. GRANTS minimaux (l'API service_role passe toujours)
-- ============================================================
GRANT SELECT ON public.impact_stats TO anon, authenticated;
GRANT SELECT ON public.impact_metrics TO anon, authenticated;
GRANT SELECT ON public.impact_progress TO anon, authenticated;

-- ============================================================
-- VÉRIFICATION
-- ============================================================
SELECT 'Migration 009 — Chiffres clés, indicateurs d''impact et barres de progression appliquée avec succès ✓' AS status;
