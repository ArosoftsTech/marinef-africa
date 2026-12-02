-- Migration: Add missing columns to africa_countries table
-- Ces colonnes existent dans l'interface AfricaCountry côté frontend
-- mais étaient absentes de la table Supabase, causant des échecs d'upsert
-- et empêchant la synchronisation des suppressions.

ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS marinef_name TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS flag TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS hq TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS creation_date TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS president TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS x REAL DEFAULT 50;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS y REAL DEFAULT 50;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS contact_email TEXT;
