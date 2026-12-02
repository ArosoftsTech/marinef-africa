// ============================================================
// useAdminState — Orchestrateur composite
// Délègue chaque domaine à un hook spécialisé.
// ============================================================

import React, { useEffect, useState, useCallback } from 'react';
import { getCampaignStats, saveCampaignStats, CampaignStats, getBlogPosts, getProjects, getAfricaCountries, getPartners, getHeroSlides, getNgoMembers, getCountryLeaders, getOrganigramMembers, getReports, getGovernanceCouncilMembers } from '../../lib/db';
import { BlogPost, Project, Partner, HeroSlide, NgoMember, CountryLeader, OrganigramMember, Report, GovernanceCouncilMember } from '../../types';
import { AfricaCountry } from '../../data/africaCountries';
import { TimelineEvent } from '../../types';
import type { AdminSubTab, AdminTheme, ConfirmModalState, NotifItem, PushItem, PendingPartner, MemberCard, CardRequest } from '../../pages/admin/AdminShared';
import type { AdminDonation, AdminDonationSummary } from '../../lib/adminDonations';
import { MissionOrder } from '../ngo/types';
import { playChime } from '../../pages/admin/AdminShared';
import { useRealtimeSubscription } from '../../hooks/useRealtimeSubscription';
import { createUploadHandler, isSupabaseImage, deleteFromSupabase } from '../../lib/upload';

import { useAdminAuth } from './hooks/useAdminAuth';
import { useAdminUI } from './hooks/useAdminUI';
import { useAdminNotifications } from './hooks/useAdminNotifications';
import { useAdminMembers } from './hooks/useAdminMembers';
import { useAdminLeaders } from './hooks/useAdminLeaders';
import { useAdminSlides } from './hooks/useAdminSlides';
import { useAdminBlog } from './hooks/useAdminBlog';
import { useAdminProjects } from './hooks/useAdminProjects';
import { useAdminAfrica } from './hooks/useAdminAfrica';
import { useAdminPartners } from './hooks/useAdminPartners';
import { useAdminPushes } from './hooks/useAdminPushes';
import { useAdminTransactions } from './hooks/useAdminTransactions';
import { useAdminCards } from './hooks/useAdminCards';
import { useAdminMissionOrders } from './hooks/useAdminMissionOrders';
import { useAdminTimeline } from './hooks/useAdminTimeline';
import { useAdminOrganigram, type OrganigramDraft, type OrganigramFieldErrors } from './hooks/useAdminOrganigram';
import { useAdminGovernanceCouncil } from './hooks/useAdminGovernanceCouncil';
import { useAdminReports } from './hooks/useAdminReports';
import { useAdminAxes, MissionAxe } from './hooks/useAdminAxes';
import { useAdminTestimonials, Testimonial } from './hooks/useAdminTestimonials';
import { useAdminSettings, Settings } from './hooks/useAdminSettings';
import { useAdminImpact, ImpactStatRow, ImpactMetricRow, ImpactProgressRow, CharteImpactRow } from './hooks/useAdminImpact';
import { useAdminMedia, MediaItem } from './hooks/useAdminMedia';
import { useAdminAudit, AuditEntry } from './hooks/useAdminAudit';
import { useAdminSecurity, MfaFactor } from './hooks/useAdminSecurity';

export interface AdminState {
  // Auth
  user: ReturnType<typeof useAdminAuth>['user'];
  authLoading: boolean;
  isAdmin: boolean;
  roleChecking: boolean;
  adminUsername: string; setAdminUsername: (v: string) => void;
  adminPassword: string; setAdminPassword: (v: string) => void;
  loginError: string; setLoginError: (v: string) => void;
  handleLogin: (e: React.FormEvent) => Promise<void>;
  handleLogout: () => Promise<void>;
  handlePasswordReset: (email: string) => Promise<string | null>;
  handleUpdatePassword: (newPassword: string) => Promise<string | null>;
  pendingMfaFactorId: string | null;
  pendingMfaChallengeId: string | null;
  mfaCode: string; setMfaCode: (v: string) => void;
  handleMfaVerify: (e: React.FormEvent) => Promise<void>;
  cancelMfaChallenge: () => void;

  // UI
  activeSubTab: AdminSubTab; setActiveSubTab: (v: AdminSubTab) => void;
  themeMode: AdminTheme; toggleThemeMode: () => void;
  confirmModal: ConfirmModalState | null; setConfirmModal: (v: ConfirmModalState | null) => void;
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void;
  toastMessage: string | null;
  toastType: 'success' | 'info' | 'error';
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  setToastMessage: (v: string | null) => void;

  // Notifications
  unreadCount: number; setUnreadCount: (v: number) => void;
  showNotifDropdown: boolean; setShowNotifDropdown: (v: boolean) => void;
  notifItems: NotifItem[]; setNotifItems: (v: NotifItem[]) => void;
  notificationPopup: any; setNotificationPopup: (v: any) => void;
  requestNotificationPermission: () => void;
  testExternalSignal: () => void;

  // Data
  ngoMembers: NgoMember[]; setNgoMembers: (v: NgoMember[]) => void;
  countryLeaders: CountryLeader[]; setCountryLeaders: (v: CountryLeader[]) => void;
  heroSlides: HeroSlide[]; setHeroSlides: (v: HeroSlide[]) => void;
  cmsPosts: BlogPost[]; setCmsPosts: (v: BlogPost[]) => void;
  projectsList: Project[]; setProjectsList: (v: Project[]) => void;
  kpis: CampaignStats; setKpis: (v: CampaignStats) => void;
  partnersList: Partner[]; setPartnersList: (v: Partner[]) => void;
  editingPartner: Partner | null; setEditingPartner: (v: Partner | null) => void;
  handleUpdatePartner: (e: React.FormEvent) => void;
  countriesList: AfricaCountry[]; setCountriesList: (v: AfricaCountry[]) => void;

  // Member form
  isCreatingMember: boolean; setIsCreatingMember: (v: boolean) => void;
  selectedMemberToEdit: NgoMember | null; setSelectedMemberToEdit: (v: NgoMember | null) => void;
  memberFormName: string; setMemberFormName: (v: string) => void;
  memberFormRole: string; setMemberFormRole: (v: any) => void;
  memberFormEmail: string; setMemberFormEmail: (v: string) => void;
  memberFormPhone: string; setMemberFormPhone: (v: string) => void;
  memberFormOrg: string; setMemberFormOrg: (v: string) => void;
  memberFormPhoto: string; setMemberFormPhoto: (v: string) => void;
  memberFormRegion: string; setMemberFormRegion: (v: string) => void;
  memberFormStatus: 'active' | 'inactive'; setMemberFormStatus: (v: any) => void;
  handleDeleteMember: (id: string) => void;
  handleCreateMember: (e: React.FormEvent) => void;
  handleSaveMemberEdits: (e: React.FormEvent) => void;

  // Cooperative form
  isCreatingCooperative: boolean; setIsCreatingCooperative: (v: boolean) => void;
  selectedCooperativeToEdit: NgoMember | null; setSelectedCooperativeToEdit: (v: NgoMember | null) => void;
  coopFormName: string; setCoopFormName: (v: string) => void;
  coopFormEmail: string; setCoopFormEmail: (v: string) => void;
  coopFormPhone: string; setCoopFormPhone: (v: string) => void;
  coopFormOrg: string; setCoopFormOrg: (v: string) => void;
  coopFormPhoto: string; setCoopFormPhoto: (v: string) => void;
  coopFormStatus: 'active' | 'inactive'; setCoopFormStatus: (v: any) => void;
  handleDeleteCooperative: (id: string) => void;
  handleCreateCooperative: (e: React.FormEvent) => void;
  handleSaveCooperativeEdits: (e: React.FormEvent) => void;

  // Leader form
  isCreatingLeader: boolean; setIsCreatingLeader: (v: boolean) => void;
  selectedLeaderToEdit: CountryLeader | null; setSelectedLeaderToEdit: (v: CountryLeader | null) => void;
  leaderFormName: string; setLeaderFormName: (v: string) => void;
  leaderFormCountry: string; setLeaderFormCountry: (v: string) => void;
  leaderFormEmail: string; setLeaderFormEmail: (v: string) => void;
  leaderFormPhone: string; setLeaderFormPhone: (v: string) => void;
  leaderFormPhoto: string; setLeaderFormPhoto: (v: string) => void;
  leaderFormStatus: 'active' | 'suspended'; setLeaderFormStatus: (v: any) => void;
  handleDeleteLeader: (id: string) => void;
  handleCreateLeader: (e: React.FormEvent) => void;
  handleSaveLeaderEdits: (e: React.FormEvent) => void;

