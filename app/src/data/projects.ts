/* ───────────────────────────────────────────────────────────────
   SOURCE DE DONNÉES — PROJETS PHARES (Marine Foundation Africa)
   Données typées avec fonctions getProjects() et getProjectBySlug()
   préparées pour un branchement direct sur Supabase.
   ─────────────────────────────────────────────────────────────── */

export interface ProjectSection {
  title?: string;
  paragraph: string;
}

export interface ProjectData {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string[];
  imageUrl: string;
  alt: string;
  category?: string;
  sponsor?: string;
  budget?: string;
  beneficiaries?: string;
  location?: string;
  progress?: number;
  sections?: ProjectSection[];
}

export const PROJECTS: ProjectData[] = [
  {
    id: 'fefa',
    title: "Femmes entrepreneures francophones d'Afrique",
    slug: 'fefa',
    excerpt:
      "Autonomie économique des femmes entrepreneures de l'espace francophone africain : formation et accompagnement sur mesure.",
    imageUrl:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200',
    alt: "Étalage coloré de fruits et légumes frais sur un marché illustrant l'alimentation et le commerce",
    category: 'Alimentation & Commerce',
    sponsor: 'OIF – « La Francophonie avec Elles »',
    budget: '450 000 EUR',
    beneficiaries: '1 000 femmes',
    location: "Côte d'Ivoire (Abidjan, Bouaké, Yamoussoukro)",
    progress: 72,
    content: [
      "Le programme FEFA (Femmes Entrepreneures Francophones d'Afrique) répond à un enjeu fondamental : l'émancipation économique durable des femmes opérant dans le commerce et la transformation alimentaire.",
      "Sur l'ensemble du territoire ivoirien et de la sous-région, des milliers de commerçantes font face à des barrières d'accès au financement bancaire classique. Le programme met à leur disposition un parcours complet associant formation en gestion comptable simplifiée, transition vers le commerce digital et facilités de microcrédit éthique.",
      "Grâce aux micro-financements octroyés en partenariat avec la Marine Bank of Development (MBD), les bénéficiaires sécurisent leurs chaînes d'approvisionnement en fruits, légumes et denrées vivrières de base, améliorent la conservation de leurs récoltes et augmentent de plus de 40 % leurs revenus nets dès la première année."
    ],
    sections: [
      {
        title: "Formation et gestion financière",
        paragraph: "Chaque participante suit 12 semaines d'ateliers pratiques : calcul de marge, gestion des stocks, tenue de registres et formalisation d'activités pour pérenniser leurs entreprises."
      },
      {
        title: "Accès au microcrédit solidaire",
        paragraph: "Des lignes de crédit rotatif à taux préférentiel permettent aux commerçantes d'acheter en gros directement auprès des coopératives agricoles, réduisant les intermédiaires."
      },
      {
        title: "Mise en réseau des coopératives",
        paragraph: "Un réseau de solidarité féminine relie plus de 50 groupements de Côte d'Ivoire, favorisant les échanges interrégionaux et la mutualisation logistique."
      }
    ]
  },
  {
    id: 'cfae',
    title: "Chaque fille à l'école",
    slug: 'cfae',
    excerpt:
      "Bourses d'études, manuels scolaires et vélos pour lever les obstacles qui éloignent les jeunes filles de la scolarité.",
    imageUrl: '/images/projets/cfae.webp',
    alt: "Écoliers ivoiriens souriants en uniforme recevant des cahiers et fournitures scolaires",
    category: 'Éducation',
    sponsor: 'Banque Mondiale / UNICEF / AFD',
    budget: '850 000 EUR',
    beneficiaries: '2 000 jeunes filles',
    location: "6 départements ruraux de Côte d'Ivoire",
    progress: 85,
    content: [
      "Le projet CFAE (« Chaque Fille à l'École ») est né d'un constat sans appel : dans les zones rurales et périurbaines, la précarité matérielle et l'éloignement géographique contraignent prématurément des milliers de jeunes filles à quitter les bancs de l'école.",
      "Pour briser ce cycle, Marine Foundation Africa a mis en place un dispositif d'appui complet qui prend en charge les frais d'inscription, fournit l'ensemble des manuels scolaires officiels, distribue des kits d'hygiène périodique et remet des bicyclettes adaptées aux collégiennes habitant à plus de 4 km de leur établissement.",
      "Au-delà de l'aide matérielle, des comités d'écoute et de tutorat académique accompagnent chaque élève jusqu'à l'obtention du brevet et du baccalauréat, avec un taux de rétention scolaire exceptionnel supérieur à 94 %."
    ],
    sections: [
      {
        title: "Bourses directes et manuels",
        paragraph: "Prise en charge intégrale des fournitures, cartables et livres du programme national pour soulager les familles agricoles vulnérables."
      },
      {
        title: "Mobilité rurale & Vélos de scolarité",
        paragraph: "Plus de 600 bicyclettes robustes distribuées pour sécuriser et diviser par trois le temps de trajet quotidien des élèves entre leur village et le collège."
      },
      {
        title: "Sensibilisation communautaire",
        paragraph: "Campagnes régulières auprès des chefs de village et des parents pour prévenir les abandons scolaires et les mariages précoces."
      }
    ]
  },
  {
    id: 'fct',
    title: "Femmes, coopératives et terre",
    slug: 'fct',
    excerpt:
      "Sécurisation légale de l'accès à la terre et structuration des coopératives agricoles féminines en milieu rural.",
    imageUrl:
      'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=1200',
    alt: "Femmes agricultrices repiquant le riz dans une rizière inondée",
    category: 'Agriculture & Riziculture',
    sponsor: 'Banque Mondiale – IDA',
    budget: '1 200 000 EUR',
    beneficiaries: '5 000 femmes / 50 coopératives',
    location: "Côte d'Ivoire (Vallée du Bandama, Bas-Sassandra)",
    progress: 45,
    content: [
      "Bien qu'elles constituent la majorité de la main-d'œuvre agricole vivrière en Afrique de l'Ouest, les femmes possèdent moins de 10 % des terres cultivées de manière sécurisée. Le programme FCT (Femmes, Coopératives et Terre) agit directement pour corriger cette inégalité structurelle.",
      "Le programme offre un accompagnement juridique gratuit pour l'enregistrement foncier officiel, la délimitation des parcelles et la signature d'accords d'exploitation à long terme entre les chefferies traditionnelles et les groupements de productrices de riz, de manioc et de maraîchers.",
      "En consolidant les coopératives de femmes, FCT facilite également l'accès à des équipements de mécanisation légère (motoculteurs, batteuses, séchoirs solaires) et diffuse des pratiques d'agro-écologie respectueuses des sols et des nappes phréatiques."
    ],
    sections: [
      {
        title: "Sécurisation juridique foncière",
        paragraph: "Assistance notariale et coutumière pour garantir aux coopératives des droits d'exploitation inaliénables sur des baux de 15 à 25 ans."
      },
      {
        title: "Agro-écologie et riziculture durable",
        paragraph: "Formation aux techniques de culture raisonnée de l'eau, sélection de semences locales résilientes et compostage organique."
      },
      {
        title: "Unités de transformation locale",
        paragraph: "Implantation de petites unités semi-mécanisées pour transformer le riz paddy et le manioc en produits prêts à la commercialisation urbaine."
      }
    ]
  },
  {
    id: 'sea-of-dreams',
    title: "Sea of Dreams – Dômes d'abri d'urgence",
    slug: 'sea-of-dreams',
    excerpt:
      "Construction de dômes bioclimatiques autonomes et électrification solaire pour protéger les communautés côtières.",
    imageUrl:
      'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=1200',
    alt: "Vagues calmes de l'océan Atlantique au lever du soleil illustrant la protection du littoral",
    category: 'Océan & Climat',
    sponsor: 'UNICEF / Marine Foundation Africa',
    budget: '320 000 EUR',
    beneficiaries: '350 mères et enfants protégés',
    location: "Littoral d'Abidjan, Grand-Bassam et San-Pédro",
    progress: 90,
    content: [
      "Le littoral ivoirien subit une érosion côtière accélérée et des tempêtes de plus en plus destructrices, laissant de nombreuses familles vulnérables sans toit protecteur. Le programme Sea of Dreams conçoit et déploie des structures d'hébergement d'urgence à très faible empreinte carbone.",
      "Ces dômes géodésiques thermo-isolés sont fabriqués avec des matériaux locaux composites et conçus pour résister aux vents violents marins et à la corrosion saline. Chaque abri est entièrement autonome en énergie grâce à une malle solaire individuelle équipée de batteries lithium.",
      "Au-delà de l'abri physique, Sea of Dreams propose un cadre d'accueil digne avec accès à l'eau potable purifiée, assainissement autonome et un espace communautaire de soutien médico-psychologique pour les mères isolées et leurs enfants."
    ],
    sections: [
      {
        title: "Architecture géodésique résiliente",
        paragraph: "Structures aérodynamiques montables en 48 heures, capables de résister aux fortes dépressions atmosphériques côtières."
      },
      {
        title: "Malles solaires off-grid",
        paragraph: "Électrification solaire complète : éclairage LED sécurisant, ventilation naturelle et ports de recharge pour la communication d'urgence."
      },
      {
        title: "Protection des écosystèmes côtiers",
        paragraph: "Sensibilisation et implication des habitants abrités dans la replantation des mangroves protectrices contre l'érosion marine."
      }
    ]
  },
  {
    id: 'hda-caravanes',
    title: "Health Development Agency – Caravanes médicales",
    slug: 'hda-caravanes',
    excerpt:
      "Cliniques mobiles motorisées offrant gratuitement soins d'urgence, vaccinations pédiatriques et médicaments essentiels.",
    imageUrl:
      'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=1200',
    alt: "Personnel médical en gants stériles préparant un vaccin d'urgence dans une caravane de santé",
    category: 'Santé & Vaccination',
    sponsor: 'Ministère de la Santé de Côte d’Ivoire / HDA Solutions',
    budget: '580 000 EUR',
    beneficiaries: '12 500 consultations dispensées',
    location: "6 régions sanitaires enclavées de Côte d'Ivoire",
    progress: 71,
    content: [
      "Dans de nombreux terroirs côtiers et ruraux, le premier dispensaire médical se situe à plus de 25 kilomètres de pistes impraticables en saison des pluies. La Health Development Agency (HDA), branche sanitaire de Marine Foundation, comble cette distance critique grâce à ses caravanes de santé mobile.",
      "Des camions tout-terrain spécialement équipés sillonnent les villages enclavés selon un calendrier bimensuel préétabli. Une équipe pluridisciplinaire (médecins généralistes, sages-femmes, infirmiers) dispense des consultations gratuites, assure le dépistage précoce des maladies infectieuses et administre les vaccins pédiatriques indispensables.",
      "Chaque passage de caravane inclut la distribution gratuite de pharmacopées de première nécessité (antipaludéens, antibiotiques de base, réhydratation orale) et la prise en charge médicale d'urgence des femmes enceintes."
    ],
    sections: [
      {
        title: "Cliniques mobiles tout-terrain",
        paragraph: "Véhicules équipés de matériel de diagnostic autonome, réfrigérateurs à vaccins solaires et postes de télémédecine satellitaire."
      },
      {
        title: "Campagnes de vaccination pédiatrique",
        paragraph: "Immunisation systématique des nourrissons et enfants de moins de 5 ans contre la rougeole, la poliomyélite et le tétanos."
      },
      {
        title: "Pharmacie solidaire d'urgence",
        paragraph: "Don gratuit de trousses de premiers soins et de traitements vitaux sous contrôle médical strict directement sur place."
      }
    ]
  }
];

