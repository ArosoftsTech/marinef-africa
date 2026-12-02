import { createClient } from '@supabase/supabase-js';
import { logger } from './logger';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  logger.warn('[Supabase] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY — running in offline/localStorage mode.');
}

export { supabaseAnonKey, supabaseUrl };

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// ============================================================
// Database Types (matches schema.sql)
// ============================================================

export type DbProject = {
  id: string;
  name: string;
  title: string;
  sponsor: string | null;
  budget: string | null;
  duration: string | null;
  beneficiaries: string | null;
  location: string | null;
  general_overview: string | null;
  components: string[];
  progress: number;
  image: string | null;
  category: string | null;
  gallery: string[];
  gantt: any[];
  financials: any[];
  created_at: string;
  updated_at: string;
};

export type DbBlogPost = {
  id: string;
  title: string;
  subtitle: string | null;
  excerpt: string | null;
  content: string | null;
  category: string | null;
  date: string | null;
  author: string | null;
  image: string | null;
  read_time: string | null;
  likes: number;
  comments: any[];
  status: string;
  created_at: string;
  updated_at: string;
};

export type DbPartner = {
  id: string;
  name: string;
  type: 'institutionnel' | 'financier' | 'technique' | 'media';
  logo: string | null;
  website: string | null;
  benefits: string[];
  created_at: string;
};

export type DbHeroSlide = {
  id: string;
  image_url: string;
  title: string | null;
  subtitle: string | null;
  description: string | null;
  primary_btn_text: string | null;
  secondary_btn_text: string | null;
  sort_order: number;
  created_at: string;
};

// DbNgoMember supprimé — table ngo_members migrée vers la table unifiée `members` (DbMember).

export type DbCountryLeader = {
  id: string;
  name: string;
  country: string | null;
  email: string | null;
  phone: string | null;
  hub_responsible: string | null;
  status: 'active' | 'suspended';
  assigned_date: string;
  created_at: string;
};

export type DbNgoReport = {
  id: string;
  member_id: string | null;
  member_name: string | null;
  member_role: string | null;
  title: string;
  content: string | null;
  date: string;
  region: string | null;
  status: 'pending' | 'reviewed';
  evidence_photo: string | null;
  evidence_coords: string | null;
  created_at: string;
};

export type DbNgoTask = {
  id: string;
  assigned_to_id: string | null;
  assigned_to_name: string | null;
  title: string;
  description: string | null;
  region: string | null;
  due_date: string | null;
  status: 'todo' | 'in_progress' | 'completed';
  urgency: 'low' | 'medium' | 'high' | null;
  created_date: string;
  created_at: string;
};

export type DbFieldSurvey = {
  id: string;
  investigator_id: string | null;
  investigator_name: string | null;
  respondent_group: string | null;
  region: string | null;
  subject: 'water_access' | 'solar_energy' | 'female_microfinance' | 'school_bikes' | null;
  opinion_text: string | null;
  satisfaction_level: number | null;
  date: string;
  location_coords: string | null;
  created_at: string;
};

export type DbBlogComment = {
  id: string;
  post_id: string;
  author: string;
  text: string;
  date: string;
  created_at: string;
};

// ============================================================
// isSupabaseAvailable: checks if the client is properly configured
// ============================================================
export function isSupabaseAvailable(): boolean {
  return !!(supabaseUrl && supabaseAnonKey);
}

// ============================================================
// TYPES — SYSTÈME MEMBRES MULTI-RÔLES
// ============================================================

/** Les 10 rôles officiels de Marine Foundation Africa */
export type MemberRole =
  | 'diplomate'
  | 'representant_regional'
  | 'agent_terrain'
  | 'direction'
  | 'enqueteur'
  | 'membre_ong'
  | 'moderateur'
  | 'cooperative'
  | 'president'
  | 'benevole';

/** Statut du membre */
export type MemberStatus = 'actif' | 'inactif' | 'suspendu' | 'en_attente';

/** Table members — profil complet (données sensibles incluses) */
export type DbMember = {
  id: string;                       // UUID
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  photo_url: string | null;
  country: string | null;
  city: string | null;
  role: MemberRole;
  status: MemberStatus;
  member_card_number: string | null;
  qr_token: string | null;
  card_issued_at: string | null;    // TIMESTAMPTZ
  card_expires_at: string | null;   // TIMESTAMPTZ
  role_metadata: Record<string, unknown>;
  supervisor_id: string | null;     // UUID
  auth_user_id: string | null;      // UUID
  created_at: string;
  updated_at: string;
};

/** Entrée de menu du dashboard */
export interface DashboardMenuItem {
  key: string;
  label: string;
  icon: string;  // Nom d'icône Material Icons
}

/** Table role_permissions — droits par rôle */
export type DbRolePermission = {
  role: MemberRole;
  can_view_directory: boolean;
  can_edit_members: boolean;
  can_validate_reports: boolean;
  can_access_dashboard: boolean;
  can_moderate_content: boolean;
  dashboard_menu: DashboardMenuItem[];
};

/** Vue public_directory — champs publics uniquement (pas d'email/téléphone) */
export type DbPublicDirectory = {
  id: string;
  first_name: string;
  last_name: string;
  photo_url: string | null;
  role: MemberRole;
  country: string | null;
  city: string | null;
  status: MemberStatus;
  member_card_number: string | null;
  qr_token: string | null;
  card_issued_at: string | null;
  card_expires_at: string | null;
  public_role_metadata: Record<string, unknown>;
};

/** Résultat de la fonction RPC verify_member_by_qr_token */
export type DbMemberQrLookup = {
  id: string;
  first_name: string;
  last_name: string;
  photo_url: string | null;
  role: string;
  country: string | null;
  city: string | null;
  status: string;
  member_card_number: string | null;
  qr_token: string | null;
  card_issued_at: string | null;
  card_expires_at: string | null;
  is_card_expired: boolean;
  public_role_metadata: Record<string, unknown>;
};

/** Labels lisibles pour chaque rôle (version française) */
export const MEMBER_ROLE_LABELS: Record<MemberRole, string> = {
  diplomate:              'Diplomate',
  representant_regional:  'Représentant Régional',
  agent_terrain:          'Agent de Terrain',
  direction:              'Direction',
  enqueteur:              'Enquêteur Certifié',
  membre_ong:             'Membre ONG',
  moderateur:             'Modérateur',
  cooperative:            'Coopérative',
  president:              'Président(e)',
  benevole:               'Bénévole',
};

/** Labels lisibles pour chaque statut */
export const MEMBER_STATUS_LABELS: Record<MemberStatus, string> = {
  actif:       'Actif',
  inactif:     'Inactif',
  suspendu:    'Suspendu',
  en_attente:  'En attente',
};

