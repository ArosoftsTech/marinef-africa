-- ============================================================
-- Migration: add_member_photo
-- Description: Ajoute le champ photo aux profils membres
-- pour permettre le stockage de l'avatar (URL ou data URL)
-- ============================================================

-- Ajoute photo_url à member_profiles si la table existe déjà sans le champ
ALTER TABLE member_profiles
  ADD COLUMN IF NOT EXISTS avatar TEXT,
  ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- Ajoute aussi photo_url à diplomatic_profiles pour cohérence
ALTER TABLE diplomatic_profiles
  ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- Met à jour la RLS pour inclure le nouveau champ
-- (les politiques existantes couvrent déjà toutes les colonnes via USING/WITH CHECK)
