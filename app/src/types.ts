export interface Comment {
  id: string;
  author: string;
  text: string;
  date: string;
}

export interface BlogPost {
  id: string;
  title: string;
  subtitle: string;
  excerpt: string;
  content: string;
  category: string;
  date: string;
  author: string;
  image: string;
  readTime: string;
  likes: number;
  comments: Comment[];
}

export interface GanttTask {
  id: string;
  task: string;
  phase: string;
  start: number; // month offset
  duration: number; // months
  progress: number; // percentage
}

export interface BudgetCategory {
  name: string;
  value: number;
  color: string;
}

export interface Project {
  id: string;
  name: string;
  title: string;
  sponsor: string;
  budget: string;
  duration: string;
  beneficiaries: string;
  location: string;
  generalOverview: string;
  components: string[];
  progress: number;
  image: string;
  category: string;
  gallery: string[];
  gantt: GanttTask[];
  financials: BudgetCategory[];
}

export type PartnerCategory = 'institutionnel' | 'banque' | 'entreprise' | 'ong' | 'autre';

export interface Partner {
  id: string;
  name: string;
  type?: 'institutionnel' | 'financier' | 'technique' | 'media';
  category?: PartnerCategory;
  logo: string;
  website?: string;
  benefits?: string[];
  order?: number;
  active?: boolean;
}

export interface Report {
  id: string;
  title: string;
  description: string;
  content?: string; // Contenu HTML riche de l'éditeur de blocs
  category: 'annual' | 'technical' | 'monthly' | 'quarterly' | 'semi_annual';
  fileName: string;
  fileSize: string;
  fileUrl?: string;
  year: string;
  date: string;
  badge?: string;
  color?: string;
  sortOrder: number;
  publishStatus?: 'draft' | 'published' | 'scheduled';
  scheduledAt?: string;
}


export interface OrganigramMember {
  id: string;
  slug?: string;
  name: string;
  position: string;
  email?: string;
  phone?: string;
  photo?: string;
  /** Couleur hex de l'arche (ex: #FFC93C). Rotation automatique si absent. */
  accent?: string;
  department?: string;
  level: number;
  parentId?: string;
  sortOrder: number;
  /** Bio courte affichée sur la carte (3 lignes max) */
  shortBio?: string;
  /** Bio complète affichée dans la fiche (modal) */
  fullBio?: string;
  linkedinUrl?: string;
  facebookUrl?: string;
  xUrl?: string;
  instagramUrl?: string;
  /** Afficher l'e-mail publiquement (privé par défaut) */
  emailPublic?: boolean;
  /** Afficher le téléphone publiquement (privé par défaut) */
  phonePublic?: boolean;
  /** Membre affiché sur le site public */
  visible?: boolean;
}

export interface TimelineEvent {
  id: string;
  year: string;
  title: string;
  description: string;
  image?: string;
  sortOrder: number;
}

export interface EntityProfile {
  id: string;
  name: string;
  acronym: string;
  desc: string;
  icon: string;
  details: string;
  activities: string[];
  achievements: string[];
}

export interface HeroSlide {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  description?: string;
  eyebrow?: string;
  primaryBtnText?: string;
  secondaryBtnText?: string;
  primaryTarget?: string;
  secondaryTarget?: string;
  imageFocus?: string;
}

/** Configuration de la bannière Hero (image de fond par page) */
export interface HeroBanner {
  id: string;
  pageId: string;
  imageUrl?: string;
  positionX: string;      // center | left | right
  positionY: string;      // center | top | bottom
  overlayOpacity: number; // 0 à 1
  isActive: boolean;
  updatedBy?: string;
  updatedAt?: string;
}

export interface NgoMember {
  id: string;
  name: string;
  role: 'moderator' | 'agent' | 'member' | 'cooperative' | 'president' | 'investigator' | 'leadership' | 'diplomate' | 'representant_region';
  email: string;
  phone?: string;
  organization?: string;
  photo?: string;
  status: 'active' | 'inactive';
  registeredDate: string;
  region?: string;
}

export interface CountryLeader {
  id: string;
  name: string;
  country: string;
  email: string;
  phone?: string;
  photo?: string;
  hubResponsible: string; // Hub responsible: Cote d'Ivoire Hub
  status: 'active' | 'suspended';
  assignedDate: string;
}

export interface NgoActivityReport {
  id: string;
  memberId: string;
  memberName: string;
  memberRole: 'moderator' | 'agent' | 'member' | 'cooperative' | 'president' | 'investigator' | 'leadership' | 'diplomate' | 'representant_region';
  title: string;
  content: string;
  date: string;
  region: string;
  status: 'pending' | 'reviewed';
  evidencePhoto?: string; // Captured geotagged image data (base64)
  evidenceCoords?: string; // GPS location coords captured specifically at snap-time
}

export interface NgoTask {
  id: string;
  assignedToId: string;
  assignedToName: string;
  title: string;
  description: string;
  region: string;
  dueDate: string;
  status: 'todo' | 'in_progress' | 'completed';
  createdDate: string;
  urgency?: 'low' | 'medium' | 'high';
}

export interface GovernanceCouncilMember {
  id: string;
  name: string;
  title: string;
  bio: string;
  photo?: string;
  email?: string;
  phone?: string;
  sortOrder: number;
}

export interface DiplomaticEntity {
  id: string;
  slug: string;
  acronym: string;
  name: string;
  description: string;
  details: string;
  icon: string;
  activities: string[];
  achievements: string[];
  sortOrder: number;
  updatedBy?: string;
  updatedAt?: string;
}

export interface DiplomaticProfile {
  id: string;
  userId: string;
  title: string;
  personalPhone: string;
  address: string;
  nationality: string;
  registryReference: string;
  competencies: string[];
  certifications: string[];
  logs: { id: string; title: string; date: string; ref: string; type: 'renewal' | 'update' }[];
  photoUrl?: string;
  validUntil?: string;
}

export interface EntityEditLog {
  id: string;
  entitySlug: string;
  fieldName: string;
  oldValue: string;
  newValue: string;
  editedBy: string;
  editedByName: string;
  editedAt: string;
}

export interface FieldSurveyOpinion {
  id: string;
  investigatorId: string;
  investigatorName: string;
  respondentGroup: string; // Population segment (e.g. "Femmes maraîchères", "Étudiantes CFAE", "Pêcheurs côtiers")
  region: string;
  subject: 'water_access' | 'solar_energy' | 'female_microfinance' | 'school_bikes';
  opinionText: string;
  satisfactionLevel: number; // 1 to 5
  date: string;
  locationCoords?: string;
}


