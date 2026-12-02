import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import type { UserProfile } from './AuthContext';

// ============================================================
// Mock Supabase module
// ============================================================

const mockSupabase = vi.hoisted(() => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
      signInWithPassword: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      signUp: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      signOut: vi.fn().mockResolvedValue({}),
      resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }),
    },
  },
  isSupabaseAvailable: vi.fn().mockReturnValue(false),
}));

vi.mock('../lib/supabase', () => mockSupabase);

// ============================================================
// Helpers
// ============================================================

function createWrapper() {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <AuthProvider>{children}</AuthProvider>;
  };
}

function makeProfile(overrides?: Partial<UserProfile>): UserProfile {
  return {
    id: 'local-123',
    email: 'test@marine.org',
    name: 'Test User',
    role: 'member',
    createdAt: '2026-01-15T00:00:00.000Z',
    ...overrides,
  };
}

// ============================================================
// Tests
// ============================================================

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockSupabase.isSupabaseAvailable.mockReturnValue(false);
    mockSupabase.supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
    mockSupabase.supabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });
    mockSupabase.supabase.auth.signInWithPassword.mockResolvedValue({
      data: { user: null }, error: null,
    });
    mockSupabase.supabase.auth.signUp.mockResolvedValue({
      data: { user: null }, error: null,
    });
    mockSupabase.supabase.auth.signOut.mockResolvedValue({});
  });

  // ─── Initial state ──────────────────────────────────

  describe('Initial state', () => {
    it('initialise loading=false, non connecté, sans profil (localStorage vide)', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.profile).toBeNull();
      expect(result.current.user).toBeNull();
    });

    it('restaure le profil depuis localStorage', async () => {
      const profile = makeProfile();
      localStorage.setItem('mfg_user_profile', JSON.stringify(profile));

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.profile).toBeTruthy();
      expect(result.current.profile!.id).toBe('local-123');
      expect(result.current.profile!.email).toBe('test@marine.org');
      expect(result.current.profile!.name).toBe('Test User');
      expect(result.current.profile!.role).toBe('member');
    });
  });

  // ─── Login (offline) ─────────────────────────────────

  describe('login — mode offline', () => {
    it('connecte avec un email valide', async () => {
      localStorage.setItem('mfg_user_profile', JSON.stringify(makeProfile()));
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.login('test@marine.org', 'password');
        error = res.error;
      });

      expect(error).toBeUndefined();
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('refuse un email incorrect mais reste connecté via localStorage', async () => {
      localStorage.setItem('mfg_user_profile', JSON.stringify(makeProfile()));
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      // Le profil localStorage est déjà chargé → déjà authentifié
      expect(result.current.isAuthenticated).toBe(true);

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.login('wrong@marine.org', 'password');
        error = res.error;
      });

      expect(error).toBeDefined();
      expect(error).toContain('Email');
      // isAuthenticated reste true car le profil localStorage existe toujours
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('refuse si aucun compte local', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.isAuthenticated).toBe(false);

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.login('test@marine.org', 'password');
        error = res.error;
      });

      expect(error).toBeDefined();
      expect(error).toContain('compte');
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  // ─── Signup (offline) ────────────────────────────────

  describe('signup — mode offline', () => {
    it('crée un profil et connecte', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.signup('new@marine.org', 'password', 'New User');
        error = res.error;
      });

      expect(error).toBeUndefined();
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.profile).toBeTruthy();
      expect(result.current.profile!.email).toBe('new@marine.org');
      expect(result.current.profile!.name).toBe('New User');
      expect(result.current.profile!.role).toBe('member');
    });

    it('refuse si email déjà utilisé', async () => {
      localStorage.setItem('mfg_user_profile', JSON.stringify(makeProfile()));
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.signup('test@marine.org', 'password', 'Another');
        error = res.error;
      });

      expect(error).toBeDefined();
      expect(error).toContain('email');
    });

    it('persiste le profil dans localStorage', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.signup('persist@marine.org', 'password', 'Persist Test');
      });

      const stored = JSON.parse(localStorage.getItem('mfg_user_profile') || 'null');
      expect(stored).toBeTruthy();
      expect(stored.email).toBe('persist@marine.org');
      expect(stored.name).toBe('Persist Test');
    });
  });

  // ─── Logout ──────────────────────────────────────────

  describe('logout', () => {
    it('efface la session et le profil', async () => {
      localStorage.setItem('mfg_user_profile', JSON.stringify(makeProfile()));
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));
      expect(result.current.isAuthenticated).toBe(true);

      await act(async () => {
        await result.current.logout();
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.profile).toBeNull();
      expect(result.current.user).toBeNull();
    });

    it('appelle supabase.auth.signOut si disponible', async () => {
      mockSupabase.isSupabaseAvailable.mockReturnValue(true);
      localStorage.setItem('mfg_user_profile', JSON.stringify(makeProfile()));
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.logout();
      });

      expect(mockSupabase.supabase.auth.signOut).toHaveBeenCalled();
    });

    it('nettoie localStorage', async () => {
      localStorage.setItem('mfg_user_profile', JSON.stringify(makeProfile()));
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.logout();
      });

      expect(localStorage.getItem('mfg_user_profile')).toBeNull();
    });
  });

  // ─── updateProfile ───────────────────────────────────

  describe('updateProfile', () => {
    it('met à jour les champs du profil', async () => {
      localStorage.setItem('mfg_user_profile', JSON.stringify(makeProfile()));
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.updateProfile({
          name: 'Updated Name',
          phone: '+22501020304',
          country: 'Côte d\'Ivoire',
          bio: 'Test bio',
        });
        error = res.error;
      });

      expect(error).toBeUndefined();
      expect(result.current.profile!.name).toBe('Updated Name');
      expect(result.current.profile!.phone).toBe('+22501020304');
      expect(result.current.profile!.country).toBe('Côte d\'Ivoire');
      expect(result.current.profile!.bio).toBe('Test bio');
      // Champs originaux préservés
      expect(result.current.profile!.email).toBe('test@marine.org');
      expect(result.current.profile!.role).toBe('member');
    });

    it('retourne une erreur si aucun profil', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.updateProfile({ name: 'Ghost' });
        error = res.error;
      });

      expect(error).toBeDefined();
    });

    it('persiste les modifications dans localStorage', async () => {
      localStorage.setItem('mfg_user_profile', JSON.stringify(makeProfile()));
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.updateProfile({ name: 'Persisted Name' });
      });

      const stored = JSON.parse(localStorage.getItem('mfg_user_profile') || 'null');
      expect(stored.name).toBe('Persisted Name');
    });
  });

  // ─── resetPassword ───────────────────────────────────

  describe('resetPassword', () => {
    it('réussit silencieusement en mode offline', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.resetPassword('test@marine.org');
        error = res.error;
      });

      expect(error).toBeUndefined();
    });

    it('appelle supabase.auth.resetPasswordForEmail si disponible', async () => {
      mockSupabase.isSupabaseAvailable.mockReturnValue(true);
      mockSupabase.supabase.auth.resetPasswordForEmail.mockResolvedValue({ error: null });

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.resetPassword('test@marine.org');
      });

      expect(mockSupabase.supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        'test@marine.org',
        expect.objectContaining({ redirectTo: expect.stringContaining('profile') })
      );
    });
  });

  // ─── Login (online) ──────────────────────────────────

  describe('login — mode online', () => {
    beforeEach(() => {
      mockSupabase.isSupabaseAvailable.mockReturnValue(true);
    });

    it('connecte via Supabase avec des credentials valides', async () => {
      mockSupabase.supabase.auth.signInWithPassword.mockResolvedValue({
        data: {
          user: {
            id: 'supabase-456',
            email: 'online@marine.org',
            user_metadata: { name: 'Online User' },
          },
        },
        error: null,
      });

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.login('online@marine.org', 'password');
        error = res.error;
      });

      expect(error).toBeUndefined();
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toBeTruthy();
      expect(result.current.user!.email).toBe('online@marine.org');
      expect(mockSupabase.supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'online@marine.org',
        password: 'password',
      });
    });

    it('retourne une erreur si Supabase échoue et pas de fallback local', async () => {
      mockSupabase.supabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: null },
        error: { message: 'Invalid login credentials' },
      });

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.login('online@marine.org', 'wrong');
        error = res.error;
      });

      expect(error).toBeDefined();
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('REFUSE le login si Supabase échoue, même si un profil local porte le même email (anti auth-bypass)', async () => {
      mockSupabase.supabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: null },
        error: { message: 'Invalid login credentials' },
      });
      localStorage.setItem('mfg_user_profile', JSON.stringify(makeProfile({
        email: 'online@marine.org',
      })));

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.login('online@marine.org', 'wrong');
        error = res.error;
      });

      // Sécurité : un mauvais mot de passe doit échouer, pas d'authentification locale
      expect(error).toBeDefined();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  // ─── Signup (online) ─────────────────────────────────

  describe('signup — mode online', () => {
    beforeEach(() => {
      mockSupabase.isSupabaseAvailable.mockReturnValue(true);
    });

    it('crée un compte via Supabase', async () => {
      mockSupabase.supabase.auth.signUp.mockResolvedValue({
        data: {
          user: {
            id: 'supabase-789',
            email: 'newonline@marine.org',
            user_metadata: { name: 'New Online', role: 'member' },
          },
        },
        error: null,
      });

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.signup('newonline@marine.org', 'password', 'New Online');
        error = res.error;
      });

      expect(error).toBeUndefined();
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toBeTruthy();
      expect(mockSupabase.supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'newonline@marine.org',
        password: 'password',
        options: { data: { name: 'New Online', role: 'member' } },
      });
    });

    it('REFUSE l\'inscription si Supabase échoue (plus de fallback local authentifié)', async () => {
      mockSupabase.supabase.auth.signUp.mockResolvedValue({
        data: { user: null },
        error: { message: 'Email already registered' },
      });

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.loading).toBe(false));

      let error: string | undefined;
      await act(async () => {
        const res = await result.current.signup('fallback@marine.org', 'password', 'Fallback User');
        error = res.error;
      });

      expect(error).toBeDefined();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  // ─── useAuth error ───────────────────────────────────

  describe('useAuth', () => {
    it('lève une erreur si utilisé hors AuthProvider', () => {
      // On supprime console.error pour éviter le bruit dans le test
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => renderHook(() => useAuth())).toThrow('useAuth must be used within an AuthProvider');

      spy.mockRestore();
    });
  });
});
