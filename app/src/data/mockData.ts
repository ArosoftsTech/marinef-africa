import { Project, BlogPost, EntityProfile, Partner, TimelineEvent, OrganigramMember, Report, GovernanceCouncilMember } from '../types';

export const OFFICIAL_PROJECTS: Project[] = [
  {
    id: 'fefa',
    name: 'FEFA',
    title: "Femmes Entrepreneures Francophones d'Afrique",
    sponsor: 'OIF – "La Francophonie avec Elles"',
    budget: '450 000 EUR',
    duration: '36 mois',
    beneficiaries: '1 000 femmes',
    location: "Côte d'Ivoire (Abidjan, Bouaké, Yamoussoukro)",
    generalOverview: "Le projet FEFA vise à stimuler l'autonomie économique des femmes entrepreneures dans l'espace francophone africain. Grâce à des formations rigoureuses, un accompagnement sur mesure et des facilités d'accès au microcrédit en collaboration avec la Marine Bank of Development (MBD), ce projet transforme des initiatives locales en micro-entreprises pérennes et résilientes.",
    components: [
      'Formation intensive en gestion financière et marketing digital',
      'Accès facilité aux microcrédits via la Marine Bank of Development (MBD)',
      'Mentorat individuel par des expertes et chefs d’entreprises chevronnés',
      'Mise en réseau de coopératives de femmes francophones d’Afrique de l’Ouest'
    ],
    progress: 72,
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800',
    category: 'Entreprenariat',
    gallery: [
      'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=600'
    ],
    gantt: [
      { id: '1', task: 'Diagnostic & Sélection', phase: 'Préparation', start: 0, duration: 4, progress: 100 },
      { id: '2', task: 'Formations Collectives', phase: 'Exécution', start: 3, duration: 12, progress: 95 },
      { id: '3', task: 'Octroi des Microcrédits MBD', phase: 'Exécution', start: 9, duration: 18, progress: 80 },
      { id: '4', task: 'Suivi et Mentorat', phase: 'Mentorat', start: 6, duration: 24, progress: 60 },
      { id: '5', task: 'Évaluation d’Impact final', phase: 'Clôture', start: 30, duration: 6, progress: 10 }
    ],
    financials: [
      { name: 'Microcrédits distribués', value: 200000, color: '#C9A84C' },
      { name: 'Formations & Logistique', value: 130000, color: '#0D2B45' },
      { name: 'Mentorat & Suivi de terrain', value: 70000, color: '#1A4A6B' },
      { name: 'Audit & Administration', value: 50000, color: '#E8D5A3' }
    ]
  },
  {
    id: 'cfae',
    name: 'CFAE',
    title: 'Chaque Fille à l’École',
    sponsor: 'Banque Mondiale / UNICEF / AFD',
    budget: '850 000 EUR',
    duration: '48 mois',
    beneficiaries: '2 000 jeunes filles',
    location: '6 villes importantes de l’intérieur de la Côte d’Ivoire',
    generalOverview: "L’initiative 'Chaque Fille à l’École' lutte contre la déscolarisation des jeunes filles en milieu rural et périurbain. Le programme propose d'enlever les barrières matérielles et financières qui bloquent leur éducation en octroyant des bourses scolaires directes, des kits d’hygiène, un appui économique ciblé à leurs familles, et en menant de vastes actions de sensibilisation communautaire.",
    components: [
      'Financement de bourses d’études d’excellence de la 6ème à la Terminale',
      'Fourniture de kits scolaires, manuels officiels et bicyclettes de transport',
      'Subventions directes d’appui aux familles vulnérables',
      'Sensibilisation communautaire contre les mariages précoces'
    ],
    progress: 85,
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=800',
    category: 'Éducation',
    gallery: [
      'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=600'
    ],
    gantt: [
      { id: '1', task: 'Cartographie des bénéficiaires', phase: 'Prep', start: 0, duration: 6, progress: 100 },
      { id: '2', task: 'Distribution Bourses & Fournitures', phase: 'Phase Active', start: 4, duration: 36, progress: 92 },
      { id: '3', task: 'Sensibilisation & Mobilisation', phase: 'Phase Active', start: 6, duration: 36, progress: 85 },
      { id: '4', task: 'Soutien tutorat et devoirs', phase: 'Académie', start: 9, duration: 30, progress: 78 },
      { id: '5', task: 'Rapports d’études annuels', phase: 'Reporting', start: 12, duration: 36, progress: 75 }
    ],
    financials: [
      { name: 'Bourses directes étudiantes', value: 450000, color: '#C9A84C' },
      { name: 'Kits & Matériel de transport', value: 220000, color: '#0D2B45' },
      { name: 'Sensibilisation aux familles', value: 110000, color: '#1A4A6B' },
      { name: 'Frais de suivi institutionnels', value: 70000, color: '#E8D5A3' }
    ]
  },
  {
    id: 'fct',
    name: 'FCT',
    title: 'Femmes, Coopératives et Terre',
    sponsor: 'Banque Mondiale – IDA',
    budget: '1 200 000 EUR',
    duration: '48 mois',
    beneficiaries: '5 000 femmes / 50 coopératives',
    location: 'Côte d’Ivoire – Portée nationale',
    generalOverview: "Ce programme historique aide les femmes rurales à acquérir leur souveraineté économique en renforçant légalement leur droit d'accès à la terre et en structurant leurs groupements en coopératives solides de production agricole, notamment dans les filières maraîchère, de transformation du manioc et de la noix de cajou.",
    components: [
      'Structuration juridique et gouvernance de 50 coopératives agricoles',
      'Formations techniques sur l’agriculture durable et agro-écologie de pointe',
      'Accompagnement juridique pour la sécurisation de l’accès foncier rural',
      'Équipements de mécanisation légère et de transformation locale'
    ],
    progress: 45,
    image: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=800',
    category: 'Environnement & Foncier',
    gallery: [
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1605001011156-cbf0b0f67a51?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=600'
    ],
    gantt: [
      { id: '1', task: 'Structuration administrative', phase: 'Initialisation', start: 0, duration: 8, progress: 100 },
      { id: '2', task: 'Négociation & Sécurisation Foncier', phase: 'Juridique', start: 6, duration: 24, progress: 65 },
      { id: '3', task: 'Achat de matériel agricole', phase: 'Mécanisation', start: 12, duration: 18, progress: 40 },
      { id: '4', task: 'Formations agro-écologiques', phase: 'Technologique', start: 9, duration: 24, progress: 50 },
      { id: '5', task: 'Facilités microcrédits récoltes', phase: 'MBD Link', start: 18, duration: 24, progress: 15 }
    ],
    financials: [
      { name: 'Sécurisation Foncier rural', value: 480000, color: '#C9A84C' },
      { name: 'Équipements agricoles solides', value: 380000, color: '#0D2B45' },
      { name: 'Formations agro-écologiques', value: 200000, color: '#1A4A6B' },
      { name: 'Gestion & Transparence administrative', value: 140000, color: '#E8D5A3' }
    ]
  },
  {
    id: 'sod_project',
    name: 'SOD',
    title: 'Sea of Dreams – Dômes d’Abri d’Urgence',
    sponsor: 'UNICEF / Marine Foundation Africa',
    budget: '320 000 EUR',
    duration: '24 mois',
    beneficiaries: '350 mères et enfants protégés',
    location: 'Côte d’Ivoire (Littoral d’Abidjan et Grand-Bassam)',
    generalOverview: 'Le projet Sea of Dreams construit et déploie des dômes d’hébergement éco-conçus et autonomes équipés de malles solaires d’urgence. Conçu pour résister aux agressions du climat littoral, ce programme offre aux mères isolées et à leurs enfants un havre sécurisé de reconstruction sociale de premier niveau.',
    components: [
      'Construction de dômes bioclimatiques thermo-isolants à faible empreinte carbone',
      'Électrification décentralisée par malles solaires off-grid dotées de batteries lithium',
      'Assistance psycho-sociale et ateliers d’affirmation de soi intégrés',
      'Infrastructures sanitaires d’assainissement et accès à l’eau potable autonomes'
    ],
    progress: 90,
    image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=800',
    category: 'Hébergement',
    gallery: [
      'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=600'
    ],
    gantt: [
      { id: '1', task: 'Étude d’ancrage & Maillage littoral', phase: 'Prep', start: 0, duration: 4, progress: 100 },
      { id: '2', task: 'Construction de la coque bioclimatique', phase: 'Construction', start: 3, duration: 9, progress: 95 },
      { id: '3', task: 'Équipement kits solaires autonomes', phase: 'Énergie', start: 8, duration: 6, progress: 90 },
      { id: '4', task: 'Inauguration et accueil des familles', phase: 'Opération', start: 12, duration: 12, progress: 85 }
    ],
    financials: [
      { name: 'Matériaux bioclimatiques dômes', value: 160000, color: '#C9A84C' },
      { name: 'Kits solaires off-grid batteries', value: 80000, color: '#0D2B45' },
      { name: 'Assistance sociale & psychologique', value: 50000, color: '#1A4A6B' },
      { name: 'Suivi de terrain et administration', value: 30000, color: '#E8D5A3' }
    ]
  },
  {
    id: 'hda_project',
    name: 'HDA Caravanes',
    title: 'Health Development Agency – Caravanes Médicales d’Urgence',
    sponsor: 'Ministère de la Santé de Côte d’Ivoire / HDA Solutions',
    budget: '580 000 EUR',
    duration: '36 mois',
    beneficiaries: '12 500 consultations gratuites dispensées',
    location: '6 régions isolées de l’intérieur et du littoral ivoirien',
    generalOverview: 'Les Caravanes de Santé Mobile de la Health Development Agency (HDA) parcourent les terroirs isolés de Côte d’Ivoire pour offrir gratuitement de la médecine générale de première urgence, des pédiatries d’immunisation et des allocations de pharmacopées de secours indispensables aux familles rurales marginalisées.',
    components: [
      'Déploiement de cliniques mobiles motorisées entièrement équipées pour la télémédecine',
      'Campagnes bimensuelles systématiques d’immunisation infantile et pédiatrique',
      'Distribution gratuite de trousses de premiers soins et pharmacopées essentielles',
      'Dépistages et orientations gynécologiques d’urgence pour les futures mères'
    ],
    progress: 71,
    image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800',
    category: 'Soigner',
    gallery: [
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600'
    ],
    gantt: [
      { id: '1', task: 'Approvisionnement camions & cliniques', phase: 'Logistique', start: 0, duration: 6, progress: 100 },
      { id: '2', task: 'Recrutement des médecins de brousse', phase: 'RH', start: 4, duration: 4, progress: 100 },
      { id: '3', task: 'Raid de caravanes intérieures bimensuelles', phase: 'Opération', start: 6, duration: 24, progress: 75 },
      { id: '4', task: 'Distribution pharmacopées directes', phase: 'Soins', start: 6, duration: 30, progress: 60 }
    ],
    financials: [
      { name: 'Véhicules cliniques et carburant', value: 280000, color: '#C9A84C' },
      { name: 'Vaccins pédiatriques & Antibiotiques', value: 150000, color: '#0D2B45' },
      { name: 'Équipes soignantes & Médecins', value: 100000, color: '#1A4A6B' },
      { name: 'Logistique locale et bilans', value: 50000, color: '#E8D5A3' }
    ]
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'vision-oceans',
    title: 'Marine Foundation Global Africa : notre vision pour les océans et le développement',
    subtitle: 'La fondation internationale inaugure son siège africain à Abidjan pour porter le message de la civilisation océanique.',
    excerpt: 'Sous le haut patronage de la présidente Koura Niele Ouattara, découvrez les axes majeurs d’engagement pour bâtir une ère de paix et d’essor économique.',
    content: `À l’aube d’un siècle où le destin de l’humanité et la santé des océans fusionnent de manière indissociable, la Marine Foundation Global lance officiellement ses ambitions majeures pour le continent africain. Depuis sa nouvelle maison hégémonique à Abidjan, Cocody (Côte d’Ivoire), la fondation pose les briques d’un dôme stratégique : **"Pacific Era For Ocean Civilizations – United Five Oceans, Corporate Kingdom"**.

Cette vision ne se limite pas à la simple conservation maritime ; elle repense profondément l’organisation sociale et industrielle en intégrant le savoir millénaire, les techniques durables et l’excellence entrepreneuriale. 

### Un hub stratégique universel
La position clé d'Abidjan représente une importance vitale. La Côte d’Ivoire, avec sa façade atlantique vibrante, sert de passerelle privilégiée pour diffuser des solutions novatrices d'assainissement, de formation de haut niveau et d'énergies renouvelables décentralisées.

Le plan décennal mis en avant par la fondation, sous l'égide de la directrice et présidente Afrique **Koura Niele Ouattara**, repose sur trois piliers d'action :
1. **Éduquer et Élever** : Par l'entremise du fleuron académique *Global University* et *Sea Campus Universal*.
2. **Financer et Concrétiser** : Via l'accompagnement financier fourni par la *Marine Bank of Development (MBD)*, brisant l'exclusion des petites exploitations.
3. **Soigner et Protéger** : Par l'action concrète de la *Health Development Agency (HDA)* et le développement de technologies renouvelables révolutionnaires, telles que le dispositif d’énergie cinétique *Waterotor*.

*« Nous unissons les cinq océans pour bâtir des passerelles de prospérité, d’esprit communautaire et d’excellence. L’Afrique est le cœur battant de cette transformation collective »*, déclare solennellement la Présidente Koura Niele Ouattara lors de la cérémonie officielle d’ouverture.`,
    category: 'Événement',
    date: '2026-06-01',
    author: 'Koura Niele Ouattara',
    image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=800',
    readTime: '5 min',
    likes: 124,
    comments: [
      { id: '1', author: 'Koffi Benjamin', text: 'Une initiative magnifique et vitale pour la Côte d\'Ivoire et toute la sous-région !', date: '2026-06-02' },
      { id: '2', author: 'Dr. Aminata Touré', text: 'En tant que chercheuse en biologie marine, je salue l\'intégration des aspects d\'éducation supérieure et de finance agricole.', date: '2026-06-03' }
    ]
  },
  {
    id: 'scolarisation-filles',
    title: 'Pourquoi scolariser les filles est le meilleur investissement en Côte d’Ivoire',
    subtitle: 'Retour sur les avancées spectaculaires et les défis majeurs relevés par le projet CFAE - Chaque Fille à l’École.',
    excerpt: 'En mobilisant d’importantes bourses et des partenariats internationaux avec l’UNICEF et l’AFD, nous donnons le pouvoir à une nouvelle génération de leaders.',
    content: `Dans de nombreuses communautés rurales de Côte d’Ivoire, les barrières socioculturelles et financières empêchent encore trop de talentueuses jeunes filles de poursuivre leurs études au-delà du cycle primaire. Notre projet pilote **CFAE (Chaque Fille à l’École)** démontre chaque jour qu’une fille éduquée est un levier de transformation massive pour sa famille entière.

### Lutter contre le décrochage précoce
Le projet CFAE compense les coûts indirects de l’éducation qui pèsent sur les ménages agricoles :
- **Transports sécurisés** : Distribution de vélos robustes pour raccourcir les trajets entre les hameaux éloignés et les collèges.
- **Droit à la dignité** : Rénovation de blocs sanitaires spécifiquement équipés et distribution de kits menstruels.
- **Bourses de vie** : Une aide financière mensuelle versée aux tuteurs pour décourager les mariages et grossesses précoces.

### Des résultats mesurables
Sur les 2 000 boursières réparties dans 6 villes de l’intérieur, nous observons un taux exceptionnel de **97% de réussite et de continuation** à la rentrée suivante. Ces filles s'orientent désormais avec audace vers des carrières scientifiques, environnementales, ou de gestion.

*« Avec la bourse de la Marine Foundation, mes parents n'ont plus eu peur des frais académiques. Aujourd'hui, je rêve d'intégrer la Sea Campus Universal pour étudier la biodiversité marine ! »*, témoigne Amélie K., 15 ans, boursière de Daloa.`,
    category: 'Éducation',
    date: '2026-05-24',
    author: 'Equipe CFAE',
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=800',
    readTime: '4 min',
    likes: 98,
    comments: [
      { id: '1', author: 'Mariam C.', text: 'Merci pour cette action formidable. Amélie est une source d\'inspiration.', date: '2026-05-25' }
    ]
  },
  {
    id: 'autonomisation-cooperatives',
    title: 'La coopérative agricole, levier de l’autonomisation des femmes',
    subtitle: 'Comment le projet FCT structure les groupements de Côte d’Ivoire en pôles d’exportation durable.',
    excerpt: 'Grâce au soutien solide de l’IDA de la Banque Mondiale, 50 coopératives obtiennent de l’équipement lourd et des microcrédits de récoltes stratégiques.',
    content: `À travers toute la Côte d'Ivoire, les femmes effectuent près de 60% des travaux de production maraîchère, mais ne détiennent qu’une infime fraction des titres d'exploitation légale. Ce fossé foncier et managérial limite considérablement leur accès au crédit et aux équipements qui soulagent la pénibilité du labeur.

Le projet **Femmes, Coopératives et Terre (FCT)** résout cette asymétrie historique :

### 1. La force du collectif structuré
En fédérant les petites productrices isolées au sein de coopératives solides, la Marine Foundation facilite leur reconnaissance juridique. Les femmes apprennent à gérer un conseil d'administration, à négocier des contrats d'approvisionnement en direct et à sécuriser leurs débouchés.

### 2. Technologie & Mécanisation légère
Grâce à nos financements, les coopératives bénéficient de broyeuses de manioc mécaniques et de systèmes d'irrigation à pompe solaire. Le gain de temps permet aux mères de se former et d'investir de nouveaux créneaux à forte valeur ajoutée.

### 3. La sécurisation foncière
En impliquant les autorités coutumières locales, nous rédigeons et enregistrons des certificats fonciers légaux garantissant la jouissance de la terre par les femmes sur le long terme. C’est une première victoire juridique qui débloque de nombreuses carrières d'entrepreneures de la terre.`,
    category: 'Environnement & Foncier',
    date: '2026-05-15',
    author: 'Direction Projets FCT',
    image: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=800',
    readTime: '6 min',
    likes: 142,
    comments: []
  },
  {
    id: 'mbd-credit-agricole',
    title: 'Marine Bank of Development : l’accès au crédit pour toutes',
    subtitle: 'La MBD brise l’exclusion bancaire en proposant des produits financiers éthiques adaptés aux entrepreneures.',
    excerpt: 'Découvrez comment notre institution financière intégrée offre des microcrédits à taux préférentiel de démarrage pour propulser l’économie rurale.',
    content: `Pour une femme entrepreneure sans garanties immobilières classiques, obtenir un prêt dans une grande banque de la place relève souvent de l'impossible. C’est pour répondre de façon concrète et digne à ce besoin d'investissement que la **Marine Bank of Development (MBD)**, entité financière de la fondation, a vu le jour.

### Un modèle financier alternatif et éthique
La MBD ne cherche pas le profit maximum, mais **l'impact de développement maximal**. Nous fondons nos processus d’analyse non pas sur les collatéraux physiques, mais sur la viabilité des projets, le suivi de mentorat de la fondation, et le cautionnement solidaire entre paires au sein de groupements de confiance.

### Nos outils innovants
- **Microcrédits de Démarrage (Taux Rapproché)** : Destinés au petit équipement ou stocks initiaux.
- **Financement de Campagnes Récoltes** : Pour permettre aux coopératives maraîchères de conserver et revendre leurs récoltes au moment où les cours sont les plus avantageux.
- **Portefeuille Mobile Intégré** : En partenariat avec les leaders des télécoms (Orange, MTN, Wave), permettant le remboursement fluide et dématérialisé sans nécessiter de longs déplacements fastidieux en agence.

Le taux de remboursement exceptionnel de **98.4%** enregistré sur notre première cohorte du projet FEFA témoigne du sens rigoureux des affaires et de la responsabilité des entrepreneures ivoiriennes.`,
    category: 'Finance éthique',
    date: '2026-05-02',
    author: 'Jean-Marc Yacé (Conseil MBD)',
    image: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=800',
    readTime: '4 min',
    likes: 110,
    comments: [
      { id: '1', author: 'Fatimata D.', text: 'La MBD est une bouffée d\'air frais pour nos petites activités de commerce à Bouaké. Procédure simple et respectueuse !', date: '2026-05-03' }
    ]
  },
  {
    id: 'appel-aux-partenaires-afrique',
    title: 'Rejoignez notre mission : grand appel à partenaires institutionnels et techniques',
    subtitle: 'La fondation lance une campagne internationale de partenariats multi-secteurs pour étendre son réseau.',
    excerpt: 'Que vous soyez un fonds d’investissement éthique, une ONG médicale ou un partenaire technologique, associez-vous à nos 8 entités.',
    content: `La grandeur de notre feuille de route pour le continent exige une alliance de compétences d'exception. À la Marine Foundation Global Africa, nous croyons fermement qu'aucun changement durable ne se fait en silo. 

C’est pourquoi nous ouvrons grand nos portes aux organisations, gouvernements, entreprises et institutions technologiques désireux d’apporter leur brique à l'édifice de la *Civilisation Océanique Pacific*.

### Pourquoi collaborer avec nous ?
Collaborer avec la Marine Foundation Africa, c’est s'assurer d’un partenaire local d’une intégrité absolue, fort d’une insertion communautaire éprouvée et disposant de structures d’accueil modernes à Abidjan pour piloter des initiatives à fort impact :

- **Rigueur administrative de premier rang** : Audits financiers internationaux transparents.
- **Portefeuille d\'entités diversifié** : De la clinique médicale mobile (*Health Development Agency*) à l'éducation supérieure (*Global University*), pour un impact holistique.
- **Rapports d'impact mesurables** : Indicateurs rigoureux fondés sur les objectifs de développement durable (ODD).

### Domaines d’alliance stratégique prioritaires
Nous mobilisons actuellement des ressources clés pour renforcer trois initiatives urgentes prévues pour le deuxième semestre 2026, notamment l'électrification rurale par hydroliennes et la distribution de nouvelles bourses d’excellence.`,
    category: 'Partenariats',
    date: '2026-04-20',
    author: 'Secrétariat Général',
    image: 'https://images.unsplash.com/photo-1521737711867-e3b90473bd58?auto=format&fit=crop&q=80&w=800',
    readTime: '5 min',
    likes: 165,
    comments: []
  }
];

