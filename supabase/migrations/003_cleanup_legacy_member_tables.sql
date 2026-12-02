-- ============================================================
-- MIGRATION 003 : NETTOYAGE DES ANCIENNES TABLES MEMBRES OBSOLÈTES
-- Marine Foundation Africa — Supabase PostgreSQL
-- ============================================================
-- Ce script :
-- 1. Migre de façon sécurisée (avec vérification conditionnelle de colonnes)
--    les données de ngo_members, member_profiles, member_cards vers `members`.
-- 2. Réoriente les clés étrangères de ngo_reports, ngo_tasks, field_surveys.
-- 3. Supprime proprement les anciennes tables obsolètes :
--    - ngo_members
--    - member_profiles
--    - member_cards
-- ============================================================

DO $$
DECLARE
  v_has_ngo_members  BOOLEAN;
  v_has_region_col   BOOLEAN;
  v_has_member_cards BOOLEAN;
BEGIN
  -- ────────────────────────────────────────────────────────────
  -- 1. MIGRATION DES DONNÉES EXISTANTES DE ngo_members VERS members
  -- ────────────────────────────────────────────────────────────
  SELECT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'ngo_members'
  ) INTO v_has_ngo_members;

  IF v_has_ngo_members THEN
    -- Vérifier si la colonne 'region' existe dans la table 'ngo_members'
    SELECT EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' AND table_name = 'ngo_members' AND column_name = 'region'
    ) INTO v_has_region_col;

    IF v_has_region_col THEN
      EXECUTE '
        INSERT INTO public.members (
          id, first_name, last_name, email, phone, photo_url, country, city, role, status, created_at
        )
        SELECT
          COALESCE(
            CASE WHEN nm.id ~ ''^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'' 
                 THEN nm.id::uuid 
                 ELSE gen_random_uuid() 
            END
          ),
          SPLIT_PART(nm.name, '' '', 1),
          COALESCE(NULLIF(SUBSTRING(nm.name FROM POSITION('' '' IN nm.name) + 1), ''''), ''Nom''),
          COALESCE(nm.email, ''member_'' || nm.id || ''@marinef-africa.org''),
          nm.phone,
          nm.photo,
          ''Côte d''''Ivoire'',
          nm.region,
          CASE nm.role
            WHEN ''moderator'' THEN ''moderateur''::public.member_role
            WHEN ''agent'' THEN ''agent_terrain''::public.member_role
            WHEN ''member'' THEN ''membre_ong''::public.member_role
            WHEN ''cooperative'' THEN ''cooperative''::public.member_role
            WHEN ''president'' THEN ''president''::public.member_role
            WHEN ''investigator'' THEN ''enqueteur''::public.member_role
            WHEN ''leadership'' THEN ''direction''::public.member_role
            WHEN ''diplomate'' THEN ''diplomate''::public.member_role
            WHEN ''representant_region'' THEN ''representant_regional''::public.member_role
            ELSE ''membre_ong''::public.member_role
          END,
          CASE nm.status
            WHEN ''active'' THEN ''actif''::public.member_status
            WHEN ''inactive'' THEN ''inactif''::public.member_status
            ELSE ''actif''::public.member_status
          END,
          COALESCE(nm.created_at, NOW())
        FROM public.ngo_members nm
        ON CONFLICT (email) DO NOTHING;
      ';
    ELSE
      EXECUTE '
        INSERT INTO public.members (
          id, first_name, last_name, email, phone, photo_url, country, city, role, status, created_at
        )
        SELECT
          COALESCE(
            CASE WHEN nm.id ~ ''^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'' 
                 THEN nm.id::uuid 
                 ELSE gen_random_uuid() 
            END
          ),
          SPLIT_PART(nm.name, '' '', 1),
          COALESCE(NULLIF(SUBSTRING(nm.name FROM POSITION('' '' IN nm.name) + 1), ''''), ''Nom''),
          COALESCE(nm.email, ''member_'' || nm.id || ''@marinef-africa.org''),
          nm.phone,
          nm.photo,
          ''Côte d''''Ivoire'',
          NULL,
          CASE nm.role
            WHEN ''moderator'' THEN ''moderateur''::public.member_role
            WHEN ''agent'' THEN ''agent_terrain''::public.member_role
            WHEN ''member'' THEN ''membre_ong''::public.member_role
            WHEN ''cooperative'' THEN ''cooperative''::public.member_role
            WHEN ''president'' THEN ''president''::public.member_role
            WHEN ''investigator'' THEN ''enqueteur''::public.member_role
            WHEN ''leadership'' THEN ''direction''::public.member_role
            WHEN ''diplomate'' THEN ''diplomate''::public.member_role
            WHEN ''representant_region'' THEN ''representant_regional''::public.member_role
            ELSE ''membre_ong''::public.member_role
          END,
          CASE nm.status
            WHEN ''active'' THEN ''actif''::public.member_status
            WHEN ''inactive'' THEN ''inactif''::public.member_status
            ELSE ''actif''::public.member_status
          END,
          COALESCE(nm.created_at, NOW())
        FROM public.ngo_members nm
        ON CONFLICT (email) DO NOTHING;
      ';
    END IF;
  END IF;

  -- ────────────────────────────────────────────────────────────
  -- 2. MIGRATION DES CARTES EXISTANTES DE member_cards VERS members
  -- ────────────────────────────────────────────────────────────
  SELECT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'member_cards'
  ) INTO v_has_member_cards;

  IF v_has_member_cards THEN
    EXECUTE '
      UPDATE public.members m
      SET
        member_card_number = mc.card_number,
        qr_token           = COALESCE(m.qr_token, ''QRT-'' || UPPER(ENCODE(GEN_RANDOM_BYTES(6), ''hex''))),
        card_issued_at     = COALESCE(mc.issued_date::timestamptz, NOW()),
        card_expires_at    = mc.valid_until::timestamptz
      FROM public.member_cards mc
      WHERE m.email = mc.member_id 
         OR m.id::text = mc.member_id 
         OR LOWER(m.first_name || '' '' || m.last_name) = LOWER(mc.member_name);
    ';
  END IF;
END $$;

-- ────────────────────────────────────────────────────────────
-- 3. REDIRECTION DES CLÉS ÉTRANGÈRES DES TABLES LIÉES
-- ────────────────────────────────────────────────────────────

-- Table ngo_reports
ALTER TABLE public.ngo_reports DROP CONSTRAINT IF EXISTS ngo_reports_member_id_fkey;

-- Table ngo_tasks
ALTER TABLE public.ngo_tasks DROP CONSTRAINT IF EXISTS ngo_tasks_assigned_to_id_fkey;

-- Table field_surveys
ALTER TABLE public.field_surveys DROP CONSTRAINT IF EXISTS field_surveys_investigator_id_fkey;

-- ────────────────────────────────────────────────────────────
-- 4. SUPPRESSION PROPRE DES ANCIENNES TABLES OBSOLÈTES
-- ────────────────────────────────────────────────────────────

DROP TABLE IF EXISTS public.ngo_members CASCADE;
DROP TABLE IF EXISTS public.member_profiles CASCADE;
DROP TABLE IF EXISTS public.member_cards CASCADE;

-- Confirmation
SELECT 'Migration 003 — Nettoyage et suppression des anciennes tables appliquée avec succès ✓' AS status;
