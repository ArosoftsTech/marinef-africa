import { useEffect, useState } from 'react';
import { supabase, isSupabaseAvailable } from '../lib/supabase';
import { mapDbSettingsToSiteSettings, type SiteSettings } from '../lib/db';
import { logger } from '../lib/logger';

// Cache module : une seule requête pour toute l'application, partagée
// entre tous les composants qui consomment useSiteSettings().
let cachedSettings: SiteSettings | null = null;
let inflight: Promise<SiteSettings | null> | null = null;
const listeners = new Set<(s: SiteSettings | null) => void>();

/** Ligne unique de la table `settings` (RLS : lecture publique). */
async function fetchSettings(): Promise<SiteSettings | null> {
  if (!isSupabaseAvailable()) return null;
  try {
    const { data, error } = await supabase.from('settings').select('*').limit(1);
    if (error) throw error;
    if (!data || data.length === 0) return null;
    return mapDbSettingsToSiteSettings(data[0]);
  } catch (err) {
    logger.error('[useSiteSettings] Supabase fetch failed:', err);
    return null;
  }
}

function refreshSettings() {
  inflight = fetchSettings().then(settings => {
    cachedSettings = settings;
    listeners.forEach(listener => listener(settings));
    return settings;
  });
}

/**
 * Réglages du site (nom, slogan, SEO, contact…) lus depuis la table
 * `settings` et rafraîchis quand l'admin sauvegarde. Retourne null tant
 * que la base n'a pas répondu — les consommateurs retombent alors sur
 * leurs valeurs par défaut actuelles.
 */
export function useSiteSettings(): SiteSettings | null {
  const [settings, setSettings] = useState<SiteSettings | null>(cachedSettings);

  useEffect(() => {
    listeners.add(setSettings);
    if (!inflight) refreshSettings();

    const handleDataChange = () => refreshSettings();
    window.addEventListener('mfg_data_changed', handleDataChange);
    return () => {
      listeners.delete(setSettings);
      window.removeEventListener('mfg_data_changed', handleDataChange);
    };
  }, []);

  return settings;
}