export const REPORTS: Report[] = [
  {
    id: 'rpt-annual-2025',
    title: "Rapport de Gouvernance d'Établissement & d'Impact Consolidé",
    description: "États d'avancement certifiés de l'autonomisation des femmes (FEFA), de la scolarisation (CFAE) et des subventions de micro-projets en Afrique de l'Ouest.",
    category: 'annual',
    fileName: 'MFC_Consolidated_Impact_Statement_2025.pdf',
    fileSize: '3.4 MB',
    year: '2025',
    date: 'Janvier 2026',
    badge: 'KPMG Audited',
    color: 'border-emerald-500/25 text-emerald-400 bg-emerald-500/5',
    sortOrder: 0,
  },
  {
    id: 'rpt-annual-2024',
    title: "Pacte Agro-écologique, Droits Fonciers & Restructuration FCT",
    description: "Enquêtes de terrain sur l'acquisition de terres arables par les femmes et les coopératives maraîchères de Yamoussoukro, Bouaké et Gagnoa.",
    category: 'annual',
    fileName: 'MFC_Land_Sovereignty_Agro_FCT_2024.pdf',
    fileSize: '4.1 MB',
    year: '2024',
    date: 'Mars 2026',
    badge: 'Actes de Terrains',
    color: 'border-amber-500/25 text-amber-500 bg-amber-500/5',
    sortOrder: 1,
  },
  {
    id: 'rpt-annual-2023',
    title: "Réflecteur Académique & Bourses d'Insertion Scolaire CFAE",
    description: "Revue méthodologique de transport décentralisé pour jeunes filles en danger de déscolarisation et distribution de micro-bourses universitaires de secours.",
    category: 'annual',
    fileName: 'MFC_Academic_Scholarships_Transit_CFAE_2023.pdf',
    fileSize: '2.9 MB',
    year: '2023',
    date: 'Février 2026',
    badge: 'Étude Académique',
    color: 'border-sky-500/25 text-sky-400 bg-sky-500/5',
    sortOrder: 2,
  },
  {
    id: 'rpt-tech-impact-2025',
    title: "Rapport d'Impact Social 2025",
    description: "Analyse complète des indicateurs d'impact social des programmes FEFA, CFAE et FCT sur les communautés côtières.",
    category: 'technical',
    fileName: 'Rapport_Marine_Foundation_Impact_2025.pdf',
    fileSize: '2.4 MB',
    year: '2025',
    date: 'Janvier 2026',
    sortOrder: 3,
  },
  {
    id: 'rpt-tech-waterotor',
    title: "Étude Hydrolienne Waterotor Comoé",
    description: "Rapport technique sur le déploiement des hydroliennes Waterotor sur le fleuve Comoé et l'autonomisation énergétique des villages riverains.",
    category: 'technical',
    fileName: 'Etude_Technique_Waterotor_Africa.pdf',
    fileSize: '4.8 MB',
    year: '2026',
    date: 'Mars 2026',
    sortOrder: 4,
  },
  {
    id: 'rpt-tech-audit-mbd',
    title: "États Financiers Consolidés - Audit MBD",
    description: "Audit financier complet de la Marine Bank of Development, certification des comptes et conformité réglementaire.",
    category: 'technical',
    fileName: 'Audit_Comptable_MBD_West_Africa.pdf',
    fileSize: '1.1 MB',
    year: '2025',
    date: 'Février 2026',
    sortOrder: 5,
  },
];