  // Slides
  isCreatingSlide: boolean; setIsCreatingSlide: (v: boolean) => void;
  selectedSlideToEdit: HeroSlide | null; setSelectedSlideToEdit: (v: HeroSlide | null) => void;
  slideTitle: string; setSlideTitle: (v: string) => void;
  slideSubtitle: string; setSlideSubtitle: (v: string) => void;
  slideImageUrl: string; setSlideImageUrl: (v: string) => void;
  slideDescription: string; setSlideDescription: (v: string) => void;
  slidePrimaryBtn: string; setSlidePrimaryBtn: (v: string) => void;
  slideSecondaryBtn: string; setSlideSecondaryBtn: (v: string) => void;
  handleDeleteSlide: (slideId: string) => void;
  handleCreateSlide: (e: React.FormEvent) => void;
  handleSaveSlideEdits: (e: React.FormEvent) => void;
  slideUploadProgress: number;

  // Blog
  selectedPostToEdit: BlogPost | null; setSelectedPostToEdit: (v: BlogPost | null) => void;
  isCreatingPost: boolean; setIsCreatingPost: (v: boolean) => void;
  postTitle: string; setPostTitle: (v: string) => void;
  postSubtitle: string; setPostSubtitle: (v: string) => void;
  postExcerpt: string; setPostExcerpt: (v: string) => void;
  postContent: string; setPostContent: (v: string) => void;
  postCategory: string; setPostCategory: (v: string) => void;
  postAuthor: string; setPostAuthor: (v: string) => void;
  postImage: string; setPostImage: (v: string) => void;
  handleToggleCMSStatus: (postId: string) => void;
  handleDeletePost: (postId: string) => void;
  handleCreateOrEditPostSubmit: (e: React.FormEvent) => void;
  startEditPost: (post: BlogPost) => void;
  blogUploadProgress: number;

  // Projects
  selectedProjToEdit: Project | null; setSelectedProjToEdit: (v: Project | null) => void;
  handleSaveProjectEdits: (e: React.FormEvent) => void;
  projectUploadProgress: number;

  // Upload (générique — chaque formulaire passe son folder/prefix)
  isUploading: boolean;
  uploadProgress: number;
  /**
   * Upload générique : utilise le bon dossier Supabase selon le domaine.
   * @param file   - Fichier à uploader
   * @param onUrl  - Callback appelé avec l'URL publique ou base64
   * @param folder - Sous-dossier du bucket (ex: 'members', 'partners', 'blog')
   * @param prefix - Préfixe du fichier (ex: 'member_', 'partner_', 'post_')
   */
  uploadImageToSupabase: (file: File, onUrl: (url: string) => void, folder?: string, prefix?: string) => Promise<void>;
  deleteSupabaseImage: (url: string) => Promise<void>;

  // Africa
  selectedCountryToEdit: AfricaCountry | null; setSelectedCountryToEdit: (v: AfricaCountry | null) => void;
  handleSaveCountryEdits: (e: React.FormEvent) => void;
  isCreatingCountry: boolean; setIsCreatingCountry: (v: boolean) => void;
  countryFormName: string; setCountryFormName: (v: string) => void;
  countryFormMarinef: string; setCountryFormMarinef: (v: string) => void;
  countryFormPresident: string; setCountryFormPresident: (v: string) => void;
  countryFormEmail: string; setCountryFormEmail: (v: string) => void;
  countryFormRegion: string; setCountryFormRegion: (v: string) => void;
  countryFormHq: string; setCountryFormHq: (v: string) => void;
  countryFormWebsite: string; setCountryFormWebsite: (v: string) => void;
  countryFormDate: string; setCountryFormDate: (v: string) => void;
  countryFormFlag: string; setCountryFormFlag: (v: string) => void;
  handleCreateCountry: (e: React.FormEvent) => void;
  handleDeleteCountry: (id: string) => void;
  resetCountryForm: () => void;

  // Timeline (Ligne de Vie)
  timelineList: TimelineEvent[]; setTimelineList: (v: TimelineEvent[]) => void;
  isCreatingTimeline: boolean; setIsCreatingTimeline: (v: boolean) => void;
  selectedTimelineToEdit: TimelineEvent | null; setSelectedTimelineToEdit: (v: TimelineEvent | null) => void;
  timelineFormYear: string; setTimelineFormYear: (v: string) => void;
  timelineFormTitle: string; setTimelineFormTitle: (v: string) => void;
  timelineFormDescription: string; setTimelineFormDescription: (v: string) => void;
  timelineFormImage: string; setTimelineFormImage: (v: string) => void;
  resetTimelineForm: () => void;
  handleCreateTimeline: (e: React.FormEvent) => void;
  handleSaveTimelineEdits: (e: React.FormEvent) => void;
  handleDeleteTimeline: (id: string) => void;

  // Organigram
  organigramList: OrganigramMember[]; setOrganigramList: (v: OrganigramMember[]) => void;
  organigramDraft: OrganigramDraft | null;
  organigramErrors: OrganigramFieldErrors;
  isSavingOrganigram: boolean;
  openOrganigramCreate: () => void;
  openOrganigramEdit: (member: OrganigramMember) => void;
  closeOrganigramForm: () => void;
  setOrganigramField: <K extends keyof OrganigramDraft>(field: K, value: OrganigramDraft[K]) => void;
  handleSaveOrganigram: (e: React.FormEvent) => void;
  handleDeleteOrganigram: (id: string) => void;
  handleReorderOrganigram: (next: OrganigramMember[]) => void;
  toggleOrganigramVisibility: (id: string) => void;

  // Governance Council
  councilList: GovernanceCouncilMember[]; setCouncilList: (v: GovernanceCouncilMember[]) => void;
  isCreatingCouncil: boolean; setIsCreatingCouncil: (v: boolean) => void;
  selectedCouncilToEdit: GovernanceCouncilMember | null; setSelectedCouncilToEdit: (v: GovernanceCouncilMember | null) => void;
  councilFormName: string; setCouncilFormName: (v: string) => void;
  councilFormTitle: string; setCouncilFormTitle: (v: string) => void;
  councilFormBio: string; setCouncilFormBio: (v: string) => void;
  councilFormPhoto: string; setCouncilFormPhoto: (v: string) => void;
  councilFormEmail: string; setCouncilFormEmail: (v: string) => void;
  councilFormPhone: string; setCouncilFormPhone: (v: string) => void;
  resetCouncilForm: () => void;
  handleCreateCouncil: (e: React.FormEvent) => void;
  handleSaveCouncilEdits: (e: React.FormEvent) => void;
  handleDeleteCouncil: (id: string) => void;

  // Reports
  reportsList: Report[]; setReportsList: (v: Report[]) => void;
  isCreatingReport: boolean; setIsCreatingReport: (v: boolean) => void;
  selectedReportToEdit: Report | null; setSelectedReportToEdit: (v: Report | null) => void;
  filterCategory: 'all' | Report['category']; setFilterCategory: (v: 'all' | Report['category']) => void;
  filteredReports: Report[];
  formTitle: string; setFormTitle: (v: string) => void;
  formDescription: string; setFormDescription: (v: string) => void;
  formCategory: Report['category']; setFormCategory: (v: Report['category']) => void;
  formYear: string; setFormYear: (v: string) => void;
  formDate: string; setFormDate: (v: string) => void;
  formFileName: string; setFormFileName: (v: string) => void;
  formFileSize: string; setFormFileSize: (v: string) => void;
  formFileData: string; setFormFileData: (v: string) => void;
  formBadge: string; setFormBadge: (v: string) => void;
  formColor: string; setFormColor: (v: string) => void;
  resetReportForm: () => void;
  handleFileSelect: (file: File | null) => void;
  handleEditFileSelect: (file: File | null, report: Report, setReport: (r: Report) => void) => void;
  handleCreateReport: (e: React.FormEvent) => void;
  handleSaveReportEdits: (e: React.FormEvent) => void;
  handleDeleteReport: (id: string) => void;
  reportUploadProgress: number;

  // ── Phase 1 : Axes d'Action ──
  axesList: MissionAxe[];
  isCreatingAxe: boolean; setIsCreatingAxe: (v: boolean) => void;
  selectedAxeToEdit: MissionAxe | null; setSelectedAxeToEdit: (v: MissionAxe | null) => void;
  axeFormCategory: MissionAxe['category']; setAxeFormCategory: (v: MissionAxe['category']) => void;
  axeFormTitleFr: string; setAxeFormTitleFr: (v: string) => void;
  axeFormTitleEn: string; setAxeFormTitleEn: (v: string) => void;
  axeFormDescFr: string; setAxeFormDescFr: (v: string) => void;
  axeFormDescEn: string; setAxeFormDescEn: (v: string) => void;
  axeFormIcon: string; setAxeFormIcon: (v: string) => void;
  axeFormStatus: 'draft' | 'published' | 'archived'; setAxeFormStatus: (v: 'draft' | 'published' | 'archived') => void;
  resetAxeForm: () => void;
  handleCreateAxe: (e: React.FormEvent) => void;
  handleSaveAxeEdits: (e: React.FormEvent) => void;
  handleDeleteAxe: (id: string) => void;

