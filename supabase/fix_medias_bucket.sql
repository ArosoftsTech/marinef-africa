-- ============================================================
-- FIX BUCKET MEDIAS + AJOUT COLONNES
-- Marine Foundation Africa
-- Exécuter dans le SQL Editor Supabase :
-- https://supabase.com/dashboard/project/eucsoooaannqhmizycqn/sql/new
-- ============================================================

-- ============================================================
-- 1. AJOUT DES COLONNES MANQUANTES
-- ============================================================

-- Ajouter photo sur ngo_members
ALTER TABLE public.ngo_members ADD COLUMN IF NOT EXISTS photo TEXT;

-- Ajouter photo sur country_leaders
ALTER TABLE public.country_leaders ADD COLUMN IF NOT EXISTS photo TEXT;

-- Ajouter image sur timeline_events
ALTER TABLE public.timeline_events ADD COLUMN IF NOT EXISTS image TEXT;

-- Vérification
SELECT '✅ Colonnes ajoutées avec succès' AS status;

-- ============================================================
-- 2. AJOUT DOSSIERS DANS LE BUCKET MEDIAS
-- ============================================================

-- Créer les dossiers pour les nouveaux sous-dossiers d'upload
-- (les dossiers seront automatiquement créés lors du premier upload,
--  mais ces entrées les font apparaître dans le dashboard Supabase)
INSERT INTO storage.objects (bucket_id, name, owner, metadata)
VALUES
  ('medias', 'blog/.gitkeep', auth.uid(), '{"contentType": "text/plain"}'),
  ('medias', 'projects/.gitkeep', auth.uid(), '{"contentType": "text/plain"}'),
  ('medias', 'organigram/.gitkeep', auth.uid(), '{"contentType": "text/plain"}'),
  ('medias', 'leaders/.gitkeep', auth.uid(), '{"contentType": "text/plain"}'),
  ('medias', 'members/.gitkeep', auth.uid(), '{"contentType": "text/plain"}'),
  ('medias', 'timeline/.gitkeep', auth.uid(), '{"contentType": "text/plain"}'),
  ('medias', 'cards/.gitkeep', auth.uid(), '{"contentType": "text/plain"}'),
  ('medias', 'africa/.gitkeep', auth.uid(), '{"contentType": "text/plain"}')
ON CONFLICT (bucket_id, name) DO NOTHING;

-- ============================================================
-- 3. POLITIQUES D'UPLOAD PUBLIC (ANON) POUR LE BUCKET MEDIAS
-- 
-- Permet aux administrateurs non-connectés via Supabase Auth
-- (mais qui ont le mot de passe admin) d'uploader des fichiers.
-- ============================================================

-- ⚠️ LECTURE PUBLIQUE — CRITIQUE pour afficher les images uploadées
-- Sans cette policy, les URLs Supabase Storage retournent 403 → image cassée
DROP POLICY IF EXISTS "Public read medias" ON storage.objects;
CREATE POLICY "Public read medias"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'medias'
  );

-- Upload public (anon) — pour le dashboard admin sans session Auth
DROP POLICY IF EXISTS "Public upload medias" ON storage.objects;
CREATE POLICY "Public upload medias"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'medias'
  );

-- Update public (anon)
DROP POLICY IF EXISTS "Public update medias" ON storage.objects;
CREATE POLICY "Public update medias"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'medias');

-- Delete public (anon)
DROP POLICY IF EXISTS "Public delete medias" ON storage.objects;
CREATE POLICY "Public delete medias"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'medias');

-- ============================================================
-- 4. Mise à jour du bucket pour accepter les nouveaux types MIME
-- ============================================================
UPDATE storage.buckets
SET
  public = true, -- Rend le bucket public pour getPublicUrl()
  file_size_limit = 5242880, -- 5 MB
  allowed_mime_types = ARRAY[
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
    'image/svg+xml',
    'application/pdf'
  ]
WHERE id = 'medias';

-- ============================================================
-- 5. VÉRIFICATION FINALE
-- ============================================================
SELECT
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'ngo_members' AND column_name = 'photo') > 0 AS ngo_members_has_photo,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'country_leaders' AND column_name = 'photo') > 0 AS country_leaders_has_photo,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'timeline_events' AND column_name = 'image') > 0 AS timeline_events_has_image;

SELECT bucket_id, name, id, created_at
FROM storage.objects
WHERE bucket_id = 'medias'
ORDER BY name;

SELECT tablename, policyname, cmd, roles
FROM pg_policies
WHERE schemaname = 'storage' AND tablename = 'objects'
  AND policyname LIKE '%medias%'
ORDER BY policyname;
