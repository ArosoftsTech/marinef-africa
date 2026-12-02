import React, { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost } from '../../../lib/api';
import { logger } from '../../../lib/logger';

export interface Settings {
  id: string;
  nom_fr: string;
  nom_en: string;
  slogan_fr: string;
  slogan_en: string;
  logo_url?: string;
  telephone_fr: string;
  telephone_en: string;
  email_fr: string;
  email_en: string;
  adresse_fr?: string;
  adresse_en?: string;
  seo_title_fr: string;
  seo_title_en: string;
  seo_description_fr: string;
  seo_description_en: string;
  mode_maintenance: boolean;
  bandeau_actif: boolean;
  bandeau_annonce: string;
}

export function useAdminSettings(showToast: (msg: string, type?: 'success' | 'info' | 'error') => void) {
  const [settings, setSettings] = useState<Settings | null>(null);

  const fetchSettings = useCallback(async () => {
    try {
      const data = await apiGet('/api/data/settings');
      if (Array.isArray(data) && data.length > 0) {
        setSettings(data[0]);
      }
    } catch (err) {
      logger.error('[useAdminSettings] Failed to fetch settings:', err);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  /** Sauvegarde via l'API générique (le formulaire appelle avec l'event) */
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      await apiPost('/api/data/settings', settings);
      window.dispatchEvent(new Event('mfg_data_changed'));
      showToast('Paramètres globaux sauvegardés avec succès !', 'success');
      return true;
    } catch (err) {
      logger.error('[useAdminSettings] Save failed:', err);
      showToast('Erreur lors de la sauvegarde des paramètres.', 'error');
      return false;
    }
  };

  return {
    settings,
    setSettings,
    fetchSettings,
    handleSaveSettings,
  };
}