  // ── Phase 1 : Témoignages ──
  testimonialsList: Testimonial[];
  isCreatingTestimonial: boolean; setIsCreatingTestimonial: (v: boolean) => void;
  selectedTestimonialToEdit: Testimonial | null; setSelectedTestimonialToEdit: (v: Testimonial | null) => void;
  testimonialFormQuoteFr: string; setTestimonialFormQuoteFr: (v: string) => void;
  testimonialFormQuoteEn: string; setTestimonialFormQuoteEn: (v: string) => void;
  testimonialFormName: string; setTestimonialFormName: (v: string) => void;
  testimonialFormRole: string; setTestimonialFormRole: (v: string) => void;
  testimonialFormPhoto: string; setTestimonialFormPhoto: (v: string) => void;
  testimonialFormStatus: 'draft' | 'published' | 'archived'; setTestimonialFormStatus: (v: 'draft' | 'published' | 'archived') => void;
  resetTestimonialForm: () => void;
  startEditTestimonial: (t: Testimonial) => void;
  handleCreateTestimonial: (e: React.FormEvent) => void;
  handleSaveTestimonialEdits: (e: React.FormEvent) => void;
  handleDeleteTestimonial: (id: string) => void;

  // ── Phase 3 : Chiffres clés, indicateurs d'impact & barres de progression ──
  statsList: ImpactStatRow[];
  isCreatingStat: boolean; setIsCreatingStat: (v: boolean) => void;
  selectedStatToEdit: ImpactStatRow | null; setSelectedStatToEdit: (v: ImpactStatRow | null) => void;
  statFormValue: string; setStatFormValue: (v: string) => void;
  statFormLabelFr: string; setStatFormLabelFr: (v: string) => void;
  statFormLabelEn: string; setStatFormLabelEn: (v: string) => void;
  statFormIcon: string; setStatFormIcon: (v: string) => void;
  statFormSortOrder: string; setStatFormSortOrder: (v: string) => void;
  statFormActif: boolean; setStatFormActif: (v: boolean) => void;
  resetStatForm: () => void;
  startStatEdit: (stat: ImpactStatRow) => void;
  handleCreateStat: (e: React.FormEvent) => void;
  handleSaveStatEdits: (e: React.FormEvent) => void;
  handleDeleteStat: (id: string) => void;

  metricsList: ImpactMetricRow[];
  isCreatingMetric: boolean; setIsCreatingMetric: (v: boolean) => void;
  selectedMetricToEdit: ImpactMetricRow | null; setSelectedMetricToEdit: (v: ImpactMetricRow | null) => void;
  metricFormLabelFr: string; setMetricFormLabelFr: (v: string) => void;
  metricFormLabelEn: string; setMetricFormLabelEn: (v: string) => void;
  metricFormTargetValue: string; setMetricFormTargetValue: (v: string) => void;
  metricFormSuffix: string; setMetricFormSuffix: (v: string) => void;
  metricFormIcon: string; setMetricFormIcon: (v: string) => void;
  metricFormDescFr: string; setMetricFormDescFr: (v: string) => void;
  metricFormDescEn: string; setMetricFormDescEn: (v: string) => void;
  metricFormSortOrder: string; setMetricFormSortOrder: (v: string) => void;
  metricFormActif: boolean; setMetricFormActif: (v: boolean) => void;
  resetMetricForm: () => void;
  startMetricEdit: (metric: ImpactMetricRow) => void;
  handleCreateMetric: (e: React.FormEvent) => void;
  handleSaveMetricEdits: (e: React.FormEvent) => void;
  handleDeleteMetric: (id: string) => void;

  progressList: ImpactProgressRow[];
  isCreatingProgress: boolean; setIsCreatingProgress: (v: boolean) => void;
  selectedProgressToEdit: ImpactProgressRow | null; setSelectedProgressToEdit: (v: ImpactProgressRow | null) => void;
  progressFormLabelFr: string; setProgressFormLabelFr: (v: string) => void;
  progressFormLabelEn: string; setProgressFormLabelEn: (v: string) => void;
  progressFormPct: string; setProgressFormPct: (v: string) => void;
  progressFormDark: boolean; setProgressFormDark: (v: boolean) => void;
  progressFormSortOrder: string; setProgressFormSortOrder: (v: string) => void;
  progressFormActif: boolean; setProgressFormActif: (v: boolean) => void;
  resetProgressForm: () => void;
  startProgressEdit: (progress: ImpactProgressRow) => void;
  handleCreateProgress: (e: React.FormEvent) => void;
  handleSaveProgressEdits: (e: React.FormEvent) => void;
  handleDeleteProgress: (id: string) => void;

  // Phase 4 : Charte d'impact
  charteList: CharteImpactRow[];
  isCreatingCharte: boolean; setIsCreatingCharte: (v: boolean) => void;
  selectedCharteToEdit: CharteImpactRow | null; setSelectedCharteToEdit: (v: CharteImpactRow | null) => void;
  charteFormTitleFr: string; setCharteFormTitleFr: (v: string) => void;
  charteFormTitleEn: string; setCharteFormTitleEn: (v: string) => void;
  charteFormDescFr: string; setCharteFormDescFr: (v: string) => void;
  charteFormDescEn: string; setCharteFormDescEn: (v: string) => void;
  charteFormBesoinFinancement: string; setCharteFormBesoinFinancement: (v: string) => void;
  charteFormSortOrder: string; setCharteFormSortOrder: (v: string) => void;
  charteFormActif: boolean; setCharteFormActif: (v: boolean) => void;
  resetCharteForm: () => void;
  startCharteEdit: (charte: CharteImpactRow) => void;
  handleCreateCharte: (e: React.FormEvent) => void;
  handleSaveCharteEdits: (e: React.FormEvent) => void;
  handleDeleteCharte: (id: string) => void;

  // ── Phase 1 : Paramètres du site ──
  settings: Settings | null;
  setSettings: (v: Settings | null) => void;
  handleSaveSettings: (e: React.FormEvent) => void;

  // ── Phase 1 : Médiathèque ──
  mediaList: MediaItem[];
  mediaTotal: number;
  mediaSearch: string; setMediaSearch: (v: string) => void;
  mediaFolder: string; setMediaFolder: (v: string) => void;
  fetchMedia: (search?: string, folder?: string) => Promise<void>;
  selectedMediaToEdit: MediaItem | null; setSelectedMediaToEdit: (v: MediaItem | null) => void;
  mediaFormAltFr: string; setMediaFormAltFr: (v: string) => void;
  mediaFormAltEn: string; setMediaFormAltEn: (v: string) => void;
  mediaFormFocalX: number; setMediaFormFocalX: (v: number) => void;
  mediaFormFocalY: number; setMediaFormFocalY: (v: number) => void;
  startEditMedia: (m: MediaItem) => void;
  resetMediaForm: () => void;
  handleSaveMedia: (e: React.FormEvent) => void;
  handleDeleteMedia: (m: MediaItem) => void;

  // ── Phase 1 : Journal d'audit ──
  auditList: AuditEntry[];
  auditTotal: number;
  auditPage: number;
  auditPageSize: number;
  auditTableFilter: string; setAuditTableFilter: (v: string) => void;
  auditActionFilter: string; setAuditActionFilter: (v: string) => void;
  auditLoading: boolean;
  fetchAudit: (page?: number, table?: string, action?: string) => Promise<void>;
  applyAuditFilters: () => void;
  goToAuditPage: (page: number) => void;

  // ── Phase 1 : Sécurité du compte (mot de passe + 2FA) ──
  newPassword: string; setNewPassword: (v: string) => void;
  confirmPassword: string; setConfirmPassword: (v: string) => void;
  handleChangePassword: (e: React.FormEvent) => void;
  mfaFactors: MfaFactor[];
  mfaLoading: boolean;
  mfaEnrolling: boolean;
  mfaQrCode: string | null;
  mfaSecret: string | null;
  mfaVerifyCode: string; setMfaVerifyCode: (v: string) => void;
  startMfaEnroll: () => void;
  cancelMfaEnroll: () => void;
  confirmMfaEnroll: (e: React.FormEvent) => void;
  handleUnenrollMfa: (factor: MfaFactor) => void;

  // Partners
  pendingPartners: PendingPartner[]; setPendingPartners: (v: PendingPartner[]) => void;
  newPartnerName: string; setNewPartnerName: (v: string) => void;
  newPartnerType: string; setNewPartnerType: (v: any) => void;
  newPartnerLogo: string; setNewPartnerLogo: (v: string) => void;
  newPartnerWebsite: string; setNewPartnerWebsite: (v: string) => void;
  handleModeratePartner: (id: number, action: 'approve' | 'decline') => void;
  handleRegisterNewPartner: (e: React.FormEvent) => void;
  handleDeletePartner: (id: string) => void;
  partnerUploadProgress: number;

