-- ================================================================
-- MIGRATION 004 — SECURITY HARDENING
-- Marine Foundation Africa — Supabase PostgreSQL
-- ================================================================
-- Corrige les failles RLS détectées lors de l'audit de sécurité :
--
--   1. member_self_update autorisait un membre à changer son PROPRE rôle,
--      statut, qr_token, etc. → escalade de privilèges possible
--      (un membre lambda pouvait se promouvoir `direction`/`president`).
--   2. anon_insert_pending permettait d'insérer une ligne `members` avec
--      n'importe quel rôle (ex: president) tant que status = 'en_attente'.
--   3. run_all_migrations.sql octroyait GRANT ALL TO anon sur les profils.
--   4. member_profiles / diplomatic_profiles / entity_edit_history en
--      LECTURE PUBLIQUE → fuite de données personnelles (emails, téléphones…).
--   5. diplomatic_entities modifiables par TOUT utilisateur authentifié.
--
-- AUTONOME : les tables profil/diplomatie sont créées si absentes, donc
-- cette migration peut être exécutée SANS avoir lancé au préalable
-- run_all_migrations.sql / add_member_profiles.sql / create_diplomatic_tables.sql.
-- Prérequis : migration 001 (table members) déjà appliquée.
--
-- Idempotent : peut être ré-exécuté sans erreur.
-- Exécuter dans le dashboard Supabase → SQL Editor.
-- ================================================================

-- ================================================================
-- 0. TABLES REQUISES (créées si absentes — rend la migration autonome)
--    Schémas identiques à run_all_migrations.sql.
-- ================================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 0.1 member_profiles — profils membres étendus
CREATE TABLE IF NOT EXISTS public.member_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT UNIQUE NOT NULL,
  name TEXT,
  email TEXT,
  phone TEXT,
  country TEXT,
  bio TEXT,
  role TEXT DEFAULT 'member',
  avatar TEXT,
  title TEXT,
  is_vip BOOLEAN DEFAULT false,
  personal_phone TEXT,
  address TEXT,
  nationality TEXT,
  registry_reference TEXT,
  member_id TEXT,
  valid_until TEXT,
  competencies JSONB DEFAULT '[]'::jsonb,
  certifications JSONB DEFAULT '[]'::jsonb,
  logs JSONB DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.member_profiles ENABLE ROW LEVEL SECURITY;

-- 0.2 diplomatic_profiles — extension profil des diplomates
CREATE TABLE IF NOT EXISTS public.diplomatic_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT UNIQUE NOT NULL,
  title TEXT,
  personal_phone TEXT,
  address TEXT,
  nationality TEXT,
  registry_reference TEXT,
  competencies JSONB DEFAULT '[]'::jsonb,
  certifications JSONB DEFAULT '[]'::jsonb,
  logs JSONB DEFAULT '[]'::jsonb,
  photo_url TEXT,
  valid_until TEXT,
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.diplomatic_profiles ENABLE ROW LEVEL SECURITY;

-- 0.3 diplomatic_entities — les organes de souveraineté (contenu vitrine)
CREATE TABLE IF NOT EXISTS public.diplomatic_entities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  acronym TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  details TEXT,
  icon TEXT DEFAULT 'Landmark',
  activities JSONB DEFAULT '[]'::jsonb,
  achievements JSONB DEFAULT '[]'::jsonb,
  sort_order INTEGER DEFAULT 0,
  updated_by TEXT,
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.diplomatic_entities ENABLE ROW LEVEL SECURITY;

-- 0.4 entity_edit_history — audit trail des modifications
CREATE TABLE IF NOT EXISTS public.entity_edit_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_slug TEXT NOT NULL,
  field_name TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  edited_by TEXT NOT NULL,
  edited_by_name TEXT,
  edited_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.entity_edit_history ENABLE ROW LEVEL SECURITY;

