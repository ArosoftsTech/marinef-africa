// ============================================================
// NGO Operations Portal — Orchestrateur composite
// ============================================================

import { NgoMember, NgoActivityReport, NgoTask, FieldSurveyOpinion } from '../../types';
import { type MissionOrder, type SyncModalState, type OfflineQueueItem, type MapPinState, type TaskTemplate } from './types';
import type { MemberCard, CardRequest } from '../../pages/admin/AdminShared';
import { useToast } from '../ui/Toast';
import { playSystemSound, getSubjectLabel, getRoleLabel } from './utils';
import { useNgoUI } from './hooks/useNgoUI';
import { useNgoData } from './hooks/useNgoData';
import { useNgoGeofencing } from './hooks/useNgoGeofencing';
import { useNgoAuth } from './hooks/useNgoAuth';
import { useNgoCards } from './hooks/useNgoCards';
import { useNgoMissionOrders } from './hooks/useNgoMissionOrders';
import { useNgoReports } from './hooks/useNgoReports';
import { useNgoSurveys } from './hooks/useNgoSurveys';
import { useNgoTasks } from './hooks/useNgoTasks';
import { useNgoActivities } from './hooks/useNgoActivities';

// ─── Return Type ─────────────────────────────────────────────
export interface NgoOperationsState {
  // Data
  members: NgoMember[]; setMembers: (m: NgoMember[]) => void;
  reports: NgoActivityReport[]; setReports: (r: NgoActivityReport[]) => void;
  tasks: NgoTask[]; setTasks: (t: NgoTask[]) => void;
  surveys: FieldSurveyOpinion[]; setSurveys: (s: FieldSurveyOpinion[]) => void;

  // Auth
  isLoggedIn: boolean; setIsLoggedIn: (v: boolean) => void;
  authEmail: string; setAuthEmail: (v: string) => void;
  authId: string; setAuthId: (v: string) => void;
  currentUser: NgoMember | null; setCurrentUser: (u: NgoMember | null) => void;

  // Registration
  regName: string; setRegName: (v: string) => void;
  regEmail: string; setRegEmail: (v: string) => void;
  regPhone: string; setRegPhone: (v: string) => void;
  regOrg: string; setRegOrg: (v: string) => void;
  regRole: 'investigator' | 'agent' | 'leadership'; setRegRole: (r: any) => void;
  showRegistrationSuccess: string | null; setShowRegistrationSuccess: (v: string | null) => void;

  // Report form
  reportTitle: string; setReportTitle: (v: string) => void;
  reportRegion: string; setReportRegion: (v: string) => void;
  reportContent: string; setReportContent: (v: string) => void;
  isDraftRestored: boolean; setIsDraftRestored: (v: boolean) => void;

  // Survey form
  surveyRespondent: string; setRespondent: (v: string) => void;
  surveyRegion: string; setSurveyRegion: (v: string) => void;
  surveySubject: 'water_access' | 'solar_energy' | 'female_microfinance' | 'school_bikes';
  setSurveySubject: (v: any) => void;
  surveyOpinionText: string; setSurveyOpinionText: (v: string) => void;
  surveyRating: number; setSurveyRating: (v: number) => void;
  surveyCoords: string; setSurveyCoords: (v: string) => void;
  isGpsActive: boolean; setIsGpsActive: (v: boolean) => void;

  // Task manager (admin)
  taskTitle: string; setTaskTitle: (v: string) => void;
  taskDesc: string; setTaskDesc: (v: string) => void;
  taskAssigneeId: string; setTaskAssigneeId: (v: string) => void;
  taskRegion: string; setTaskRegion: (v: string) => void;
  taskDueDate: string; setTaskDueDate: (v: string) => void;
  taskUrgency: 'low' | 'medium' | 'high'; setTaskUrgency: (v: any) => void;

  // Admin member registration
  adminRegName: string; setAdminRegName: (v: string) => void;
  adminRegEmail: string; setAdminRegEmail: (v: string) => void;
  adminRegPhone: string; setAdminRegPhone: (v: string) => void;
  adminRegRole: 'investigator' | 'agent' | 'leadership'; setAdminRegRole: (r: any) => void;
  adminRegOrg: string; setAdminRegOrg: (v: string) => void;

  // Daily activity logger
  dailyActType: string; setDailyActType: (v: string) => void;
  dailyHours: number; setDailyHours: (v: number) => void;
  dailyNotes: string; setDailyNotes: (v: string) => void;
  dailyRegion: string; setDailyRegion: (v: string) => void;

