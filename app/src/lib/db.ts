import { OFFICIAL_PROJECTS, BLOG_POSTS, ALL_PARTNERS, TIMELINE_EVENTS, ORGANIGRAM_MEMBERS, REPORTS } from '../data/mockData';
import { AfricaCountry, AFRICA_COUNTRIES } from '../data/africaCountries';
import { Project, BlogPost, Partner, HeroSlide, HeroBanner, NgoMember, CountryLeader, NgoActivityReport, NgoTask, FieldSurveyOpinion, TimelineEvent, OrganigramMember, Report, GovernanceCouncilMember, DiplomaticEntity, EntityEditLog } from '../types';
import { MissionOrder } from '../components/ngo/types';
import { MemberCard, CardRequest } from '../pages/admin/AdminShared';
import { supabase, isSupabaseAvailable } from './supabase';
import { logger } from './logger';
import { apiGet, apiPost } from './api';

// ============================================================
// Helper: Delete rows from Supabase that are no longer in the
// local list. This fixes the bug where upsert-only save
// functions never remove deleted records.
// ============================================================
async function syncDeletedRows(table: string, currentIds: string[]) {
  if (!isSupabaseAvailable()) return;
  try {
    const { data: existing, error: fetchErr } = await supabase
      .from(table)
      .select('id');
    if (fetchErr || !existing) {
      logger.error(`[Supabase] Failed to fetch IDs from ${table}:`, fetchErr);
      return;
    }
    const currentIdSet = new Set(currentIds);
    const idsToDelete = existing
      .map((row: { id: string }) => row.id)
      .filter((id: string) => !currentIdSet.has(id));
    if (idsToDelete.length > 0) {
      const { error: delErr } = await supabase
        .from(table)
        .delete()
        .in('id', idsToDelete);
      if (delErr) {
        logger.error(`[Supabase] Failed to delete orphaned rows from ${table}:`, delErr);
      } else {
        logger.log(`[Supabase] Deleted ${idsToDelete.length} orphaned row(s) from ${table}.`);
      }
    }
  } catch (e) {
    logger.error(`[Supabase] syncDeletedRows error for ${table}:`, e);
  }
}

// Helper to check if we are in browser
const isBrowser = typeof window !== 'undefined';

// ============================================================
// TypeScript Interfaces
// ============================================================

export interface CampaignStats {
  capitaux: number;
  boursesCount: number;
  agricultricesCount: number;
  auditNotes: string;
  fundingDistribution: { label: string; count: number }[];
}

// ============================================================
// Database Mappers (snake_case DB <-> camelCase TS)
// ============================================================

function mapDbProjectToProject(p: any): Project {
  return {
    id: p.id,
    name: p.name,
    title: p.title,
    sponsor: p.sponsor || '',
    budget: p.budget || '',
    duration: p.duration || '',
    beneficiaries: p.beneficiaries || '',
    location: p.location || '',
    generalOverview: p.general_overview || '',
    components: Array.isArray(p.components) ? p.components : [],
    progress: p.progress || 0,
    image: p.image || '',
    category: p.category || '',
    gallery: Array.isArray(p.gallery) ? p.gallery : [],
    gantt: Array.isArray(p.gantt) ? p.gantt : [],
    financials: Array.isArray(p.financials) ? p.financials : [],
  };
}

function mapProjectToDbProject(p: Project): any {
  return {
    id: p.id,
    name: p.name,
    title: p.title,
    sponsor: p.sponsor,
    budget: p.budget,
    duration: p.duration,
    beneficiaries: p.beneficiaries,
    location: p.location,
    general_overview: p.generalOverview,
    components: p.components,
    progress: p.progress,
    image: p.image,
    category: p.category,
    gallery: p.gallery,
    gantt: p.gantt,
    financials: p.financials,
  };
}

function mapDbBlogPostToBlogPost(b: any): BlogPost {
  return {
    id: b.id,
    title: b.title,
    subtitle: b.subtitle || '',
    excerpt: b.excerpt || '',
    content: b.content || '',
    category: b.category || '',
    date: b.date || '',
    author: b.author || '',
    image: b.image || '',
    readTime: b.read_time || '',
    likes: b.likes || 0,
    comments: Array.isArray(b.comments) ? b.comments : [],
    status: b.status || 'Publié',
  } as any;
}

function mapBlogPostToDbBlogPost(b: BlogPost): any {
  return {
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    excerpt: b.excerpt,
    content: b.content,
    category: b.category,
    date: b.date,
    author: b.author,
    image: b.image,
    read_time: b.readTime,
    likes: b.likes,
    comments: b.comments,
    status: (b as any).status || 'Publié',
  };
}

function mapDbPartnerToPartner(p: any): Partner {
  return {
    id: p.id,
    name: p.name,
    type: p.type,
    category: p.category || (p.type === 'institutionnel' ? 'institutionnel' : p.type === 'financier' ? 'banque' : p.type === 'technique' ? 'entreprise' : p.type === 'media' ? 'autre' : undefined),
    logo: p.logo || '',
    website: p.website || undefined,
    benefits: Array.isArray(p.benefits) ? p.benefits : undefined,
    order: p.order !== undefined ? p.order : (p.sort_order !== undefined ? p.sort_order : 0),
    active: p.active !== undefined ? p.active : true,
  };
}

function mapPartnerToDbPartner(p: Partner): any {
  return {
    id: p.id,
    name: p.name,
    type: p.type || 'institutionnel',
    category: p.category || null,
    logo: p.logo,
    website: p.website || null,
    benefits: p.benefits || [],
    order: p.order ?? 0,
    active: p.active ?? true,
  };
}

export function mapDbHeroSlideToHeroSlide(s: any): HeroSlide {
  return {
    id: s.id,
    imageUrl: s.image_url,
    title: s.title || '',
    subtitle: s.subtitle || '',
    description: s.description || undefined,
    eyebrow: s.eyebrow || '',
    primaryBtnText: s.primary_btn_text || undefined,
    secondaryBtnText: s.secondary_btn_text || undefined,
    primaryTarget: s.primary_target || undefined,
    secondaryTarget: s.secondary_target || undefined,
    imageFocus: s.image_focus || 'center 40%',
    sortOrder: s.sort_order || 0,
  } as HeroSlide;
}

function mapHeroSlideToDbHeroSlide(s: HeroSlide): any {
  return {
    id: s.id,
    image_url: s.imageUrl,
    title: s.title,
    subtitle: s.subtitle,
    description: s.description || null,
    primary_btn_text: s.primaryBtnText || null,
    secondary_btn_text: s.secondaryBtnText || null,
    sort_order: (s as any).sortOrder || 0,
  };
}

function mapDbCampaignStatsToCampaignStats(c: any): CampaignStats {
  return {
    capitaux: Number(c.capitaux || 0),
    boursesCount: c.bourses_count || 0,
    agricultricesCount: c.agricultrices_count || 0,
    auditNotes: c.audit_notes || '',
    fundingDistribution: Array.isArray(c.funding_distribution) ? c.funding_distribution : [],
  };
}

function mapCampaignStatsToDbCampaignStats(c: CampaignStats): any {
  return {
    capitaux: c.capitaux,
    bourses_count: c.boursesCount,
    agricultrices_count: c.agricultricesCount,
    audit_notes: c.auditNotes,
    funding_distribution: c.fundingDistribution,
  };
}

// Mappe un enregistrement de la table `members` (unifiée) vers le type NgoMember (compatibilité UI admin)
export function mapDbMemberToNgoMember(m: any): NgoMember {
  const firstName = m.first_name || '';
  const lastName = m.last_name || '';
  // Mapping des rôles membres vers les anciens rôles NgoMember pour compatibilité
  const roleMap: Record<string, NgoMember['role']> = {
    moderateur: 'moderator',
    agent_terrain: 'agent',
    membre_ong: 'member',
    cooperative: 'cooperative',
    president: 'president',
    enqueteur: 'investigator',
    direction: 'leadership',
    diplomate: 'diplomate',
    representant_regional: 'representant_region',
    benevole: 'member',
  };
  return {
    id: m.id,
    name: `${firstName} ${lastName}`.trim(),
    role: roleMap[m.role] || 'member',
    email: m.email || '',
    phone: m.phone || undefined,
    organization: (m.role_metadata as any)?.organisation || undefined,
    photo: m.photo_url || undefined,
    status: m.status === 'actif' ? 'active' : 'inactive',
    registeredDate: m.created_at ? m.created_at.split('T')[0] : '',
    region: m.city || undefined,
  };
}