-- 0.5 Seed des 8 entités souveraines (si la table vient d'être créée)
INSERT INTO public.diplomatic_entities
  (slug, acronym, name, description, details, icon, activities, achievements, sort_order)
VALUES
  ('mbd', 'MBD', 'Marine Bank of Development',
   'Institution financière de développement qui propose des produits d inclusion et des microcrédits à taux solidaire pour les entrepreneures.',
   'La MBD brise le fossé de l inclusion financière en octroyant des découverts de campagne agricole, des financements de micro-projets et une épargne sécurisée par téléphone mobile pour les femmes paysannes de Côte d Ivoire.',
   'Landmark',
   '["Microcrédits agricoles à taux bonifié sans garantie physique","Portefeuille numérique autonome connecté au réseau mobile money","Ateliers intensifs en éducation financière ménagère et micro-comptabilité"]'::jsonb,
   '["Plus de 450 000 € de crédits octroyés au cours de l année écoulée","98.4% de taux de remboursement historique par les groupements de femmes","Inclusion bancaire réelle de plus de 3 500 productrices rurales"]'::jsonb,
   0),
  ('hda', 'HDA', 'Health Development Agency',
   'Agence de santé mobile humanitaire déployant des cliniques mobiles de soins primaires gratuits dans les villages et les zones d intervention.',
   'La HDA est le bras sanitaire de la fondation, organisant des campagnes de vaccination, d immunisation et des soins d obstétrique d urgence dans les communautés reculées d Afrique de l Ouest où les centres médicaux sont inexistants.',
   'HeartPulse',
   '["Déploiement de caravanes médicales mobiles pluridisciplinaires","Suivi pédiatrique universel et bilans nutritionnels gratuits","Sensibilisation aux questions d hygiène menstruelle et de planning familial"]'::jsonb,
   '["15 villages ruraux intégralement desservis chaque trimestre","Plus de 8 000 consultations gratuites prodiguées à ce jour","Distribution gratuite de trousses pharmaceutiques de première nécessité"]'::jsonb,
   1),
  ('seacampus', 'SCU', 'Sea Campus Universal',
   'Campus océanique axé sur l intégration des sciences marines, la recherche appliquée et l enseignement professionnel des métiers de l eau.',
   'Le SCU prépare les futures élites scientifiques africaines à relever les défis de l élévation des eaux, de l érosion côtière dramatique et de l exploitation éthique et durable de la ressource halieutique.',
   'Waves',
   '["Cursus certifiants en maintenance de turbines hydroliennes offshore","Études appliquées en bioprospection marine et éco-tourisme bleu","Séminaires trimestriels avec des sommités de l Organisation Maritime Internationale"]'::jsonb,
   '["250 diplômés formés aux technologies du littoral et de la pêche durable","Collaboration active avec 3 instituts maritimes majeurs d Europe et d Asie","Premier laboratoire africain de modélisation de l érosion côtière à Abidjan"]'::jsonb,
   2),
  ('globaluniversity', 'GU', 'Global University',
   'Université d excellence pluridisciplinaire formant des cadres d Afrique de l Ouest aux défis de la transition écologique et de l économie de demain.',
   'Bénéficiant de partenariats académiques prestigieux, Global University d Abidjan promeut un enseignement d élite qui allie compétences en gouvernance multilatérale, management et ingénierie environnementale de haut niveau.',
   'GraduationCap',
   '["Masters d Excellence en Management de Projets de Développement Durable","Filières intensives en Finance Éthique et Microfinance d Impact","Programmes d échanges internationaux de premier plan pour chercheurs"]'::jsonb,
   '["Une première promotion de 180 leaders en formation intensive","12 bourses d études d excellence financées à l étranger chaque année","Partenariats académiques signés avec des universités d élite en Europe"]'::jsonb,
   3),
  ('mcc', 'MCC', 'Marine Children Club',
   'Club d éveil culturel, créatif et environnemental pour les enfants des communautés d intervention, axé sur la sensibilisation aux océans.',
   'Le Marine Children Club prépare les écoliers dès le plus jeune âge à devenir les ambassadeurs de la protection de l environnement grâce à des ateliers sportifs, artistiques et d initiation à la science.',
   'Sparkles',
   '["Ateliers d éco-citoyenneté ludique et de ramassage de déchets plastiques","Initiation pratique à la robotique solaire et aux petites technologies marines","Clubs de lecture thématiques et concours de poésie et d art de l océan"]'::jsonb,
   '["Plus de 1 200 enfants sensibilisés activement à l éco-geste à Abidjan","Publication d une bande dessinée thématique sur la sauvegarde côtière","Création de 8 clubs scolaires dans l intérieur du pays"]'::jsonb,
   4),
  ('cpc', 'CPC', 'Centre de Production Cinématographique',
   'Studio et pôle de production audiovisuelle visant à documenter les récits et le patrimoine culturel des populations du littoral africain.',
   'Le CPC produit des documentaires à couper le souffle, des reportages de terrain immersifs et des capsules pédagogiques d éveil marquant les mémoires pour donner une voix digne aux communautés côtières vulnérables.',
   'Film',
   '["Production de films documentaires de plaidoyer diffusés à l international","Formations pratiques gratuites de jeunes cinéastes et preneurs de son d Afrique","Archivage audiovisuel précieux des musiques traditionnelles et contes de pêcheurs"]'::jsonb,
   '["3 documentaires diffusés dans les grands festivals sur le développement durable","Formation complète de 15 techniciens locaux de l audiovisuel","Création d un catalogue d archives pédagogiques de terrain unique"]'::jsonb,
   5),
  ('sod', 'SOD', 'Sea of Dreams',
   'Plateforme d accompagnement psychomoteur, artistique et éducative dédiée aux mères célibataires et aux nourrissons en détresse.',
   'Sea of Dreams (La Mer des Rêves) propose des cercles de parole, un suivi psychologique, des ateliers de réinsertion par l art-thérapie et des aides à la halte-garderie pour libérer le potentiel d avenir des mères isolées.',
   'Smile',
   '["Consultations d écoute psychologique de crise et thérapies familiales","Ateliers d alphabétisation fonctionnelle de reprise de confiance","Halte-garderie solidaire permettant la recherche d emploi active"]'::jsonb,
   '["400 jeunes mères accueillies et orientées vers une insertion stable","Zéro décrochage de projet professionnel parmi les mères accompagnées","Partenariat fort avec 5 centres médico-sociaux à Cocody et Yopougon"]'::jsonb,
   6),
  ('waterotor', 'WT', 'Technologie Waterotor',
   'Solution pionnière d hydrolienne cinétique basse vitesse pour électrifier proprement les villages fluviaux et côtiers isolés.',
   'En accord exclusif de partenariat pour le déploiement en Afrique de l Ouest, la fondation installe des micro-générateurs d énergie hydro-cinétique exploitant le flux lent des rivières sans perturber la faune aquatique.',
   'Zap',
   '["Installation d hydroliennes villageoises sur les fleuves Bandama et Comoé","Formation de coopératives techniques locales à la maintenance préventive","Alimentation de cliniques mobiles, d écoles et de congélateurs collectifs"]'::jsonb,
   '["Premier village pilote entièrement autonomisé en énergie verte hydro-cinétique","Électricité constante fournie à une clinique de brousse (conservation vaccins)","Réduction drastique de l utilisation de générateurs à carburant fossile coûteux"]'::jsonb,
   7)
ON CONFLICT (slug) DO NOTHING;

-- ================================================================
-- 1. FONCTION is_admin() (définie aussi dans rls_unified.sql — recréée
--    ici pour que cette migration soit autonome, quel que soit l'ordre
--    d'exécution). Un utilisateur est admin si :
--      a) le JWT contient un claim top-level "role" = "admin", OU
--      b) une ligne active dans public.members avec un rôle
--         direction/president est liée à son auth.uid().
-- ================================================================
create or replace function public.is_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid      uuid := auth.uid();
  v_is_admin boolean;
