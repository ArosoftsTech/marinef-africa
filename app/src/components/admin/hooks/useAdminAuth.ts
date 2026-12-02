import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '../../../lib/supabase';

export interface UseAdminAuthReturn {
  user: any;
  authLoading: boolean;
  isAdmin: boolean;
  roleChecking: boolean;
  adminUsername: string;
  setAdminUsername: (v: string) => void;
  adminPassword: string;
  setAdminPassword: (v: string) => void;
  loginError: string;
  setLoginError: (v: string) => void;
  handleLogin: (e: React.FormEvent) => Promise<void>;
  handleLogout: () => Promise<void>;
  handlePasswordReset: (email: string) => any;
  handleUpdatePassword: (newPassword: string) => any;
  pendingMfaFactorId: string | null;
  pendingMfaChallengeId: string | null;
  mfaCode: string;
  setMfaCode: (v: string) => void;
  handleMfaVerify: (e: React.FormEvent) => Promise<void>;
  cancelMfaChallenge: () => void;
}

export function useAdminAuth(): UseAdminAuthReturn {
  const { user, loading: authLoading } = useAuth();
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isAdmin, setIsAdmin] = useState(!!user);
  const [roleChecking, setRoleChecking] = useState(false);

  useEffect(() => {
    setIsAdmin(!!user);
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: adminUsername.trim(),
        password: adminPassword,
      });
      if (error) throw error;

      if (!data.session && data.user) {
        const factor = data.user.factors?.find(f => f.status === 'verified' && f.factor_type === 'totp')
          || data.user.factors?.find(f => f.status === 'verified');
        if (factor) {
          const { data: challengeData, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: factor.id });
          if (challengeError) throw challengeError;
          setPendingMfaFactorId(factor.id);
          setPendingMfaChallengeId(challengeData.id);
          setLoginError('Authentification a deux facteurs : saisissez le code de votre application.');
          return;
        }
      }

      setIsAdmin(true);
    } catch (err: any) {
      setLoginError(err.message || 'Identifiant ou mot de passe incorrect.');
    }
  };

  const handleLogout = async () => {
    setIsAdmin(false);
    await supabase.auth.signOut();
  };

  const handlePasswordReset = useCallback(async (email: string): Promise<string | null> => {
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return 'Format email invalide.';
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
        redirectTo: `${window.location.origin}${window.location.pathname}`,
      });
      if (error) return error.message;
      return null;
    } catch (err: any) {
      return err?.message || 'Erreur lors de l envoi de l email de reinitialisation.';
    }
  }, []);

  const handleUpdatePassword = useCallback(async (newPassword: string): Promise<string | null> => {
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return 'Le mot de passe doit contenir au moins 8 caracteres.';
    }
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) return error.message;
      return null;
    } catch (err: any) {
      return err?.message || 'Erreur lors du changement de mot de passe.';
    }
  }, []);

  const [pendingMfaFactorId, setPendingMfaFactorId] = useState<string | null>(null);
  const [pendingMfaChallengeId, setPendingMfaChallengeId] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!pendingMfaFactorId || !pendingMfaChallengeId) return;
    const code = mfaCode.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code)) {
      setLoginError('Le code TOTP contient 6 chiffres.');
      return;
    }
    try {
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: pendingMfaFactorId,
        challengeId: pendingMfaChallengeId,
        code,
      });
      if (verifyError) throw verifyError;
      setIsAdmin(true);
    } catch (err: any) {
      setLoginError(err?.message || 'Code de verification invalide.');
    } finally {
      setMfaCode('');
    }
  };

  const cancelMfaChallenge = () => {
    setPendingMfaFactorId(null);
    setPendingMfaChallengeId(null);
    setMfaCode('');
    setLoginError('');
  };

  return {
    user, authLoading,
    isAdmin, roleChecking,
    adminUsername, setAdminUsername,
    adminPassword, setAdminPassword,
    loginError, setLoginError,
    handleLogin, handleLogout,
    handlePasswordReset, handleUpdatePassword,
    pendingMfaFactorId, pendingMfaChallengeId,
    mfaCode, setMfaCode,
    handleMfaVerify, cancelMfaChallenge,
  };
}