// Mappe un NgoMember vers le format d'insertion dans la table `members` unifiée
export function mapNgoMemberToDbMember(m: NgoMember): Partial<import('./supabase').DbMember> {
  const roleMap: Record<string, import('./supabase').MemberRole> = {
    moderator: 'moderateur',
    agent: 'agent_terrain',
    member: 'membre_ong',
    cooperative: 'cooperative',
    president: 'president',
    investigator: 'enqueteur',
    leadership: 'direction',
    diplomate: 'diplomate',
    representant_region: 'representant_regional',
  };
  const nameParts = m.name.trim().split(' ');
  return {
    id: m.id as any,
    first_name: nameParts[0] || m.name,
    last_name: nameParts.slice(1).join(' ') || nameParts[0] || '',
    email: m.email,
    phone: m.phone || null,
    photo_url: m.photo || null,
    city: m.region || null,
    role: roleMap[m.role] || 'membre_ong',
    status: m.status === 'active' ? 'actif' : 'inactif',
    role_metadata: m.organization ? { organisation: m.organization } : {},
  };
}

// Fonctions obsolètes conservées pour éviter les erreurs de compilation sur les imports restants
/** @deprecated Utilisez mapDbMemberToNgoMember */
function mapDbNgoMemberToNgoMember(m: any): NgoMember { return mapDbMemberToNgoMember(m); }
/** @deprecated Utilisez mapNgoMemberToDbMember */
function mapNgoMemberToDbNgoMember(m: NgoMember): any { return mapNgoMemberToDbMember(m); }

function mapDbCountryLeaderToCountryLeader(l: any): CountryLeader {
  return {
    id: l.id,
    name: l.name,
    country: l.country || '',
    email: l.email || '',
    phone: l.phone || undefined,
    photo: l.photo || undefined,
    hubResponsible: l.hub_responsible || '',
    status: l.status,
    assignedDate: l.assigned_date || '',
  };
}

function mapCountryLeaderToDbCountryLeader(l: CountryLeader): any {
  return {
    id: l.id,
    name: l.name,
    country: l.country,
    email: l.email,
    phone: l.phone || null,
    photo: l.photo || null,
    hub_responsible: l.hubResponsible,
    status: l.status,
    assigned_date: l.assignedDate,
  };
}

function mapDbNgoReportToNgoReport(r: any): NgoActivityReport {
  return {
    id: r.id,
    memberId: r.member_id || '',
    memberName: r.member_name || '',
    memberRole: (r.member_role || 'member') as any,
    title: r.title,
    content: r.content || '',
    date: r.date || '',
    region: r.region || '',
    status: r.status || 'pending',
    evidencePhoto: r.evidence_photo || undefined,
    evidenceCoords: r.evidence_coords || undefined,
  };
}

function mapNgoReportToDbNgoReport(r: NgoActivityReport): any {
  return {
    id: r.id,
    member_id: r.memberId || null,
    member_name: r.memberName,
    member_role: r.memberRole,
    title: r.title,
    content: r.content,
    date: r.date,
    region: r.region,
    status: r.status,
    evidence_photo: r.evidencePhoto || null,
    evidence_coords: r.evidenceCoords || null,
  };
}

function mapDbNgoTaskToNgoTask(t: any): NgoTask {
  return {
    id: t.id,
    assignedToId: t.assigned_to_id || '',
    assignedToName: t.assigned_to_name || '',
    title: t.title,
    description: t.description || '',
    region: t.region || '',
    dueDate: t.due_date || '',
    status: t.status || 'todo',
    urgency: t.urgency || undefined,
    createdDate: t.created_date || '',
  };
}

function mapNgoTaskToDbNgoTask(t: NgoTask): any {
  return {
    id: t.id,
    assigned_to_id: t.assignedToId || null,
    assigned_to_name: t.assignedToName,
    title: t.title,
    description: t.description,
    region: t.region,
    due_date: t.dueDate,
    status: t.status,
    urgency: t.urgency || null,
    created_date: t.createdDate,
  };
}

function mapDbFieldSurveyToFieldSurvey(s: any): FieldSurveyOpinion {
  return {
    id: s.id,
    investigatorId: s.investigator_id || '',
    investigatorName: s.investigator_name || '',
    respondentGroup: s.respondent_group || '',
    region: s.region || '',
    subject: s.subject || 'water_access',
    opinionText: s.opinion_text || '',
    satisfactionLevel: s.satisfaction_level || 0,
    date: s.date || '',
    locationCoords: s.location_coords || undefined,
  };
}

function mapFieldSurveyToDbFieldSurvey(s: FieldSurveyOpinion): any {
  return {
    id: s.id,
    investigator_id: s.investigatorId || null,
    investigator_name: s.investigatorName,
    respondent_group: s.respondentGroup,
    region: s.region,
    subject: s.subject,
    opinion_text: s.opinionText,
    satisfaction_level: s.satisfactionLevel,
    date: s.date,
    location_coords: s.locationCoords || null,
  };
}

function mapDbTimelineEventToTimelineEvent(t: any): TimelineEvent {
  return {
    id: t.id,
    year: t.year,
    title: t.title,
    description: t.description || '',
    image: t.image || undefined,
    sortOrder: t.sort_order ?? 0,
  };
}

function mapTimelineEventToDbTimelineEvent(t: TimelineEvent): any {
  return {
    id: t.id,
    year: t.year,
    title: t.title,
    description: t.description || null,
    image: t.image || null,
    sort_order: t.sortOrder ?? 0,
  };
}

function mapDbOrganigramMemberToOrganigramMember(m: any): OrganigramMember {
  return {
    id: m.id,
    slug: m.slug || undefined,
    name: m.name,
    position: m.position,
    email: m.email || undefined,
    phone: m.phone || undefined,
    photo: m.photo || undefined,
    accent: m.accent || undefined,
    department: m.department || undefined,
    level: m.level ?? 0,
    parentId: m.parent_id || undefined,
    sortOrder: m.sort_order ?? 0,
    shortBio: m.short_bio || undefined,
    fullBio: m.full_bio || undefined,
    linkedinUrl: m.linkedin_url || undefined,
    facebookUrl: m.facebook_url || undefined,
    xUrl: m.x_url || undefined,
    instagramUrl: m.instagram_url || undefined,
    emailPublic: m.email_public === true,
    phonePublic: m.phone_public === true,
    visible: m.visible !== false,
  };
}

function mapReportToDbReport(r: Report): any {
  return {
    id: r.id,
    title: r.title,
    description: r.description || null,
    category: r.category,
    file_name: r.fileName,
    file_size: r.fileSize,
    file_url: r.fileUrl || null,
    year: r.year,
    date: r.date || null,
    badge: r.badge || null,
    color: r.color || null,
    sort_order: r.sortOrder ?? 0,
  };
}

function mapDbReportToReport(r: any): Report {
  return {
    id: r.id,
    title: r.title,
    description: r.description || '',
    category: r.category,
    fileName: r.file_name,
    fileSize: r.file_size,
    fileUrl: r.file_url || undefined,
    year: r.year,
    date: r.date || '',
    badge: r.badge || undefined,
    color: r.color || undefined,
    sortOrder: r.sort_order ?? 0,
  };
}

function mapOrganigramMemberToDbOrganigramMember(m: OrganigramMember): any {
  const row: any = {
    id: m.id,
    name: m.name,
    position: m.position,
    email: m.email || null,
    phone: m.phone || null,
    photo: m.photo || null,
    department: m.department || null,
    level: m.level ?? 0,
    parent_id: m.parentId || null,
    sort_order: m.sortOrder ?? 0,
    short_bio: m.shortBio || null,
    full_bio: m.fullBio || null,
    linkedin_url: m.linkedinUrl || null,
    facebook_url: m.facebookUrl || null,
    x_url: m.xUrl || null,
    instagram_url: m.instagramUrl || null,
    email_public: m.emailPublic === true,
    phone_public: m.phonePublic === true,
    visible: m.visible !== false,
  };
  if (m.slug) row.slug = m.slug;
  if (m.accent) row.accent = m.accent;
  return row;
}