export const ORGANIGRAM_MEMBERS: OrganigramMember[] = [
  {
    id: 'org-1',
    name: 'Koura Niele Ouattara',
    position: "Conseil d'Administration (Présidente)",
    phone: '0747559956',
    department: "Conseil d'Administration",
    level: 0,
    sortOrder: 0,
  },
  {
    id: 'org-2',
    name: 'Haidara Lacine',
    position: 'Direction Executive (D/E)',
    phone: '0505733152',
    department: 'Direction Executive',
    level: 1,
    parentId: 'org-1',
    sortOrder: 0,
  },
  {
    id: 'org-3',
    name: 'Dosso Yaya',
    position: 'Coordination des Actions',
    phone: '0709172531',
    department: 'Coordination des Actions',
    level: 2,
    parentId: 'org-2',
    sortOrder: 0,
  },
  {
    id: 'org-4-1',
    name: 'Coulibaly Moussa',
    position: 'Département Gestion des Projets',
    phone: '0757815744',
    department: 'Gestion des Projets',
    level: 3,
    parentId: 'org-3',
    sortOrder: 0,
  },
  {
    id: 'org-4-2',
    name: 'Silue Tiangazion Lacine',
    position: 'Département Administration et Finance',
    phone: '0708087373',
    department: 'Administration et Finance',
    level: 3,
    parentId: 'org-3',
    sortOrder: 1,
  },
  {
    id: 'org-4-3',
    name: 'Mme Popo née Ouattara Anne Siwagnomete',
    position: 'Santé, Éducation et Actions Sociales',
    phone: '0777804550',
    department: 'Santé, Éducation et Actions Sociales',
    level: 3,
    parentId: 'org-3',
    sortOrder: 2,
  },
  {
    id: 'org-4-4',
    name: 'Jennifer Kakpo',
    position: 'Infrastructures, Industrie et Innovation',
    phone: '+33781273580',
    department: 'Infrastructures, Industrie et Innovation',
    level: 3,
    parentId: 'org-3',
    sortOrder: 3,
  },
  {
    id: 'org-4-5',
    name: 'M. Kouakou Eugene',
    position: 'Agriculture, Développement Rural et Changement Climatique',
    phone: '0777052445',
    department: 'Agriculture, Développement Rural',
    level: 3,
    parentId: 'org-3',
    sortOrder: 4,
  },
  {
    id: 'org-4-6',
    name: 'Me Djire Ousmane',
    position: 'Paix, Justice et Citoyenneté',
    phone: '0707578646',
    department: 'Paix, Justice et Citoyenneté',
    level: 3,
    parentId: 'org-3',
    sortOrder: 5,
  },
  {
    id: 'org-4-7',
    name: 'Koffi Paule Helene',
    position: 'Formation et Renforcement des Capacités',
    phone: '0767929211',
    department: 'Formation et Renforcement',
    level: 3,
    parentId: 'org-3',
    sortOrder: 6,
  },
  {
    id: 'org-4-8',
    name: 'Kouame N\'da Koffi Christophe',
    position: 'Communication et TIC',
    phone: '0747707925',
    department: 'Communication et TIC',
    level: 3,
    parentId: 'org-3',
    sortOrder: 7,
  },
  {
    id: 'org-5-1',
    name: 'Coulibaly Apalo Stephane',
    position: 'Directeur Projets, Financement et Partenariats',
    phone: '0777262234',
    department: 'Gestion des Projets',
    level: 4,
    parentId: 'org-4-1',
    sortOrder: 0,
  },
  {
    id: 'org-5-2',
    name: 'Olivier Diabou Bagnimo',
    position: 'Directeur Suivi-Évaluation des Projets',
    phone: '0707556856',
    department: 'Gestion des Projets',
    level: 4,
    parentId: 'org-4-1',
    sortOrder: 1,
  },
  {
    id: 'org-5-3',
    name: 'Traore Mamadou',
    position: 'Ressources Humaines',
    phone: '0709813640',
    department: 'Administration et Finance',
    level: 4,
    parentId: 'org-4-2',
    sortOrder: 0,
  },
  {
    id: 'org-5-4',
    name: 'Traore Drissa',
    position: 'Finances et Comptabilité',
    phone: '0757968386',
    department: 'Administration et Finance',
    level: 4,
    parentId: 'org-4-2',
    sortOrder: 1,
  },
];

