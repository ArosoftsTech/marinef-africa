-- ============================================================
-- INSERT ADMIN « KOFFI DAVID SUPER » — SQL Editor uniquement
-- ============================================================

-- 1) Insérer / mettre à jour le membre (table `members`)
INSERT INTO public.members (first_name, last_name, email, phone, role, status)
VALUES ('David', 'Koffi', 'admin@marinef-africa.org', '0747707925', 'direction', 'actif')
ON CONFLICT (email) DO UPDATE
  SET first_name  = EXCLUDED.first_name,
      last_name   = EXCLUDED.last_name,
      phone       = EXCLUDED.phone,
      role        = EXCLUDED.role,
      status      = EXCLUDED.status;

-- 2) Attribuer le rôle admin dans `members` (optionnel — confirme le rôle)
UPDATE public.members
SET role = 'direction', status = 'actif'
WHERE email = 'admin@marinef-africa.org';

SELECT id, email, role, status, phone FROM public.members WHERE email = 'admin@marinef-africa.org';