function mapDbGovernanceCouncilToGovernanceCouncil(m: any): GovernanceCouncilMember {
  return {
    id: m.id,
    name: m.name,
    title: m.title,
    bio: m.bio || '',
    photo: m.photo || undefined,
    email: m.email || undefined,
    phone: m.phone || undefined,
    sortOrder: m.sort_order ?? 0,
  };
}

function mapGovernanceCouncilToDbGovernanceCouncil(m: GovernanceCouncilMember): any {
  return {
    id: m.id,
    name: m.name,
    title: m.title,
    bio: m.bio || null,
    photo: m.photo || null,
    email: m.email || null,
    phone: m.phone || null,
    sort_order: m.sortOrder ?? 0,
  };
}

// ============================================================
// Mission Order mappers
// ============================================================

function mapDbMissionOrderToMissionOrder(m: any): MissionOrder {
  return {
    id: m.id,
    orderNumber: m.order_number,
    title: m.title,
    description: m.description || '',
    objectives: m.objectives || '',
    assignedToId: m.assigned_to_id || '',
    assignedToName: m.assigned_to_name || '',
    region: m.region || '',
    startDate: m.start_date || '',
    endDate: m.end_date || '',
    budget: m.budget || 'Non spécifié',
    transport: m.transport || 'Prise en charge fondation',
    accommodation: m.accommodation || 'Prise en charge fondation',
    status: m.status || 'draft',
    createdDate: m.created_date || '',
    approvedBy: m.approved_by || 'Administration Centrale',
    notes: m.notes || '',
  };
}

function mapMissionOrderToDbMissionOrder(m: MissionOrder): any {
  return {
    id: m.id,
    order_number: m.orderNumber,
    title: m.title,
    description: m.description || null,
    objectives: m.objectives || null,
    assigned_to_id: m.assignedToId || null,
    assigned_to_name: m.assignedToName || null,
    region: m.region || null,
    start_date: m.startDate || null,
    end_date: m.endDate || null,
    budget: m.budget || null,
    transport: m.transport || null,
    accommodation: m.accommodation || null,
    status: m.status || 'draft',
    created_date: m.createdDate || null,
    approved_by: m.approvedBy || null,
    notes: m.notes || null,
  };
}

// ============================================================
// Member Card mappers
// ============================================================

function mapDbMemberCardToMemberCard(c: any): MemberCard {
  return {
    id: c.id,
    cardNumber: c.card_number,
    memberId: c.member_id,
    memberName: c.member_name,
    memberRole: c.member_role,
    photoUrl: c.photo_url || '',
    validFrom: c.valid_from || '',
    validUntil: c.valid_until || '',
    status: c.status || 'active',
    issuedDate: c.issued_date || '',
    issuedBy: c.issued_by || 'Administration Centrale',
    notes: c.notes || '',
  };
}

function mapMemberCardToDbMemberCard(c: MemberCard): any {
  return {
    id: c.id,
    card_number: c.cardNumber,
    member_id: c.memberId,
    member_name: c.memberName,
    member_role: c.memberRole,
    photo_url: c.photoUrl || null,
    valid_from: c.validFrom || null,
    valid_until: c.validUntil || null,
    status: c.status || 'active',
    issued_date: c.issuedDate || null,
    issued_by: c.issuedBy || null,
    notes: c.notes || null,
  };
}

// ============================================================
// Card Request mappers
// ============================================================

function mapDbCardRequestToCardRequest(r: any): CardRequest {
  return {
    id: r.id,
    memberId: r.member_id,
    memberName: r.member_name,
    memberRole: r.member_role,
    status: r.status || 'pending',
    requestedDate: r.requested_date || '',
    processedDate: r.processed_date || undefined,
    processedBy: r.processed_by || undefined,
    notes: r.notes || undefined,
  };
}

function mapCardRequestToDbCardRequest(r: CardRequest): any {
  return {
    id: r.id,
    member_id: r.memberId,
    member_name: r.memberName,
    member_role: r.memberRole,
    status: r.status || 'pending',
    requested_date: r.requestedDate || null,
    processed_date: r.processedDate || null,
    processed_by: r.processedBy || null,
    notes: r.notes || null,
  };
}

function mapDbAfricaCountryToAfricaCountry(c: any): AfricaCountry {
  return {
    id: c.id,
    name: c.name,
    marinefName: c.marinef_name || `Marinef ${c.name}`,
    website: c.website || '',
    hq: c.hq || c.capital || '',
    creationDate: c.creation_date || '',
    president: c.president || c.leader_name || '',
    region: c.region || '',
    x: c.x ?? 50,
    y: c.y ?? 50,
    contactEmail: c.contact_email || '',
    capital: c.capital || '',
    population: c.population || '',
    coastal: !!c.coastal,
    status: c.status || 'active',
    leaderName: c.leader_name || '',
    leaderTitle: c.leader_title || '',
    projectsCount: c.projects_count || 0,
    description: c.description || '',
    flag: c.flag || undefined,
    flagEmoji: c.flag_emoji || '',
    coordinates: c.coordinates || { lat: 0, lng: 0 },
  };
}

function mapAfricaCountryToDbAfricaCountry(c: AfricaCountry): any {
  return {
    id: c.id,
    name: c.name,
    marinef_name: c.marinefName || null,
    capital: c.capital || null,
    population: c.population || null,
    coastal: c.coastal ?? false,
    region: c.region || null,
    status: c.status || 'active',
    leader_name: c.leaderName || null,
    leader_title: c.leaderTitle || null,
    projects_count: c.projectsCount ?? 0,
    description: c.description || null,
    flag: c.flag || null,
    flag_emoji: c.flagEmoji || null,
    website: c.website || null,
    coordinates: c.coordinates || null,
    hq: c.hq || null,
    creation_date: c.creationDate || null,
    president: c.president || null,
    x: c.x ?? 50,
    y: c.y ?? 50,
    contact_email: c.contactEmail || null,
  };
}

// ============================================================
// Sync Protocol & Local Cache Initialization
// ============================================================

let isSyncing = false;
let initialSyncDone = false;

// Marqueurs de synchronisation — on stocke un flag dans localStorage
// pour chaque table. Quand l'admin sauvegarde via saveXxx(), le flag est
// positionné. syncWithSupabase() ne remplace QUE les données non-encore
// synchronisées pour ne pas écraser les modifications admin.
const SYNC_FLAG_SUFFIX = '_synced';

function isDataSynced(key: string): boolean {
  return localStorage.getItem(key + SYNC_FLAG_SUFFIX) === 'true';
}

function markDataSynced(key: string): void {
  try {
    localStorage.setItem(key + SYNC_FLAG_SUFFIX, 'true');
  } catch { /* ignore */ }
}

function markDataNotSynced(key: string): void {
  try {
    localStorage.removeItem(key + SYNC_FLAG_SUFFIX);
  } catch { /* ignore */ }
}

async function saveEntity<T>(table: string, items: T | T[]): Promise<boolean> {
  try {
    await apiPost(`/api/data/${table}`, items);
    return true;
  } catch (err) {
    logger.error(`[API Save] Failed to save to ${table}:`, err);
    return false;
  }
}

