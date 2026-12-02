import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../lib/supabase';
import { logger } from '../../../lib/logger';

export interface MfaFactor {
  id: string;
  friendly_name?: string;
  factor_type: string;
  status: 'unverified' | 'verified';
  created_at?: string;
}

export function useAdminSecurity(
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  handleUpdatePassword: (newPassword: string) => Promise<string | null>,
) {
  // ─── Changement de mot de passe ──
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('Les deux mots de passe ne correspondent pas.', 'error');
      return;
    }
    const error = await handleUpdatePassword(newPassword);
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast('Mot de passe mis à jour avec succès !', 'success');
    setNewPassword('');
    setConfirmPassword('');
    return true;
  };

  // ─── MFA (TOTP) ──
  const [mfaFactors, setMfaFactors] = useState<MfaFactor[]>([]);
  const [mfaLoading, setMfaLoading] = useState(false);
  const [mfaEnrolling, setMfaEnrolling] = useState(false);
  const [mfaQrCode, setMfaQrCode] = useState<string | null>(null);
  const [mfaSecret, setMfaSecret] = useState<string | null>(null);
  const [mfaEnrollFactorId, setMfaEnrollFactorId] = useState<string | null>(null);
  const [mfaEnrollChallengeId, setMfaEnrollChallengeId] = useState<string | null>(null);
  const [mfaVerifyCode, setMfaVerifyCode] = useState('');

  const fetchMfaFactors = useCallback(async () => {
    setMfaLoading(true);
    try {
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) throw error;
      setMfaFactors((data?.all as MfaFactor[]) || []);
    } catch (err) {
      logger.error('[useAdminSecurity] Failed to list MFA factors:', err);
    } finally {
      setMfaLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMfaFactors();
  }, [fetchMfaFactors]);

  /** Démarre l'enrôlement TOTP : génère le QR code + secret */
  const startMfaEnroll = async () => {
    setMfaEnrolling(true);
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Console Admin Marine Foundation',
      });
      if (error) throw error;
      setMfaEnrollFactorId(data.id);
      setMfaQrCode(data.totp?.qr_code || null);
      setMfaSecret(data.totp?.secret || null);
      // Créer immédiatement le défi de vérification
      const { data: challengeData, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: data.id });
      if (challengeError) throw challengeError;
      setMfaEnrollChallengeId(challengeData.id);
    } catch (err: unknown) {
      logger.error('[useAdminSecurity] MFA enroll failed:', err);
      const msg = err instanceof Error ? err.message : 'Erreur lors de l\'activation de la 2FA.';
      showToast(msg, 'error');
      cancelMfaEnroll();
    } finally {
      setMfaEnrolling(false);
    }
  };

  const cancelMfaEnroll = () => {
    setMfaQrCode(null);
    setMfaSecret(null);
    setMfaEnrollFactorId(null);
    setMfaEnrollChallengeId(null);
    setMfaVerifyCode('');
  };

  /** Vérifie le code TOTP et active le facteur */
  const confirmMfaEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaEnrollFactorId || !mfaEnrollChallengeId) return;
    const code = mfaVerifyCode.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code)) {
      showToast('Le code TOTP contient 6 chiffres.', 'error');
      return;
    }
    try {
      const { error } = await supabase.auth.mfa.verify({
        factorId: mfaEnrollFactorId,
        challengeId: mfaEnrollChallengeId,
        code,
      });
      if (error) throw error;
      showToast('Authentification à deux facteurs activée !', 'success');
      cancelMfaEnroll();
      fetchMfaFactors();
      return true;
    } catch (err: unknown) {
      logger.error('[useAdminSecurity] MFA verify failed:', err);
      const msg = err instanceof Error ? err.message : 'Code invalide.';
      showToast(msg, 'error');
      return false;
    }
  };

  /** Désactive un facteur MFA (avec confirmation) */
  const handleUnenrollMfa = (factor: MfaFactor) => {
    triggerConfirm(
      'Désactiver la 2FA',
      'Votre compte ne sera plus protégé par l\'authentification à deux facteurs. Confirmez-vous la désactivation ?',
      async () => {
        try {
          const { error } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
          if (error) throw error;
          showToast('2FA désactivée.', 'success');
          fetchMfaFactors();
        } catch (err: unknown) {
          logger.error('[useAdminSecurity] MFA unenroll failed:', err);
          const msg = err instanceof Error ? err.message : 'Erreur lors de la désactivation.';
          showToast(msg, 'error');
        }
      },
    );
  };

  return {
    // Mot de passe
    newPassword, setNewPassword,
    confirmPassword, setConfirmPassword,
    handleChangePassword,
    // MFA
    mfaFactors,
    mfaLoading,
    mfaEnrolling,
    mfaQrCode,
    mfaSecret,
    mfaVerifyCode, setMfaVerifyCode,
    startMfaEnroll,
    cancelMfaEnroll,
    confirmMfaEnroll,
    handleUnenrollMfa,
  };
}
