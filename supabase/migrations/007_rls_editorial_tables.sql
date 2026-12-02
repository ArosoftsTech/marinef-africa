-- ============================================================
-- MIGRATION 007 : RLS SUR LES TABLES ÉDITORIALES (PHASE 1)
-- Marine Foundation Africa — Supabase PostgreSQL
-- ============================================================
-- Active Row Level Security sur les tables créées en migration 006 :
--   mission_axes, testimonials, charte_impact, pages_libres, settings, audit_log
--
-- Conventions (reprises de la migration 004) :
--   - Lecture publique : contenu vitrine publié uniquement
--   - Écriture : admin uniquement via public.is_admin()
--     (claim JWT 'admin' OU rôle members 'direction'/'president')
--   - L'API Express (service_role) passe outre le RLS — les écritures
--     admin transitent par elle avec validation Zod côté serveur.
-- ============================================================

-- ============================================================
-- 1. mission_axes — lecture publique des axes publiés
-- ============================================================
ALTER TABLE public.mission_axes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published axes" ON public.mission_axes;
CREATE POLICY "Public read published axes" ON public.mission_axes
  FOR SELECT USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "Admin insert axes" ON public.mission_axes;
CREATE POLICY "Admin insert axes" ON public.mission_axes
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin update axes" ON public.mission_axes;
CREATE POLICY "Admin update axes" ON public.mission_axes
  FOR UPDATE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin delete axes" ON public.mission_axes;
CREATE POLICY "Admin delete axes" ON public.mission_axes
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- 2. testimonials — lecture publique des témoignages publiés
-- ============================================================
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published testimonials" ON public.testimonials;
CREATE POLICY "Public read published testimonials" ON public.testimonials
  FOR SELECT USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "Admin insert testimonials" ON public.testimonials;
CREATE POLICY "Admin insert testimonials" ON public.testimonials
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin update testimonials" ON public.testimonials;
CREATE POLICY "Admin update testimonials" ON public.testimonials
  FOR UPDATE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin delete testimonials" ON public.testimonials;
CREATE POLICY "Admin delete testimonials" ON public.testimonials
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- 3. charte_impact — lecture publique des entrées actives
-- ============================================================
ALTER TABLE public.charte_impact ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active charte" ON public.charte_impact;
CREATE POLICY "Public read active charte" ON public.charte_impact
  FOR SELECT USING (actif = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin insert charte" ON public.charte_impact;
CREATE POLICY "Admin insert charte" ON public.charte_impact
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin update charte" ON public.charte_impact;
CREATE POLICY "Admin update charte" ON public.charte_impact
  FOR UPDATE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin delete charte" ON public.charte_impact;
CREATE POLICY "Admin delete charte" ON public.charte_impact
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- 4. pages_libres — lecture publique des pages actives
-- ============================================================
ALTER TABLE public.pages_libres ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active pages" ON public.pages_libres;
CREATE POLICY "Public read active pages" ON public.pages_libres
  FOR SELECT USING (actif = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin insert pages" ON public.pages_libres;
CREATE POLICY "Admin insert pages" ON public.pages_libres
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin update pages" ON public.pages_libres;
CREATE POLICY "Admin update pages" ON public.pages_libres
  FOR UPDATE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin delete pages" ON public.pages_libres;
CREATE POLICY "Admin delete pages" ON public.pages_libres
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- 5. settings — lecture publique (identité, contact, SEO),
--    écriture admin uniquement
-- ============================================================
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read settings" ON public.settings;
CREATE POLICY "Public read settings" ON public.settings
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin insert settings" ON public.settings;
CREATE POLICY "Admin insert settings" ON public.settings
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin update settings" ON public.settings;
CREATE POLICY "Admin update settings" ON public.settings
  FOR UPDATE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin delete settings" ON public.settings;
CREATE POLICY "Admin delete settings" ON public.settings
  FOR DELETE USING (public.is_admin());

-- La vue settings_view hérite des permissions de la table sous-jacente
GRANT SELECT ON public.settings_view TO anon, authenticated;

-- ============================================================
-- 6. audit_log — STRICTEMENT admin en lecture.
--    Aucune insertion client : l'API (service_role) seule écrit.
-- ============================================================
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin select audit_log" ON public.audit_log;
CREATE POLICY "Admin select audit_log" ON public.audit_log
  FOR SELECT USING (public.is_admin());

-- ============================================================
-- 7. GRANTS minimaux (l'API service_role passe toujours)
-- ============================================================
GRANT SELECT ON public.mission_axes TO anon, authenticated;
GRANT SELECT ON public.testimonials TO anon, authenticated;
GRANT SELECT ON public.charte_impact TO anon, authenticated;
GRANT SELECT ON public.pages_libres TO anon, authenticated;
GRANT SELECT ON public.settings TO anon, authenticated;

-- ============================================================
-- VÉRIFICATION
-- ============================================================
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('mission_axes', 'testimonials', 'charte_impact', 'pages_libres', 'settings', 'audit_log')
ORDER BY tablename, policyname;