export const GOVERNANCE_COUNCIL_MEMBERS: GovernanceCouncilMember[] = [];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'tl-2013',
    year: '2013',
    title: 'Création de la Marine Foundation',
    description: 'Pose des fondations supranationales de leadership pour l\'éducation, l\'excellence académique et la préservation marine.',
    sortOrder: 0
  },
  {
    id: 'tl-2018',
    year: '2018',
    title: 'Lancement des agences autonomes',
    description: 'Création de la Health Development Agency (HDA) et de la Marine Bank of Development (MBD) pour le microcrédit agricole.',
    sortOrder: 1
  },
  {
    id: 'tl-2022',
    year: '2022',
    title: 'Établissement de la Sea Campus Universal',
    description: 'Signature des premiers partenariats universitaires internationaux pour de l\'ingénierie et de la science océanographique.',
    sortOrder: 2
  },
  {
    id: 'tl-2025',
    year: '2025',
    title: 'Ouverture du pavillon Afrique à Abidjan',
    description: 'Inauguration du hub stratégique africain à Abidjan, Cocody, sous l\'égide de la présidente Koura Niele Ouattara.',
    sortOrder: 3
  },
  {
    id: 'tl-2026',
    year: '2026',
    title: 'Expansion des projets FEFA, CFAE et FCT',
    description: 'Financement massif par des bailleurs de premier rang et déploiement de technologies renouvelables marines (Waterotor).',
    sortOrder: 4
  }
];