  // Pushes
  pushTitle: string; setPushTitle: (v: string) => void;
  pushTarget: string; setPushTarget: (v: string) => void;
  pushMessage: string; setPushMessage: (v: string) => void;
  recentPushes: PushItem[]; setRecentPushes: (v: PushItem[]) => void;
  handleSendPush: (e: React.FormEvent) => void;

  // Transactions — journal réel des dons, lecture seule
  trxQuery: string; setTrxQuery: (v: string) => void;
  trxStatus: string; setTrxStatus: (v: string) => void;
  trxTest: 'all' | 'only' | 'exclude'; setTrxTest: (v: 'all' | 'only' | 'exclude') => void;
  transactions: AdminDonation[];
  filteredTrx: AdminDonation[];
  trxTotal: number;
  trxLoading: boolean;
  trxError: string;
  trxSummary: AdminDonationSummary | null;
  trxLastUpdated: string | null;
  trxExporting: boolean;
  refreshTransactions: () => void;
  exportTransactions: () => Promise<void>;

  // Stats
  handleSaveStats: (e: React.FormEvent) => void;
  handleSaveStatsRef: React.RefObject<HTMLFormElement | null>;

  // Mission Orders (admin)
  adminMissionOrders: MissionOrder[]; setAdminMissionOrders: (v: MissionOrder[]) => void;
  adminUnreadOrderIds: string[];
  adminNewMissionOrderCount: number;
  adminMarkMissionOrderAsRead: (orderId: string) => void;
  resetAdminNewMissionOrderCount: () => void;
  adminMoTitle: string; setAdminMoTitle: (v: string) => void;
  adminMoDescription: string; setAdminMoDescription: (v: string) => void;
  adminMoObjectives: string; setAdminMoObjectives: (v: string) => void;
  adminMoAssigneeId: string; setAdminMoAssigneeId: (v: string) => void;
  adminMoRegion: string; setAdminMoRegion: (v: string) => void;
  adminMoStartDate: string; setAdminMoStartDate: (v: string) => void;
  adminMoEndDate: string; setAdminMoEndDate: (v: string) => void;
  adminMoBudget: string; setAdminMoBudget: (v: string) => void;
  adminMoTransport: string; setAdminMoTransport: (v: string) => void;
  adminMoAccommodation: string; setAdminMoAccommodation: (v: string) => void;
  adminMoNotes: string; setAdminMoNotes: (v: string) => void;
  adminHandleCreateMissionOrder: (e: React.FormEvent) => void;
  adminHandleUpdateMissionOrderStatus: (orderId: string, status: MissionOrder['status']) => void;
  adminHandleDeleteMissionOrder: (orderId: string) => void;
  adminHandlePrintMissionOrder: (order: MissionOrder) => void;
  adminHandleDownloadMissionOrder: (order: MissionOrder) => Promise<void>;

  // Member Cards
  memberCards: MemberCard[]; setMemberCards: (v: MemberCard[]) => void;
  cardRequests: CardRequest[]; setCardRequests: (v: CardRequest[]) => void;
  isCreatingCard: boolean; setIsCreatingCard: (v: boolean) => void;
  cardFormMemberId: string; setCardFormMemberId: (v: string) => void;
  cardFormValidUntil: string; setCardFormValidUntil: (v: string) => void;
  cardFormNotes: string; setCardFormNotes: (v: string) => void;
  cardFormPhoto: string; setCardFormPhoto: (v: string) => void;
  handleCreateCard: (e: React.FormEvent) => void;
  handleRevokeCard: (cardId: string) => void;
  handleDeleteCard: (cardId: string) => void;
  handlePrintCard: (card: MemberCard) => void;
  handleApproveCardRequest: (requestId: string) => void;
  handleRejectCardRequest: (requestId: string) => void;
}

