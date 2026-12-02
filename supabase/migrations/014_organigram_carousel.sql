-- ============================================================
-- MIGRATION 014 : ORGANIGRAMME — CARROUSEL DE CARTES MEMBRES
-- Marine Foundation Africa
-- ============================================================
-- Migration STRICTEMENT ADDITIVE : aucune donnée existante n'est
-- supprimée. Les 15 membres actuels, leurs noms, fonctions,
-- départements, téléphones, e-mails, photos, niveaux, parent_id
-- et ordre sont conservés à l'identique.
--
-- Ajoute les champs nécessaires au nouveau carrousel public et à
-- la gestion complète depuis le tableau de bord admin :
--   • bios courte / complète
--   • 4 liens sociaux
--   • visibilité publique du téléphone et de l'e-mail (privé par défaut)
--   • statut visible / masqué
-- ============================================================

BEGIN;

-- ── 1. Nouvelles colonnes ────────────────────────────────────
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

-- ── 2. Valeurs par défaut sûres pour les lignes existantes ───
-- (les DEFAULT s'appliquent déjà au moment de l'ALTER ; ceci
--  garantit le résultat même si une colonne préexistait nullable)
UPDATE public.organigram_members SET visible      = true  WHERE visible      IS NULL;
UPDATE public.organigram_members SET email_public = false WHERE email_public IS NULL;
UPDATE public.organigram_members SET phone_public = false WHERE phone_public IS NULL;

-- ── 3. Ordre d'affichage global initial ──────────────────────
-- Avant : sort_order était relatif à chaque parent (plusieurs 0).
-- Après : un ordre global unique, hiérarchie (level) puis ordre
--         existant puis nom. Aucune information n'est perdue :
--         parent_id est conservé, seule la valeur d'ordre change.
WITH ordered AS (
  SELECT
    id,
    (ROW_NUMBER() OVER (ORDER BY level ASC, sort_order ASC, name ASC) - 1)::int AS rn
  FROM public.organigram_members
)
UPDATE public.organigram_members AS m
SET sort_order = o.rn
FROM ordered AS o
WHERE m.id = o.id;

-- ── 4. Index de lecture du carrousel ─────────────────────────
CREATE INDEX IF NOT EXISTS idx_organigram_members_order
  ON public.organigram_members (visible, sort_order);

COMMIT;

-- ── 5. Contrôle du résultat ──────────────────────────────────
SELECT
  count(*)                                              AS total_membres,
  count(*) FILTER (WHERE visible)                       AS visibles,
  count(*) FILTER (WHERE photo IS NOT NULL AND photo <> '') AS avec_photo,
  count(*) FILTER (WHERE email IS NOT NULL AND email <> '') AS avec_email,
  count(*) FILTER (WHERE phone IS NOT NULL AND phone <> '') AS avec_telephone
FROM public.organigram_members;