export const ENTITY_PROFILES: EntityProfile[] = [
  {
    id: 'mbd',
    name: 'Marine Bank of Development',
    acronym: 'MBD',
    desc: 'Institution financière de développement qui propose des produits d’inclusion et des microcrédits à taux solidaire pour les entrepreneures.',
    icon: 'Landmark',
    details: 'La MBD brise le fossé de l\'inclusion financière en octroyant des découverts de campagne agricole, des financements de micro-projets et une épargne sécurisée par téléphone mobile pour les femmes paysannes de Côte d\'Ivoire.',
    activities: [
      'Microcrédits agricoles à taux bonifié sans garantie physique',
      'Portefeuille numérique autonome connecté au réseau mobile money',
      'Ateliers intensifs en éducation financière ménagère et micro-comptabilité'
    ],
    achievements: [
      'Plus de 450 000 € de crédits octroyés au cours de l\'année écoulée',
      '98.4% de taux de remboursement historique par les groupements de femmes',
      'Inclusion bancaire réelle de plus de 3 500 productrices rurales'
    ]
  },
  {
    id: 'hda',
    name: 'Health Development Agency',
    acronym: 'HDA',
    desc: 'Agence de santé mobile humanitaire déployant des cliniques mobiles de soins primaires gratuits dans les villages et les zones d’intervention.',
    icon: 'HeartPulse',
    details: 'La HDA est le bras sanitaire de la fondation, organisant des campagnes de vaccination, d’immunisation et des soins d’obstétrique d’urgence dans les communautés reculées d’Afrique de l’Ouest où les centres médicaux sont inexistants.',
    activities: [
      'Déploiement de caravanes médicales mobiles pluridisciplinaires',
      'Suivi pédiatrique universel et bilans nutritionnels gratuits',
      'Sensibilisation aux questions d’hygiène menstruelle et de planning familial'
    ],
    achievements: [
      '15 villages ruraux intégralement desservis chaque trimestre',
      'Plus de 8 000 consultations gratuites prodiguées à ce jour',
      'Distribution gratuite de trousses pharmaceutiques de première nécessité'
    ]
  },
  {
    id: 'seacampus',
    name: 'Sea Campus Universal',
    acronym: 'SCU',
    desc: 'Campus océanique axé sur l’intégration des sciences marines, la recherche appliquée et l’enseignement professionnel des métiers de l’eau.',
    icon: 'Waves',
    details: 'Le SCU prépare les futures élites scientifiques africaines à relever les défis de l’élévation des eaux, de l’érosion côtière dramatique et de l’exploitation éthique et durable de la ressource halieutique.',
    activities: [
      'Cursus certifiants en maintenance de turbines hydroliennes offshore',
      'Études appliquées en bioprospection marine et éco-tourisme bleu',
      'Séminaires trimestriels avec des sommités de l’Organisation Maritime Internationale'
    ],
    achievements: [
      '250 diplômés formés aux technologies du littoral et de la pêche durable',
      'Collaboration active avec 3 instituts maritimes majeurs d\'Europe et d\'Asie',
      'Premier laboratoire africain de modélisation de l’érosion côtière à Abidjan'
    ]
  },
  {
    id: 'globaluniversity',
    name: 'Global University',
    acronym: 'GU',
    desc: 'Université d’excellence pluridisciplinaire formant des cadres d’Afrique de l’Ouest aux défis de la transition écologique et de l’économie de demain.',
    icon: 'GraduationCap',
    details: 'Bénéficiant de partenariats académiques prestigieux, Global University d’Abidjan promeut un enseignement d\'élite qui allie compétences en gouvernance multilatérale, management et ingénierie environnementale de haut niveau.',
    activities: [
      'Masters d\'Excellence en Management de Projets de Développement Durable',
      'Filières intensives en Finance Éthique et Microfinance d\'Impact',
      'Programmes d\'échanges internationaux de premier plan pour chercheurs'
    ],
    achievements: [
      'Une première promotion de 180 leaders en formation intensive',
      '12 bourses d\'études d\'excellence financées à l\'étranger chaque année',
      'Partenariats académiques signés avec des universités d\'élite en Europe'
    ]
  },
  {
    id: 'mcc',
    name: 'Marine Children Club',
    acronym: 'MCC',
    desc: 'Club d’éveil culturel, créatif et environnemental pour les enfants des communautés d’intervention, axé sur la sensibilisation aux océans.',
    icon: 'Sparkles',
    details: 'Le Marine Children Club prépare les écoliers dès le plus jeune âge à devenir les ambassadeurs de la protection de l’environnement grâce à des ateliers sportifs, artistiques et d\'initiation à la science.',
    activities: [
      'Ateliers d\'éco-citoyenneté ludique et de ramassage de déchets plastiques',
      'Initiation pratique à la robotique solaire et aux petites technologies marines',
      'Clubs de lecture thématiques et concours de poésie et d\'art de l’océan'
    ],
    achievements: [
      'Plus de 1 200 enfants sensibilisés activement à l’éco-geste à Abidjan',
      'Publication d’une bande dessinée thématique sur la sauvegarde côtière',
      'Création de 8 clubs scolaires dans l’intérieur du pays'
    ]
  },
  {
    id: 'cpc',
    name: 'Centre de Production Cinématographique',
    acronym: 'CPC',
    desc: 'Studio et pôle de production audiovisuelle visant à documenter les récits et le patrimoine culturel des populations du littoral africain.',
    icon: 'Film',
    details: 'Le CPC produit des documentaires à couper le souffle, des reportages de terrain immersifs et des capsules pédagogiques d’éveil marquant les mémoires pour donner une voix digne aux communautés côtières vulnérables.',
    activities: [
      'Production de films documentaires de plaidoyer diffusés à l\'international',
      'Formations pratiques gratuites de jeunes cinéastes et preneurs de son d\'Afrique',
      'Archivage audiovisuel précieux des musiques traditionnelles et contes de pêcheurs'
    ],
    achievements: [
      '3 documentaires diffusés dans les grands festivals sur le développement durable',
      'Formation complète de 15 techniciens locaux de l’audiovisuel',
      'Création d’un catalogue d’archives pédagogiques de terrain unique'
    ]
  },
  {
    id: 'sod',
    name: 'Sea of Dreams',
    acronym: 'SOD',
    desc: 'Plateforme d’accompagnement psychomoteur, artistique et éducative dédiée aux mères célibataires et aux nourrissons en détresse.',
    icon: 'Smile',
    details: 'Sea of Dreams (La Mer des Rêves) propose des cercles de parole, un suivi psychologique, des ateliers de réinsertion par l’art-thérapie et des aides à la halte-garderie pour libérer le potentiel d’avenir des mères isolées.',
    activities: [
      'Consultations d’écoute psychologique de crise et thérapies familiales',
      'Ateliers d’alphabétisation fonctionnelle de reprise de confiance',
      'Halte-garderie solidaire permettant la recherche d’emploi active'
    ],
    achievements: [
      '400 jeunes mères accueillies et orientées vers une insertion stable',
      'Zéro décrochage de projet professionnel parmi les mères accompagnées',
      'Partenariat fort avec 5 centres médico-sociaux à Cocody et Yopougon'
    ]
  },
  {
    id: 'waterotor',
    name: 'Technologie Waterotor',
    acronym: 'WT',
    desc: 'Solution pionnière d’hydrolienne cinétique basse vitesse pour électrifier proprement les villages fluviaux et côtiers isolés.',
    icon: 'Zap',
    details: 'En accord exclusif de partenariat pour le déploiement en Afrique de l’Ouest, la fondation installe des micro-générateurs d’énergie hydro-cinétique exploitant le flux lent des rivières sans perturber la faune aquatique.',
    activities: [
      'Installation d\'hydroliennes villageoises sur les fleuves Bandama et Comoé',
      'Formation de coopératives techniques locales à la maintenance préventive',
      'Alimentation de cliniques mobiles, d\'écoles et de congélateurs collectifs'
    ],
    achievements: [
      'Premier village pilote entièrement autonomisé en énergie verte hydro-cinétique',
      'Électricité constante fournie à une clinique de brousse (conservation vaccins)',
      'Réduction drastique de l’utilisation de générateurs à carburant fossile coûteux'
    ]
  }
];

import { INITIAL_PARTNERS } from './partnersData';
export const ALL_PARTNERS: Partner[] = INITIAL_PARTNERS;