export async function syncWithSupabase() {
  if (isSyncing) return;
  isSyncing = true;
  logger.log('[API Sync] Starting parallel synchronization...');
  try {
    const fetches = [
      { key: 'mfg_projects',       path: '/api/data/projects',                                  mapper: mapDbProjectToProject },
      { key: 'mfg_blog_posts',     path: '/api/data/blog_posts',                                mapper: mapDbBlogPostToBlogPost },
      { key: 'mfg_partners',       path: '/api/data/partners',                                  mapper: mapDbPartnerToPartner },
      { key: 'mfg_hero_slides',    path: '/api/data/hero_slides?order=sort_order',              mapper: mapDbHeroSlideToHeroSlide },
      // Table unifiée `members` (ex ngo_members / member_profiles) — cache local mfg_ngo_members
      { key: 'mfg_ngo_members',    path: '/api/data/members',                                   mapper: mapDbMemberToNgoMember },
      // ngo_members, member_cards, member_profiles — tables legacy supprimées au profit de `members`
      { key: 'mfg_country_leaders',path: '/api/data/country_leaders',                           mapper: mapDbCountryLeaderToCountryLeader },
      { key: 'mfg_ngo_reports',    path: '/api/data/ngo_reports',                               mapper: mapDbNgoReportToNgoReport },
      { key: 'mfg_ngo_tasks',      path: '/api/data/ngo_tasks',                                 mapper: mapDbNgoTaskToNgoTask },
      { key: 'mfg_field_surveys',  path: '/api/data/field_surveys',                             mapper: mapDbFieldSurveyToFieldSurvey },
      { key: 'mfg_africa_countries', path: '/api/data/africa_countries',                        mapper: mapDbAfricaCountryToAfricaCountry },
      { key: 'mfg_reports',        path: '/api/data/reports?order=sort_order',                  mapper: mapDbReportToReport },
      { key: 'mfg_organigram_members', path: '/api/data/organigram_members?order=sort_order',   mapper: mapDbOrganigramMemberToOrganigramMember },
      { key: 'mfg_governance_council', path: '/api/data/governance_council?order=sort_order',   mapper: mapDbGovernanceCouncilToGovernanceCouncil },
      { key: 'mfg_timeline_events',path: '/api/data/timeline_events?order=sort_order',          mapper: mapDbTimelineEventToTimelineEvent },
      { key: 'mfg_mission_orders', path: '/api/data/mission_orders?order=created_date&desc=true', mapper: mapDbMissionOrderToMissionOrder },
      { key: 'mfg_card_requests',  path: '/api/data/card_requests?order=requested_date&desc=true', mapper: mapDbCardRequestToCardRequest },
    ];

    // campaign_stats is a single-row table, handle separately
    const campaignFetch = apiGet('/api/data/campaign_stats').then(data => {
      if (Array.isArray(data) && data.length > 0) {
        if (!isDataSynced('mfg_campaign_stats')) {
          localStorage.setItem('mfg_campaign_stats', JSON.stringify(mapDbCampaignStatsToCampaignStats(data[0])));
          markDataSynced('mfg_campaign_stats');
        }
      }
    }).catch(e => logger.error('[API Sync] Campaign stats failed:', e));

    const results = await Promise.allSettled(
      fetches.map(({ key, path, mapper }) =>
        apiGet(path).then((data: any[]) => {
          if (Array.isArray(data) && data.length > 0 && !isDataSynced(key)) {
            localStorage.setItem(key, JSON.stringify(data.map((item: any) => (mapper as (item: any) => any)(item))));
            markDataSynced(key);
          }
        }).catch((e: unknown) => logger.error(`[API Sync] ${key} failed:`, e))
      )
    );

    await campaignFetch;

    const succeeded = results.filter(r => r.status === 'fulfilled').length;
    logger.log(`[API Sync] Synchronization complete. ${succeeded}/${fetches.length} tables synced.`);
    window.dispatchEvent(new Event('mfg_data_changed'));
  } catch (e) {
    logger.error('[API Sync] Sync failed:', e);
  } finally {
    isSyncing = false;
  }
}

export function initDB() {
  if (!isBrowser) return;

  // Local fallbacks setup (mock data seeds)
  if (!localStorage.getItem('mfg_projects')) {
    localStorage.setItem('mfg_projects', JSON.stringify(OFFICIAL_PROJECTS));
  }
  if (!localStorage.getItem('mfg_blog_posts')) {
    const postsWithStatus = BLOG_POSTS.map(post => ({
      ...post,
      status: (post as any).status || 'Publié'
    }));
    localStorage.setItem('mfg_blog_posts', JSON.stringify(postsWithStatus));
  }
  const storedPartners = localStorage.getItem('mfg_partners');
  if (!storedPartners || storedPartners.includes('"id":"oif"')) {
    localStorage.setItem('mfg_partners', JSON.stringify(ALL_PARTNERS));
  }
  // Campaign stats — aucune valeur par défaut inventée. Les indicateurs
  // publics restent à zéro tant que l'administration ne les renseigne pas.
  if (!localStorage.getItem('mfg_campaign_stats')) {
    const emptyStats: CampaignStats = {
      capitaux: 0,
      boursesCount: 0,
      agricultricesCount: 0,
      auditNotes: '',
      fundingDistribution: [],
    };
    localStorage.setItem('mfg_campaign_stats', JSON.stringify(emptyStats));
  }

  // Hero Slides — chargées exclusivement depuis Supabase via useHeroSlides.
  // Plus de fallback local avec images Unsplash.

  // NGO Members — les données membres sont désormais dans la table unifiée `members` (Supabase).
  // Le localStorage mfg_ngo_members n'est conservé que comme cache hors-ligne temporaire.

  if (!localStorage.getItem('mfg_country_leaders')) {
    const defaultLeaders: CountryLeader[] = [
      {
        id: 'leader1',
        name: 'Amadou Sall',
        country: 'Sénégal',
        email: 'amadou.sall@marinefoundation.sen',
        phone: '+221 77 555 44 33',
        hubResponsible: 'Hub Central Côte d\'Ivoire',
        status: 'active',
        assignedDate: '2026-02-18'
      }
    ];
    localStorage.setItem('mfg_country_leaders', JSON.stringify(defaultLeaders));
  }

  if (!localStorage.getItem('mfg_ngo_reports')) {
    const defaultReports: NgoActivityReport[] = [
      {
        id: 'report1',
        memberId: 'member2',
        memberName: 'Awa Diallo',
        memberRole: 'agent',
        title: 'Visite de délimitation foncière et cadastre',
        content: 'La délimitation provisoire des terres de la coopérative de Logouata (3.5 hectares) a été menée à bien.',
        date: '2026-06-05',
        region: 'Gagnoa (Logouata)',
        status: 'reviewed'
      }
    ];
    localStorage.setItem('mfg_ngo_reports', JSON.stringify(defaultReports));
  }

  if (!localStorage.getItem('mfg_ngo_tasks')) {
    const defaultTasks: NgoTask[] = [
      {
        id: 'task1',
        assignedToId: 'member2',
        assignedToName: 'Awa Diallo',
        title: 'Sondage microfinance FEFA',
        description: 'Vérifier la bonne distribution des microcrédits d\'impact auprès des productrices de Gagnoa.',
        region: 'Gagnoa',
        dueDate: '2026-06-25',
        status: 'in_progress',
        createdDate: '2026-06-10'
      }
    ];
    localStorage.setItem('mfg_ngo_tasks', JSON.stringify(defaultTasks));
  }

  if (!localStorage.getItem('mfg_field_surveys')) {
    const defaultSurveys: FieldSurveyOpinion[] = [
      {
        id: 'survey1',
        investigatorId: 'member2',
        investigatorName: 'Awa Diallo',
        respondentGroup: 'Mères de familles littorales',
        region: 'Grand-Bassam',
        subject: 'water_access',
        opinionText: "L'accès à l'eau salubre reste la priorité n°1 pour nos foyers.",
        satisfactionLevel: 4,
        date: '2026-06-09',
        locationCoords: '5.2104, -3.7383'
      }
    ];
    localStorage.setItem('mfg_field_surveys', JSON.stringify(defaultSurveys));
  }

  // Africa Countries seed
  if (!localStorage.getItem('mfg_africa_countries')) {
    localStorage.setItem('mfg_africa_countries', JSON.stringify(AFRICA_COUNTRIES));
  }

  // Reports seed
  if (!localStorage.getItem('mfg_reports')) {
    localStorage.setItem('mfg_reports', JSON.stringify(REPORTS));
  }

  // Organigram members seed
  if (!localStorage.getItem('mfg_organigram_members')) {
    localStorage.setItem('mfg_organigram_members', JSON.stringify(ORGANIGRAM_MEMBERS));
  }

  // Governance Council seed
  if (!localStorage.getItem('mfg_governance_council')) {
    localStorage.setItem('mfg_governance_council', JSON.stringify([]));
  }

  // Timeline events seed
  if (!localStorage.getItem('mfg_timeline_events')) {
    localStorage.setItem('mfg_timeline_events', JSON.stringify(TIMELINE_EVENTS));
  }

  // Aucune transaction fictive : le journal réel des dons est servi par
  // `/api/admin/donations` (lecture seule, données Supabase vérifiées).

  // Trigger background Supabase sync on first init
  if (!initialSyncDone) {
    initialSyncDone = true;
    setTimeout(syncWithSupabase, 100);
  }
}

