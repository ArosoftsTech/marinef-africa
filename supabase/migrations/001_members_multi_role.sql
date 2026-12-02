-- ============================================================
-- MIGRATION 001 : SYSTÈME DE GESTION DES MEMBRES MULTI-RÔLES
-- Marine Foundation Africa — Supabase PostgreSQL
-- ============================================================
-- Exécuter dans l'éditeur SQL Supabase :
-- https://supabase.com/dashboard/project/eucsoooaannqhmizycqn/sql/new
-- ============================================================

-- Extension UUID requise
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. TYPES ÉNUMÉRÉS
-- ============================================================

-- Type de rôle membre (10 rôles officiels Marine Foundation)
DO $$ BEGIN
  CREATE TYPE public.member_role AS ENUM (
    'diplomate',
    'representant_regional',
    'agent_terrain',
    'direction',
    'enqueteur',
    'membre_ong',
    'moderateur',
    'cooperative',
    'president',
    'benevole'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL; -- Ne pas échouer si déjà créé
END $$;

-- Statut du membre
DO $$ BEGIN
  CREATE TYPE public.member_status AS ENUM (
    'actif',
    'inactif',
    'suspendu',
    'en_attente'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================
-- 2. TABLE PRINCIPALE : members
-- Table unifiée remplaçant ngo_members + member_profiles + member_cards
-- ============================================================

CREATE TABLE IF NOT EXISTS public.members (
  -- Identifiant principal
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Informations personnelles
  first_name        TEXT NOT NULL,
  last_name         TEXT NOT NULL,
  email             TEXT UNIQUE NOT NULL,
  phone             TEXT,
  photo_url         TEXT,
  country           TEXT,
  city              TEXT,

  -- Rôle et statut
  role              public.member_role NOT NULL,
  status            public.member_status NOT NULL DEFAULT 'en_attente',

  -- Carte membre et QR code
  member_card_number TEXT UNIQUE,               -- Ex: MF-CARD-2026-001
  qr_token          TEXT UNIQUE,               -- Token unique pour la page publique (/profil/:qr_token)
  card_issued_at    TIMESTAMPTZ,
  card_expires_at   TIMESTAMPTZ,

  -- Données spécifiques au rôle (JSONB flexible)
  -- Exemples selon le rôle :
  --   diplomate      : { "pays_representé": "Sénégal", "titre_diplomatique": "Ambassadeur" }
  --   enqueteur      : { "zone_couverture": ["Abidjan"], "numero_badge": "ENQ-2026-014" }
  --   cooperative    : { "nom_cooperative": "COOP Femmes Unies", "nombre_membres": 42 }
  --   benevole       : { "domaine_intervention": "Logistique", "disponibilite": "Week-ends" }
  role_metadata     JSONB DEFAULT '{}'::jsonb,

  -- Hiérarchie (auto-référence pour superviseurs)
  supervisor_id     UUID REFERENCES public.members(id) ON DELETE SET NULL,

  -- Lien vers l'utilisateur authentifié Supabase
  auth_user_id      UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- Timestamps
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Index de performance pour les lookups fréquents
CREATE INDEX IF NOT EXISTS idx_members_qr_token    ON public.members (qr_token);
CREATE INDEX IF NOT EXISTS idx_members_email        ON public.members (email);
CREATE INDEX IF NOT EXISTS idx_members_role         ON public.members (role);
CREATE INDEX IF NOT EXISTS idx_members_status       ON public.members (status);
CREATE INDEX IF NOT EXISTS idx_members_auth_user    ON public.members (auth_user_id);

-- Trigger de mise à jour automatique du timestamp
CREATE OR REPLACE FUNCTION public.set_members_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_members_updated_at ON public.members;
CREATE TRIGGER trg_members_updated_at
  BEFORE UPDATE ON public.members
  FOR EACH ROW EXECUTE FUNCTION public.set_members_updated_at();

-- ============================================================
-- 3. TABLE DES PERMISSIONS PAR RÔLE
-- ============================================================

CREATE TABLE IF NOT EXISTS public.role_permissions (
  role                    public.member_role PRIMARY KEY,
  can_view_directory      BOOLEAN DEFAULT true,
  can_edit_members        BOOLEAN DEFAULT false,
  can_validate_reports    BOOLEAN DEFAULT false,
  can_access_dashboard    BOOLEAN DEFAULT true,
  can_moderate_content    BOOLEAN DEFAULT false,
  -- Menu du dashboard (tableau d'objets JSON)
  -- Format: [{ "key": "rapports", "label": "Rapports", "icon": "description" }]
  dashboard_menu          JSONB DEFAULT '[]'::jsonb
);

-- Insertion/mise à jour des permissions par rôle
INSERT INTO public.role_permissions
  (role, can_edit_members, can_validate_reports, can_moderate_content, can_access_dashboard, can_view_directory, dashboard_menu)
VALUES
  ('direction',            TRUE,  TRUE,  FALSE, TRUE,  TRUE,
   '[{"key":"dashboard","label":"Tableau de bord","icon":"dashboard"},{"key":"membres","label":"Membres","icon":"group"},{"key":"rapports","label":"Rapports","icon":"description"},{"key":"carte","label":"Cartes Membres","icon":"badge"},{"key":"missions","label":"Missions","icon":"task"},{"key":"moderation","label":"Modération","icon":"shield"},{"key":"parametres","label":"Paramètres","icon":"settings"}]'),

  ('president',            TRUE,  TRUE,  TRUE,  TRUE,  TRUE,
   '[{"key":"dashboard","label":"Tableau de bord","icon":"dashboard"},{"key":"membres","label":"Membres","icon":"group"},{"key":"rapports","label":"Rapports","icon":"description"},{"key":"carte","label":"Cartes Membres","icon":"badge"},{"key":"missions","label":"Missions","icon":"task"},{"key":"moderation","label":"Modération","icon":"shield"},{"key":"finances","label":"Finances","icon":"account_balance"},{"key":"parametres","label":"Paramètres","icon":"settings"}]'),

  ('moderateur',           FALSE, FALSE, TRUE,  TRUE,  TRUE,
   '[{"key":"dashboard","label":"Tableau de bord","icon":"dashboard"},{"key":"moderation","label":"Modération","icon":"shield"},{"key":"contenu","label":"Contenu","icon":"article"},{"key":"signalements","label":"Signalements","icon":"flag"}]'),

  ('enqueteur',            FALSE, TRUE,  FALSE, TRUE,  TRUE,
   '[{"key":"dashboard","label":"Tableau de bord","icon":"dashboard"},{"key":"rapports","label":"Rapports de terrain","icon":"description"},{"key":"enquetes","label":"Enquêtes","icon":"search"},{"key":"carte","label":"Ma carte","icon":"badge"}]'),

  ('diplomate',            FALSE, FALSE, FALSE, TRUE,  TRUE,
   '[{"key":"dashboard","label":"Tableau de bord","icon":"dashboard"},{"key":"missions","label":"Missions diplomatiques","icon":"public"},{"key":"documents","label":"Documents officiels","icon":"folder"},{"key":"carte","label":"Ma carte","icon":"badge"}]'),

  ('representant_regional',FALSE, FALSE, FALSE, TRUE,  TRUE,
   '[{"key":"dashboard","label":"Tableau de bord","icon":"dashboard"},{"key":"region","label":"Ma région","icon":"location_on"},{"key":"membres","label":"Membres locaux","icon":"group"},{"key":"rapports","label":"Rapports","icon":"description"},{"key":"carte","label":"Ma carte","icon":"badge"}]'),

  ('agent_terrain',        FALSE, FALSE, FALSE, TRUE,  TRUE,
   '[{"key":"dashboard","label":"Tableau de bord","icon":"dashboard"},{"key":"missions","label":"Mes missions","icon":"task"},{"key":"rapports","label":"Mes rapports","icon":"description"},{"key":"carte","label":"Ma carte","icon":"badge"}]'),

  ('membre_ong',           FALSE, FALSE, FALSE, TRUE,  TRUE,
   '[{"key":"dashboard","label":"Tableau de bord","icon":"dashboard"},{"key":"projets","label":"Projets","icon":"folder_open"},{"key":"carte","label":"Ma carte","icon":"badge"}]'),

  ('cooperative',          FALSE, FALSE, FALSE, TRUE,  TRUE,
   '[{"key":"dashboard","label":"Tableau de bord","icon":"dashboard"},{"key":"cooperative","label":"Ma coopérative","icon":"groups"},{"key":"finances","label":"Finances","icon":"account_balance"},{"key":"carte","label":"Ma carte","icon":"badge"}]'),

  ('benevole',             FALSE, FALSE, FALSE, TRUE,  TRUE,
   '[{"key":"dashboard","label":"Tableau de bord","icon":"dashboard"},{"key":"missions","label":"Mes missions","icon":"volunteer_activism"},{"key":"carte","label":"Ma carte","icon":"badge"}]')

ON CONFLICT (role) DO UPDATE SET
  can_edit_members = EXCLUDED.can_edit_members,
  can_validate_reports = EXCLUDED.can_validate_reports,
  can_moderate_content = EXCLUDED.can_moderate_content,
  can_access_dashboard = EXCLUDED.can_access_dashboard,
  can_view_directory = EXCLUDED.can_view_directory,
  dashboard_menu = EXCLUDED.dashboard_menu;

-- ============================================================
-- 4. VUE PUBLIQUE (annuaire sans données sensibles)
-- Exposée pour la page /profil/:qr_token et le Directory public
-- ============================================================

CREATE OR REPLACE VIEW public.public_directory AS
SELECT
  m.id,
  m.first_name,
  m.last_name,
  m.photo_url,
  m.role,
  m.country,
  m.city,
  m.status,
  m.member_card_number,
  m.qr_token,
  m.card_issued_at,
  m.card_expires_at,
  -- Infos rôle non-sensibles du jsonb
  m.role_metadata - 'email' - 'phone' - 'adresse' AS public_role_metadata
FROM public.members m
WHERE m.status = 'actif';

-- ============================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ============================================================

-- ── Helper is_admin() ──────────────────────────────────────────
-- SECURITY DEFINER : la sous-requête sur members contourne RLS,
-- ce qui évite l'erreur 42P17 « infinite recursion » quand cette
-- fonction est utilisée DANS une politique de la table members.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid       UUID := auth.uid();
  v_is_admin  BOOLEAN;
BEGIN
  -- a) Claim JWT explicite (dashboard Supabase / app_metadata admin)
  IF COALESCE(current_setting('request.jwt.claims', true)::json->>'role', '') = 'admin' THEN
    RETURN TRUE;
  END IF;

  -- b) Table members : direction/president actifs
  IF v_uid IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.members m
      WHERE m.auth_user_id = v_uid
        AND m.role IN ('direction', 'president')
        AND m.status = 'actif'
    ) INTO v_is_admin;
    RETURN COALESCE(v_is_admin, FALSE);
  END IF;

  RETURN FALSE;
END;
$$;

-- Les politiques RLS utilisent is_admin() pour TOUS les rôles (anon et
-- authenticated) : explicite pour éviter toute régression si PUBLIC était
-- révoqué par ailleurs.
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

-- ── Policies sur members ─────────────────────────────────────

-- Un membre authentifié peut voir son propre profil
DROP POLICY IF EXISTS "member_self_read" ON public.members;
CREATE POLICY "member_self_read" ON public.members
  FOR SELECT
  USING (auth.uid() = auth_user_id);

-- direction et president voient tous les membres
-- ⚠️ Utilise le helper is_admin() (SECURITY DEFINER) : une sous-requête
-- directe sur public.members DANS la politique provoque l'erreur PostgreSQL
-- 42P17 « infinite recursion detected in policy » (le helper contourne RLS).
DROP POLICY IF EXISTS "admin_full_read" ON public.members;
CREATE POLICY "admin_full_read" ON public.members
  FOR SELECT
  USING (public.is_admin());

-- Un membre peut mettre à jour son propre profil
DROP POLICY IF EXISTS "member_self_update" ON public.members;
CREATE POLICY "member_self_update" ON public.members
  FOR UPDATE
  USING (auth.uid() = auth_user_id);

-- direction et president peuvent créer/modifier/supprimer des membres
-- (voir note ci-dessus : helper is_admin() pour éviter la récursion RLS)
DROP POLICY IF EXISTS "admin_full_write" ON public.members;
CREATE POLICY "admin_full_write" ON public.members
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Insertion anonyme possible pour les demandes d'adhésion (admin approuve ensuite)
DROP POLICY IF EXISTS "anon_insert_pending" ON public.members;
CREATE POLICY "anon_insert_pending" ON public.members
  FOR INSERT
  WITH CHECK (status = 'en_attente');

-- ── Policies sur role_permissions ────────────────────────────

-- Lecture publique des permissions (nécessaire pour le hook frontend)
DROP POLICY IF EXISTS "public_read_permissions" ON public.role_permissions;
CREATE POLICY "public_read_permissions" ON public.role_permissions
  FOR SELECT USING (true);

-- Modification réservée à direction/president
DROP POLICY IF EXISTS "admin_write_permissions" ON public.role_permissions;
CREATE POLICY "admin_write_permissions" ON public.role_permissions
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.members m
      WHERE m.auth_user_id = auth.uid()
        AND m.role IN ('direction', 'president')
        AND m.status = 'actif'
    )
  );

