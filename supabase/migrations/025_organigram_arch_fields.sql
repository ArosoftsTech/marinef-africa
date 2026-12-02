-- ============================================================
-- 025 : Champs d'affichage arche équipe (slug, accent)
-- Migration sûre et additive sur public.organigram_members.
-- ============================================================

ALTER TABLE public.organigram_members
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS accent TEXT;

COMMENT ON COLUMN public.organigram_members.slug IS 'Identifiant URL / nom de fichier PNG (ex: koura-niele-ouattara)';
COMMENT ON COLUMN public.organigram_members.accent IS 'Couleur hexadécimale de l’arche (ex: #FFC93C)';
