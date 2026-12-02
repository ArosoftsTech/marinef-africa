-- ============================================================
-- MIGRATION 002 : DONNÉES DE TEST — UN MEMBRE PAR RÔLE
-- Marine Foundation Africa
-- ============================================================
-- Ce script insère 10 membres de test (1 par rôle officiel)
-- incluant des cas limites : carte expirée, membre inactif, suspendu
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. Diplomate — ACTIF avec carte valide
-- ────────────────────────────────────────────────────────────
INSERT INTO public.members (
  id, first_name, last_name, email, phone, photo_url,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0001-0000-0000-000000000001',
  'Kofi', 'Asante',
  'kofi.asante@marinef-africa.org',
  '+225 07 11 22 33 44',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
  'Côte d''Ivoire', 'Abidjan',
  'diplomate', 'actif',
  'MF-CARD-2026-DIP-001', 'QRT-DIP00001', NOW() - INTERVAL '6 months', NOW() + INTERVAL '18 months',
  '{"pays_representé": "Côte d''Ivoire", "titre_diplomatique": "Ambassadeur Extraordinaire", "date_accreditation": "2025-07-15", "missions_actives": 3}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- 2. Représentant Régional — ACTIF
-- ────────────────────────────────────────────────────────────
INSERT INTO public.members (
  id, first_name, last_name, email, phone, photo_url,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0002-0000-0000-000000000002',
  'Aminata', 'Sylla',
  'aminata.sylla@marinef-africa.org',
  '+221 77 555 66 77',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
  'Sénégal', 'Dakar',
  'representant_regional', 'actif',
  'MF-CARD-2026-REG-001', 'QRT-REG00001', NOW() - INTERVAL '4 months', NOW() + INTERVAL '20 months',
  '{"region_couverte": "Afrique de l''Ouest Francophone", "pays_couverts": ["Sénégal", "Guinée", "Mali", "Burkina Faso"], "nombre_membres_region": 58}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- 3. Agent de Terrain — ACTIF
-- ────────────────────────────────────────────────────────────
INSERT INTO public.members (
  id, first_name, last_name, email, phone, photo_url,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0003-0000-0000-000000000003',
  'Jean-Baptiste', 'Koffi',
  'jb.koffi@marinef-africa.org',
  '+225 05 22 33 44 55',
  'https://images.unsplash.com/photo-1545167622-3a6ac756afa4?auto=format&fit=crop&q=80&w=150',
  'Côte d''Ivoire', 'Bouaké',
  'agent_terrain', 'actif',
  'MF-CARD-2026-AGT-001', 'QRT-AGT00001', NOW() - INTERVAL '2 months', NOW() + INTERVAL '22 months',
  '{"zone_intervention": "Centre Côte d''Ivoire", "missions_completees": 12, "vehicule_assigne": "Toyota Hilux 4x4 CI-2026-AGT", "date_formation": "2025-09-10"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- 4. Direction — ACTIF (accès total admin)
-- ────────────────────────────────────────────────────────────
INSERT INTO public.members (
  id, first_name, last_name, email, phone, photo_url,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0004-0000-0000-000000000004',
  'Marie-Claire', 'Touré',
  'mc.toure@marinef-africa.org',
  '+225 01 44 55 66 77',
  'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=150',
  'Côte d''Ivoire', 'Abidjan',
  'direction', 'actif',
  'MF-CARD-2026-DIR-001', 'QRT-DIR00001', NOW() - INTERVAL '12 months', NOW() + INTERVAL '36 months',
  '{"poste": "Directrice Générale Adjointe", "departement": "Coordination Internationale", "date_nomination": "2025-01-15", "niveau_acces": "ADMIN_COMPLET"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- 5. Enquêteur — ACTIF
-- ────────────────────────────────────────────────────────────
INSERT INTO public.members (
  id, first_name, last_name, email, phone, photo_url,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0005-0000-0000-000000000005',
  'Ibrahim', 'Diallo',
  'ibrahim.diallo@marinef-africa.org',
  '+224 622 11 22 33',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
  'Guinée', 'Conakry',
  'enqueteur', 'actif',
  'MF-CARD-2026-ENQ-001', 'QRT-ENQ00001', NOW() - INTERVAL '3 months', NOW() + INTERVAL '21 months',
  '{"zone_couverture": ["Conakry", "Kindia", "Boké"], "numero_badge": "ENQ-2026-014", "specialisation": "Microfinance & Genre", "enquetes_realisees": 27}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- 6. Membre ONG — ACTIF
-- ────────────────────────────────────────────────────────────
INSERT INTO public.members (
  id, first_name, last_name, email, phone, photo_url,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0006-0000-0000-000000000006',
  'Fatou', 'Camara',
  'fatou.camara@marinef-africa.org',
  '+223 76 33 44 55',
  'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=150',
  'Mali', 'Bamako',
  'membre_ong', 'actif',
  'MF-CARD-2026-ONG-001', 'QRT-ONG00001', NOW() - INTERVAL '5 months', NOW() + INTERVAL '19 months',
  '{"organisation_ong": "Association Femmes Entrepreneurs Mali", "secteur": "Microfinance agricole", "date_adhesion": "2026-02-20", "projets_suivis": ["FEFA", "FCT"]}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- 7. Modérateur — ACTIF
-- ────────────────────────────────────────────────────────────
INSERT INTO public.members (
  id, first_name, last_name, email, phone, photo_url,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0007-0000-0000-000000000007',
  'Adama', 'Traoré',
  'adama.traore@marinef-africa.org',
  '+225 07 48 29 10 11',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150',
  'Côte d''Ivoire', 'Abidjan',
  'moderateur', 'actif',
  'MF-CARD-2026-MOD-001', 'QRT-MOD00001', NOW() - INTERVAL '7 months', NOW() + INTERVAL '17 months',
  '{"plateforme_moderee": "Forum Membres MFA", "signalements_traites": 143, "niveau_moderation": "Senior", "langues": ["Français", "Anglais", "Dioula"]}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- 8. Coopérative — ACTIF
-- ────────────────────────────────────────────────────────────
INSERT INTO public.members (
  id, first_name, last_name, email, phone, photo_url,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0008-0000-0000-000000000008',
  'Présidente', 'Coulibaly Mariam',
  'coop.femmes.daloa@marinef-africa.org',
  '+225 44 55 66 77 88',
  'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&q=80&w=150',
  'Côte d''Ivoire', 'Daloa',
  'cooperative', 'actif',
  'MF-CARD-2026-COOP-001', 'QRT-COOP0001', NOW() - INTERVAL '10 months', NOW() + INTERVAL '14 months',
  '{"nom_cooperative": "COOP Femmes Unies de Daloa", "nombre_membres": 87, "secteur_activite": "Agriculture vivrière & Maraîchage", "superficie_exploitee_ha": 42, "produits_phares": ["Manioc", "Igname", "Arachide"]}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- 9. Président — ACTIF
-- ────────────────────────────────────────────────────────────
INSERT INTO public.members (
  id, first_name, last_name, email, phone, photo_url,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0009-0000-0000-000000000009',
  'Présidente Aminata', 'Touré Sow',
  'presidente@marinef-africa.org',
  '+225 05 99 11 00 22',
  'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=150',
  'Côte d''Ivoire', 'Abidjan',
  'president', 'actif',
  'MF-CARD-2026-PRES-001', 'QRT-PRES0001', NOW() - INTERVAL '24 months', NOW() + INTERVAL '48 months',
  '{"entite": "Union des Coopératives du Littoral Ivoirien", "mandat_debut": "2024-01-01", "mandat_fin": "2028-12-31", "pays_sous_tutelle": ["Côte d''Ivoire", "Ghana", "Togo"], "distinctions": ["Prix OIF Francophonie 2025", "Médaille d''honneur Marine Foundation 2024"]}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- 10. Bénévole — ACTIF
-- ────────────────────────────────────────────────────────────
INSERT INTO public.members (
  id, first_name, last_name, email, phone, photo_url,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0010-0000-0000-000000000010',
  'Samuel', 'Mensah',
  'samuel.mensah@marinef-africa.org',
  '+233 24 111 22 33',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150',
  'Ghana', 'Accra',
  'benevole', 'actif',
  'MF-CARD-2026-BEN-001', 'QRT-BEN00001', NOW() - INTERVAL '1 month', NOW() + INTERVAL '11 months',
  '{"domaine_intervention": "Logistique événementielle & Communication", "disponibilite": "Week-ends et jours fériés", "date_engagement": "2026-06-15", "missions_realisees": 4, "competences": ["Excel", "Gestion de projet", "Anglais"]}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- CAS LIMITES — Pour tester les états d'erreur de la page publique
-- ────────────────────────────────────────────────────────────

-- Carte expirée (il y a 6 mois) — statut actif mais card_expires_at dépassé
INSERT INTO public.members (
  id, first_name, last_name, email, phone,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0011-0000-0000-000000000011',
  'Pierre', 'Dubois',
  'pierre.dubois.expired@marinef-africa.org',
  '+33 1 23 45 67 89',
  'France', 'Paris',
  'membre_ong', 'actif',
  'MF-CARD-EXPIRED-001', 'QRT-EXPIRED1', NOW() - INTERVAL '18 months', NOW() - INTERVAL '6 months',
  '{"note": "Carte expirée — test cas limite"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- Membre inactif
INSERT INTO public.members (
  id, first_name, last_name, email, phone,
  country, city, role, status,
  qr_token,
  role_metadata
) VALUES (
  'a1b2c3d4-0012-0000-0000-000000000012',
  'Alice', 'Inactivée',
  'alice.inactivee@marinef-africa.org',
  '+225 00 00 00 00 00',
  'Côte d''Ivoire', 'San-Pédro',
  'benevole', 'inactif',
  'QRT-INACTIF1',
  '{"note": "Membre inactif — test cas limite"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- Membre suspendu
INSERT INTO public.members (
  id, first_name, last_name, email, phone,
  country, city, role, status,
  member_card_number, qr_token, card_issued_at, card_expires_at,
  role_metadata
) VALUES (
  'a1b2c3d4-0013-0000-0000-000000000013',
  'Bob', 'Suspendu',
  'bob.suspendu@marinef-africa.org',
  '+225 11 22 33 44 55',
  'Côte d''Ivoire', 'Yamoussoukro',
  'agent_terrain', 'suspendu',
  'MF-CARD-SUSPENDED-001', 'QRT-SUSPEN01', NOW() - INTERVAL '8 months', NOW() + INTERVAL '4 months',
  '{"note": "Membre suspendu — test cas limite", "motif_suspension": "Enquête en cours"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- Membre en attente de validation
INSERT INTO public.members (
  id, first_name, last_name, email, phone,
  country, city, role, status,
  role_metadata
) VALUES (
  'a1b2c3d4-0014-0000-0000-000000000014',
  'Claire', 'EnAttente',
  'claire.attente@marinef-africa.org',
  '+225 33 44 55 66 77',
  'Côte d''Ivoire', 'Korhogo',
  'benevole', 'en_attente',
  '{"date_demande": "2026-07-20", "source": "Formulaire en ligne"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- Confirmation
SELECT 
  role::TEXT, 
  status::TEXT, 
  first_name || ' ' || last_name AS nom_complet,
  qr_token,
  CASE 
    WHEN card_expires_at IS NOT NULL AND card_expires_at < NOW() THEN '⚠️ EXPIRÉE'
    WHEN card_expires_at IS NOT NULL THEN '✅ VALIDE'
    ELSE '—'
  END AS carte_statut
FROM public.members
WHERE id IN (
  'a1b2c3d4-0001-0000-0000-000000000001',
  'a1b2c3d4-0002-0000-0000-000000000002',
  'a1b2c3d4-0003-0000-0000-000000000003',
  'a1b2c3d4-0004-0000-0000-000000000004',
  'a1b2c3d4-0005-0000-0000-000000000005',
  'a1b2c3d4-0006-0000-0000-000000000006',
  'a1b2c3d4-0007-0000-0000-000000000007',
  'a1b2c3d4-0008-0000-0000-000000000008',
  'a1b2c3d4-0009-0000-0000-000000000009',
  'a1b2c3d4-0010-0000-0000-000000000010',
  'a1b2c3d4-0011-0000-0000-000000000011',
  'a1b2c3d4-0012-0000-0000-000000000012',
  'a1b2c3d4-0013-0000-0000-000000000013',
  'a1b2c3d4-0014-0000-0000-000000000014'
)
ORDER BY role;

