-- ============================================================
-- MARINE FOUNDATION GLOBAL AFRICA — Seed Data
-- Initialise la BDD Supabase avec les données mock existantes
-- ============================================================

-- ============================================================
-- HERO SLIDES
-- ============================================================
INSERT INTO public.hero_slides (id, image_url, title, subtitle, description, primary_btn_text, secondary_btn_text, sort_order) VALUES
('slide1', 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&q=80&w=1600', 'Marine Foundation Global – Africa', 'Abidjan, Cocody · Côte d''Ivoire', 'Pacific Era For Ocean Civilizations', 'Découvrir nos projets', 'Faire un Don d''Impact', 1),
('slide2', 'https://images.unsplash.com/photo-1489710437720-ebb67ec84dd2?auto=format&fit=crop&q=80&w=1600', 'Bourses d''Éducation d''Excellence', 'Programme National de Bourses CFAE', 'Financement intégral des fournitures et dotation en bicyclettes pour des milliers de jeunes élèves', 'Voir notre Impact Éducatif', 'Devenir Sponsor', 2),
('slide3', 'https://images.unsplash.com/photo-1504150558240-0b4fd8946624?auto=format&fit=crop&q=80&w=1600', 'Énergies Hydroliennes Navales', 'Souveraineté Énergétique des Côtes d''Ivoire', 'Distribution d''hydroliennes Waterotor de 20kW et amélioration des cliniques de secours côtier HDA', 'Découvrir la Technologie', 'Participer au Financement', 3)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PROJECTS
-- ============================================================
INSERT INTO public.projects (id, name, title, sponsor, budget, duration, beneficiaries, location, general_overview, components, progress, image, category, gallery, gantt, financials) VALUES
('fefa', 'FEFA', 'Femmes Entrepreneures Francophones d''Afrique', 'OIF – "La Francophonie avec Elles"', '450 000 EUR', '36 mois', '1 000 femmes', 'Côte d''Ivoire (Abidjan, Bouaké, Yamoussoukro)', 'Le projet FEFA vise à stimuler l''autonomie économique des femmes entrepreneures dans l''espace francophone africain.', '["Formation intensive en gestion financière et marketing digital","Accès facilité aux microcrédits via la Marine Bank of Development (MBD)","Mentorat individuel par des expertes et chefs d''entreprises chevronnés","Mise en réseau de coopératives de femmes francophones d''Afrique de l''Ouest"]', 72, 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800', 'Entreprenariat', '["https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=600","https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=600"]', '[{"id":"1","task":"Diagnostic & Sélection","phase":"Préparation","start":0,"duration":4,"progress":100},{"id":"2","task":"Formations Collectives","phase":"Exécution","start":3,"duration":12,"progress":95}]', '[{"name":"Microcrédits distribués","value":200000,"color":"#C9A84C"},{"name":"Formations & Logistique","value":130000,"color":"#0D2B45"}]'),
('cfae', 'CFAE', 'Chaque Fille à l''École', 'Banque Mondiale / UNICEF / AFD', '850 000 EUR', '48 mois', '2 000 jeunes filles', '6 villes importantes de l''intérieur de la Côte d''Ivoire', 'L''initiative Chaque Fille à l''École lutte contre la déscolarisation des jeunes filles en milieu rural et périurbain.', '["Financement de bourses d''études d''excellence de la 6ème à la Terminale","Fourniture de kits scolaires, manuels officiels et bicyclettes de transport","Subventions directes d''appui aux familles vulnérables","Sensibilisation communautaire contre les mariages précoces"]', 85, 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=800', 'Éducation', '["https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=600"]', '[{"id":"1","task":"Cartographie des bénéficiaires","phase":"Prep","start":0,"duration":6,"progress":100}]', '[{"name":"Bourses directes étudiantes","value":450000,"color":"#C9A84C"},{"name":"Kits & Matériel de transport","value":220000,"color":"#0D2B45"}]'),
('fct', 'FCT', 'Femmes, Coopératives et Terre', 'Banque Mondiale – IDA', '1 200 000 EUR', '48 mois', '5 000 femmes / 50 coopératives', 'Côte d''Ivoire – Portée nationale', 'Ce programme historique aide les femmes rurales à acquérir leur souveraineté économique.', '["Structuration juridique et gouvernance de 50 coopératives agricoles","Formations techniques sur l''agriculture durable","Accompagnement juridique pour la sécurisation foncière","Équipements de mécanisation légère"]', 45, 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=800', 'Environnement & Foncier', '[]', '[]', '[{"name":"Sécurisation Foncier rural","value":480000,"color":"#C9A84C"},{"name":"Équipements agricoles","value":380000,"color":"#0D2B45"}]'),
('sod_project', 'SOD', 'Sea of Dreams – Dômes d''Abri d''Urgence', 'UNICEF / Marine Foundation Africa', '320 000 EUR', '24 mois', '350 mères et enfants protégés', 'Côte d''Ivoire (Littoral d''Abidjan et Grand-Bassam)', 'Le projet Sea of Dreams construit et déploie des dômes d''hébergement éco-conçus et autonomes.', '["Construction de dômes bioclimatiques thermo-isolants","Électrification décentralisée par malles solaires off-grid","Assistance psycho-sociale et ateliers d''affirmation de soi","Infrastructures sanitaires et accès à l''eau potable"]', 90, 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=800', 'Hébergement', '[]', '[]', '[{"name":"Matériaux bioclimatiques dômes","value":160000,"color":"#C9A84C"}]'),
('hda_project', 'HDA Caravanes', 'Health Development Agency – Caravanes Médicales d''Urgence', 'Ministère de la Santé de Côte d''Ivoire / HDA Solutions', '580 000 EUR', '36 mois', '12 500 consultations gratuites dispensées', '6 régions isolées de l''intérieur et du littoral ivoirien', 'Les Caravanes de Santé Mobile parcourent les terroirs isolés de Côte d''Ivoire pour offrir gratuitement de la médecine générale.', '["Déploiement de cliniques mobiles motorisées","Campagnes bimensuelles d''immunisation infantile","Distribution gratuite de trousses de premiers soins","Dépistages gynécologiques d''urgence"]', 71, 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800', 'Soigner', '[]', '[]', '[{"name":"Véhicules cliniques et carburant","value":280000,"color":"#C9A84C"}]')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PARTNERS
-- ============================================================
INSERT INTO public.partners (id, name, type, logo, website) VALUES
('oif', 'OIF – Secrétariat de la Francophonie', 'institutionnel', 'OIF', 'https://www.francophonie.org'),
('unicef', 'UNICEF Afrique', 'institutionnel', 'UNICEF', 'https://www.unicef.org'),
('afd', 'AFD – Agence Française de Développement', 'financier', 'AFD', 'https://www.afd.fr'),
('wb', 'Groupe de la Banque Mondiale', 'financier', 'Banque Mondiale', 'https://www.worldbank.org'),
('govci', 'Gouvernement de Côte d''Ivoire', 'institutionnel', 'Ministère Famille / Femme CI', 'https://www.gouv.ci'),
('mbd_p', 'Marine Bank of Development Corp.', 'financier', 'MBD Financial', '#'),
('ida_wb', 'Association Internationale de Développement (IDA)', 'financier', 'IDA - BM', 'https://ida.worldbank.org'),
('waterotor_co', 'Waterotor Energy Technologies Inc.', 'technique', 'Waterotor Corp', 'https://waterotor.com'),
('hda_tech', 'Health Development Solutions', 'technique', 'HDA Diagnostics', '#'),
('rtici', 'RTI - Radiodiffusion Télévision Ivoirienne', 'media', 'RTI Group', 'https://www.rti.ci'),
('fratmat', 'Fraternité Matin Newspaper', 'media', 'Fratmat', 'https://www.fratmat.info')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- CAMPAIGN STATS
-- ============================================================
INSERT INTO public.campaign_stats (capitaux, bourses_count, agricultrices_count, audit_notes, funding_distribution) VALUES
(2512400, 500, 1240, 'Conforme OIF / BM audits', '[{"label":"Composante 1 : Microfinance agricole féminine & bornages MBD/FCT","count":1250000},{"label":"Composante 2 : Bourses scolaires & distribution vélos CFAE","count":850000},{"label":"Composante 3 : Énergies hydroliennes Waterotor & cliniques HDA","count":412400}]');

-- ============================================================
-- NGO MEMBERS
-- ============================================================
INSERT INTO public.ngo_members (id, name, role, email, phone, organization, region, status, registered_date) VALUES
('member1', 'Adama Traoré', 'moderator', 'adama.traore@marinefoundation.org', '+225 07 48 29 10 11', 'Secrétariat Abidjan Cocody', NULL, 'active', '2026-01-15'),
('member2', 'Awa Diallo', 'agent', 'awa.diallo@marinefoundation.org', '+225 05 11 22 33 44', 'Coopérative Féminine de Bouaké', NULL, 'active', '2026-03-22'),
('member3', 'Dr. Koffi Charles', 'member', 'koffi.charles@academia.ci', '+225 01 99 88 77 66', 'Comité Scientifique Hydrologique', NULL, 'active', '2025-11-02'),
('member4', 'Coopérative Vivrière MBD de Daloa', 'cooperative', 'coop.mbd.daloa@fefa-afrique.org', '+225 44 55 66 77', 'Réseau Microfinance Souveraine', NULL, 'active', '2026-02-10'),
('member5', 'Présidente Aminata Touré', 'president', 'aminata.toure@coop-daloa.org', '+225 05 99 11 00 22', 'Union des Coopératives du Littoral', NULL, 'active', '2026-04-01'),
('member6', 'Koffi N\'Guessan', 'diplomate', 'koffi.nguessan@marinefoundation.org', '+225 01 02 03 04 05', 'Ambassade Marine Abidjan', NULL, 'active', '2026-04-10'),
('member7', 'Fatoumata Koné', 'representant_region', 'fatoumata.kone@marinefoundation.org', '+225 05 55 66 77 88', 'Hub Régional Gbêkê', 'Gbêkê', 'active', '2026-05-01')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- COUNTRY LEADERS
-- ============================================================
INSERT INTO public.country_leaders (id, name, country, email, phone, hub_responsible, status, assigned_date) VALUES
('leader1', 'Amadou Sall', 'Sénégal', 'amadou.sall@marinefoundation.sen', '+221 77 555 44 33', 'Hub Central Côte d''Ivoire', 'active', '2026-02-18'),
('leader2', 'Mariama Sylla', 'Guinée', 'mariama.sylla@marinefoundation.gn', '+224 622 11 22 33', 'Hub Central Côte d''Ivoire', 'active', '2026-03-05'),
('leader3', 'Ibrahim Keïta', 'Mali', 'ibrahim.keita@marinefoundation.ml', '+223 66 11 22 33', 'Hub Central Côte d''Ivoire', 'active', '2026-04-12'),
('leader4', 'Chantal Bongo', 'Gabon', 'chantal.bongo@marinefoundation.ga', '+241 07 44 55 66', 'Hub Central Côte d''Ivoire', 'active', '2026-05-01')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- NGO REPORTS
-- ============================================================
INSERT INTO public.ngo_reports (id, member_id, member_name, member_role, title, content, date, region, status) VALUES
('report1', 'member2', 'Awa Diallo', 'agent', 'Visite de délimitation foncière et cadastre', 'La délimitation provisoire des terres de la coopérative de Logouata (3.5 hectares) a été menée à bien.', '2026-06-05', 'Gagnoa (Logouata)', 'reviewed'),
('report2', 'member1', 'Adama Traoré', 'moderator', 'Coordination distribution bicyclettes Bouaké', 'Nous avons coordonné la réception de 115 bicyclettes CFAE au secrétariat de Bouaké.', '2026-06-08', 'Bouaké (Gbébékro)', 'pending')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- NGO TASKS
-- ============================================================
INSERT INTO public.ngo_tasks (id, assigned_to_id, assigned_to_name, title, description, region, due_date, status, urgency, created_date) VALUES
('task1', 'member2', 'Awa Diallo', 'Sondage microfinance FEFA', 'Vérifier la bonne distribution des microcrédits d''impact auprès des productrices de Gagnoa.', 'Gagnoa', '2026-06-25', 'in_progress', 'medium', '2026-06-10'),
('task2', 'member1', 'Adama Traoré', 'Valider le rapport d''ingénierie Waterotor', 'Vérifier les raccordements électriques de la turbine de Grand-Bassam.', 'Grand-Bassam', '2026-06-18', 'todo', 'high', '2026-06-10')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- FIELD SURVEYS
-- ============================================================
INSERT INTO public.field_surveys (id, investigator_id, investigator_name, respondent_group, region, subject, opinion_text, satisfaction_level, date, location_coords) VALUES
('survey1', 'member2', 'Awa Diallo', 'Mères de familles littorales', 'Grand-Bassam', 'water_access', 'L''accès à l''eau salubre reste la priorité n°1 pour nos foyers.', 4, '2026-06-09', '5.2104, -3.7383'),
('survey2', 'member2', 'Awa Diallo', 'Association des Jeunes Filles de Koun-Fao', 'Bondoukou', 'school_bikes', 'Grâce aux vélos de la fondation, la scolarité de 35 filles a été sauvée cette année.', 5, '2026-06-11', '7.4819, -3.2504')
ON CONFLICT (id) DO NOTHING;
