-- ============================================================
-- Migration: create_diplomatic_tables
-- Description: Tables pour la gestion des entités souveraines
-- par les membres diplomates (édition, mise à jour, suppression)
-- ============================================================

-- 1. Diplomatic entities — les 8 organes de souveraineté
CREATE TABLE IF NOT EXISTS diplomatic_entities (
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

-- 2. Diplomatic profiles — extension du profil utilisateur pour les diplomates
CREATE TABLE IF NOT EXISTS diplomatic_profiles (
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

-- 3. Entity edit history — audit trail des modifications
CREATE TABLE IF NOT EXISTS entity_edit_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_slug TEXT NOT NULL,
  field_name TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  edited_by TEXT NOT NULL,
  edited_by_name TEXT,
  edited_at TIMESTAMPTZ DEFAULT now()
);

-- Seed data : les 8 entités souveraines
INSERT INTO diplomatic_entities (slug, acronym, name, description, details, icon, activities, achievements, sort_order) VALUES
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

-- RLS policies
ALTER TABLE diplomatic_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE diplomatic_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE entity_edit_history ENABLE ROW LEVEL SECURITY;

-- Public can read entities
CREATE POLICY "Public can read diplomatic entities"
  ON diplomatic_entities FOR SELECT
  USING (true);

-- Only authenticated diplomats can update entities
CREATE POLICY "Authenticated diplomats can update entities"
  ON diplomatic_entities FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Authenticated diplomats can manage their own profile
CREATE POLICY "Users can manage own diplomatic profile"
  ON diplomatic_profiles FOR ALL
  USING (auth.uid()::text = user_id)
  WITH CHECK (auth.uid()::text = user_id);

-- Authenticated users can insert edit history
CREATE POLICY "Authenticated can insert edit history"
  ON entity_edit_history FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Anyone can read edit history
CREATE POLICY "Public can read edit history"
  ON entity_edit_history FOR SELECT
  USING (true);
