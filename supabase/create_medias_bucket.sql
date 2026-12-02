-- ============================================================
-- Création du bucket 'medias' pour le stockage d'images
-- Exécuter dans le SQL Editor Supabase :
-- https://supabase.com/dashboard/project/eucsoooaannqhmizycqn/sql/new
-- ============================================================

-- ============================================================
-- 1. Créer le bucket 'medias' (idem pour le nom du bucket)
-- ============================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'medias',
  'medias',
  true,                          -- public : les fichiers sont accessibles via URL publique
  5242880,                       -- 5 MB max (5 * 1024 * 1024)
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf'];

-- ============================================================
-- 2. RLS Policies pour le bucket 'medias'
-- ============================================================

-- 2a. Lecture publique : tout le monde peut voir les images
DROP POLICY IF EXISTS "Public read medias" ON storage.objects;
CREATE POLICY "Public read medias"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'medias');

-- 2b. Upload : les utilisateurs authentifiés peuvent uploader
DROP POLICY IF EXISTS "Auth upload medias" ON storage.objects;
CREATE POLICY "Auth upload medias"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'medias'
    AND auth.role() = 'authenticated'
  );

-- 2c. Mise à jour : les utilisateurs authentifiés peuvent modifier leurs fichiers
DROP POLICY IF EXISTS "Auth update medias" ON storage.objects;
CREATE POLICY "Auth update medias"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'medias' AND auth.role() = 'authenticated');

-- 2d. Suppression : les utilisateurs authentifiés peuvent supprimer
DROP POLICY IF EXISTS "Auth delete medias" ON storage.objects;
CREATE POLICY "Auth delete medias"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'medias' AND auth.role() = 'authenticated');

-- ============================================================
-- 3. Sous-dossiers implicites (créés automatiquement à l'upload)
--
-- Les sous-dossiers suivants sont prévus dans l'application :
--   medias/slides/     → Images du carrousel Hero
--   medias/partners/   → Logos des partenaires
--   medias/reports/    → Fichiers des rapports (PDF)
--   medias/general/    → Images générales
-- ============================================================

-- Créer les dossiers vides pour qu'ils apparaissent dans le dashboard Supabase
INSERT INTO storage.objects (bucket_id, name, owner, metadata)
VALUES
  ('medias', 'slides/.gitkeep', auth.uid(), '{"contentType": "text/plain"}'),
  ('medias', 'partners/.gitkeep', auth.uid(), '{"contentType": "text/plain"}'),
  ('medias', 'reports/.gitkeep', auth.uid(), '{"contentType": "text/plain"}'),
  ('medias', 'general/.gitkeep', auth.uid(), '{"contentType": "text/plain"}')
ON CONFLICT (bucket_id, name) DO NOTHING;

-- ============================================================
-- 4. Vérification
-- ============================================================
SELECT bucket_id, name, id, created_at
FROM storage.objects
WHERE bucket_id = 'medias'
ORDER BY name;