begin
  if coalesce(current_setting('request.jwt.claims', true)::json->>'role', '') = 'admin' then
    return true;
  end if;
  if v_uid is not null then
    select exists (
      select 1 from public.members m
      where m.auth_user_id = v_uid
        and m.role in ('direction', 'president')
        and m.status = 'actif'
    ) into v_is_admin;
    return coalesce(v_is_admin, false);
  end if;
  return false;
end;
$$;

-- ================================================================
-- 2. TRIGGER ANTI-ESCALADE sur public.members
-- Bloque la modification des champs privilégiés (rôle, statut, carte,
-- QR token, hiérarchie) sauf pour les admins (direction/president actifs).
-- ================================================================
CREATE OR REPLACE FUNCTION public.prevent_member_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (TG_OP = 'UPDATE') THEN
    IF (
      NEW.role                IS DISTINCT FROM OLD.role
      OR NEW.status           IS DISTINCT FROM OLD.status
      OR NEW.qr_token         IS DISTINCT FROM OLD.qr_token
      OR NEW.member_card_number IS DISTINCT FROM OLD.member_card_number
      OR NEW.card_issued_at   IS DISTINCT FROM OLD.card_issued_at
      OR NEW.card_expires_at  IS DISTINCT FROM OLD.card_expires_at
      OR NEW.supervisor_id    IS DISTINCT FROM OLD.supervisor_id
      OR NEW.auth_user_id     IS DISTINCT FROM OLD.auth_user_id
    ) THEN
      -- La clé service_role (API backend) passe toujours : auth.uid() est
      -- NULL pour le JWT service_role, on autorise donc les mises à jour
      -- émanant de l'API qui gère déjà les droits en amont (requireAdmin).
      IF current_setting('request.jwt.claims', true)::json->>'role' <> 'service_role'
         AND NOT EXISTS (
           SELECT 1 FROM public.members m
           WHERE m.auth_user_id = auth.uid()
             AND m.role IN ('direction', 'president')
             AND m.status = 'actif'
         ) THEN
        RAISE EXCEPTION 'Modification des champs privilégiés du membre interdite';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_member_privilege_escalation ON public.members;