// ============================================================
// Data Getters & Setters
// ============================================================

export function getHeroSlides(): HeroSlide[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_hero_slides') || '[]');
  } catch (e) {
    return [];
  }
}

export async function saveHeroSlides(slides: HeroSlide[]): Promise<boolean> {
  if (!isBrowser) return false;
  localStorage.setItem('mfg_hero_slides', JSON.stringify(slides));
  markDataSynced('mfg_hero_slides');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbSlides = slides.map(mapHeroSlideToDbHeroSlide);
  return saveEntity('hero_slides', dbSlides);
}

// ============================================================
// Hero Banners — configuration d'image de fond par page
// ============================================================

export function mapDbHeroBannerToHeroBanner(row: any): HeroBanner {
  return {
    id: row.id,
    pageId: row.page_id,
    imageUrl: row.image_url || undefined,
    positionX: row.position_x || 'center',
    positionY: row.position_y || 'center',
    overlayOpacity: Number(row.overlay_opacity ?? 0.5),
    isActive: row.is_active ?? true,
    updatedBy: row.updated_by || undefined,
    updatedAt: row.updated_at || undefined,
  } as HeroBanner;
}

function mapHeroBannerToDbHeroBanner(banner: HeroBanner): any {
  return {
    id: banner.id,
    page_id: banner.pageId,
    image_url: banner.imageUrl || null,
    position_x: banner.positionX || 'center',
    position_y: banner.positionY || 'center',
    overlay_opacity: banner.overlayOpacity ?? 0.5,
    is_active: banner.isActive ?? true,
    updated_by: banner.updatedBy || null,
    updated_at: banner.updatedAt || new Date().toISOString(),
  };
}

export function getHeroBanner(pageId: string): HeroBanner | null {
  initDB();
  try {
    const raw = localStorage.getItem(`mfg_hero_banner_${pageId}`);
    if (!raw) return null;
    return JSON.parse(raw) as HeroBanner;
  } catch (e) {
    return null;
  }
}

export async function saveHeroBanner(banner: HeroBanner): Promise<boolean> {
  if (!isBrowser) return false;
  localStorage.setItem(`mfg_hero_banner_${banner.pageId}`, JSON.stringify(banner));
  markDataSynced(`mfg_hero_banner_${banner.pageId}`);
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbBanner = mapHeroBannerToDbHeroBanner(banner);
  return saveEntity('hero_banners', dbBanner);
}

export async function fetchHeroBannerFromSupabase(pageId: string): Promise<HeroBanner | null> {
  if (!isSupabaseAvailable()) return null;
  try {
    const { data, error } = await supabase
      .from('hero_banners')
      .select('*')
      .eq('page_id', pageId)
      .eq('is_active', true)
      .maybeSingle();
    if (error || !data) return null;
    return mapDbHeroBannerToHeroBanner(data);
  } catch (err) {
    logger.error('[HeroBanner] Supabase fetch failed:', err);
    return null;
  }
}

export async function saveHeroBannerToSupabase(banner: HeroBanner): Promise<boolean> {
  if (!isSupabaseAvailable()) return false;
  try {
    const existing = await fetchHeroBannerFromSupabase(banner.pageId);
    const dbBanner = mapHeroBannerToDbHeroBanner(banner);
    let result;
    if (existing) {
      const { error } = await supabase
        .from('hero_banners')
        .update(dbBanner)
        .eq('page_id', banner.pageId);
      if (error) throw error;
      result = true;
    } else {
      const { error } = await supabase.from('hero_banners').insert(dbBanner);
      if (error) throw error;
      result = true;
    }
    localStorage.setItem(`mfg_hero_banner_${banner.pageId}`, JSON.stringify(banner));
    markDataSynced(`mfg_hero_banner_${banner.pageId}`);
    window.dispatchEvent(new Event('mfg_data_changed'));
    return result;
  } catch (err) {
    logger.error('[HeroBanner] Supabase save failed:', err);
    return false;
  }
}

export function getProjects(): Project[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_projects') || '[]');
  } catch (e) {
    return OFFICIAL_PROJECTS;
  }
}

export function saveProjects(projects: Project[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_projects', JSON.stringify(projects));
  markDataSynced('mfg_projects');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbProjects = projects.map(mapProjectToDbProject);
  saveEntity('projects', dbProjects);
}

export function getBlogPosts(): BlogPost[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_blog_posts') || '[]');
  } catch (e) {
    return BLOG_POSTS;
  }
}

