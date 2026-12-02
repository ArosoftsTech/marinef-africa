-- ============================================================
-- MIGRATION 008 : MÉDIATHÈQUE (media_library)
-- Marine Foundation Africa — Supabase PostgreSQL
-- ============================================================
-- Catalogue central de tous les médias uploadés via l'admin.
-- Chaque upload via POST /api/upload enregistre une ligne ici.
-- Suppression protégée : l'API refuse de supprimer un média
-- encore référencé dans une table de contenu.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.media_library (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  url TEXT NOT NULL UNIQUE,              -- URL publique du fichier
  storage_path TEXT NOT NULL,            -- chemin dans le bucket 'medias' (ex: 'slides/slide_123.webp')
  filename TEXT NOT NULL,                -- nom de fichier d'origine
  mime_type TEXT NOT NULL,               -- type MIME réel stocké
  size_bytes INTEGER DEFAULT 0,          -- taille finale en octets
  width INTEGER,                         -- dimensions (images uniquement)
  height INTEGER,
  alt_fr TEXT DEFAULT '',                -- texte alternatif FR (obligatoire avant publication)
  alt_en TEXT DEFAULT '',                -- texte alternatif EN
  focal_x REAL DEFAULT 0.5,              -- point focal horizontal (0-1)
  focal_y REAL DEFAULT 0.5,              -- point focal vertical (0-1)
  folder TEXT DEFAULT 'medias',          -- sous-dossier d'origine
  uploaded_by TEXT,                      -- email de l'admin ayant uploadé
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index de recherche et de tri
CREATE INDEX IF NOT EXISTS idx_media_library_folder ON public.media_library (folder);
CREATE INDEX IF NOT EXISTS idx_media_library_mime ON public.media_library (mime_type);
CREATE INDEX IF NOT EXISTS idx_media_library_created ON public.media_library (created_at DESC);

-- Trigger updated_at
CREATE OR REPLACE FUNCTION public.set_media_library_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_media_library_updated_at ON public.media_library;
CREATE TRIGGER trg_media_library_updated_at
  BEFORE UPDATE ON public.media_library
  FOR EACH ROW EXECUTE FUNCTION public.set_media_library_updated_at();

-- ============================================================
-- RLS : la médiathèque est un outil admin — accès admin uniquement.
-- (Les fichiers eux-mêmes restent publics via l'URL du bucket.)
-- ============================================================
ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin select media_library" ON public.media_library;
CREATE POLICY "Admin select media_library" ON public.media_library
  FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS "Admin insert media_library" ON public.media_library;
CREATE POLICY "Admin insert media_library" ON public.media_library
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin update media_library" ON public.media_library;
CREATE POLICY "Admin update media_library" ON public.media_library
  FOR UPDATE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin delete media_library" ON public.media_library;
CREATE POLICY "Admin delete media_library" ON public.media_library
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- VÉRIFICATION
-- ============================================================
SELECT 'Migration 008 — Médiathèque appliquée avec succès ✓' AS status;