/* ───────────────────────────────────────────────────────────────
   COUCHE D'ACCÈS AUX DONNÉES (Prête pour branchement Supabase)
   ─────────────────────────────────────────────────────────────── */

/**
 * Récupère tous les projets phares (synchrone pour affichage immédiat sans flash)
 */
export function getProjectsSync(): ProjectData[] {
  return PROJECTS;
}

/**
 * Récupère un projet par son slug (synchrone)
 */
export function getProjectBySlugSync(slug: string): ProjectData | undefined {
  if (!slug) return undefined;
  const cleanSlug = slug.toLowerCase().trim();
  return PROJECTS.find(
    (p) =>
      p.slug.toLowerCase() === cleanSlug ||
      p.id.toLowerCase() === cleanSlug ||
      (cleanSlug === 'sod_project' && p.slug === 'sea-of-dreams') ||
      (cleanSlug === 'hda_project' && p.slug === 'hda-caravanes')
  );
}

/**
 * Récupère tous les projets (asynchrone, prévu pour table Supabase 'projects')
 */
export async function getProjects(): Promise<ProjectData[]> {
  // Point d'extension Supabase futur :
  // const { data, error } = await supabase.from('projects').select('*').order('created_at');
  // if (!error && data && data.length > 0) return data;
  return Promise.resolve(PROJECTS);
}

/**
 * Récupère un projet par son slug (asynchrone, prévu pour table Supabase 'projects')
 */
export async function getProjectBySlug(slug: string): Promise<ProjectData | undefined> {
  // Point d'extension Supabase futur :
  // const { data } = await supabase.from('projects').select('*').eq('slug', slug).single();
  // if (data) return data;
  return Promise.resolve(getProjectBySlugSync(slug));
}