export function saveBlogPosts(posts: BlogPost[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_blog_posts', JSON.stringify(posts));
  markDataSynced('mfg_blog_posts');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbPosts = posts.map(mapBlogPostToDbBlogPost);
  saveEntity('blog_posts', dbPosts);
}

export function getPartners(): Partner[] {
  initDB();
  try {
    const list: Partner[] = JSON.parse(localStorage.getItem('mfg_partners') || '[]');
    if (!Array.isArray(list) || list.length === 0) {
      return ALL_PARTNERS;
    }
    return list.map(p => ({
      ...p,
      active: p.active !== undefined ? p.active : true,
      order: p.order ?? 0,
    })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (e) {
    return ALL_PARTNERS;
  }
}

export function savePartners(partners: Partner[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_partners', JSON.stringify(partners));
  markDataSynced('mfg_partners');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbPartners = partners.map(mapPartnerToDbPartner);
  saveEntity('partners', dbPartners);
}

export function getAfricaCountries(): AfricaCountry[] {
  initDB();
  let countries: AfricaCountry[] = [];
  try {
    const data = localStorage.getItem('mfg_africa_countries');
    if (data) {
      countries = JSON.parse(data);
    }
  } catch (e) {
    // ignore
  }
  return countries.map((c: AfricaCountry) => {
    if (!c || typeof c !== 'object') return null;
    const countryName = c.name || '';
    const slug = countryName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/['’]/g, '-')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    return {
      ...c,
      website: slug ? `https://${slug}.marinef-africa.org` : (c.website || 'https://marinef-africa.org')
    };
  }).filter((c): c is AfricaCountry => c !== null);
}

export function saveAfricaCountries(countries: AfricaCountry[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_africa_countries', JSON.stringify(countries));
  markDataSynced('mfg_africa_countries');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbCountries = countries.map(mapAfricaCountryToDbAfricaCountry);
  saveEntity('africa_countries', dbCountries);
}

export async function refreshAfricaCountries() {
  if (!isBrowser) return;
  try {
    let data: any[] | null = null;
    if (isSupabaseAvailable()) {
      const { data: direct, error } = await supabase
        .from('africa_countries')
        .select('*');
      if (!error && direct && direct.length > 0) {
        data = direct;
      }
    }
    if (!data) {
      const apiData = await apiGet('/api/data/africa_countries');
      if (Array.isArray(apiData)) data = apiData;
    }
    if (data) {
      localStorage.setItem('mfg_africa_countries', JSON.stringify(data.map(mapDbAfricaCountryToAfricaCountry)));
      window.dispatchEvent(new Event('mfg_data_changed'));
    }
  } catch (e) {
    logger.error('[refreshAfricaCountries] Failed to fetch:', e);
  }
}

export function getCampaignStats(): CampaignStats {
  initDB();
  const emptyStats: CampaignStats = {
    capitaux: 0,
    boursesCount: 0,
    agricultricesCount: 0,
    auditNotes: '',
    fundingDistribution: [],
  };
  try {
    const raw = JSON.parse(localStorage.getItem('mfg_campaign_stats') || 'null');
    if (!raw || typeof raw !== 'object') return emptyStats;
    return {
      capitaux: Number(raw.capitaux) || 0,
      boursesCount: Number(raw.boursesCount) || 0,
      agricultricesCount: Number(raw.agricultricesCount) || 0,
      auditNotes: typeof raw.auditNotes === 'string' ? raw.auditNotes : '',
      fundingDistribution: Array.isArray(raw.fundingDistribution) ? raw.fundingDistribution : [],
    };
  } catch (e) {
    return emptyStats;
  }
}

export function saveCampaignStats(stats: CampaignStats) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_campaign_stats', JSON.stringify(stats));
  markDataSynced('mfg_campaign_stats');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbStats = mapCampaignStatsToDbCampaignStats(stats);
  saveEntity('campaign_stats', dbStats);
}

export function getNgoMembers(): NgoMember[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_ngo_members') || '[]');
  } catch (e) {
    return [];
  }
}

export function saveNgoMembers(members: NgoMember[]) {
  if (!isBrowser) return;
  // Cache local hors-ligne
  localStorage.setItem('mfg_ngo_members', JSON.stringify(members));
  markDataSynced('mfg_ngo_members');
  window.dispatchEvent(new Event('mfg_data_changed'));
  // Les données membres sont syncées vers la table `members` unifiée via useAdminMembers (Supabase-first).
  // Pas de saveEntity vers ngo_members (table supprimée).
}

export function getCountryLeaders(): CountryLeader[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_country_leaders') || '[]');
  } catch (e) {
    return [];
  }
}

export function saveCountryLeaders(leaders: CountryLeader[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_country_leaders', JSON.stringify(leaders));
  markDataSynced('mfg_country_leaders');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbLeaders = leaders.map(mapCountryLeaderToDbCountryLeader);
  saveEntity('country_leaders', dbLeaders);
}

export function getNgoReports(): NgoActivityReport[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_ngo_reports') || '[]');
  } catch (e) {
    return [];
  }
}

export function saveNgoReports(reports: NgoActivityReport[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_ngo_reports', JSON.stringify(reports));
  markDataSynced('mfg_ngo_reports');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbReports = reports.map(mapNgoReportToDbNgoReport);
  saveEntity('ngo_reports', dbReports);
}

export function getNgoTasks(): NgoTask[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_ngo_tasks') || '[]');
  } catch (e) {
    return [];
  }
}

export function saveNgoTasks(tasks: NgoTask[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_ngo_tasks', JSON.stringify(tasks));
  markDataSynced('mfg_ngo_tasks');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbTasks = tasks.map(mapNgoTaskToDbNgoTask);
  saveEntity('ngo_tasks', dbTasks);
}

export function getFieldSurveys(): FieldSurveyOpinion[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_field_surveys') || '[]');
  } catch (e) {
    return [];
  }
}

export function saveFieldSurveys(surveys: FieldSurveyOpinion[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_field_surveys', JSON.stringify(surveys));
  markDataSynced('mfg_field_surveys');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbSurveys = surveys.map(mapFieldSurveyToDbFieldSurvey);
  saveEntity('field_surveys', dbSurveys);
}

export function getOrganigramMembers(): OrganigramMember[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_organigram_members') || '[]');
  } catch (e) {
    return ORGANIGRAM_MEMBERS;
  }
}

/**
 * Charge l'organigramme depuis Supabase (lecture publique) puis bascule sur
 * l'API applicative en secours. Met à jour le cache local au passage.
 * Utilisé par la section publique et son bouton « Réessayer ».
 */
export async function fetchOrganigramMembersFromApi(): Promise<OrganigramMember[]> {
  let members: OrganigramMember[] = [];

  if (isSupabaseAvailable()) {
    const { data, error } = await supabase
      .from('organigram_members')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(error.message);
    members = (data ?? []).map(mapDbOrganigramMemberToOrganigramMember);
  } else {
    const rows = await apiGet('/api/data/organigram_members?order=sort_order');
    if (!Array.isArray(rows)) return [];
    members = rows.map(mapDbOrganigramMemberToOrganigramMember);
  }

  if (isBrowser) {
    localStorage.setItem('mfg_organigram_members', JSON.stringify(members));
    markDataSynced('mfg_organigram_members');
  }
  return members;
}

export async function saveOrganigramMembers(members: OrganigramMember[]): Promise<boolean> {
  if (!isBrowser) return Promise.resolve(false);
  localStorage.setItem('mfg_organigram_members', JSON.stringify(members));
  markDataSynced('mfg_organigram_members');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbMembers = members.map(mapOrganigramMemberToDbOrganigramMember);

  // Écriture directe via Supabase (session admin authentifiée) : la section
  // publique lit la même source, la mise à jour est donc visible immédiatement
  // sans redéploiement ni dépendance à l'API déployée.
  if (isSupabaseAvailable()) {
    const { error } = await supabase.from('organigram_members').upsert(dbMembers);
    if (error) {
      logger.error('[Organigramme] Échec de l’enregistrement Supabase :', error.message);
      return false;
    }

    // Miroir du comportement API : les fiches retirées de la liste sont
    // supprimées de la base.
    const ids = dbMembers.map((member) => member.id).filter(Boolean);
    const { data: existing, error: fetchError } = await supabase
      .from('organigram_members')
      .select('id');
    if (!fetchError && existing) {
      const stale = existing
        .map((row: { id: string }) => row.id)
        .filter((id: string) => !ids.includes(id));
      if (stale.length > 0) {
        const { error: deleteError } = await supabase
          .from('organigram_members')
          .delete()
          .in('id', stale);
        if (deleteError) {
          logger.error('[Organigramme] Échec de la suppression Supabase :', deleteError.message);
          return false;
        }
      }
    }
    return true;
  }

  return saveEntity('organigram_members', dbMembers);
}

export function getGovernanceCouncilMembers(): GovernanceCouncilMember[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_governance_council') || '[]');
  } catch (e) {
    return [];
  }
}

export function saveGovernanceCouncilMembers(members: GovernanceCouncilMember[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_governance_council', JSON.stringify(members));
  markDataSynced('mfg_governance_council');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbMembers = members.map(mapGovernanceCouncilToDbGovernanceCouncil);
  saveEntity('governance_council', dbMembers);
}

export function getReports(): Report[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_reports') || '[]');
  } catch (e) {
    return REPORTS;
  }
}

export function saveReports(reports: Report[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_reports', JSON.stringify(reports));
  markDataSynced('mfg_reports');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbReports = reports.map(mapReportToDbReport);
  saveEntity('reports', dbReports);
}

export function getTimelineEvents(): TimelineEvent[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_timeline_events') || '[]');
  } catch (e) {
    return TIMELINE_EVENTS;
  }
}

export function saveTimelineEvents(events: TimelineEvent[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_timeline_events', JSON.stringify(events));
  markDataSynced('mfg_timeline_events');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbEvents = events.map(mapTimelineEventToDbTimelineEvent);
  saveEntity('timeline_events', dbEvents);
}

export function getMissionOrders(): MissionOrder[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_mission_orders') || '[]');
  } catch (e) {
    return [];
  }
}

export function saveMissionOrders(orders: MissionOrder[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_mission_orders', JSON.stringify(orders));
  markDataSynced('mfg_mission_orders');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbOrders = orders.map(mapMissionOrderToDbMissionOrder);
  saveEntity('mission_orders', dbOrders);
}

export function getMemberCards(): MemberCard[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_member_cards') || '[]');
  } catch (e) {
    return [];
  }
}

export function saveMemberCards(cards: MemberCard[]) {
  if (!isBrowser) return;
  // Cache local conservé pour compatibilité hors-ligne (QR scan fallback)
  localStorage.setItem('mfg_member_cards', JSON.stringify(cards));
  markDataSynced('mfg_member_cards');
  window.dispatchEvent(new Event('mfg_data_changed'));
  // Les cartes membres sont désormais dans la colonne qr_token/member_card_number de la table `members`.
  // La sync vers member_cards (table supprimée) est désactivée.
}

export function getCardRequests(): CardRequest[] {
  initDB();
  try {
    return JSON.parse(localStorage.getItem('mfg_card_requests') || '[]');
  } catch (e) {
    return [];
  }
}

export function saveCardRequests(requests: CardRequest[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_card_requests', JSON.stringify(requests));
  markDataSynced('mfg_card_requests');
  window.dispatchEvent(new Event('mfg_data_changed'));

  const dbRequests = requests.map(mapCardRequestToDbCardRequest);
  saveEntity('card_requests', dbRequests);
}

// ─── Diplomatic entities ─────────────────────────────────────────

const DEFAULT_ENTITIES: DiplomaticEntity[] = [
  { id: 'mbd', slug: 'mbd', acronym: 'MBD', name: 'Marine Bank of Development', description: 'Institution financière de développement qui propose des produits d\'inclusion et des microcrédits à taux solidaire pour les entrepreneures.', details: 'La MBD brise le fossé de l\'inclusion financière en octroyant des découverts de campagne agricole, des financements de micro-projets et une épargne sécurisée par téléphone mobile pour les femmes paysannes de Côte d\'Ivoire.', icon: 'Landmark', activities: ['Microcrédits agricoles à taux bonifié sans garantie physique', 'Portefeuille numérique autonome connecté au réseau mobile money', 'Ateliers intensifs en éducation financière ménagère et micro-comptabilité'], achievements: ['Plus de 450 000 € de crédits octroyés au cours de l\'année écoulée', '98.4% de taux de remboursement historique par les groupements de femmes', 'Inclusion bancaire réelle de plus de 3 500 productrices rurales'], sortOrder: 0 },
  { id: 'hda', slug: 'hda', acronym: 'HDA', name: 'Health Development Agency', description: 'Agence de santé mobile humanitaire déployant des cliniques mobiles de soins primaires gratuits dans les villages et les zones d\'intervention.', details: 'La HDA est le bras sanitaire de la fondation, organisant des campagnes de vaccination, d\'immunisation et des soins d\'obstétrique d\'urgence dans les communautés reculées d\'Afrique de l\'Ouest où les centres médicaux sont inexistants.', icon: 'HeartPulse', activities: ['Déploiement de caravanes médicales mobiles pluridisciplinaires', 'Suivi pédiatrique universel et bilans nutritionnels gratuits', 'Sensibilisation aux questions d\'hygiène menstruelle et de planning familial'], achievements: ['15 villages ruraux intégralement desservis chaque trimestre', 'Plus de 8 000 consultations gratuites prodiguées à ce jour', 'Distribution gratuite de trousses pharmaceutiques de première nécessité'], sortOrder: 1 },
  { id: 'seacampus', slug: 'seacampus', acronym: 'SCU', name: 'Sea Campus Universal', description: 'Campus océanique axé sur l\'intégration des sciences marines, la recherche appliquée et l\'enseignement professionnel des métiers de l\'eau.', details: 'Le SCU prépare les futures élites scientifiques africaines à relever les défis de l\'élévation des eaux, de l\'érosion côtière dramatique et de l\'exploitation éthique et durable de la ressource halieutique.', icon: 'Waves', activities: ['Cursus certifiants en maintenance de turbines hydroliennes offshore', 'Études appliquées en bioprospection marine et éco-tourisme bleu', 'Séminaires trimestriels avec des sommités de l\'Organisation Maritime Internationale'], achievements: ['250 diplômés formés aux technologies du littoral et de la pêche durable', 'Collaboration active avec 3 instituts maritimes majeurs d\'Europe et d\'Asie', 'Premier laboratoire africain de modélisation de l\'érosion côtière à Abidjan'], sortOrder: 2 },
  { id: 'globaluniversity', slug: 'globaluniversity', acronym: 'GU', name: 'Global University', description: 'Université d\'excellence pluridisciplinaire formant des cadres d\'Afrique de l\'Ouest aux défis de la transition écologique et de l\'économie de demain.', details: 'Bénéficiant de partenariats académiques prestigieux, Global University d\'Abidjan promeut un enseignement d\'élite qui allie compétences en gouvernance multilatérale, management et ingénierie environnementale de haut niveau.', icon: 'GraduationCap', activities: ['Masters d\'Excellence en Management de Projets de Développement Durable', 'Filières intensives en Finance Éthique et Microfinance d\'Impact', 'Programmes d\'échanges internationaux de premier plan pour chercheurs'], achievements: ['Une première promotion de 180 leaders en formation intensive', '12 bourses d\'études d\'excellence financées à l\'étranger chaque année', 'Partenariats académiques signés avec des universités d\'élite en Europe'], sortOrder: 3 },
  { id: 'mcc', slug: 'mcc', acronym: 'MCC', name: 'Marine Children Club', description: 'Club d\'éveil culturel, créatif et environnemental pour les enfants des communautés d\'intervention, axé sur la sensibilisation aux océans.', details: 'Le Marine Children Club prépare les écoliers dès le plus jeune âge à devenir les ambassadeurs de la protection de l\'environnement grâce à des ateliers sportifs, artistiques et d\'initiation à la science.', icon: 'Sparkles', activities: ['Ateliers d\'éco-citoyenneté ludique et de ramassage de déchets plastiques', 'Initiation pratique à la robotique solaire et aux petites technologies marines', 'Clubs de lecture thématiques et concours de poésie et d\'art de l\'océan'], achievements: ['Plus de 1 200 enfants sensibilisés activement à l\'éco-geste à Abidjan', 'Publication d\'une bande dessinée thématique sur la sauvegarde côtière', 'Création de 8 clubs scolaires dans l\'intérieur du pays'], sortOrder: 4 },
  { id: 'cpc', slug: 'cpc', acronym: 'CPC', name: 'Centre de Production Cinématographique', description: 'Studio et pôle de production audiovisuelle visant à documenter les récits et le patrimoine culturel des populations du littoral africain.', details: 'Le CPC produit des documentaires à couper le souffle, des reportages de terrain immersifs et des capsules pédagogiques d\'éveil marquant les mémoires pour donner une voix digne aux communautés côtières vulnérables.', icon: 'Film', activities: ['Production de films documentaires de plaidoyer diffusés à l\'international', 'Formations pratiques gratuites de jeunes cinéastes et preneurs de son d\'Afrique', 'Archivage audiovisuel précieux des musiques traditionnelles et contes de pêcheurs'], achievements: ['3 documentaires diffusés dans les grands festivals sur le développement durable', 'Formation complète de 15 techniciens locaux de l\'audiovisuel', 'Création d\'un catalogue d\'archives pédagogiques de terrain unique'], sortOrder: 5 },
  { id: 'sod', slug: 'sod', acronym: 'SOD', name: 'Sea of Dreams', description: 'Plateforme d\'accompagnement psychomoteur, artistique et éducative dédiée aux mères célibataires et aux nourrissons en détresse.', details: 'Sea of Dreams (La Mer des Rêves) propose des cercles de parole, un suivi psychologique, des ateliers de réinsertion par l\'art-thérapie et des aides à la halte-garderie pour libérer le potentiel d\'avenir des mères isolées.', icon: 'Smile', activities: ['Consultations d\'écoute psychologique de crise et thérapies familiales', 'Ateliers d\'alphabétisation fonctionnelle de reprise de confiance', 'Halte-garderie solidaire permettant la recherche d\'emploi active'], achievements: ['400 jeunes mères accueillies et orientées vers une insertion stable', 'Zéro décrochage de projet professionnel parmi les mères accompagnées', 'Partenariat fort avec 5 centres médico-sociaux à Cocody et Yopougon'], sortOrder: 6 },
  { id: 'waterotor', slug: 'waterotor', acronym: 'WT', name: 'Technologie Waterotor', description: 'Solution pionnière d\'hydrolienne cinétique basse vitesse pour électrifier proprement les villages fluviaux et côtiers isolés.', details: 'En accord exclusif de partenariat pour le déploiement en Afrique de l\'Ouest, la fondation installe des micro-générateurs d\'énergie hydro-cinétique exploitant le flux lent des rivières sans perturber la faune aquatique.', icon: 'Zap', activities: ['Installation d\'hydroliennes villageoises sur les fleuves Bandama et Comoé', 'Formation de coopératives techniques locales à la maintenance préventive', 'Alimentation de cliniques mobiles, d\'écoles et de congélateurs collectifs'], achievements: ['Premier village pilote entièrement autonomisé en énergie verte hydro-cinétique', 'Électricité constante fournie à une clinique de brousse (conservation vaccins)', 'Réduction drastique de l\'utilisation de générateurs à carburant fossile coûteux'], sortOrder: 7 },
];

export function getDiplomaticEntities(): DiplomaticEntity[] {
  initDB();
  const stored = localStorage.getItem('mfg_diplomatic_entities');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {}
  }
  localStorage.setItem('mfg_diplomatic_entities', JSON.stringify(DEFAULT_ENTITIES));
  return DEFAULT_ENTITIES;
}

export function saveDiplomaticEntities(entities: DiplomaticEntity[]) {
  if (!isBrowser) return;
  localStorage.setItem('mfg_diplomatic_entities', JSON.stringify(entities));
  markDataSynced('mfg_diplomatic_entities');
  window.dispatchEvent(new CustomEvent('mfg_diplomatic_updated', { detail: entities }));
  window.dispatchEvent(new Event('mfg_data_changed'));
}

export function updateDiplomaticEntity(slug: string, updates: Partial<DiplomaticEntity>, editorName?: string): DiplomaticEntity | null {
  const entities = getDiplomaticEntities();
  const index = entities.findIndex(e => e.slug === slug);
  if (index === -1) return null;
  entities[index] = { ...entities[index], ...updates, updatedAt: new Date().toISOString(), updatedBy: editorName };
  saveDiplomaticEntities(entities);
  return entities[index];
}

export function getEntityEditHistory(): EntityEditLog[] {
  try {
    return JSON.parse(localStorage.getItem('mfg_entity_edit_history') || '[]');
  } catch {
    return [];
  }
}

export function addEntityEditLog(log: Omit<EntityEditLog, 'id'>) {
  const history = getEntityEditHistory();
  const entry: EntityEditLog = { ...log, id: 'edit_' + Date.now() };
  history.unshift(entry);
  localStorage.setItem('mfg_entity_edit_history', JSON.stringify(history));
}

// ─── Member / Diplomatic profiles ──────────────────────────────────

const MEMBER_PROFILE_KEY = 'mfg_member_profiles';

export interface MemberProfileRecord {
  id: string;
  userId: string;
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  bio?: string;
  role?: string;
  avatar?: string;
  title?: string;
  isVIP?: boolean;
  personalPhone?: string;
  address?: string;
  nationality?: string;
  registryReference?: string;
  memberId?: string;
  validUntil?: string;
  competencies?: string[];
  certifications?: string[];
  logs?: { id: string; title: string; date: string; ref: string; type: 'renewal' | 'update' }[];
  metadata?: Record<string, any>;
  updatedAt?: string;
}

function getMemberProfiles(): MemberProfileRecord[] {
  if (!isBrowser) return [];
  try {
    return JSON.parse(localStorage.getItem(MEMBER_PROFILE_KEY) || '[]');
  } catch { return []; }
}

function saveMemberProfiles(profiles: MemberProfileRecord[]) {
  if (!isBrowser) return;
  localStorage.setItem(MEMBER_PROFILE_KEY, JSON.stringify(profiles));
  window.dispatchEvent(new CustomEvent('mfg_member_profiles_updated', { detail: profiles }));
  window.dispatchEvent(new Event('mfg_data_changed'));
}

export function getMemberProfileByUserId(userId: string): MemberProfileRecord | null {
  const profiles = getMemberProfiles();
  return profiles.find(p => p.userId === userId) || null;
}

export function upsertMemberProfile(profile: MemberProfileRecord): MemberProfileRecord {
  const profiles = getMemberProfiles();
  const index = profiles.findIndex(p => p.userId === profile.userId);
  const record = { ...profile, updatedAt: new Date().toISOString() };
  if (index >= 0) {
    profiles[index] = record;
  } else {
    profiles.push(record);
  }
  saveMemberProfiles(profiles);

  // NOTE: La synchronisation Supabase des profils membres est gérée par AuthContext
  // qui écrit directement dans la table `members` (colonne auth_user_id).
  // L'ancien upsert vers member_profiles (table supprimée) a été supprimé.

  return record;
}

export function updateMemberProfileField(userId: string, field: string, value: any): MemberProfileRecord | null {
  const profile = getMemberProfileByUserId(userId);
  if (!profile) return null;
  const updated = { ...profile, [field]: value, updatedAt: new Date().toISOString() };
  upsertMemberProfile(updated);
  return updated;
}

// ============================================================
// Contenu éditorial public (Phase 2) — axes d'action, témoignages,
// charte d'impact et réglages du site. Les hooks publics interrogent
// Supabase directement (lecture anon, RLS = contenu publié uniquement)
// et retombent sur les constantes locales si la base est vide.
// ============================================================

export interface SiteMissionAxe {
  id: string;
  title: string;
  description: string;
  icon: string; // nom de composant lucide-react (ex: "Shield")
  sortOrder: number;
}

export interface SiteTestimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  image: string;
}

