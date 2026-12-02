import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { supabase, isSupabaseAvailable } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

// ─── Types ────────────────────────────────────────────

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'member' | 'donor' | 'volunteer' | 'partner';
  avatar?: string;
  phone?: string;
  country?: string;
  bio?: string;
  createdAt: string;
  metadata?: Record<string, any>;
  title?: string;
  isVIP?: boolean;
  personalPhone?: string;
  address?: string;
  memberId?: string;
  validUntil?: string;
  nationality?: string;
  registryReference?: string;
  competencies?: string[];
  certifications?: string[];
  logs?: { id: string; title: string; date: string; ref: string; type: 'renewal' | 'update' }[];
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  diplomatMenuVisible: boolean;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ error?: string }>;
  signup: (email: string, password: string, name: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<{ error?: string }>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  setDiplomatMenuVisible: (visible: boolean) => void;
}

const STORAGE_PROFILE_KEY = 'mfg_user_profile';
const STORAGE_SESSION_KEY = 'mfg_auth_session';
const STORAGE_DIPLOMAT_VISIBLE_KEY = 'mfg_diplomat_visible';

// ─── Helpers ──────────────────────────────────────────

export function ensureDiplomaticDefaults(profile: UserProfile): UserProfile {
  return {
    ...profile,
    title: profile.title || 'Membre',
    isVIP: profile.isVIP !== undefined ? profile.isVIP : profile.role === 'partner',
    personalPhone: profile.personalPhone || profile.phone || '',
    address: profile.address || '',
    memberId: profile.memberId || `AF ${profile.id.replace('local-', '').slice(-8)}`,
    validUntil: profile.validUntil || '31 / 12 / 2031',
    nationality: profile.nationality || profile.country || '',
    registryReference: profile.registryReference || '',
    competencies: profile.competencies || [],
    certifications: profile.certifications || [],
    logs: profile.logs || []
  };
}

function getLocalProfile(): UserProfile | null {
  try {
    const profileStr = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (!profileStr) return null;
    const profile = JSON.parse(profileStr);
    return profile ? ensureDiplomaticDefaults(profile) : null;
  } catch { return null; }
}

// Charge le profil depuis Supabase members et le fusionne avec le localStorage
async function loadProfileFromSupabase(userId: string, email: string): Promise<UserProfile | null> {
  if (!isSupabaseAvailable()) return null;
  try {
    const { data, error } = await supabase
      .from('members')
      .select('*')
      .or(`auth_user_id.eq.${userId},email.eq.${email}`)
      .maybeSingle();
    if (error || !data) return null;
    const meta = (data.role_metadata as Record<string, any>) || {};
    // Mapper colonnes snake_case → camelCase UserProfile
    const dbProfile: Partial<UserProfile> = {
      id: data.auth_user_id || userId,
      email: data.email || email,
      name: `${data.first_name} ${data.last_name}`.trim(),
      role: (data.role === 'direction' || data.role === 'president') ? 'partner' : 'member',
      avatar: data.photo_url || undefined,
      phone: data.phone || undefined,
      country: data.country || undefined,
      title: meta.titre_diplomatique || meta.poste || undefined,
      personalPhone: data.phone || undefined,
      memberId: data.member_card_number || undefined,
      validUntil: data.card_expires_at ? new Date(data.card_expires_at).toLocaleDateString('fr-FR') : undefined,
      createdAt: data.created_at || new Date().toISOString(),
    };
    // Fusionner avec le localStorage pour ne pas perdre les champs locaux non présents en DB
    const local = getLocalProfile();
    const merged = ensureDiplomaticDefaults({ ...(local || {}), ...dbProfile } as UserProfile);
    saveLocalProfile(merged);
    return merged;
  } catch {
    return null;
  }
}

function saveLocalProfile(profile: UserProfile) {
  try { localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile)); } catch {}
}

function clearLocalSession() {
  try {
    localStorage.removeItem(STORAGE_PROFILE_KEY);
    localStorage.removeItem(STORAGE_SESSION_KEY);
    localStorage.removeItem(STORAGE_DIPLOMAT_VISIBLE_KEY);
  } catch {}
}

