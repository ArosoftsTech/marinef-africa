import { useEffect, useState, useCallback } from 'react';
import type { HeroBanner } from '../types';
import {
  fetchHeroBannerFromSupabase,
  saveHeroBannerToSupabase,
  getHeroBanner,
  saveHeroBanner,
} from '../lib/db';
import { logger } from '../lib/logger';

/** Cache module partagé entre composants pour une seule requête Supabase */
let cachedBanner: Map<string, HeroBanner> = new Map();

export function useHeroBanner(pageId: string) {
  const [banner, setBanner] = useState<HeroBanner | null>(() => {
    return getHeroBanner(pageId) || null;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const fromDb = await fetchHeroBannerFromSupabase(pageId);
      if (fromDb) {
        cachedBanner.set(pageId, fromDb);
        setBanner(fromDb);
      } else {
        const local = getHeroBanner(pageId);
        if (local) {
          cachedBanner.set(pageId, local);
          setBanner(local);
        } else {
          setBanner(null);
        }
      }
      setError(null);
    } catch (err: any) {
      setError(err?.message || 'Erreur de chargement de la bannière');
      logger.error('[useHeroBanner] Erreur:', err);
    } finally {
      setLoading(false);
    }
  }, [pageId]);

  useEffect(() => {
    refresh();
    const handleDataChange = () => {
      refresh();
    };
    window.addEventListener('mfg_data_changed', handleDataChange);
    return () => {
      window.removeEventListener('mfg_data_changed', handleDataChange);
    };
  }, [pageId, refresh]);

  const save = useCallback(async (newBanner: HeroBanner): Promise<boolean> => {
    try {
      const ok = await saveHeroBannerToSupabase(newBanner);
      if (ok) {
        cachedBanner.set(pageId, newBanner);
        setBanner(newBanner);
        setError(null);
      } else {
        setError('Échec de la sauvegarde dans Supabase.');
      }
      return ok;
    } catch (err: any) {
      setError(err?.message || 'Erreur lors de la sauvegarde.');
      return false;
    }
  }, [pageId]);

  return {
    banner,
    loading,
    error,
    save,
    refresh,
  };
}