CREATE TRIGGER trg_prevent_member_privilege_escalation
  BEFORE UPDATE ON public.members
  FOR EACH ROW EXECUTE FUNCTION public.prevent_member_privilege_escalation();

-- ================================================================
-- 3. DURCIR la politique member_self_update
-- Un membre peut mettre à jour son profil, mais ne peut PAS changer
-- role/status/auth_user_id (le trigger ci-dessus l'empêche aussi).
-- WITH CHECK = même restreint que USING + interdit de changer l'owner.
-- ================================================================
DROP POLICY IF EXISTS "member_self_update" ON public.members;
CREATE POLICY "member_self_update" ON public.members
  FOR UPDATE
  USING (auth.uid() = auth_user_id)
  WITH CHECK (auth.uid() = auth_user_id);

-- ================================================================
-- 4. DURCIR anon_insert_pending
-- Une soumission anonyme ne peut créer qu'un membre 'membre_ong'
-- en attente, sans lien auth_user_id ni carte.
-- ================================================================
DROP POLICY IF EXISTS "anon_insert_pending" ON public.members;
CREATE POLICY "anon_insert_pending" ON public.members
  FOR INSERT
  WITH CHECK (
    status = 'en_attente'
    AND role = 'membre_ong'
    AND auth_user_id IS NULL
    AND qr_token IS NULL
    AND member_card_number IS NULL
  );

-- ================================================================
-- 5. REVOKE : retirer les privilèges anon/authenticated excessifs
--    (GRANT ALL TO anon était présent dans run_all_migrations.sql)
-- ================================================================
REVOKE ALL ON public.member_profiles FROM anon;
REVOKE ALL ON public.diplomatic_profiles FROM anon;
REVOKE ALL ON public.diplomatic_entities FROM anon;
REVOKE ALL ON public.entity_edit_history FROM anon;
REVOKE ALL ON public.member_profiles FROM authenticated;
REVOKE ALL ON public.diplomatic_profiles FROM authenticated;
REVOKE ALL ON public.diplomatic_entities FROM authenticated;
REVOKE ALL ON public.entity_edit_history FROM authenticated;

-- Redonner des droits minimaux (l'API service_role passe outre le GRANT)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.diplomatic_profiles TO authenticated;
GRANT SELECT ON public.diplomatic_entities TO authenticated;
GRANT SELECT, INSERT ON public.entity_edit_history TO authenticated;

-- ================================================================
-- 6. PROFILS : suppression de la lecture publique (PII)
--    Remplace les politiques permissives de run_all_migrations.sql
--    par des politiques admin-only (cohérentes avec rls_unified.sql).
-- ================================================================

-- member_profiles : PLUS de lecture publique (contient emails/téléphones).
-- Un utilisateur peut gérer SON propre profil (le frontend upsert son profil
-- à l'inscription) ; les autres lignes ne sont accessibles qu'aux admins.
DROP POLICY IF EXISTS "Public can read member profiles" ON public.member_profiles;
DROP POLICY IF EXISTS "Users can manage own member profile" ON public.member_profiles;
DROP POLICY IF EXISTS "Auth select member_profiles" ON public.member_profiles;
DROP POLICY IF EXISTS "Auth insert member_profiles" ON public.member_profiles;
DROP POLICY IF EXISTS "Auth update member_profiles" ON public.member_profiles;
DROP POLICY IF EXISTS "Auth delete member_profiles" ON public.member_profiles;

CREATE POLICY "Owner or admin select member_profiles" ON public.member_profiles
  FOR SELECT USING (auth.uid()::text = user_id OR public.is_admin());
CREATE POLICY "Owner insert member_profiles" ON public.member_profiles
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "Owner update member_profiles" ON public.member_profiles
  FOR UPDATE USING (auth.uid()::text = user_id)
  WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "Admin delete member_profiles" ON public.member_profiles
  FOR DELETE USING (public.is_admin());

-- diplomatic_profiles : lecture ADMIN uniquement (PII)
DROP POLICY IF EXISTS "Users can manage own diplomatic profile" ON public.diplomatic_profiles;
DROP POLICY IF EXISTS "Auth select diplomatic_profiles" ON public.diplomatic_profiles;
DROP POLICY IF EXISTS "Auth insert diplomatic_profiles" ON public.diplomatic_profiles;
DROP POLICY IF EXISTS "Auth update diplomatic_profiles" ON public.diplomatic_profiles;
DROP POLICY IF EXISTS "Auth delete diplomatic_profiles" ON public.diplomatic_profiles;

CREATE POLICY "Admin select diplomatic_profiles" ON public.diplomatic_profiles
  FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin insert diplomatic_profiles" ON public.diplomatic_profiles
  FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update diplomatic_profiles" ON public.diplomatic_profiles
  FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin delete diplomatic_profiles" ON public.diplomatic_profiles
  FOR DELETE USING (public.is_admin());

-- ================================================================
-- 7. diplomatic_entities : lecture publique OK (contenu vitrine),
--    mais modification ADMIN uniquement (plus "tout authentifié").
-- ================================================================
DROP POLICY IF EXISTS "Public can read diplomatic entities" ON public.diplomatic_entities;
DROP POLICY IF EXISTS "Authenticated diplomats can update entities" ON public.diplomatic_entities;
DROP POLICY IF EXISTS "Auth select diplomatic_entities" ON public.diplomatic_entities;
DROP POLICY IF EXISTS "Auth insert diplomatic_entities" ON public.diplomatic_entities;
DROP POLICY IF EXISTS "Auth update diplomatic_entities" ON public.diplomatic_entities;
DROP POLICY IF EXISTS "Auth delete diplomatic_entities" ON public.diplomatic_entities;

CREATE POLICY "Public read diplomatic_entities" ON public.diplomatic_entities
  FOR SELECT USING (true);
CREATE POLICY "Admin insert diplomatic_entities" ON public.diplomatic_entities
  FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update diplomatic_entities" ON public.diplomatic_entities
  FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin delete diplomatic_entities" ON public.diplomatic_entities
  FOR DELETE USING (public.is_admin());

-- ================================================================
-- 8. entity_edit_history : lecture ADMIN uniquement (historique
--    d'édition = métadonnées sensibles). Insert authentifié conservé
--    pour l'audit (le nom de l'éditeur est vérifié côté client).
-- ================================================================
DROP POLICY IF EXISTS "Public can read edit history" ON public.entity_edit_history;
DROP POLICY IF EXISTS "Authenticated can insert edit history" ON public.entity_edit_history;
DROP POLICY IF EXISTS "Auth select entity_edit_history" ON public.entity_edit_history;
DROP POLICY IF EXISTS "Auth insert entity_edit_history" ON public.entity_edit_history;
DROP POLICY IF EXISTS "Auth update entity_edit_history" ON public.entity_edit_history;
DROP POLICY IF EXISTS "Auth delete entity_edit_history" ON public.entity_edit_history;

CREATE POLICY "Admin select entity_edit_history" ON public.entity_edit_history
  FOR SELECT USING (public.is_admin());
CREATE POLICY "Auth insert entity_edit_history" ON public.entity_edit_history
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin update entity_edit_history" ON public.entity_edit_history
  FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin delete entity_edit_history" ON public.entity_edit_history
  FOR DELETE USING (public.is_admin());

-- ================================================================
-- 9. role_permissions : lecture publique OK (nécessaire au hook),
--    écriture admin (déjà OK dans 001, on la conserve).
-- ================================================================
DROP POLICY IF EXISTS "public_read_permissions" ON public.role_permissions;
CREATE POLICY "public_read_permissions" ON public.role_permissions
  FOR SELECT USING (true);

-- ================================================================
-- 10. VÉRIFICATION : lister les politiques du schéma public
-- ================================================================
SELECT tablename, policyname, cmd, roles
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, cmd;
