-- ============================================================
-- MIGRATION 017 (Correction) : Migration des données existantes
-- ============================================================
BEGIN;

-- 1. Insérer les donateurs uniques depuis la table donations actuelle
INSERT INTO public.donors (email, full_name, created_at)
SELECT 
    email,
    MIN(donor_name) as full_name,
    MIN(created_at) as created_at
FROM public.donations
WHERE email IS NOT NULL AND email != ''
GROUP BY email
ON CONFLICT (email) DO NOTHING;

-- 2. Lier les donations existantes à leurs donateurs
UPDATE public.donations d
SET donor_id = dn.id
FROM public.donors dn
WHERE d.email = dn.email
  AND d.donor_id IS NULL;

COMMIT;
