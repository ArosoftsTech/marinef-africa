import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAdminMembers } from './useAdminMembers';
import type { NgoMember } from '../../../types';

// Mode offline : le hook passe uniquement par le cache localStorage (pas de réseau).
// cf. useHeroSlides.test.ts pour le même pattern.
vi.mock('../../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
  isSupabaseAvailable: vi.fn(() => false),
}));

// Helper: seed localStorage with NGO members
function seedMembers(data: NgoMember[]) {
  localStorage.setItem('mfg_ngo_members', JSON.stringify(data));
}

const sampleMembers: NgoMember[] = [
  { id: 'm1', name: 'Adama Traoré', role: 'moderator', email: 'adama@test.org', phone: '+225 01 02 03 04', organization: 'Secrétariat Abidjan', status: 'active', registeredDate: '2026-01-15' },
  { id: 'm2', name: 'Awa Diallo', role: 'agent', email: 'awa@test.org', phone: '+225 05 06 07 08', organization: 'Coopérative Bouaké', status: 'active', registeredDate: '2026-03-22' },
];

// Le hook charge les membres de façon asynchrone (Supabase-first → fallback localStorage).
// On attend systématiquement la fin du chargement avant d'interroger l'état.
async function waitForMembersLoaded(result: { current: { isLoadingMembers: boolean; ngoMembers: NgoMember[] } }) {
  await waitFor(() => {
    expect(result.current.isLoadingMembers).toBe(false);
  });
}

