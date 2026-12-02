import { useEffect, useState } from 'react';
import { supabase, isSupabaseAvailable } from '../lib/supabase';
import { mapDbPageLibreToSitePageLibre, type SitePageLibre } from '../lib/db';
import { logger } from '../lib/logger';

// Cache module : une seule requête pour toute l'application, partagée
// entre tous les composants qui consomment usePagesLibres().
let cachedPagesLibres: Map<string, SitePageLibre> | null = null;
let inflight: Promise<Map<string, SitePageLibre>> | null = null;
const listeners = new Set<(s: Map<string, SitePageLibre>) => void>();

/** Toutes les pages statiques actives lues depuis la table `pages_libres`. */
async function fetchPagesLibres(): Promise<Map<string, SitePageLibre>> {
  if (!isSupabaseAvailable()) return new Map();
  try {
    const { data, error } = await supabase
      .from('pages_libres')
      .select('*')
      .eq('actif', true);
    if (error) throw error;
    if (!data || data.length === 0) return new Map();
    const map = new Map<string, SitePageLibre>();
    for (const row of data) {
      const mapped = mapDbPageLibreToSitePageLibre(row);
      map.set(row.page_type, mapped);
    }
    return map;
  } catch (err) {
    logger.error('[usePagesLibres] Supabase fetch failed:', err);
    return new Map();
  }
}

function refreshPagesLibres() {
  inflight = fetchPagesLibres().then(pages => {
    cachedPagesLibres = pages;
    listeners.forEach(listener => listener(pages));
    return pages;
  });
}

/**
 * Pages libres du site (About, Mentions légales, Charte de confidentialité,
 * Contact) lues depuis la table `pages_libres` et rafraîchis quand l'admin
 * sauvegarde. Retourne un Map keyed par `pageType` ; les consommateurs
 * retrouvent l'entrée correspondante.
 */
export function usePagesLibres(): Map<string, SitePageLibre> {
  const [pages, setPages] = useState<Map<string, SitePageLibre>>(cachedPagesLibres || new Map());

  useEffect(() => {
    listeners.add(setPages);
    if (!inflight) refreshPagesLibres();

    const handleDataChange = () => refreshPagesLibres();
    window.addEventListener('mfg_data_changed', handleDataChange);
    return () => {
      listeners.delete(setPages);
      window.removeEventListener('mfg_data_changed', handleDataChange);
    };
  }, []);

  return pages;
}