export interface SiteCharteImpact {
  id: string;
  title: string;
  description: string;
  besoinFinancement: string | null;
}

export interface SiteSettings {
  nom: string;
  slogan: string;
  logoUrl: string | null;
  telephone: string;
  email: string;
  adresse: string | null;
  seoTitle: string;
  seoDescription: string;
  seoImageUrl: string | null;
  modeMaintenance: boolean;
  bandeauAnnonce: string;
  bandeauActif: boolean;
  reseauxSociaux: Record<string, string>;
}

export function mapDbMissionAxeToSiteMissionAxe(row: any): SiteMissionAxe {
  return {
    id: row.id,
    title: row.title_fr || '',
    description: row.description_fr || '',
    icon: row.icon || 'Shield',
    sortOrder: row.sort_order ?? 0,
  };
}

export function mapDbTestimonialToSiteTestimonial(row: any): SiteTestimonial {
  return {
    id: row.id,
    quote: row.quote_fr || '',
    name: row.name || '',
    role: row.role || '',
    image: row.photo_url || '',
  };
}

export function mapDbCharteImpactToSiteCharteImpact(row: any): SiteCharteImpact {
  return {
    id: row.id,
    title: row.title_fr || '',
    description: row.description_fr || '',
    besoinFinancement: row.besoin_financement || null,
  };
}