// ─── Context ──────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const localProfile = getLocalProfile();
    // ⚠️ SÉCURITÉ : en mode ONLINE (Supabase configuré), un profil localStorage
    // ne suffit PAS à authentifier — seule une session Supabase valide compte.
    // Le profil local est uniquement un cache d'affichage hors-ligne.
    const locallyAuthenticated = !isSupabaseAvailable() && !!localProfile;
    return {
      user: null,
      profile: localProfile,
      loading: true,
      isAuthenticated: locallyAuthenticated,
      diplomatMenuVisible: (() => { try { return localStorage.getItem(STORAGE_DIPLOMAT_VISIBLE_KEY) === 'true'; } catch { return false; } })(),
    };
  });

  const setDiplomatMenuVisible = useCallback((visible: boolean) => {
    setState(prev => ({ ...prev, diplomatMenuVisible: visible }));
    try { localStorage.setItem(STORAGE_DIPLOMAT_VISIBLE_KEY, JSON.stringify(visible)); } catch {}
  }, []);

  // Initialize: check Supabase session or localStorage
  useEffect(() => {
    if (!isSupabaseAvailable()) {
      // Offline mode — rely on localStorage
      const profile = getLocalProfile();
      const storedDiplomat = (() => { try { return localStorage.getItem(STORAGE_DIPLOMAT_VISIBLE_KEY) === 'true'; } catch { return false; } })();
      setState({
        user: null,
        profile,
        loading: false,
        isAuthenticated: !!profile,
        diplomatMenuVisible: !!profile && storedDiplomat,
      });
      return;
    }

    // Check Supabase session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const storedDiplomat = (() => { try { return localStorage.getItem(STORAGE_DIPLOMAT_VISIBLE_KEY) === 'true'; } catch { return false; } })();
      if (session?.user) {
        // Charger depuis Supabase member_profiles en priorité, fallback localStorage
        const dbProfile = await loadProfileFromSupabase(session.user.id, session.user.email || '');
        const profile = dbProfile || getLocalProfile();
        setState({
          user: session.user,
          profile: profile ? { ...profile, email: session.user.email || profile.email } : null,
          loading: false,
          isAuthenticated: true,
          diplomatMenuVisible: storedDiplomat,
        });
      } else {
        // Pas de session Supabase → NON authentifié (le profil localStorage
        // est un simple cache d'affichage, pas une preuve d'identité en ligne).
        const profile = getLocalProfile();
        setState({
          user: null,
          profile: isSupabaseAvailable() ? null : profile,
          loading: false,
          isAuthenticated: false,
          diplomatMenuVisible: false,
        });
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        // Charger depuis Supabase member_profiles, fallback localStorage
        const dbProfile = await loadProfileFromSupabase(session.user.id, session.user.email || '');
        const profile = dbProfile || getLocalProfile();
        setState({
          user: session.user,
          profile: profile ? { ...profile, email: session.user.email || profile.email } : null,
          loading: false,
          isAuthenticated: true,
          diplomatMenuVisible: true,
        });
        try { localStorage.setItem(STORAGE_DIPLOMAT_VISIBLE_KEY, 'true'); } catch {}
      } else if (event === 'SIGNED_OUT') {
        clearLocalSession();
        setState({ user: null, profile: null, loading: false, isAuthenticated: false, diplomatMenuVisible: false });
        try { localStorage.removeItem(STORAGE_DIPLOMAT_VISIBLE_KEY); } catch {}
      }
    });

    return () => { subscription.unsubscribe(); };
  }, []);

  // ─── Login ──────────────────────────────────────────
  const login = useCallback(async (email: string, password: string): Promise<{ error?: string }> => {
    try {
      if (isSupabaseAvailable()) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          // ⚠️ SÉCURITÉ : plus de fallback localStorage ici.
          // Se connecter avec un mauvais mot de passe ne doit JAMAIS réussir :
          // le fallback local sans vérification permettait d'usurper n'importe
          // quel compte dont l'email figurait dans le localStorage (auth bypass).
          return { error: error.message };
        }
        if (data.user) {
          // Charger depuis Supabase member_profiles, fallback localStorage
          const dbProfile = await loadProfileFromSupabase(data.user.id, data.user.email || email);
          const profile = dbProfile || getLocalProfile();
          setState({
            user: data.user,
            profile: profile ? { ...profile, email: data.user.email || profile.email } : ensureDiplomaticDefaults({
              id: data.user.id,
              email: data.user.email || email,
              name: data.user.user_metadata?.name || email.split('@')[0],
              role: 'member',
              createdAt: new Date().toISOString(),
            }),
            loading: false,
            isAuthenticated: true,
            diplomatMenuVisible: true,
          });
        }
      } else {
        // Offline mode (Supabase non configuré) : mode démo hors-ligne uniquement.
        // NOTE : aucun mot de passe n'est stocké localement — ce mode est purement
        // démonstratif et ne doit pas être utilisé en production (RLS + API protègent
        // les écritures réelles).
        const profile = getLocalProfile();
        if (!profile) {
          return { error: 'Aucun compte trouvé. Veuillez créer un compte.' };
        }
        if (profile.email !== email) {
          return { error: 'Email ou mot de passe incorrect.' };
        }
        setState(prev => ({ ...prev, profile, isAuthenticated: true, diplomatMenuVisible: true }));
      }
      try { localStorage.setItem(STORAGE_DIPLOMAT_VISIBLE_KEY, 'true'); } catch {}
      return {};
    } catch (err: any) {
      return { error: err?.message || 'Erreur de connexion.' };
    }
  }, []);

  // ─── Signup ─────────────────────────────────────────
  const signup = useCallback(async (email: string, password: string, name: string): Promise<{ error?: string }> => {
    try {
      const newProfile: UserProfile = ensureDiplomaticDefaults({
        id: `local-${Date.now()}`,
        email,
        name,
        role: 'member',
        createdAt: new Date().toISOString(),
      });

      if (isSupabaseAvailable()) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name, role: 'member' } },
        });
        if (error) {
          // ⚠️ SÉCURITÉ : plus de fallback local en mode online.
          // Une inscription échouée ne doit pas créer un compte local
          // "authentifié" sans session Supabase valide (même principe
          // que le login — pas d'authentification sans vérification serveur).
          return { error: error.message };
        }
        if (data.user) {
          newProfile.id = data.user.id;
          saveLocalProfile(newProfile);
          // Persister le nouveau profil dans Supabase member_profiles
          try {
            await supabase.from('member_profiles').upsert({
              user_id: newProfile.id,
              name: newProfile.name,
              email: newProfile.email,
              role: newProfile.role,
              title: newProfile.title || null,
              is_vip: newProfile.isVIP || false,
              personal_phone: newProfile.personalPhone || null,
              address: newProfile.address || null,
              nationality: newProfile.nationality || null,
              registry_reference: newProfile.registryReference || null,
              member_id: newProfile.memberId || null,
              valid_until: newProfile.validUntil || null,
              competencies: newProfile.competencies || [],
              certifications: newProfile.certifications || [],
              logs: newProfile.logs || [],
              updated_at: new Date().toISOString(),
            }, { onConflict: 'user_id' });
          } catch {}
          setState({
            user: data.user,
            profile: newProfile,
            loading: false,
            isAuthenticated: true,
            diplomatMenuVisible: true,
          });
        }
      } else {
        // Offline mode: save locally
        if (getLocalProfile()?.email === email) {
          return { error: 'Un compte avec cet email existe déjà.' };
        }
        saveLocalProfile(newProfile);
        setState({ user: null, profile: newProfile, loading: false, isAuthenticated: true, diplomatMenuVisible: true });
      }
      try { localStorage.setItem(STORAGE_DIPLOMAT_VISIBLE_KEY, 'true'); } catch {}
      return {};
    } catch (err: any) {
      return { error: err?.message || "Erreur lors de l'inscription." };
    }
  }, []);

  // ─── Logout ─────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      if (isSupabaseAvailable()) {
        await supabase.auth.signOut();
      }
    } catch {}
    clearLocalSession();
    setState({ user: null, profile: null, loading: false, isAuthenticated: false, diplomatMenuVisible: false });
  }, []);

  // ─── Update Profile ─────────────────────────────────
  const updateProfile = useCallback(async (data: Partial<UserProfile>): Promise<{ error?: string }> => {
    const currentProfile = state.profile;

    // ⚠️ SÉCURITÉ : pas de fabrication de profil anonyme — cohérent avec la posture
    // du provider (un profil local n'est pas une preuve d'identité en ligne).
    if (!currentProfile) {
      return { error: 'Aucun profil connecté. Impossible de mettre à jour les données.' };
    }

    const updated: UserProfile = { ...currentProfile, ...data };
    saveLocalProfile(updated);
    setState(prev => ({ ...prev, profile: updated }));

    // Persister vers Supabase members si disponible
    if (isSupabaseAvailable()) {
      try {
        const nameParts = (updated.name || '').trim().split(' ');
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || firstName;

        const dbRecord = {
          first_name: firstName,
          last_name: lastName,
          email: updated.email,
          phone: updated.phone || updated.personalPhone || null,
          photo_url: updated.avatar || null,
          country: updated.country || null,
          updated_at: new Date().toISOString(),
        };

        if (state.user?.id) {
          const { error } = await supabase
            .from('members')
            .update(dbRecord)
            .eq('auth_user_id', state.user.id);

          if (error) {
            console.warn('[AuthContext] Failed to update Supabase members:', error.message);
          }
        }
      } catch (err) {
        console.warn('[AuthContext] Error updating Supabase members:', err);
      }
    }

    return {};
  }, [state.profile, state.user]);

  // ─── Reset Password ─────────────────────────────────
  const resetPassword = useCallback(async (email: string): Promise<{ error?: string }> => {
    if (isSupabaseAvailable()) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/#profile`,
      });
      if (error) return { error: error.message };
    }
    // In offline mode, just acknowledge
    return {};
  }, []);

  return (
    <AuthContext.Provider value={{
      ...state,
      login,
      signup,
      logout,
      updateProfile,
      resetPassword,
      setDiplomatMenuVisible,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
