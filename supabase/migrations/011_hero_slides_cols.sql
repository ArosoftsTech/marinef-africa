-- ============================================================
-- MIGRATION 011 : HERO SLIDES — COLONNES MANQUANTES (Phase 5a)
-- Marine Foundation Africa
-- ============================================================
-- Ajoute eyebrow / primaryTarget / secondaryTarget / imageFocus
-- au tableau hero_slides pour permettre le rendu complet de HomeHero.
-- ============================================================

ALTER TABLE public.hero_slides
  ADD COLUMN IF NOT EXISTS eyebrow TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS primary_target TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS secondary_target TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS image_focus TEXT DEFAULT 'center 40%';

-- Mise à jour des lignes existantes avec les valeurs encadrées
-- du hook useHeroSlides (repris verbatim du site actuel)
UPDATE public.hero_slides SET
  eyebrow = 'Côte d’Ivoire · Afrique francophone',
  primary_target = 'projects',
  secondary_target = 'donate',
  image_focus = 'center 40%'
WHERE id = 'slide-1';

UPDATE public.hero_slides SET
  eyebrow = 'Éducation · Projet CFAE',
  primary_target = 'projects',
  secondary_target = 'donate',
  image_focus = 'center 35%'
WHERE id = 'slide-2';

UPDATE public.hero_slides SET
  eyebrow = 'Entrepreneuriat · Projet FEFA',
  primary_target = 'projects',
  secondary_target = 'partners',
  image_focus = 'center 45%'
WHERE id = 'slide-3';

UPDATE public.hero_slides SET
  eyebrow = 'Foncier · Projet FCT',
  primary_target = 'projects',
  secondary_target = 'donate',
  image_focus = 'center 40%'
WHERE id = 'slide-4';

SELECT 'Migration 011 — Hero slides colonnes ajoutées ✓' AS status;
