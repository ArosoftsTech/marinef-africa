// ─── AdminShared.ts ──────────────────────────────────────────────
// Types partagés et helpers utilisés par tous les sous-composants Admin

import { logger } from '../../lib/logger';

export type AdminTheme = 'dark' | 'light';

export type AdminSubTab =
  | 'stats'
  | 'blog'
  | 'projects'
  | 'partners'
  | 'pushes'
  | 'transactions'
  | 'slides'
  | 'members'
  | 'leaders'
  | 'cooperatives'
  | 'cards'
  | 'mission-orders'
  | 'timeline'
  | 'organigram'
  | 'reports'
  | 'governance-council'
  // ── Phase 1 : nouveaux modules contenus ──
  | 'axes'
  | 'testimonials'
  | 'settings'
  // ── Phase 3 : chiffres clés & impact ──
  | 'impact'
  // ── Phase 1 : médiathèque & audit ──
  | 'media'
  | 'audit'
  // ── Phase 1 : sécurité du compte ──
  | 'security'
  // Phase 5b : pages libres
  | 'pages'
  // Phase 5c : bannières Hero
  | 'hero-banners';

export interface ConfirmModalState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

export interface NotifItem {
  id: string;
  title: string;
  desc: string;
  read: boolean;
  time: string;
}

export interface PushItem {
  id: number;
  title: string;
  target: string;
  date: string;
  msg: string;
}

export interface Transaction {
  id: string;
  donor: string;
  sum: string;
  gateway: string;
  date: string;
  status: string;
  target: string;
}

export interface PendingPartner {
  id: number;
  company: string;
  contact: string;
  type: string;
  date: string;
  msg: string;
}

export interface CardRequest {
  id: string;
  memberId: string;
  memberName: string;
  memberRole: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedDate: string;
  processedDate?: string;
  processedBy?: string;
  notes?: string;
}

export interface MemberCard {
  id: string;
  cardNumber: string;
  memberId: string;
  memberName: string;
  memberRole: string;
  photoUrl: string;
  validFrom: string;
  validUntil: string;
  status: 'active' | 'expired' | 'revoked';
  issuedDate: string;
  issuedBy: string;
  notes: string;
}

/** Joue un carillon sonore HTML5 AudioContext */
export function playChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.frequency.setValueAtTime(523.25, now);
    gain1.gain.setValueAtTime(0.08, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.25);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.frequency.setValueAtTime(659.25, now + 0.08);
    gain2.gain.setValueAtTime(0, now);
    gain2.gain.setValueAtTime(0.08, now + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.35);
  } catch (e) {
    logger.warn('Audio blocked by auto-play browser security constraint.');
  }
}
