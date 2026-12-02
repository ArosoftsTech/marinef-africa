import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAdminCards } from './useAdminCards';
import type { MemberCard, CardRequest } from '../../../pages/admin/AdminShared';
import type { NgoMember } from '../../../types';

function seedCards(data: MemberCard[]) {
  localStorage.setItem('mfg_member_cards', JSON.stringify(data));
}

function seedRequests(data: CardRequest[]) {
  localStorage.setItem('mfg_card_requests', JSON.stringify(data));
}

const sampleMembers: NgoMember[] = [
  { id: 'member1', name: 'Adama Traoré', role: 'moderator', email: 'adama@test.org', status: 'active', registeredDate: '2026-01-15' },
  { id: 'member2', name: 'Awa Diallo', role: 'agent', email: 'awa@test.org', status: 'active', registeredDate: '2026-03-22' },
];

const sampleCards: MemberCard[] = [
  { id: 'card1', cardNumber: 'MF-CARD-001', memberId: 'member1', memberName: 'Adama Traoré', memberRole: 'moderator', photoUrl: 'https://example.com/photo1.jpg', validFrom: '2026-01-15', validUntil: '2027-01-15', status: 'active', issuedDate: '2026-01-15', issuedBy: 'Admin', notes: 'Carte principale' },
];

const sampleRequests: CardRequest[] = [
  { id: 'req1', memberId: 'member2', memberName: 'Awa Diallo', memberRole: 'agent', status: 'pending', requestedDate: '2026-06-10' },
];