  // Member cards
  memberCards: MemberCard[];
  cardRequests: CardRequest[];
  handleRequestCard: () => void;
  handlePrintCard: (card: MemberCard) => void;

  // UI state
  activeTab: string; setActiveTab: (v: any) => void;
  toastMessage: string | null; setToastMessage: (v: string | null) => void;
  syncModal: SyncModalState | null; setSyncModal: (v: SyncModalState | null) => void;
  isScannerOpen: boolean; setIsScannerOpen: (v: boolean) => void;
  scannerTargetField: 'survey' | 'activity'; setScannerTargetField: (v: any) => void;

  // Evidence capture
  capturedPhoto: string | null; setCapturedPhoto: (v: string | null) => void;
  capturedCoords: string | null; setCapturedCoords: (v: string | null) => void;
  isCameraActive: boolean; setIsCameraActive: (v: boolean) => void;

  // Task templates
  taskTemplates: TaskTemplate[]; setTaskTemplates: (v: TaskTemplate[]) => void;
  selectedTemplateId: string; setSelectedTemplateId: (v: string) => void;
  saveAsTemplate: boolean; setSaveAsTemplate: (v: boolean) => void;
  newTemplateName: string; setNewTemplateName: (v: string) => void;

  // Idb cache
  idbCachedReports: NgoActivityReport[]; loadIdbCache: () => Promise<void>;

  // Nudge
  nudgeLimitHour: number; setNudgeLimitHour: (v: number) => void;
  sentNudges: Record<string, string>; setSentNudges: (v: Record<string, string>) => void;

  // Geofencing
  geofenceAlerts: any[]; setGeofenceAlerts: (v: any[]) => void;
  geofenceLogs: any[]; setGeofenceLogs: (v: any[]) => void;
  geoInvestigatorId: string; setGeoInvestigatorId: (v: string) => void;
  geoRegion: string; setGeoRegion: (v: string) => void;
  geoAlertOnLeave: boolean; setGeoAlertOnLeave: (v: boolean) => void;
  geoAlertOnEnter: boolean; setGeoAlertOnEnter: (v: boolean) => void;

  // Calendar
  selectedCalendarDate: string; setSelectedCalendarDate: (v: string) => void;
  calendarMonth: number; setCalendarMonth: (v: number) => void;
  calendarYear: number; setCalendarYear: (v: number) => void;

  // Other
  selectedChartMember: NgoMember | null; setSelectedChartMember: (v: NgoMember | null) => void;
  searchRespondent: string; setSearchRespondent: (v: string) => void;
  selectedRegionFilter: string; setSelectedRegionFilter: (v: string) => void;
  selectedSubjectFilter: string; setSelectedSubjectFilter: (v: string) => void;
  isSimulatingFeed: boolean; setIsSimulatingFeed: (v: boolean) => void;
  adminTaskFilterStatus: string; setAdminTaskFilterStatus: (v: string) => void;
  selectedMapPin: MapPinState | null; setSelectedMapPin: (v: MapPinState | null) => void;
  offlineQueue: OfflineQueueItem[]; setOfflineQueue: (v: OfflineQueueItem[]) => void;
  isOnline: boolean; setIsOnline: (v: boolean) => void; forceOffline: boolean; setForceOffline: (v: boolean) => void;

  // Computed
  isCurrentlyOnline: boolean;

  // Handlers
  triggerToast: (msg: string) => void;
  handleSelfRegistration: (e: any) => void;
  handleAdminRegisterMember: (e: any) => void;
  handleMemberLogin: (e: any) => void;
  handleLogout: () => void;
  handleSubmitReport: (e: any) => void;
  handleLogDailyActivity: (e: any) => void;
  handleSubmitSurvey: (e: any) => void;
  handleAssignTask: (e: any) => void;
  handleDeleteTask: (taskId: string) => void;
  handleUpdateTaskStatus: (taskId: string, currentStatus: 'todo' | 'in_progress' | 'completed') => void;
  handleApproveReport: (reportId: string) => void;
  handleSelectTemplate: (templateId: string) => void;
  handleSendNudge: (memberId: string, name: string) => void;
  startSyncSimulation: (type: 'activity' | 'survey' | 'report', id: string, title: string, region: string, description?: string) => void;
  checkGeofenceAlert: (investigatorId: string, investigatorName: string, targetRegion: string) => void;
  handleCreateGeofence: (e: any) => void;
  handleToggleGeofence: (id: string) => void;
  handleRemoveGeofence: (id: string) => void;
  handleSyncOfflineData: () => void;
  handlePerformSimulatedScan: (code: string) => void;