export function mapDbSettingsToSiteSettings(row: any): SiteSettings {
  return {
    nom: row.nom_fr || 'Marine Foundation Africa',
    slogan: row.slogan_fr || '',
    logoUrl: row.logo_url || null,
    telephone: row.telephone_fr || '',
    email: row.email_fr || '',
    adresse: row.adresse_fr || null,
    seoTitle: row.seo_title_fr || '',
    seoDescription: row.seo_description_fr || '',
    seoImageUrl: row.seo_image_url || null,
    modeMaintenance: !!row.mode_maintenance,
    bandeauAnnonce: row.bandeau_annonce || '',
    bandeauActif: !!row.bandeau_actif,
    reseauxSociaux: row.reseaux_sociaux || {},
  };
}

// ─── Phase 3 : chiffres clés, indicateurs d'impact, barres de progression ───

export interface SiteImpactStat {
  id: string;
  value: string;
  label: string;
  icon: string; // nom de composant lucide-react
  sortOrder: number;
}

export interface SiteImpactMetric {
  id: string;
  label: string;
  targetValue: number;
  suffix: string;
  icon: string;
  description: string;
  sortOrder: number;
}

export interface SiteImpactProgress {
  id: string;
  label: string;
  pct: number;
  dark: boolean;
  sortOrder: number;
}

export function mapDbImpactStatToSiteImpactStat(row: any): SiteImpactStat {
  return {
    id: row.id,
    value: row.value || '',
    label: row.label_fr || '',
    icon: row.icon || 'Users',
    sortOrder: row.sort_order ?? 0,
  };
}

export function mapDbImpactMetricToSiteImpactMetric(row: any): SiteImpactMetric {
  return {
    id: row.id,
    label: row.label_fr || '',
    targetValue: row.target_value ?? 0,
    suffix: row.suffix || '',
    icon: row.icon || 'Users',
    description: row.description_fr || '',
    sortOrder: row.sort_order ?? 0,
  };
}

export function mapDbImpactProgressToSiteImpactProgress(row: any): SiteImpactProgress {
  return {
    id: row.id,
    label: row.label_fr || '',
    pct: row.pct ?? 0,
    dark: !!row.dark,
    sortOrder: row.sort_order ?? 0,
  };
}

// Phase 4: SitePageLibre
export interface SitePageLibre { id: string; pageType: string; title: string; contenuHtml: string; metaTitle: string | null; metaDescription: string | null; }
export function mapDbPageLibreToSitePageLibre(row: any): SitePageLibre { return { id: row.id, pageType: row.page_type || "", title: row.title_fr || "", contenuHtml: row.contenu_html_fr || "", metaTitle: row.meta_title_fr || null, metaDescription: row.meta_description_fr || null }; }
