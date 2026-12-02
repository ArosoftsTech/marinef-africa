// ============================================================
// NGO Operations Portal — Extracted Types
// ============================================================

export interface NgoGeofenceAlert {
  id: string;
  investigatorId: string;
  investigatorName: string;
  assignedRegion: string;
  alertOnLeave: boolean;
  alertOnEnter: boolean;
  isActive: boolean;
}

export interface NgoGeofenceLog {
  id: string;
  alertId: string;
  investigatorName: string;
  region: string;
  action: 'entered' | 'left';
  timestamp: string;
}

// ─── Sync Modal State ─────────────────────────────────────────
export interface SyncModalState {
  visible: boolean;
  step: number;
  type: 'activity' | 'survey' | 'report';
  title: string;
  region: string;
  date: string;
  id: string;
  description?: string;
}

// ─── Offline Queue Item ──────────────────────────────────────
export interface OfflineQueueItem {
  id: string;
  type: 'activity' | 'survey' | 'report';
  data: any;
  timestamp: string;
}

// ─── Map Pin Type ────────────────────────────────────────────
export interface MapPinState {
  id: string;
  type: 'survey' | 'report';
  title: string;
  subjectLabel?: string;
  respondentGroup?: string;
  opinionText?: string;
  region: string;
  satisfactionLevel?: number;
  date: string;
  coords: string;
  investigator: string;
}

// ─── Task Template ───────────────────────────────────────────
export interface TaskTemplate {
  id: string;
  name: string;
  title: string;
  description: string;
  region: string;
  urgency: 'low' | 'medium' | 'high';
}

export interface MissionOrder {
  id: string;
  orderNumber: string;
  title: string;
  description: string;
  objectives: string;
  assignedToId: string;
  assignedToName: string;
  region: string;
  startDate: string;
  endDate: string;
  budget: string;
  transport: string;
  accommodation: string;
  status: 'draft' | 'approved' | 'in_progress' | 'completed' | 'cancelled';
  createdDate: string;
  approvedBy: string;
  notes: string;
}
