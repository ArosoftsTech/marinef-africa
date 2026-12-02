/* ───────────────────────────────────────────────────────────────
   SOURCE UNIQUE DE DONNÉES — 5 ACTIONS PHARES EN AFRIQUE
   Utilisée par la grille d'accueil et les pages de détail dédiées.
   ─────────────────────────────────────────────────────────────── */

export interface FeaturedProject {
  /** Slug unique utilisé dans l'URL (#projet/<slug>) */
  slug: string;
  /** Code ou acronyme du programme */
  code: string;
  /** Catégorie officielle */
  category: string;
  /** Titre officiel en casse normale */
  title: string;
  /** Résumé court pour la tuile de l'accueil (3 lignes max) */
  shortSummary: string;
  /** Description complète pour la page de détail */
  fullDescription: string;
  /** Composantes ou axes d'intervention clés */
  components?: string[];
  /** Bailleur institutionnel ou partenaire financeur */
  sponsor?: string;
  /** Budget alloué au programme */
  budget?: string;
  /** Bénéficiaires directs accompagnés */
  beneficiaries?: string;
  /** Pourcentage de progression opérationnelle (0-100) */
  progress?: number;
  /** Durée du programme */
  duration?: string;
  /** Localisation d'intervention */
  location?: string;
  /** Image principale (remplacer par vos photos dans /images/projets/<slug>.webp) */
  image: string;
  /** Cadrage focal (CSS object-position) */
  imageFocus: string;
}

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    slug: 'fefa',
    code: 'FEFA',
    category: 'Entrepreneuriat',
    title: 'Femmes entrepreneures francophones d’Afrique',
    shortSummary:
      'Autonomie économique des femmes entrepreneures de l’espace francophone africain : formation et accompagnement sur mesure.',
    fullDescription:
      'Le projet FEFA vise à stimuler l’autonomie économique des femmes entrepreneures dans l’espace francophone africain. Grâce à des formations rigoureuses, un accompagnement sur mesure et des facilités d’accès au microcrédit en collaboration avec la Marine Bank of Development (MBD), ce projet transforme des initiatives locales en micro-entreprises pérennes et résilientes.',
    components: [
      'Formation intensive en gestion financière et marketing digital',
      'Accès facilité aux microcrédits via la Marine Bank of Development (MBD)',
      'Mentorat individuel par des expertes et cheffes d’entreprises chevronnées',
      'Mise en réseau de coopératives de femmes francophones d’Afrique de l’Ouest',
    ],
    sponsor: 'OIF – « La Francophonie avec Elles »',
    budget: '450 000 EUR',
    beneficiaries: '1 000 femmes',
    progress: 72,
    duration: '36 mois',
    location: 'Côte d’Ivoire (Abidjan, Bouaké, Yamoussoukro)',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200',
    imageFocus: 'center 35%',
  },
  {
    slug: 'cfae',
    code: 'CFAE',
    category: 'Éducation',
    title: 'Chaque fille à l’école',
    shortSummary:
      'Lutter contre la déscolarisation des filles en milieu rural et périurbain en levant les barrières matérielles et financières.',
    fullDescription:
      'L’initiative « Chaque fille à l’école » lutte contre la déscolarisation des jeunes filles en milieu rural et périurbain. Le programme propose de lever les barrières matérielles et financières qui bloquent leur éducation en octroyant des bourses scolaires directes, des kits d’hygiène, un appui économique ciblé à leurs familles, et en menant de vastes actions de sensibilisation communautaire.',
    components: [
      'Financement de bourses d’études d’excellence de la 6ème à la Terminale',
      'Fourniture de kits scolaires, manuels officiels et bicyclettes de transport',
      'Subventions directes d’appui aux familles vulnérables',
      'Sensibilisation communautaire contre les mariages précoces',
    ],
    sponsor: 'Banque Mondiale / UNICEF / AFD',
    budget: '850 000 EUR',
    beneficiaries: '2 000 jeunes filles',
    progress: 85,
    duration: '48 mois',
    location: '6 villes importantes de l’intérieur de la Côte d’Ivoire',
    image: '/images/projets/cfae.webp',
    imageFocus: 'center 30%',
  },
  {
    slug: 'fct',
    code: 'FCT',
    category: 'Environnement & foncier',
    title: 'Femmes, coopératives et terre',
    shortSummary:
      'Aider les femmes rurales à sécuriser légalement leur accès à la terre et à structurer leurs coopératives.',
    fullDescription:
      'Ce programme historique aide les femmes rurales à acquérir leur souveraineté économique en renforçant légalement leur droit d’accès à la terre et en structurant leurs groupements en coopératives solides de production agricole, notamment dans les filières maraîchère, de transformation du manioc et de la noix de cajou.',
    components: [
      'Structuration juridique et gouvernance de 50 coopératives agricoles',
      'Formations techniques sur l’agriculture durable et l’agro-écologie',
      'Accompagnement juridique pour la sécurisation de l’accès foncier rural',
      'Équipements de mécanisation légère et de transformation locale',
    ],
    sponsor: 'Banque Mondiale – IDA',
    budget: '1 200 000 EUR',
    beneficiaries: '5 000 femmes / 50 coopératives',
    progress: 45,
    duration: '48 mois',
    location: 'Côte d’Ivoire – Portée nationale',
    image:
      'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=1200',
    imageFocus: 'center 40%',
  },
  {
    slug: 'sea-of-dreams',
    code: 'SOD',
    category: 'Hébergement',
    title: 'Sea of Dreams – Dômes d’abri d’urgence',
    shortSummary:
      'Construction et déploiement de dômes d’hébergement éco-conçus et autonomes, équipés de malles solaires d’urgence.',
    fullDescription:
      'Le projet Sea of Dreams construit et déploie des dômes d’hébergement éco-conçus et autonomes équipés de malles solaires d’urgence. Conçu pour résister aux agressions du climat littoral, ce programme offre aux mères isolées et à leurs enfants un havre sécurisé de reconstruction sociale de premier niveau.',
    components: [
      'Construction de dômes bioclimatiques thermo-isolants à faible empreinte carbone',
      'Électrification décentralisée par malles solaires off-grid avec batteries lithium',
      'Assistance psycho-sociale et ateliers de réinsertion sociale',
      'Infrastructures sanitaires d’assainissement et accès à l’eau potable autonomes',
    ],
    sponsor: 'UNICEF / Marine Foundation Africa',
    budget: '320 000 EUR',
    beneficiaries: '350 mères et enfants protégés',
    progress: 90,
    duration: '24 mois',
    location: 'Côte d’Ivoire (Littoral d’Abidjan et Grand-Bassam)',
    image:
      'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=1200',
    imageFocus: 'center 45%',
  },
  {
    slug: 'hda-caravanes',
    code: 'HDA Caravanes',
    category: 'Soigner',
    title: 'Health Development Agency – Caravanes médicales d’urgence',
    shortSummary:
      'Caravanes de santé mobile offrant gratuitement la médecine générale dans les terroirs isolés de Côte d’Ivoire.',
    fullDescription:
      'Les Caravanes de Santé Mobile de la Health Development Agency (HDA) parcourent les terroirs isolés de Côte d’Ivoire pour offrir gratuitement de la médecine générale de première urgence, des pédiatries d’immunisation et des allocations de pharmacopées de secours indispensables aux familles rurales marginalisées.',
    components: [
      'Déploiement de cliniques mobiles motorisées entièrement équipées pour la télémédecine',
      'Campagnes bimensuelles d’immunisation infantile et pédiatrique',
      'Distribution gratuite de trousses de premiers soins et pharmacopées essentielles',
      'Dépistages et orientations gynécologiques d’urgence pour les futures mères',
    ],
    sponsor: 'Ministère de la Santé de Côte d’Ivoire / HDA Solutions',
    budget: '580 000 EUR',
    beneficiaries: '12 500 consultations gratuites dispensées',
    progress: 71,
    duration: '36 mois',
    location: '6 régions isolées de l’intérieur et du littoral ivoirien',
    image:
      'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=1200',
    imageFocus: 'center 35%',
  },
];

export function getFeaturedProjectBySlug(slug: string): FeaturedProject | undefined {
  return FEATURED_PROJECTS.find(
    (p) =>
      p.slug === slug ||
      (slug === 'sod_project' && p.slug === 'sea-of-dreams') ||
      (slug === 'hda_project' && p.slug === 'hda-caravanes')
  );
}