describe('useAdminCards', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('initialise avec les cartes et demandes du localStorage', () => {
    seedCards(sampleCards);
    seedRequests(sampleRequests);

    const { result } = renderHook(() => useAdminCards(sampleMembers, vi.fn(), vi.fn()));

    expect(result.current.memberCards).toHaveLength(1);
    expect(result.current.memberCards[0].cardNumber).toBe('MF-CARD-001');
    expect(result.current.cardRequests).toHaveLength(1);
    expect(result.current.cardRequests[0].memberName).toBe('Awa Diallo');
  });

  it('initialise avec des valeurs par défaut si localStorage vide', () => {
    const { result } = renderHook(() => useAdminCards(sampleMembers, vi.fn(), vi.fn()));

    // Les cartes par défaut sont seedées dans le hook
    expect(result.current.memberCards.length).toBeGreaterThanOrEqual(2);
    expect(result.current.cardRequests).toEqual([]);
  });

  it('handleCreateCard crée une carte pour un membre valide', () => {
    seedCards([]);
    seedRequests([]);
    const showToast = vi.fn();
    const playChime = vi.fn();

    const { result } = renderHook(() =>
      useAdminCards(sampleMembers, vi.fn(), showToast, 'admin@test.org', playChime),
    );

    act(() => {
      result.current.setCardFormMemberId('member1');
      result.current.setCardFormValidUntil('2027-06-15');
      result.current.setCardFormNotes('Test notes');
    });

    act(() => {
      result.current.handleCreateCard({ preventDefault: vi.fn() } as any);
    });

    // 2 cartes par défaut seedées par le hook + 1 nouvelle = 3
    expect(result.current.memberCards).toHaveLength(3);
    expect(result.current.memberCards[0].memberName).toBe('Adama Traoré');
    expect(result.current.memberCards[0].issuedBy).toBe('admin@test.org');
    expect(result.current.memberCards[0].notes).toBe('Test notes');
    expect(result.current.memberCards[0].status).toBe('active');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('Carte'),
      'success',
    );
    expect(playChime).toHaveBeenCalledTimes(1);
    expect(result.current.isCreatingCard).toBe(false);
  });

  it('handleCreateCard rejette si aucun membre sélectionné', () => {
    seedCards([]);
    seedRequests([]);
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminCards(sampleMembers, vi.fn(), showToast));

    act(() => {
      result.current.handleCreateCard({ preventDefault: vi.fn() } as any);
    });

    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('sélectionner'),
      'error',
    );
    // Aucune carte ajoutée (2 par défaut seedées par le hook)
    expect(result.current.memberCards).toHaveLength(2);
  });

  it('handleCreateCard utilise le email par défaut si non fourni', () => {
    seedCards([]);

    const { result } = renderHook(() => useAdminCards(sampleMembers, vi.fn(), vi.fn()));

    act(() => {
      result.current.setCardFormMemberId('member1');
    });

    act(() => {
      result.current.handleCreateCard({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.memberCards[0].issuedBy).toBe('Administration Centrale');
  });

  it('handleRevokeCard appelle triggerConfirm puis révoque', () => {
    seedCards(sampleCards);
    let confirmCallback: (() => void) | null = null;
    const triggerConfirm = vi.fn((_t: string, _m: string, cb: () => void) => { confirmCallback = cb; });
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminCards(sampleMembers, triggerConfirm, showToast));

    act(() => { result.current.handleRevokeCard('card1'); });
    expect(triggerConfirm).toHaveBeenCalledWith(
      expect.stringContaining('Révoquer'),
      expect.any(String),
      expect.any(Function),
    );

    act(() => { confirmCallback!(); });

    expect(result.current.memberCards[0].status).toBe('revoked');
    expect(showToast).toHaveBeenCalledWith('Carte membre révoquée avec succès.', 'info');
  });

  it('handleDeleteCard appelle triggerConfirm puis supprime', () => {
    seedCards(sampleCards);
    let confirmCallback: (() => void) | null = null;
    const triggerConfirm = vi.fn((_t: string, _m: string, cb: () => void) => { confirmCallback = cb; });
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminCards(sampleMembers, triggerConfirm, showToast));

    act(() => { result.current.handleDeleteCard('card1'); });
    act(() => { confirmCallback!(); });

    expect(result.current.memberCards).toHaveLength(0);
    expect(showToast).toHaveBeenCalledWith('Carte membre supprimée définitivement.', 'info');
  });

  it('handleApproveCardRequest approuve une demande', () => {
    seedCards([]);
    seedRequests(sampleRequests);
    const showToast = vi.fn();
    const playChime = vi.fn();

    const { result } = renderHook(() =>
      useAdminCards(sampleMembers, vi.fn(), showToast, 'admin@test.org', playChime),
    );

    act(() => {
      result.current.handleApproveCardRequest('req1');
    });

    expect(result.current.cardRequests[0].status).toBe('approved');
    expect(result.current.cardRequests[0].processedBy).toBe('admin@test.org');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('approuvée'),
      'success',
    );
    expect(playChime).toHaveBeenCalledTimes(1);
  });

  it('handleApproveCardRequest ne fait rien si demande introuvable', () => {
    seedCards([]);
    seedRequests(sampleRequests);
    const showToast = vi.fn();
    const playChime = vi.fn();

    const { result } = renderHook(() =>
      useAdminCards(sampleMembers, vi.fn(), showToast, 'admin@test.org', playChime),
    );

    act(() => {
      result.current.handleApproveCardRequest('req-inexistante');
    });

    expect(result.current.cardRequests[0].status).toBe('pending');
    expect(showToast).not.toHaveBeenCalled();
    expect(playChime).not.toHaveBeenCalled();
  });

  it('handleRejectCardRequest appelle triggerConfirm puis rejette', () => {
    seedCards([]);
    seedRequests(sampleRequests);
    let confirmCallback: (() => void) | null = null;
    const triggerConfirm = vi.fn((_t: string, _m: string, cb: () => void) => { confirmCallback = cb; });
    const showToast = vi.fn();

    const { result } = renderHook(() =>
      useAdminCards(sampleMembers, triggerConfirm, showToast, 'admin@test.org'),
    );

    act(() => { result.current.handleRejectCardRequest('req1'); });
    expect(triggerConfirm).toHaveBeenCalledWith(
      'Rejeter la demande de carte',
      expect.stringContaining('Awa Diallo'),
      expect.any(Function),
    );

    act(() => { confirmCallback!(); });

    expect(result.current.cardRequests[0].status).toBe('rejected');
    expect(result.current.cardRequests[0].processedBy).toBe('admin@test.org');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('refusée'),
      'info',
    );
  });

  it('persiste les cartes dans localStorage après création', () => {
    seedCards([]);
    const { result } = renderHook(() => useAdminCards(sampleMembers, vi.fn(), vi.fn()));

    act(() => {
      result.current.setCardFormMemberId('member1');
    });

    act(() => {
      result.current.handleCreateCard({ preventDefault: vi.fn() } as any);
    });

    const stored = JSON.parse(localStorage.getItem('mfg_member_cards') || '[]');
    expect(stored.length).toBeGreaterThanOrEqual(1);
    expect(stored[0].memberName).toBe('Adama Traoré');
  });

  it('expose les setters du formulaire', () => {
    const { result } = renderHook(() => useAdminCards(sampleMembers, vi.fn(), vi.fn()));

    act(() => { result.current.setIsCreatingCard(true); });
    expect(result.current.isCreatingCard).toBe(true);

    act(() => { result.current.setCardFormNotes('Test notes'); });
    expect(result.current.cardFormNotes).toBe('Test notes');
  });
});
