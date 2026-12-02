-- ============================================================
-- MIGRATION 023 : VERROUILLAGE RLS ET STORAGE
-- Marine Foundation Africa — Supabase PostgreSQL
-- ============================================================
-- Audit du 27/11/2026 : la base de production contenait encore
-- les politiques permissives de l'initialisation d'origine,
-- absentes des migrations 001–022 :
--
--   * écritures anonymes (INSERT/UPDATE/DELETE) sur 15 tables
--     de contenu : projects, partners, blog_posts, hero_slides,
--     campaign_stats, africa_countries, country_leaders,
--     governance_council, ngo_reports, ngo_tasks, reports,
--     timeline_events, field_surveys, organigram_members,
--     hero_banners ;
--   * insertion anonyme libre dans donations (statistiques
--     publiques falsifiables) ;
--   * lecture publique de données personnelles
--     (card_requests, country_leaders, field_surveys,
--      ngo_reports, ngo_tasks) ;
--   * upload / remplacement / suppression publics dans le
--     bucket Storage « medias » ;
--   * anon_insert_pending sur members ne contrôlait que le
--     statut, pas le rôle ni les champs sensibles.
--
-- Principe de cette migration :
--   * lecture publique conservée pour le contenu vitrine ;
--   * écritures réservées aux administrateurs (public.is_admin()) ;
--   * l'API Express utilise service_role et n'est pas concernée ;
--   * les inserts publics légitimes sont conservés : contact,
--     newsletter, join_requests, card_requests, blog_comments,
--     qr_scan_logs et membres en attente.
--
-- Sauvegarde avant application :
--   backup.rls_policies_20261127
--   backup.table_grants_20261127
-- ============================================================

BEGIN;

-- ============================================================
-- 1. DONATIONS — service_role uniquement en écriture,
--    lecture réservée aux administrateurs.
-- ============================================================
DROP POLICY IF EXISTS "anon_insert_donations" ON public.donations;
DROP POLICY IF EXISTS "Auth manage donations" ON public.donations;
DROP POLICY IF EXISTS "auth_select_donations" ON public.donations;
DROP POLICY IF EXISTS "Admin manage donations" ON public.donations;
DROP POLICY IF EXISTS "Admin select donations" ON public.donations;

CREATE POLICY "Admin manage donations" ON public.donations
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin select donations" ON public.donations
  FOR SELECT TO authenticated
  USING (public.is_admin());

REVOKE INSERT, UPDATE, DELETE ON public.donations FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.donations FROM authenticated;

-- ============================================================
-- 2. TABLES DE CONTENU — écritures admin uniquement.
--    Les politiques SELECT publiques existantes sont conservées.
-- ============================================================
DO $$
DECLARE
  t text;
  p record;
  content_tables text[] := ARRAY[
    'africa_countries',
    'blog_posts',
    'campaign_stats',
    'country_leaders',
    'field_surveys',
    'governance_council',
    'hero_banners',
    'hero_slides',
    'ngo_reports',
    'ngo_tasks',
    'organigram_members',
    'partners',
    'projects',
    'reports',
    'timeline_events'
  ];
BEGIN
  FOREACH t IN ARRAY content_tables LOOP
    FOR p IN
      SELECT policyname
      FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename = t
        AND cmd IN ('INSERT', 'UPDATE', 'DELETE', 'ALL')
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', p.policyname, t);
    END LOOP;

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())',
      'Admin manage ' || t,
      t
    );
  END LOOP;
END
$$;

-- ============================================================
-- 3. DONNÉES PERSONNELLES — lecture admin uniquement.
-- ============================================================
-- card_requests : contient l'identité des demandeurs.
DROP POLICY IF EXISTS "Public read card_requests" ON public.card_requests;
DROP POLICY IF EXISTS "Admin read card_requests" ON public.card_requests;
CREATE POLICY "Admin read card_requests" ON public.card_requests
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Auth update card_requests" ON public.card_requests;
DROP POLICY IF EXISTS "Auth delete card_requests" ON public.card_requests;
CREATE POLICY "Admin update card_requests" ON public.card_requests
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete card_requests" ON public.card_requests
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- country_leaders : contient e-mail et téléphone.
DROP POLICY IF EXISTS "Auth read country_leaders" ON public.country_leaders;
DROP POLICY IF EXISTS "anon_select_country_leaders" ON public.country_leaders;
DROP POLICY IF EXISTS "Admin read country_leaders" ON public.country_leaders;
CREATE POLICY "Admin read country_leaders" ON public.country_leaders
  FOR SELECT TO authenticated
  USING (public.is_admin());