export function useAdminState(): AdminState {
  // ─── Auth ─────────────────────────────────────────────
  const auth = useAdminAuth();

  // ─── UI ───────────────────────────────────────────────
  const ui = useAdminUI();

  // ─── Notifications ────────────────────────────────────
  const notifications = useAdminNotifications(ui.showToast, playChime);

  // ─── Members + Cooperatives ───────────────────────────
  const members = useAdminMembers(ui.triggerConfirm, ui.showToast);

  // ─── Leaders ──────────────────────────────────────────
  const leaders = useAdminLeaders(ui.triggerConfirm, ui.showToast);

  // ─── Slides ───────────────────────────────────────────
  const slides = useAdminSlides(ui.triggerConfirm, ui.showToast);

  // ─── Blog ─────────────────────────────────────────────
  const blog = useAdminBlog(ui.triggerConfirm, ui.showToast);

  // ─── Projects ─────────────────────────────────────────
  const projects = useAdminProjects(ui.showToast);

  // ─── Africa ───────────────────────────────────────────
  const africa = useAdminAfrica(ui.triggerConfirm, ui.showToast);

  // ─── Timeline ─────────────────────────────────────────
  const timeline = useAdminTimeline(ui.triggerConfirm, ui.showToast);

  // ─── Organigram ───────────────────────────────────────
  const organigram = useAdminOrganigram(ui.triggerConfirm, ui.showToast);

  // ─── Governance Council ───────────────────────────────
  const governanceCouncil = useAdminGovernanceCouncil(ui.triggerConfirm, ui.showToast);

  // ─── Reports ──────────────────────────────────────────
  const reports = useAdminReports(ui.triggerConfirm, ui.showToast);

  // ─── Axes d'Action (Phase 1) ──────────────────────────
  const axes = useAdminAxes(ui.triggerConfirm, ui.showToast);

  // ─── Témoignages (Phase 1) ────────────────────────────
  const testimonials = useAdminTestimonials(ui.triggerConfirm, ui.showToast);

  // ─── Paramètres du site (Phase 1) ─────────────────────
  const settings = useAdminSettings(ui.showToast);

  // ─── Chiffres clés & impact (Phase 3) ─────────────────
  const impact = useAdminImpact(ui.triggerConfirm, ui.showToast);

  // ─── Médiathèque (Phase 1) ────────────────────────────
  const media = useAdminMedia(ui.triggerConfirm, ui.showToast);

  // ─── Journal d'audit (Phase 1) ────────────────────────
  const audit = useAdminAudit();

  // ─── Sécurité du compte (Phase 1) ─────────────────────
  const security = useAdminSecurity(ui.showToast, ui.triggerConfirm, auth.handleUpdatePassword);

  // ─── Partners ─────────────────────────────────────────
  const partners = useAdminPartners(ui.triggerConfirm, ui.showToast);

  // ─── Pushes ───────────────────────────────────────────
  const pushes = useAdminPushes(
    ui.showToast,
    playChime,
    (notif) => notifications.setNotifItems(prev => [notif, ...prev]),
    (popup) => notifications.setNotificationPopup(popup),
    () => notifications.setUnreadCount(prev => prev + 1),
  );

  // ─── Transactions ─────────────────────────────────────
  const transactions = useAdminTransactions();

  // ─── Cards ────────────────────────────────────────────
  const cards = useAdminCards(
    members.ngoMembers,
    ui.triggerConfirm,
    ui.showToast,
    auth.user?.email,
    playChime,
  );

  // ─── Mission Orders ───────────────────────────────────
  const missionOrders = useAdminMissionOrders(
    members.ngoMembers,
    ui.triggerConfirm,
    ui.showToast,
    auth.user?.email,
    playChime,
  );

  // ─── KPI Stats ──────────────────────────────────────────
  const [kpis, setKpis] = React.useState<CampaignStats>(() => getCampaignStats());

  const handleSaveStats = (e: React.FormEvent) => {
    e.preventDefault(); saveCampaignStats(kpis);
    ui.showToast('Indicateurs administratifs sauvegardés avec succès !', 'success');
  };

  // ─── Upload partagé générique ─────────────────────────
  // Chaque formulaire admin passe son propre folder/prefix.
  // L'état isUploading/uploadProgress est partagé et reflète
  // n'importe quel upload en cours dans le dashboard.
  const [sharedIsUploading, setSharedIsUploading] = useState(false);
  const [sharedUploadProgress, setSharedUploadProgress] = useState(0);

  const sharedUploadImageToSupabase = useCallback(async (
    file: File,
    onUrl: (url: string) => void,
    folder = 'medias',
    prefix = 'upload_',
  ): Promise<void> => {
    const handler = createUploadHandler(folder, prefix, {
      setIsUploading: setSharedIsUploading,
      setUploadProgress: setSharedUploadProgress,
      showToast: ui.showToast,
    });
    await handler(file, onUrl);
  }, [ui.showToast]);

  const sharedDeleteSupabaseImage = useCallback(async (url: string): Promise<void> => {
    if (!isSupabaseImage(url)) return;
    await deleteFromSupabase(url);
  }, []);

  // ─── Real-time data sync ──────────────────────────────
  useEffect(() => {
    const handleUpdate = () => {
      blog.setCmsPosts(getBlogPosts());
      projects.setProjectsList(getProjects());
      africa.setCountriesList(getAfricaCountries());
      partners.setPartnersList(getPartners());
      setKpis(getCampaignStats());
      slides.setHeroSlides(getHeroSlides());
      members.setNgoMembers(getNgoMembers());
      leaders.setCountryLeaders(getCountryLeaders());
      organigram.setOrganigramList(getOrganigramMembers());
      governanceCouncil.setCouncilList(getGovernanceCouncilMembers());
      reports.setReportsList(getReports());
      // Phase 1 : recharger les contenus éditoriaux admin
      axes.fetchAxes();
      testimonials.fetchTestimonials();
      settings.fetchSettings();
      // Phase 3 : recharger les chiffres clés & impact
      impact.fetchStats();
      impact.fetchMetrics();
      impact.fetchProgress();
      impact.fetchCharte();
    };
    window.addEventListener('mfg_data_changed', handleUpdate);
    return () => window.removeEventListener('mfg_data_changed', handleUpdate);
  }, []);

  useRealtimeSubscription(
    'contacts',
    () => {
      playChime();
      ui.showToast('Nouveau message reçu depuis le Dôme de Contact !', 'info');
      notifications.setUnreadCount(prev => prev + 1);
      notifications.setNotifItems(prev => [{ id: Math.random().toString(), title: 'Nouveau Message de Contact 📩', desc: 'Un visiteur a soumis une demande via le formulaire de contact.', read: false, time: 'À l\'instant' }, ...prev]);
    },
    !!auth.user
  );

  useRealtimeSubscription(
    'donations',
    () => {
      playChime();
      ui.showToast('Nouvelle contribution financière détectée !', 'success');
      notifications.setUnreadCount(prev => prev + 1);
      notifications.setNotifItems(prev => [{ id: Math.random().toString(), title: 'Nouveau Don 💶', desc: 'Une nouvelle transaction vient d\'être enregistrée sur la base.', read: false, time: 'À l\'instant' }, ...prev]);
    },
    !!auth.user
  );

  return {
    // Auth
    user: auth.user, authLoading: auth.authLoading,
    isAdmin: true, roleChecking: auth.roleChecking,
    adminUsername: auth.adminUsername, setAdminUsername: auth.setAdminUsername,
    adminPassword: auth.adminPassword, setAdminPassword: auth.setAdminPassword,
    loginError: auth.loginError, setLoginError: auth.setLoginError,
    handleLogin: auth.handleLogin, handleLogout: auth.handleLogout,
    handlePasswordReset: auth.handlePasswordReset,
    handleUpdatePassword: auth.handleUpdatePassword,
    pendingMfaFactorId: auth.pendingMfaFactorId,
    pendingMfaChallengeId: auth.pendingMfaChallengeId,
    mfaCode: auth.mfaCode, setMfaCode: auth.setMfaCode,
    handleMfaVerify: auth.handleMfaVerify,
    cancelMfaChallenge: auth.cancelMfaChallenge,

    // UI
    activeSubTab: ui.activeSubTab, setActiveSubTab: ui.setActiveSubTab,
    themeMode: ui.themeMode, toggleThemeMode: ui.toggleThemeMode,
    confirmModal: ui.confirmModal, setConfirmModal: ui.setConfirmModal,
    triggerConfirm: ui.triggerConfirm,
    toastMessage: ui.toastMessage, toastType: ui.toastType,
    showToast: ui.showToast, setToastMessage: ui.setToastMessage,

    // Notifications
    unreadCount: notifications.unreadCount, setUnreadCount: notifications.setUnreadCount,
    showNotifDropdown: notifications.showNotifDropdown, setShowNotifDropdown: notifications.setShowNotifDropdown,
    notifItems: notifications.notifItems, setNotifItems: notifications.setNotifItems,
    notificationPopup: notifications.notificationPopup, setNotificationPopup: notifications.setNotificationPopup,
    requestNotificationPermission: notifications.requestNotificationPermission,
    testExternalSignal: notifications.testExternalSignal,

    // Data
    ngoMembers: members.ngoMembers, setNgoMembers: members.setNgoMembers,
    countryLeaders: leaders.countryLeaders, setCountryLeaders: leaders.setCountryLeaders,
    heroSlides: slides.heroSlides, setHeroSlides: slides.setHeroSlides,
    cmsPosts: blog.cmsPosts, setCmsPosts: blog.setCmsPosts,
    projectsList: projects.projectsList, setProjectsList: projects.setProjectsList,
    kpis, setKpis,
    partnersList: partners.partnersList, setPartnersList: partners.setPartnersList,
    editingPartner: partners.editingPartner, setEditingPartner: partners.setEditingPartner,
    handleUpdatePartner: partners.handleUpdatePartner,
    countriesList: africa.countriesList, setCountriesList: africa.setCountriesList,

    // Timeline
    timelineList: timeline.timelineList, setTimelineList: timeline.setTimelineList,
    isCreatingTimeline: timeline.isCreatingTimeline, setIsCreatingTimeline: timeline.setIsCreatingTimeline,
    selectedTimelineToEdit: timeline.selectedTimelineToEdit, setSelectedTimelineToEdit: timeline.setSelectedTimelineToEdit,
    timelineFormYear: timeline.formYear, setTimelineFormYear: timeline.setFormYear,
    timelineFormTitle: timeline.formTitle, setTimelineFormTitle: timeline.setFormTitle,
    timelineFormDescription: timeline.formDescription, setTimelineFormDescription: timeline.setFormDescription,
    timelineFormImage: timeline.formImage, setTimelineFormImage: timeline.setFormImage,
    resetTimelineForm: timeline.resetForm,
    handleCreateTimeline: timeline.handleCreateTimeline,
    handleSaveTimelineEdits: timeline.handleSaveTimelineEdits,
    handleDeleteTimeline: timeline.handleDeleteTimeline,

    // Organigram
    organigramList: organigram.organigramList, setOrganigramList: organigram.setOrganigramList,
    organigramDraft: organigram.draft,
    organigramErrors: organigram.errors,
    isSavingOrganigram: organigram.isSaving,
    openOrganigramCreate: organigram.openCreate,
    openOrganigramEdit: organigram.openEdit,
    closeOrganigramForm: organigram.closeForm,
    setOrganigramField: organigram.setField,
    handleSaveOrganigram: organigram.handleSave,
    handleDeleteOrganigram: organigram.handleDeleteOrganigram,
    handleReorderOrganigram: organigram.handleReorder,
    toggleOrganigramVisibility: organigram.toggleOrganigramVisibility,

    // Governance Council
    councilList: governanceCouncil.councilList, setCouncilList: governanceCouncil.setCouncilList,
    isCreatingCouncil: governanceCouncil.isCreatingCouncil, setIsCreatingCouncil: governanceCouncil.setIsCreatingCouncil,
    selectedCouncilToEdit: governanceCouncil.selectedCouncilToEdit, setSelectedCouncilToEdit: governanceCouncil.setSelectedCouncilToEdit,
    councilFormName: governanceCouncil.formName, setCouncilFormName: governanceCouncil.setFormName,
    councilFormTitle: governanceCouncil.formTitle, setCouncilFormTitle: governanceCouncil.setFormTitle,
    councilFormBio: governanceCouncil.formBio, setCouncilFormBio: governanceCouncil.setFormBio,
    councilFormPhoto: governanceCouncil.formPhoto, setCouncilFormPhoto: governanceCouncil.setFormPhoto,
    councilFormEmail: governanceCouncil.formEmail, setCouncilFormEmail: governanceCouncil.setFormEmail,
    councilFormPhone: governanceCouncil.formPhone, setCouncilFormPhone: governanceCouncil.setFormPhone,
    resetCouncilForm: governanceCouncil.resetForm,
    handleCreateCouncil: governanceCouncil.handleCreateCouncil,
    handleSaveCouncilEdits: governanceCouncil.handleSaveCouncilEdits,
    handleDeleteCouncil: governanceCouncil.handleDeleteCouncil,

    // Reports
    reportsList: reports.reportsList, setReportsList: reports.setReportsList,
    isCreatingReport: reports.isCreatingReport, setIsCreatingReport: reports.setIsCreatingReport,
    reportUploadProgress: reports.uploadProgress,
    selectedReportToEdit: reports.selectedReportToEdit, setSelectedReportToEdit: reports.setSelectedReportToEdit,
    filterCategory: reports.filterCategory, setFilterCategory: reports.setFilterCategory,
    filteredReports: reports.filteredReports,
    formTitle: reports.formTitle, setFormTitle: reports.setFormTitle,
    formDescription: reports.formDescription, setFormDescription: reports.setFormDescription,
    formCategory: reports.formCategory, setFormCategory: reports.setFormCategory,
    formYear: reports.formYear, setFormYear: reports.setFormYear,
    formDate: reports.formDate, setFormDate: reports.setFormDate,
    formFileName: reports.formFileName, setFormFileName: reports.setFormFileName,
    formFileSize: reports.formFileSize, setFormFileSize: reports.setFormFileSize,
    formFileData: reports.formFileData, setFormFileData: reports.setFormFileData,
    formBadge: reports.formBadge, setFormBadge: reports.setFormBadge,
    formColor: reports.formColor, setFormColor: reports.setFormColor,
    resetReportForm: reports.resetForm,
    handleFileSelect: reports.handleFileSelect,
    handleEditFileSelect: reports.handleEditFileSelect,
    handleCreateReport: reports.handleCreateReport,
    handleSaveReportEdits: reports.handleSaveReportEdits,
    handleDeleteReport: reports.handleDeleteReport,

    // Axes d'Action (Phase 1)
    axesList: axes.axesList,
    isCreatingAxe: axes.isCreatingAxe, setIsCreatingAxe: axes.setIsCreatingAxe,
    selectedAxeToEdit: axes.selectedAxeToEdit, setSelectedAxeToEdit: axes.setSelectedAxeToEdit,
    axeFormCategory: axes.axeFormCategory, setAxeFormCategory: axes.setAxeFormCategory,
    axeFormTitleFr: axes.axeFormTitleFr, setAxeFormTitleFr: axes.setAxeFormTitleFr,
    axeFormTitleEn: axes.axeFormTitleEn, setAxeFormTitleEn: axes.setAxeFormTitleEn,
    axeFormDescFr: axes.axeFormDescFr, setAxeFormDescFr: axes.setAxeFormDescFr,
    axeFormDescEn: axes.axeFormDescEn, setAxeFormDescEn: axes.setAxeFormDescEn,
    axeFormIcon: axes.axeFormIcon, setAxeFormIcon: axes.setAxeFormIcon,
    axeFormStatus: axes.axeFormStatus, setAxeFormStatus: axes.setAxeFormStatus,
    resetAxeForm: axes.resetForm,
    handleCreateAxe: axes.handleCreateAxe,
    handleSaveAxeEdits: axes.handleSaveAxeEdits,
    handleDeleteAxe: axes.handleDeleteAxe,

    // Témoignages (Phase 1)
    testimonialsList: testimonials.testimonialsList,
    isCreatingTestimonial: testimonials.isCreatingTestimonial, setIsCreatingTestimonial: testimonials.setIsCreatingTestimonial,
    selectedTestimonialToEdit: testimonials.selectedTestimonialToEdit, setSelectedTestimonialToEdit: testimonials.setSelectedTestimonialToEdit,
    testimonialFormQuoteFr: testimonials.testimonialFormQuoteFr, setTestimonialFormQuoteFr: testimonials.setTestimonialFormQuoteFr,
    testimonialFormQuoteEn: testimonials.testimonialFormQuoteEn, setTestimonialFormQuoteEn: testimonials.setTestimonialFormQuoteEn,
    testimonialFormName: testimonials.testimonialFormName, setTestimonialFormName: testimonials.setTestimonialFormName,
    testimonialFormRole: testimonials.testimonialFormRole, setTestimonialFormRole: testimonials.setTestimonialFormRole,
    testimonialFormPhoto: testimonials.testimonialFormPhoto, setTestimonialFormPhoto: testimonials.setTestimonialFormPhoto,
    testimonialFormStatus: testimonials.testimonialFormStatus, setTestimonialFormStatus: testimonials.setTestimonialFormStatus,
    resetTestimonialForm: testimonials.resetForm,
    startEditTestimonial: testimonials.startEdit,
    handleCreateTestimonial: testimonials.handleCreateTestimonial,
    handleSaveTestimonialEdits: testimonials.handleSaveTestimonialEdits,
    handleDeleteTestimonial: testimonials.handleDeleteTestimonial,

    // Chiffres clés & impact (Phase 3)
    statsList: impact.statsList,
    isCreatingStat: impact.isCreatingStat, setIsCreatingStat: impact.setIsCreatingStat,
    selectedStatToEdit: impact.selectedStatToEdit, setSelectedStatToEdit: impact.setSelectedStatToEdit,
    statFormValue: impact.statFormValue, setStatFormValue: impact.setStatFormValue,
    statFormLabelFr: impact.statFormLabelFr, setStatFormLabelFr: impact.setStatFormLabelFr,
    statFormLabelEn: impact.statFormLabelEn, setStatFormLabelEn: impact.setStatFormLabelEn,
    statFormIcon: impact.statFormIcon, setStatFormIcon: impact.setStatFormIcon,
    statFormSortOrder: impact.statFormSortOrder, setStatFormSortOrder: impact.setStatFormSortOrder,
    statFormActif: impact.statFormActif, setStatFormActif: impact.setStatFormActif,
    resetStatForm: impact.resetStatForm,
    startStatEdit: impact.startStatEdit,
    handleCreateStat: impact.handleCreateStat,
    handleSaveStatEdits: impact.handleSaveStatEdits,
    handleDeleteStat: impact.handleDeleteStat,

    metricsList: impact.metricsList,
    isCreatingMetric: impact.isCreatingMetric, setIsCreatingMetric: impact.setIsCreatingMetric,
    selectedMetricToEdit: impact.selectedMetricToEdit, setSelectedMetricToEdit: impact.setSelectedMetricToEdit,
    metricFormLabelFr: impact.metricFormLabelFr, setMetricFormLabelFr: impact.setMetricFormLabelFr,
    metricFormLabelEn: impact.metricFormLabelEn, setMetricFormLabelEn: impact.setMetricFormLabelEn,
    metricFormTargetValue: impact.metricFormTargetValue, setMetricFormTargetValue: impact.setMetricFormTargetValue,
    metricFormSuffix: impact.metricFormSuffix, setMetricFormSuffix: impact.setMetricFormSuffix,
    metricFormIcon: impact.metricFormIcon, setMetricFormIcon: impact.setMetricFormIcon,
    metricFormDescFr: impact.metricFormDescFr, setMetricFormDescFr: impact.setMetricFormDescFr,
    metricFormDescEn: impact.metricFormDescEn, setMetricFormDescEn: impact.setMetricFormDescEn,
    metricFormSortOrder: impact.metricFormSortOrder, setMetricFormSortOrder: impact.setMetricFormSortOrder,
    metricFormActif: impact.metricFormActif, setMetricFormActif: impact.setMetricFormActif,
    resetMetricForm: impact.resetMetricForm,
    startMetricEdit: impact.startMetricEdit,
    handleCreateMetric: impact.handleCreateMetric,
    handleSaveMetricEdits: impact.handleSaveMetricEdits,
    handleDeleteMetric: impact.handleDeleteMetric,

    progressList: impact.progressList,
    isCreatingProgress: impact.isCreatingProgress, setIsCreatingProgress: impact.setIsCreatingProgress,
    selectedProgressToEdit: impact.selectedProgressToEdit, setSelectedProgressToEdit: impact.setSelectedProgressToEdit,
    progressFormLabelFr: impact.progressFormLabelFr, setProgressFormLabelFr: impact.setProgressFormLabelFr,
    progressFormLabelEn: impact.progressFormLabelEn, setProgressFormLabelEn: impact.setProgressFormLabelEn,
    progressFormPct: impact.progressFormPct, setProgressFormPct: impact.setProgressFormPct,
    progressFormDark: impact.progressFormDark, setProgressFormDark: impact.setProgressFormDark,
    progressFormSortOrder: impact.progressFormSortOrder, setProgressFormSortOrder: impact.setProgressFormSortOrder,
    progressFormActif: impact.progressFormActif, setProgressFormActif: impact.setProgressFormActif,
    resetProgressForm: impact.resetProgressForm,
    startProgressEdit: impact.startProgressEdit,
    handleCreateProgress: impact.handleCreateProgress,
    handleSaveProgressEdits: impact.handleSaveProgressEdits,
    handleDeleteProgress: impact.handleDeleteProgress,

    // Charte d'impact (Phase 4)
    charteList: impact.charteList,
    isCreatingCharte: impact.isCreatingCharte, setIsCreatingCharte: impact.setIsCreatingCharte,
    selectedCharteToEdit: impact.selectedCharteToEdit, setSelectedCharteToEdit: impact.setSelectedCharteToEdit,
    charteFormTitleFr: impact.charteFormTitleFr, setCharteFormTitleFr: impact.setCharteFormTitleFr,
    charteFormTitleEn: impact.charteFormTitleEn, setCharteFormTitleEn: impact.setCharteFormTitleEn,
    charteFormDescFr: impact.charteFormDescFr, setCharteFormDescFr: impact.setCharteFormDescFr,
    charteFormDescEn: impact.charteFormDescEn, setCharteFormDescEn: impact.setCharteFormDescEn,
    charteFormBesoinFinancement: impact.charteFormBesoinFinancement, setCharteFormBesoinFinancement: impact.setCharteFormBesoinFinancement,
    charteFormSortOrder: impact.charteFormSortOrder, setCharteFormSortOrder: impact.setCharteFormSortOrder,
    charteFormActif: impact.charteFormActif, setCharteFormActif: impact.setCharteFormActif,
    resetCharteForm: impact.resetCharteForm,
    startCharteEdit: impact.startCharteEdit,
    handleCreateCharte: impact.handleCreateCharte,
    handleSaveCharteEdits: impact.handleSaveCharteEdits,
    handleDeleteCharte: impact.handleDeleteCharte,

    // Paramètres du site (Phase 1)
    settings: settings.settings,
    setSettings: settings.setSettings,
    handleSaveSettings: settings.handleSaveSettings,

    // Médiathèque (Phase 1)
    mediaList: media.mediaList,
    mediaTotal: media.mediaTotal,
    mediaSearch: media.mediaSearch, setMediaSearch: media.setMediaSearch,
    mediaFolder: media.mediaFolder, setMediaFolder: media.setMediaFolder,
    fetchMedia: media.fetchMedia,
    selectedMediaToEdit: media.selectedMediaToEdit, setSelectedMediaToEdit: media.setSelectedMediaToEdit,
    mediaFormAltFr: media.mediaFormAltFr, setMediaFormAltFr: media.setMediaFormAltFr,
    mediaFormAltEn: media.mediaFormAltEn, setMediaFormAltEn: media.setMediaFormAltEn,
    mediaFormFocalX: media.mediaFormFocalX, setMediaFormFocalX: media.setMediaFormFocalX,
    mediaFormFocalY: media.mediaFormFocalY, setMediaFormFocalY: media.setMediaFormFocalY,
    startEditMedia: media.startEditMedia,
    resetMediaForm: media.resetMediaForm,
    handleSaveMedia: media.handleSaveMedia,
    handleDeleteMedia: media.handleDeleteMedia,

    // Journal d'audit (Phase 1)
    auditList: audit.auditList,
    auditTotal: audit.auditTotal,
    auditPage: audit.auditPage,
    auditPageSize: audit.auditPageSize,
    auditTableFilter: audit.auditTableFilter, setAuditTableFilter: audit.setAuditTableFilter,
    auditActionFilter: audit.auditActionFilter, setAuditActionFilter: audit.setAuditActionFilter,
    auditLoading: audit.auditLoading,
    fetchAudit: audit.fetchAudit,
    applyAuditFilters: audit.applyAuditFilters,
    goToAuditPage: audit.goToAuditPage,

    // Sécurité du compte (Phase 1)
    newPassword: security.newPassword, setNewPassword: security.setNewPassword,
    confirmPassword: security.confirmPassword, setConfirmPassword: security.setConfirmPassword,
    handleChangePassword: security.handleChangePassword,
    mfaFactors: security.mfaFactors,
    mfaLoading: security.mfaLoading,
    mfaEnrolling: security.mfaEnrolling,
    mfaQrCode: security.mfaQrCode,
    mfaSecret: security.mfaSecret,
    mfaVerifyCode: security.mfaVerifyCode, setMfaVerifyCode: security.setMfaVerifyCode,
    startMfaEnroll: security.startMfaEnroll,
    cancelMfaEnroll: security.cancelMfaEnroll,
    confirmMfaEnroll: security.confirmMfaEnroll,
    handleUnenrollMfa: security.handleUnenrollMfa,

    // Members
    isCreatingMember: members.isCreatingMember, setIsCreatingMember: members.setIsCreatingMember,
    selectedMemberToEdit: members.selectedMemberToEdit, setSelectedMemberToEdit: members.setSelectedMemberToEdit,
    memberFormName: members.memberFormName, setMemberFormName: members.setMemberFormName,
    memberFormRole: members.memberFormRole, setMemberFormRole: members.setMemberFormRole,
    memberFormEmail: members.memberFormEmail, setMemberFormEmail: members.setMemberFormEmail,
    memberFormPhone: members.memberFormPhone, setMemberFormPhone: members.setMemberFormPhone,
    memberFormOrg: members.memberFormOrg, setMemberFormOrg: members.setMemberFormOrg,
    memberFormPhoto: members.memberFormPhoto, setMemberFormPhoto: members.setMemberFormPhoto,
    memberFormRegion: members.memberFormRegion, setMemberFormRegion: members.setMemberFormRegion,
    memberFormStatus: members.memberFormStatus, setMemberFormStatus: members.setMemberFormStatus,
    handleDeleteMember: members.handleDeleteMember,
    handleCreateMember: members.handleCreateMember,
    handleSaveMemberEdits: members.handleSaveMemberEdits,

    // Cooperatives
    isCreatingCooperative: members.isCreatingCooperative, setIsCreatingCooperative: members.setIsCreatingCooperative,
    selectedCooperativeToEdit: members.selectedCooperativeToEdit, setSelectedCooperativeToEdit: members.setSelectedCooperativeToEdit,
    coopFormName: members.coopFormName, setCoopFormName: members.setCoopFormName,
    coopFormEmail: members.coopFormEmail, setCoopFormEmail: members.setCoopFormEmail,
    coopFormPhone: members.coopFormPhone, setCoopFormPhone: members.setCoopFormPhone,
    coopFormOrg: members.coopFormOrg, setCoopFormOrg: members.setCoopFormOrg,
    coopFormPhoto: members.coopFormPhoto, setCoopFormPhoto: members.setCoopFormPhoto,
    coopFormStatus: members.coopFormStatus, setCoopFormStatus: members.setCoopFormStatus,
    handleDeleteCooperative: members.handleDeleteCooperative,
    handleCreateCooperative: members.handleCreateCooperative,
    handleSaveCooperativeEdits: members.handleSaveCooperativeEdits,

    // Leaders
    isCreatingLeader: leaders.isCreatingLeader, setIsCreatingLeader: leaders.setIsCreatingLeader,
    selectedLeaderToEdit: leaders.selectedLeaderToEdit, setSelectedLeaderToEdit: leaders.setSelectedLeaderToEdit,
    leaderFormName: leaders.leaderFormName, setLeaderFormName: leaders.setLeaderFormName,
    leaderFormCountry: leaders.leaderFormCountry, setLeaderFormCountry: leaders.setLeaderFormCountry,
    leaderFormEmail: leaders.leaderFormEmail, setLeaderFormEmail: leaders.setLeaderFormEmail,
    leaderFormPhone: leaders.leaderFormPhone, setLeaderFormPhone: leaders.setLeaderFormPhone,
    leaderFormPhoto: leaders.leaderFormPhoto, setLeaderFormPhoto: leaders.setLeaderFormPhoto,
    leaderFormStatus: leaders.leaderFormStatus, setLeaderFormStatus: leaders.setLeaderFormStatus,
    handleDeleteLeader: leaders.handleDeleteLeader,
    handleCreateLeader: leaders.handleCreateLeader,
    handleSaveLeaderEdits: leaders.handleSaveLeaderEdits,

    // Slides
    isCreatingSlide: slides.isCreatingSlide, setIsCreatingSlide: slides.setIsCreatingSlide,
    selectedSlideToEdit: slides.selectedSlideToEdit, setSelectedSlideToEdit: slides.setSelectedSlideToEdit,
    slideUploadProgress: slides.uploadProgress,
    slideTitle: slides.slideTitle, setSlideTitle: slides.setSlideTitle,
    slideSubtitle: slides.slideSubtitle, setSlideSubtitle: slides.setSlideSubtitle,
    slideImageUrl: slides.slideImageUrl, setSlideImageUrl: slides.setSlideImageUrl,
    slideDescription: slides.slideDescription, setSlideDescription: slides.setSlideDescription,
    slidePrimaryBtn: slides.slidePrimaryBtn, setSlidePrimaryBtn: slides.setSlidePrimaryBtn,
    slideSecondaryBtn: slides.slideSecondaryBtn, setSlideSecondaryBtn: slides.setSlideSecondaryBtn,
    handleDeleteSlide: slides.handleDeleteSlide,
    handleCreateSlide: slides.handleCreateSlide,
    handleSaveSlideEdits: slides.handleSaveSlideEdits,

    // Blog
    selectedPostToEdit: blog.selectedPostToEdit, setSelectedPostToEdit: blog.setSelectedPostToEdit,
    isCreatingPost: blog.isCreatingPost, setIsCreatingPost: blog.setIsCreatingPost,
    postTitle: blog.postTitle, setPostTitle: blog.setPostTitle,
    postSubtitle: blog.postSubtitle, setPostSubtitle: blog.setPostSubtitle,
    postExcerpt: blog.postExcerpt, setPostExcerpt: blog.setPostExcerpt,
    postContent: blog.postContent, setPostContent: blog.setPostContent,
    postCategory: blog.postCategory, setPostCategory: blog.setPostCategory,
    postAuthor: blog.postAuthor, setPostAuthor: blog.setPostAuthor,
    postImage: blog.postImage, setPostImage: blog.setPostImage,
    handleToggleCMSStatus: blog.handleToggleCMSStatus,
    handleDeletePost: blog.handleDeletePost,
    handleCreateOrEditPostSubmit: blog.handleCreateOrEditPostSubmit,
    startEditPost: blog.startEditPost,
    blogUploadProgress: blog.uploadProgress,

    // Projects
    selectedProjToEdit: projects.selectedProjToEdit, setSelectedProjToEdit: projects.setSelectedProjToEdit,
    handleSaveProjectEdits: projects.handleSaveProjectEdits,
    projectUploadProgress: projects.uploadProgress,

    // Upload (générique — état propre, indépendant du blog)
    isUploading: sharedIsUploading,
    uploadProgress: sharedUploadProgress,
    uploadImageToSupabase: sharedUploadImageToSupabase,
    deleteSupabaseImage: sharedDeleteSupabaseImage,

    // Africa
    selectedCountryToEdit: africa.selectedCountryToEdit, setSelectedCountryToEdit: africa.setSelectedCountryToEdit,
    handleSaveCountryEdits: africa.handleSaveCountryEdits,
    isCreatingCountry: africa.isCreatingCountry, setIsCreatingCountry: africa.setIsCreatingCountry,
    countryFormName: africa.countryFormName, setCountryFormName: africa.setCountryFormName,
    countryFormMarinef: africa.countryFormMarinef, setCountryFormMarinef: africa.setCountryFormMarinef,
    countryFormPresident: africa.countryFormPresident, setCountryFormPresident: africa.setCountryFormPresident,
    countryFormEmail: africa.countryFormEmail, setCountryFormEmail: africa.setCountryFormEmail,
    countryFormRegion: africa.countryFormRegion, setCountryFormRegion: africa.setCountryFormRegion,
    countryFormHq: africa.countryFormHq, setCountryFormHq: africa.setCountryFormHq,
    countryFormWebsite: africa.countryFormWebsite, setCountryFormWebsite: africa.setCountryFormWebsite,
    countryFormDate: africa.countryFormDate, setCountryFormDate: africa.setCountryFormDate,
    countryFormFlag: africa.countryFormFlag, setCountryFormFlag: africa.setCountryFormFlag,
    handleCreateCountry: africa.handleCreateCountry,
    handleDeleteCountry: africa.handleDeleteCountry,
    resetCountryForm: africa.resetCountryForm,

    // Partners
    pendingPartners: partners.pendingPartners, setPendingPartners: partners.setPendingPartners,
    partnerUploadProgress: partners.uploadProgress,
    newPartnerName: partners.newPartnerName, setNewPartnerName: partners.setNewPartnerName,
    newPartnerType: partners.newPartnerType, setNewPartnerType: partners.setNewPartnerType,
    newPartnerLogo: partners.newPartnerLogo, setNewPartnerLogo: partners.setNewPartnerLogo,
    newPartnerWebsite: partners.newPartnerWebsite, setNewPartnerWebsite: partners.setNewPartnerWebsite,
    handleModeratePartner: partners.handleModeratePartner,
    handleRegisterNewPartner: partners.handleRegisterNewPartner,
    handleDeletePartner: partners.handleDeletePartner,

    // Pushes
    pushTitle: pushes.pushTitle, setPushTitle: pushes.setPushTitle,
    pushTarget: pushes.pushTarget, setPushTarget: pushes.setPushTarget,
    pushMessage: pushes.pushMessage, setPushMessage: pushes.setPushMessage,
    recentPushes: pushes.recentPushes, setRecentPushes: pushes.setRecentPushes,
    handleSendPush: pushes.handleSendPush,

    // Transactions — journal réel des dons
    trxQuery: transactions.trxQuery, setTrxQuery: transactions.setTrxQuery,
    trxStatus: transactions.trxStatus, setTrxStatus: transactions.setTrxStatus,
    trxTest: transactions.trxTest, setTrxTest: transactions.setTrxTest,
    transactions: transactions.transactions,
    filteredTrx: transactions.filteredTrx,
    trxTotal: transactions.total,
    trxLoading: transactions.trxLoading,
    trxError: transactions.trxError,
    trxSummary: transactions.trxSummary,
    trxLastUpdated: transactions.trxLastUpdated,
    trxExporting: transactions.trxExporting,
    refreshTransactions: transactions.refreshTransactions,
    exportTransactions: transactions.exportTransactions,

    // Stats
    handleSaveStats,
    handleSaveStatsRef: ui.handleSaveStatsRef,

    // Mission Orders
    adminMissionOrders: missionOrders.adminMissionOrders, setAdminMissionOrders: missionOrders.setAdminMissionOrders,
    adminUnreadOrderIds: missionOrders.adminUnreadOrderIds,
    adminNewMissionOrderCount: missionOrders.adminNewMissionOrderCount,
    adminMarkMissionOrderAsRead: missionOrders.adminMarkMissionOrderAsRead,
    resetAdminNewMissionOrderCount: missionOrders.resetAdminNewMissionOrderCount,
    adminMoTitle: missionOrders.adminMoTitle, setAdminMoTitle: missionOrders.setAdminMoTitle,
    adminMoDescription: missionOrders.adminMoDescription, setAdminMoDescription: missionOrders.setAdminMoDescription,
    adminMoObjectives: missionOrders.adminMoObjectives, setAdminMoObjectives: missionOrders.setAdminMoObjectives,
    adminMoAssigneeId: missionOrders.adminMoAssigneeId, setAdminMoAssigneeId: missionOrders.setAdminMoAssigneeId,
    adminMoRegion: missionOrders.adminMoRegion, setAdminMoRegion: missionOrders.setAdminMoRegion,
    adminMoStartDate: missionOrders.adminMoStartDate, setAdminMoStartDate: missionOrders.setAdminMoStartDate,
    adminMoEndDate: missionOrders.adminMoEndDate, setAdminMoEndDate: missionOrders.setAdminMoEndDate,
    adminMoBudget: missionOrders.adminMoBudget, setAdminMoBudget: missionOrders.setAdminMoBudget,
    adminMoTransport: missionOrders.adminMoTransport, setAdminMoTransport: missionOrders.setAdminMoTransport,
    adminMoAccommodation: missionOrders.adminMoAccommodation, setAdminMoAccommodation: missionOrders.setAdminMoAccommodation,
    adminMoNotes: missionOrders.adminMoNotes, setAdminMoNotes: missionOrders.setAdminMoNotes,
    adminHandleCreateMissionOrder: missionOrders.adminHandleCreateMissionOrder,
    adminHandleUpdateMissionOrderStatus: missionOrders.adminHandleUpdateMissionOrderStatus,
    adminHandleDeleteMissionOrder: missionOrders.adminHandleDeleteMissionOrder,
    adminHandlePrintMissionOrder: missionOrders.adminHandlePrintMissionOrder,
    adminHandleDownloadMissionOrder: missionOrders.adminHandleDownloadMissionOrder,

    // Cards
    memberCards: cards.memberCards, setMemberCards: cards.setMemberCards,
    cardRequests: cards.cardRequests, setCardRequests: cards.setCardRequests,
    isCreatingCard: cards.isCreatingCard, setIsCreatingCard: cards.setIsCreatingCard,
    cardFormMemberId: cards.cardFormMemberId, setCardFormMemberId: cards.setCardFormMemberId,
    cardFormValidUntil: cards.cardFormValidUntil, setCardFormValidUntil: cards.setCardFormValidUntil,
    cardFormNotes: cards.cardFormNotes, setCardFormNotes: cards.setCardFormNotes,
    cardFormPhoto: cards.cardFormPhoto, setCardFormPhoto: cards.setCardFormPhoto,
    handleCreateCard: cards.handleCreateCard,
    handleRevokeCard: cards.handleRevokeCard,
    handleDeleteCard: cards.handleDeleteCard,
    handlePrintCard: cards.handlePrintCard,
    handleApproveCardRequest: cards.handleApproveCardRequest,
    handleRejectCardRequest: cards.handleRejectCardRequest,
  };
}
