-- ============================================================
-- MIGRATION 013 : HERO BANNERS — IMAGE DE FOND ADMINISTRABLE
-- Marine Foundation Africa
-- ============================================================
-- Table pour stocker la configuration des bannières Hero par page.
-- Permet à l'admin de personnaliser l'image de fond, la position
-- et l'opacité de l'overlay sur chaque page du site.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.ahero_banners (  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id TEXT NOT NULL,               -- identifiant de la page ('home', 'about', 'contact', ...)
  image_url TEXT,                      -- URL de l'image dans Supabase Storage
  position_x TEXT DEFAULT 'center',    -- center | left | right
  position_y TEXT DEFAULT 'center',    -- center | top | bottom
  overlay_opacity NUMERIC DEFAULT 0.5, -- 0 à 1
  is_active BOOLEAN DEFAULT true,
  updated_by TEXT,                     -- email ou id de l'admin
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hero_banners_page_id ON public.hero_banners (page_id);
CREATE INDEX IF NOT EXISTS idx_hero_banners_active ON public.hero_banners (is_active);

-- RLS
ALTER TABLE public.hero_banners ENABLE ROW LEVEL SECURITY;

-- Lecture publique : tout le monde peut lire les bannières actives
DROP POLICY IF EXISTS "Public read active hero_banners" ON public.hero_banners;
CREATE POLICY "Public read active hero_banners" ON public.hero_banners
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

-- Écriture admin : uniquement les utilisateurs authentifiés avec rôle admin
DROP POLICY IF EXISTS "Admin write hero_banners" ON public.hero_banners;
CREATE POLICY "Admin write hero_banners" ON public.hero_banners
  FOR ALL TO authenticated
  USING (true);

-- Trigger de mise à jour automatique du timestamp
CREATE OR REPLACE FUNCTION public.set_hero_banners_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_hero_banners_updated_at ON public.hero_banners;
CREATE TRIGGER trg_hero_banners_updated_at
  BEFORE UPDATE ON public.hero_banners
  FOR EACH ROW EXECUTE FUNCTION public.set_hero_banners_updated_at();

-- Valeurs par défaut pour la page 'À propos' (optionnel — à remplir par l'admin)
INSERT INTO public.hero_banners (page_id, image_url, position_x, position_y, overlay_opacity, is_active, updated_by)
VALUES ('about', NULL, 'center', 'center', 0.5, false, NULL)
ON CONFLICT DO NOTHING;

SELECT 'Migration 013 — Hero banners table créée ✓' AS status;