-- field_surveys : opinions et coordonnées de terrain.
DROP POLICY IF EXISTS "Auth read field_surveys" ON public.field_surveys;
DROP POLICY IF EXISTS "auth_select_field_surveys" ON public.field_surveys;
DROP POLICY IF EXISTS "Admin read field_surveys" ON public.field_surveys;
CREATE POLICY "Admin read field_surveys" ON public.field_surveys
  FOR SELECT TO authenticated
  USING (public.is_admin());

-- ngo_reports / ngo_tasks : données internes de l'ONG.
DROP POLICY IF EXISTS "Auth read ngo_reports" ON public.ngo_reports;
DROP POLICY IF EXISTS "auth_select_ngo_reports" ON public.ngo_reports;
DROP POLICY IF EXISTS "Admin read ngo_reports" ON public.ngo_reports;
CREATE POLICY "Admin read ngo_reports" ON public.ngo_reports
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Auth read ngo_tasks" ON public.ngo_tasks;
DROP POLICY IF EXISTS "auth_select_ngo_tasks" ON public.ngo_tasks;
DROP POLICY IF EXISTS "Admin read ngo_tasks" ON public.ngo_tasks;
CREATE POLICY "Admin read ngo_tasks" ON public.ngo_tasks
  FOR SELECT TO authenticated
  USING (public.is_admin());

-- ============================================================
-- 4. COMMENTAIRES — insertion et lecture publiques conservées,
--    suppression réservée aux administrateurs.
-- ============================================================
DROP POLICY IF EXISTS "Auth delete blog_comments" ON public.blog_comments;
DROP POLICY IF EXISTS "Admin delete blog_comments" ON public.blog_comments;
CREATE POLICY "Admin delete blog_comments" ON public.blog_comments
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- ============================================================
-- 5. MEMBRES — inscription publique strictement encadrée.
-- ============================================================
DROP POLICY IF EXISTS "anon_insert_pending" ON public.members;
CREATE POLICY "anon_insert_pending" ON public.members
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'en_attente'
    AND role = 'membre_ong'
    AND auth_user_id IS NULL
    AND qr_token IS NULL
    AND member_card_number IS NULL
  );

DROP POLICY IF EXISTS "member_self_update" ON public.members;
CREATE POLICY "member_self_update" ON public.members
  FOR UPDATE TO authenticated
  USING (auth.uid() = auth_user_id)
  WITH CHECK (auth.uid() = auth_user_id);

-- ============================================================
-- 6. STORAGE — fin des écritures publiques sur le bucket medias.
--    Lecture publique conservée (bucket public = true).
-- ============================================================
DROP POLICY IF EXISTS "Public upload medias" ON storage.objects;
DROP POLICY IF EXISTS "Public update medias" ON storage.objects;
DROP POLICY IF EXISTS "Public delete medias" ON storage.objects;
DROP POLICY IF EXISTS "Auth upload medias" ON storage.objects;
DROP POLICY IF EXISTS "Auth update medias" ON storage.objects;
DROP POLICY IF EXISTS "Auth delete medias" ON storage.objects;
DROP POLICY IF EXISTS "Admin upload medias" ON storage.objects;
DROP POLICY IF EXISTS "Admin update medias" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete medias" ON storage.objects;

CREATE POLICY "Admin upload medias" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'medias' AND public.is_admin());

CREATE POLICY "Admin update medias" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'medias' AND public.is_admin())
  WITH CHECK (bucket_id = 'medias' AND public.is_admin());

CREATE POLICY "Admin delete medias" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'medias' AND public.is_admin());

-- ============================================================
-- 7. DÉFENSE EN PROFONDEUR — retrait des GRANT d'écriture anon.
--    Les inserts publics légitimes sont explicitement conservés.
-- ============================================================
DO $$
DECLARE
  t text;
  public_insert_tables text[] := ARRAY[
    'contact_messages',
    'newsletter_subscribers',
    'join_requests',
    'card_requests',
    'blog_comments',
    'qr_scan_logs',
    'members'
  ];
BEGIN
  FOR t IN
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
  LOOP
    IF t = ANY (public_insert_tables) THEN
      EXECUTE format('REVOKE UPDATE, DELETE ON public.%I FROM anon', t);
    ELSE
      EXECUTE format('REVOKE INSERT, UPDATE, DELETE ON public.%I FROM anon', t);
    END IF;
  END LOOP;
END
$$;

-- ============================================================
-- 8. VÉRIFICATION
-- ============================================================
SELECT tablename, policyname, cmd, roles::text
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'donations', 'projects', 'partners', 'blog_posts', 'hero_slides',
    'campaign_stats', 'africa_countries', 'country_leaders',
    'governance_council', 'ngo_reports', 'ngo_tasks', 'reports',
    'timeline_events', 'field_surveys', 'organigram_members',
    'hero_banners', 'card_requests', 'blog_comments', 'members'
  )
ORDER BY tablename, policyname;

COMMIT;