describe('useAdminMembers', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('initialise avec les membres du localStorage', async () => {
    seedMembers(sampleMembers);
    const triggerConfirm = vi.fn();
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminMembers(triggerConfirm, showToast));
    await waitForMembersLoaded(result);

    expect(result.current.ngoMembers).toHaveLength(2);
    expect(result.current.ngoMembers[0].name).toBe('Adama Traoré');
    expect(result.current.ngoMembers[1].name).toBe('Awa Diallo');
  });

  it('initialise vide si localStorage vide et Supabase indisponible', async () => {
    const { result } = renderHook(() => useAdminMembers(vi.fn(), vi.fn()));
    await waitForMembersLoaded(result);

    // initDB ne sème plus de membres par défaut : les données vivent dans la table
    // `members` (Supabase), le cache local reste vide hors-ligne.
    expect(result.current.ngoMembers).toHaveLength(0);
  });

  it('handleCreateMember crée un membre et vide le formulaire', async () => {
    seedMembers(sampleMembers);
    const triggerConfirm = vi.fn();
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminMembers(triggerConfirm, showToast));
    await waitForMembersLoaded(result);

    act(() => {
      result.current.setMemberFormName('Koffi Amoin');
      result.current.setMemberFormEmail('koffi@test.org');
      result.current.setMemberFormRole('investigator');
      result.current.setMemberFormOrg('Antenne Yamoussoukro');
    });

    act(() => {
      result.current.handleCreateMember({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.ngoMembers).toHaveLength(3);
    expect(result.current.ngoMembers[2].name).toBe('Koffi Amoin');
    expect(result.current.ngoMembers[2].role).toBe('investigator');
    expect(result.current.ngoMembers[2].email).toBe('koffi@test.org');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('enregistré'),
      'success',
    );
    // Formulaire réinitialisé
    expect(result.current.memberFormName).toBe('');
    expect(result.current.memberFormEmail).toBe('');
    expect(result.current.isCreatingMember).toBe(false);
  });

  it('handleCreateMember rejette si nom ou email manquant', async () => {
    seedMembers(sampleMembers);
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminMembers(vi.fn(), showToast));
    await waitForMembersLoaded(result);

    // Ne pas remplir le formulaire
    act(() => {
      result.current.handleCreateMember({ preventDefault: vi.fn() } as any);
    });

    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('obligatoires'),
      'error',
    );
    expect(result.current.ngoMembers).toHaveLength(2); // Pas de nouveau membre
  });

  it('handleDeleteMember appelle triggerConfirm puis supprime', async () => {
    seedMembers(sampleMembers);
    let confirmCallback: (() => void) | null = null;
    const triggerConfirm = vi.fn((_title: string, _msg: string, onConfirm: () => void) => {
      confirmCallback = onConfirm;
    });
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminMembers(triggerConfirm, showToast));
    await waitForMembersLoaded(result);

    act(() => {
      result.current.handleDeleteMember('m1');
    });

    expect(triggerConfirm).toHaveBeenCalledWith(
      'Supprimer le membre',
      expect.any(String),
      expect.any(Function),
    );

    // Exécuter la confirmation
    act(() => {
      confirmCallback!();
    });

    await waitFor(() => {
      expect(result.current.ngoMembers).toHaveLength(1);
    });
    expect(result.current.ngoMembers[0].id).toBe('m2');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('retiré'),
      'success',
    );
  });

  it('handleSaveMemberEdits met à jour un membre existant', async () => {
    seedMembers(sampleMembers);
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminMembers(vi.fn(), showToast));
    await waitForMembersLoaded(result);

    act(() => {
      result.current.setSelectedMemberToEdit({ ...sampleMembers[0], name: 'Adama Traoré Modifié' });
    });

    act(() => {
      result.current.handleSaveMemberEdits({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.ngoMembers[0].name).toBe('Adama Traoré Modifié');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('mis à jour'),
      'success',
    );
    expect(result.current.selectedMemberToEdit).toBeNull();
  });

  it('handleSaveMemberEdits ne fait rien si aucun membre sélectionné', async () => {
    seedMembers(sampleMembers);
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminMembers(vi.fn(), showToast));
    await waitForMembersLoaded(result);

    act(() => {
      result.current.handleSaveMemberEdits({ preventDefault: vi.fn() } as any);
    });

    expect(showToast).not.toHaveBeenCalled();
    expect(result.current.ngoMembers).toHaveLength(2);
  });

  // ─── Coopératives ──────────────────────────────────────

  it('handleCreateCooperative crée une coopérative', async () => {
    seedMembers(sampleMembers);
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminMembers(vi.fn(), showToast));
    await waitForMembersLoaded(result);

    act(() => {
      result.current.setCoopFormName('Coopérative Femmes de Man');
      result.current.setCoopFormEmail('contact@coop-man.org');
    });

    act(() => {
      result.current.handleCreateCooperative({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.ngoMembers).toHaveLength(3);
    expect(result.current.ngoMembers[2].role).toBe('cooperative');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('Coopérative'),
      'success',
    );
  });

  it('handleDeleteCooperative appelle triggerConfirm puis supprime', async () => {
    seedMembers([
      ...sampleMembers,
      { id: 'c1', name: 'Coop Man', role: 'cooperative', email: 'coop@test.org', status: 'active', registeredDate: '2026-04-01' },
    ]);
    let confirmCallback: (() => void) | null = null;
    const triggerConfirm = vi.fn((_t: string, _m: string, cb: () => void) => { confirmCallback = cb; });
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminMembers(triggerConfirm, showToast));
    await waitForMembersLoaded(result);

    act(() => { result.current.handleDeleteCooperative('c1'); });
    act(() => { confirmCallback!(); });

    await waitFor(() => {
      expect(result.current.ngoMembers).toHaveLength(2);
    });
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('Coopérative'),
      'success',
    );
  });

  // ─── Setters ───────────────────────────────────────────

  it('expose les setters du formulaire membre', () => {
    const { result } = renderHook(() => useAdminMembers(vi.fn(), vi.fn()));

    act(() => { result.current.setIsCreatingMember(true); });
    expect(result.current.isCreatingMember).toBe(true);

    act(() => { result.current.setMemberFormName('Test'); });
    expect(result.current.memberFormName).toBe('Test');

    act(() => { result.current.setMemberFormStatus('inactive'); });
    expect(result.current.memberFormStatus).toBe('inactive');

    act(() => { result.current.setMemberFormPhone('+225 00 00 00'); });
    expect(result.current.memberFormPhone).toBe('+225 00 00 00');
  });

  it('expose les setters du formulaire coopérative', () => {
    const { result } = renderHook(() => useAdminMembers(vi.fn(), vi.fn()));

    act(() => { result.current.setIsCreatingCooperative(true); });
    expect(result.current.isCreatingCooperative).toBe(true);

    act(() => { result.current.setCoopFormName('Coop Test'); });
    expect(result.current.coopFormName).toBe('Coop Test');
  });

  it('persiste les membres dans localStorage après création', async () => {
    seedMembers([]);
    const { result } = renderHook(() => useAdminMembers(vi.fn(), vi.fn()));
    await waitForMembersLoaded(result);

    act(() => {
      result.current.setMemberFormName('Test Persist');
      result.current.setMemberFormEmail('persist@test.org');
    });

    act(() => {
      result.current.handleCreateMember({ preventDefault: vi.fn() } as any);
    });

    const stored = JSON.parse(localStorage.getItem('mfg_ngo_members') || '[]');
    expect(stored).toHaveLength(1);
    expect(stored[0].name).toBe('Test Persist');
  });
});