-- ============================================================
-- 6. FONCTIONS RPC
-- ============================================================

-- ── Génération d'un token QR unique ──────────────────────────
CREATE OR REPLACE FUNCTION public.generate_qr_token()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_token TEXT;
  v_exists BOOLEAN;
BEGIN
  LOOP
    -- Format: QRT-XXXXXXXX (8 caractères hexadécimaux aléatoires)
    v_token := 'QRT-' || UPPER(ENCODE(GEN_RANDOM_BYTES(6), 'hex'));

    -- Vérifier l'unicité
    SELECT EXISTS (
      SELECT 1 FROM public.members WHERE qr_token = v_token
    ) INTO v_exists;

    EXIT WHEN NOT v_exists;
  END LOOP;
  RETURN v_token;
END;
$$;

GRANT EXECUTE ON FUNCTION public.generate_qr_token() TO authenticated;

-- ── Vérification publique par QR token ───────────────────────
-- Utilisée par la page /profil/:qr_token (sans authentification)
CREATE OR REPLACE FUNCTION public.verify_member_by_qr_token(p_token TEXT)
RETURNS TABLE (
  id                UUID,
  first_name        TEXT,
  last_name         TEXT,
  photo_url         TEXT,
  role              TEXT,
  country           TEXT,
  city              TEXT,
  status            TEXT,
  member_card_number TEXT,
  qr_token          TEXT,
  card_issued_at    TIMESTAMPTZ,
  card_expires_at   TIMESTAMPTZ,
  is_card_expired   BOOLEAN,
  public_role_metadata JSONB
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Journaliser le scan (silencieusement, sans bloquer)
  BEGIN
    INSERT INTO public.qr_scan_logs (card_id, event_type, user_agent)
    VALUES (p_token, 'scan', current_setting('request.headers', true)::jsonb->>'user-agent');
  EXCEPTION WHEN OTHERS THEN
    NULL; -- Ne pas faire échouer la requête si le log échoue
  END;

  RETURN QUERY
  SELECT
    m.id,
    m.first_name,
    m.last_name,
    m.photo_url,
    m.role::TEXT,
    m.country,
    m.city,
    m.status::TEXT,
    m.member_card_number,
    m.qr_token,
    m.card_issued_at,
    m.card_expires_at,
    (m.card_expires_at IS NOT NULL AND m.card_expires_at < NOW()) AS is_card_expired,
    (m.role_metadata - 'email' - 'phone' - 'adresse') AS public_role_metadata
  FROM public.members m
  WHERE m.qr_token = p_token;
END;
$$;

-- Accessible sans authentification (scans publics)
GRANT EXECUTE ON FUNCTION public.verify_member_by_qr_token(TEXT) TO anon, authenticated;

-- ── Activation d'une carte membre (génère le QR token) ───────
CREATE OR REPLACE FUNCTION public.activate_member_card(
  p_member_id        UUID,
  p_card_number      TEXT,
  p_expires_at       TIMESTAMPTZ DEFAULT NULL
)
RETURNS TEXT  -- Retourne le qr_token généré
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_token TEXT;
BEGIN
  -- Générer un token QR unique
  v_token := public.generate_qr_token();

  -- Mettre à jour le membre
  UPDATE public.members
  SET
    member_card_number = p_card_number,
    qr_token           = v_token,
    card_issued_at     = NOW(),
    card_expires_at    = p_expires_at,
    status             = 'actif',
    updated_at         = NOW()
  WHERE id = p_member_id;

  RETURN v_token;
END;
$$;

GRANT EXECUTE ON FUNCTION public.activate_member_card(UUID, TEXT, TIMESTAMPTZ) TO authenticated;

-- Confirmation
SELECT 'Migration 001 — Système membres multi-rôles appliquée avec succès ✓' AS status;