  // Re-exports
  getSubjectLabel: (s: string) => string;
  getRoleLabel: (s: string) => string;

  // Mission Orders
  missionOrders: MissionOrder[]; setMissionOrders: (v: MissionOrder[]) => void;
  newMissionOrderCount: number;
  resetNewMissionOrderCount: () => void;
  handlePrintMissionOrder: (order: MissionOrder) => void;
  handleDownloadMissionOrder: (order: MissionOrder) => void;
}

export function useNgoOperations(): NgoOperationsState {
  const { addToast } = useToast();
  const playSound = playSystemSound;

  // ─── 1. UI (standalone) ──────────────────────────────
  const ui = useNgoUI();

  // ─── 2. Data (depends on UI for toast/sync) ──────────
  const data = useNgoData(ui.triggerToast, ui.startSyncSimulation, playSound);

  // ─── 3. Geofencing (depends on data.members) ─────────
  const geofencing = useNgoGeofencing(data.members, ui.triggerToast, playSound);

  // ─── 4. Auth (depends on data.members, ui.setActiveTab) ──
  const auth = useNgoAuth(
    data.members,
    data.setMembers,
    ui.setActiveTab as (t: string) => void,
    addToast,
    ui.triggerToast,
    playSound,
  );

  // ─── 5. Cards (depends on auth.currentUser) ──────────
  const cards = useNgoCards(auth.currentUser, ui.triggerToast);

  // ─── 6. Mission Orders (depends on auth.currentUser) ──
  const missionOrders = useNgoMissionOrders(auth.currentUser, ui.triggerToast);

  // ─── 7. Reports (depends on auth, data, geofencing) ──
  const reports = useNgoReports(
    auth.currentUser,
    data.reports, data.setReports,
    data.isCurrentlyOnline,
    data.offlineQueue, data.setOfflineQueue,
    ui.triggerToast,
    geofencing.checkGeofenceAlert,
    ui.startSyncSimulation,
    data.loadIdbCache,
    playSound,
    addToast,
  );

  // ─── 8. Surveys (depends on auth, data, geofencing) ──
  const surveys = useNgoSurveys(
    auth.currentUser,
    data.surveys, data.setSurveys,
    data.isCurrentlyOnline,
    data.offlineQueue, data.setOfflineQueue,
    ui.triggerToast,
    geofencing.checkGeofenceAlert,
    ui.startSyncSimulation,
    playSound,
    addToast,
  );

  // ─── 9. Tasks (depends on data.members, data.tasks, data.reports) ──
  const tasks = useNgoTasks(
    data.members,
    data.tasks, data.setTasks,
    data.reports, data.setReports,
    ui.triggerToast,
    addToast,
    playSound,
  );

  // ─── 10. Activities (depends on auth, data, geofencing, scannerTargetField, survey setters) ──
  const activities = useNgoActivities(
    auth.currentUser,
    data.reports, data.setReports,
    data.isCurrentlyOnline,
    data.offlineQueue, data.setOfflineQueue,
    ui.triggerToast,
    geofencing.checkGeofenceAlert,
    ui.startSyncSimulation,
    data.loadIdbCache,
    playSound,
    addToast,
    ui.scannerTargetField,
    ui.setIsScannerOpen,
    surveys.setRespondent,
    surveys.setSurveyRegion,
    surveys.setSurveySubject,
    surveys.setSurveyRating,
    surveys.setSurveyOpinionText,
  );

  return {
    // Data
    members: data.members, setMembers: data.setMembers,
    reports: data.reports, setReports: data.setReports,
    tasks: data.tasks, setTasks: data.setTasks,
    surveys: data.surveys, setSurveys: data.setSurveys,

    // Auth
    isLoggedIn: auth.isLoggedIn, setIsLoggedIn: auth.setIsLoggedIn,
    authEmail: auth.authEmail, setAuthEmail: auth.setAuthEmail,
    authId: auth.authId, setAuthId: auth.setAuthId,
    currentUser: auth.currentUser, setCurrentUser: auth.setCurrentUser,

    // Registration
    regName: auth.regName, setRegName: auth.setRegName,
    regEmail: auth.regEmail, setRegEmail: auth.setRegEmail,
    regPhone: auth.regPhone, setRegPhone: auth.setRegPhone,
    regOrg: auth.regOrg, setRegOrg: auth.setRegOrg,
    regRole: auth.regRole, setRegRole: auth.setRegRole,
    showRegistrationSuccess: auth.showRegistrationSuccess, setShowRegistrationSuccess: auth.setShowRegistrationSuccess,

    // Report form
    reportTitle: reports.reportTitle, setReportTitle: reports.setReportTitle,
    reportRegion: reports.reportRegion, setReportRegion: reports.setReportRegion,
    reportContent: reports.reportContent, setReportContent: reports.setReportContent,
    isDraftRestored: reports.isDraftRestored, setIsDraftRestored: reports.setIsDraftRestored,

    // Survey form
    surveyRespondent: surveys.surveyRespondent, setRespondent: surveys.setRespondent,
    surveyRegion: surveys.surveyRegion, setSurveyRegion: surveys.setSurveyRegion,
    surveySubject: surveys.surveySubject, setSurveySubject: surveys.setSurveySubject,
    surveyOpinionText: surveys.surveyOpinionText, setSurveyOpinionText: surveys.setSurveyOpinionText,
    surveyRating: surveys.surveyRating, setSurveyRating: surveys.setSurveyRating,
    surveyCoords: surveys.surveyCoords, setSurveyCoords: surveys.setSurveyCoords,
    isGpsActive: surveys.isGpsActive, setIsGpsActive: surveys.setIsGpsActive,

    // Task manager
    taskTitle: tasks.taskTitle, setTaskTitle: tasks.setTaskTitle,
    taskDesc: tasks.taskDesc, setTaskDesc: tasks.setTaskDesc,
    taskAssigneeId: tasks.taskAssigneeId, setTaskAssigneeId: tasks.setTaskAssigneeId,
    taskRegion: tasks.taskRegion, setTaskRegion: tasks.setTaskRegion,
    taskDueDate: tasks.taskDueDate, setTaskDueDate: tasks.setTaskDueDate,
    taskUrgency: tasks.taskUrgency, setTaskUrgency: tasks.setTaskUrgency,

    // Admin member registration
    adminRegName: auth.adminRegName, setAdminRegName: auth.setAdminRegName,
    adminRegEmail: auth.adminRegEmail, setAdminRegEmail: auth.setAdminRegEmail,
    adminRegPhone: auth.adminRegPhone, setAdminRegPhone: auth.setAdminRegPhone,
    adminRegRole: auth.adminRegRole, setAdminRegRole: auth.setAdminRegRole,
    adminRegOrg: auth.adminRegOrg, setAdminRegOrg: auth.setAdminRegOrg,

    // Daily activity logger
    dailyActType: activities.dailyActType, setDailyActType: activities.setDailyActType,
    dailyHours: activities.dailyHours, setDailyHours: activities.setDailyHours,
    dailyNotes: activities.dailyNotes, setDailyNotes: activities.setDailyNotes,
    dailyRegion: activities.dailyRegion, setDailyRegion: activities.setDailyRegion,

    // Member cards
    memberCards: cards.memberCards,
    cardRequests: cards.cardRequests,
    handleRequestCard: cards.handleRequestCard,
    handlePrintCard: cards.handlePrintCard,

    // UI state
    activeTab: ui.activeTab, setActiveTab: ui.setActiveTab,
    toastMessage: ui.toastMessage, setToastMessage: ui.setToastMessage,
    syncModal: ui.syncModal, setSyncModal: ui.setSyncModal,
    isScannerOpen: ui.isScannerOpen, setIsScannerOpen: ui.setIsScannerOpen,
    scannerTargetField: ui.scannerTargetField, setScannerTargetField: ui.setScannerTargetField,

    // Evidence capture
    capturedPhoto: activities.capturedPhoto, setCapturedPhoto: activities.setCapturedPhoto,
    capturedCoords: activities.capturedCoords, setCapturedCoords: activities.setCapturedCoords,
    isCameraActive: activities.isCameraActive, setIsCameraActive: activities.setIsCameraActive,

    // Task templates
    taskTemplates: tasks.taskTemplates, setTaskTemplates: tasks.setTaskTemplates,
    selectedTemplateId: tasks.selectedTemplateId, setSelectedTemplateId: tasks.setSelectedTemplateId,
    saveAsTemplate: tasks.saveAsTemplate, setSaveAsTemplate: tasks.setSaveAsTemplate,
    newTemplateName: tasks.newTemplateName, setNewTemplateName: tasks.setNewTemplateName,

    // Idb cache
    idbCachedReports: data.idbCachedReports, loadIdbCache: data.loadIdbCache,

    // Nudge
    nudgeLimitHour: tasks.nudgeLimitHour, setNudgeLimitHour: tasks.setNudgeLimitHour,
    sentNudges: tasks.sentNudges, setSentNudges: tasks.setSentNudges,

    // Geofencing
    geofenceAlerts: geofencing.geofenceAlerts, setGeofenceAlerts: geofencing.setGeofenceAlerts,
    geofenceLogs: geofencing.geofenceLogs, setGeofenceLogs: geofencing.setGeofenceLogs,
    geoInvestigatorId: geofencing.geoInvestigatorId, setGeoInvestigatorId: geofencing.setGeoInvestigatorId,
    geoRegion: geofencing.geoRegion, setGeoRegion: geofencing.setGeoRegion,
    geoAlertOnLeave: geofencing.geoAlertOnLeave, setGeoAlertOnLeave: geofencing.setGeoAlertOnLeave,
    geoAlertOnEnter: geofencing.geoAlertOnEnter, setGeoAlertOnEnter: geofencing.setGeoAlertOnEnter,

    // Calendar
    selectedCalendarDate: ui.selectedCalendarDate, setSelectedCalendarDate: ui.setSelectedCalendarDate,
    calendarMonth: ui.calendarMonth, setCalendarMonth: ui.setCalendarMonth,
    calendarYear: ui.calendarYear, setCalendarYear: ui.setCalendarYear,

    // Other filters/misc
    selectedChartMember: ui.selectedChartMember, setSelectedChartMember: ui.setSelectedChartMember,
    searchRespondent: ui.searchRespondent, setSearchRespondent: ui.setSearchRespondent,
    selectedRegionFilter: ui.selectedRegionFilter, setSelectedRegionFilter: ui.setSelectedRegionFilter,
    selectedSubjectFilter: ui.selectedSubjectFilter, setSelectedSubjectFilter: ui.setSelectedSubjectFilter,
    isSimulatingFeed: ui.isSimulatingFeed, setIsSimulatingFeed: ui.setIsSimulatingFeed,
    adminTaskFilterStatus: ui.adminTaskFilterStatus, setAdminTaskFilterStatus: ui.setAdminTaskFilterStatus,
    selectedMapPin: ui.selectedMapPin, setSelectedMapPin: ui.setSelectedMapPin,
    offlineQueue: data.offlineQueue, setOfflineQueue: data.setOfflineQueue,
    isOnline: data.isOnline, setIsOnline: data.setIsOnline,
    forceOffline: data.forceOffline, setForceOffline: data.setForceOffline,
    isCurrentlyOnline: data.isCurrentlyOnline,

    // Handlers
    triggerToast: ui.triggerToast,
    handleSelfRegistration: auth.handleSelfRegistration,
    handleAdminRegisterMember: auth.handleAdminRegisterMember,
    handleMemberLogin: auth.handleMemberLogin,
    handleLogout: auth.handleLogout,
    handleSubmitReport: reports.handleSubmitReport,
    handleLogDailyActivity: activities.handleLogDailyActivity,
    handleSubmitSurvey: surveys.handleSubmitSurvey,
    handleAssignTask: tasks.handleAssignTask,
    handleDeleteTask: tasks.handleDeleteTask,
    handleUpdateTaskStatus: tasks.handleUpdateTaskStatus,
    handleApproveReport: tasks.handleApproveReport,
    handleSelectTemplate: tasks.handleSelectTemplate,
    handleSendNudge: tasks.handleSendNudge,
    startSyncSimulation: ui.startSyncSimulation,
    checkGeofenceAlert: geofencing.checkGeofenceAlert,
    handleCreateGeofence: geofencing.handleCreateGeofence,
    handleToggleGeofence: geofencing.handleToggleGeofence,
    handleRemoveGeofence: geofencing.handleRemoveGeofence,
    handleSyncOfflineData: data.handleSyncOfflineData,
    handlePerformSimulatedScan: activities.handlePerformSimulatedScan,

    // Re-exports
    getSubjectLabel, getRoleLabel,

    // Mission Orders
    missionOrders: missionOrders.missionOrders, setMissionOrders: missionOrders.setMissionOrders,
    newMissionOrderCount: missionOrders.newMissionOrderCount,
    resetNewMissionOrderCount: missionOrders.resetNewMissionOrderCount,
    handlePrintMissionOrder: missionOrders.handlePrintMissionOrder,
    handleDownloadMissionOrder: missionOrders.handleDownloadMissionOrder,
  };
}

// Re-export types for consumers
export type { SyncModalState, OfflineQueueItem, MapPinState, TaskTemplate };
