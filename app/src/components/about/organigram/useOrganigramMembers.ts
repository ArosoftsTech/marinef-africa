import { useCallback, useEffect, useState } from 'react';
import { fetchOrganigramMembersFromApi, getOrganigramMembers } from '../../../lib/db';
import { logger } from '../../../lib/logger';
import type { OrganigramMember } from '../../../types';

export type OrganigramLoadStatus = 'loading' | 'ready' | 'empty' | 'error';

export interface UseOrganigramMembersReturn {
  members: OrganigramMember[];
  status: OrganigramLoadStatus;
  retry: () => Promise<void>;
}

/**
 * Source de vérité de la section publique :
 * cache local immédiat (aucun flash), puis rafraîchissement API silencieux
 * pour refléter les modifications de l'admin sans redéploiement.
 * Écoute aussi l'événement `mfg_data_changed` émis par le tableau de bord.
 */
export function useOrganigramMembers(): UseOrganigramMembersReturn {
  const [members, setMembers] = useState<OrganigramMember[]>(() => getOrganigramMembers());
  const [status, setStatus] = useState<OrganigramLoadStatus>(() =>
    getOrganigramMembers().length > 0 ? 'ready' : 'loading',
  );

  const load = useCallback(async (silent = false) => {
    if (!silent) setStatus('loading');
    try {
      const list = await fetchOrganigramMembersFromApi();
      setMembers(list);
      setStatus(list.length > 0 ? 'ready' : 'empty');
    } catch (error) {
      logger.error('[Organigramme] Chargement des membres impossible :', error);
      // Un cache local existant reste affiché : l'erreur n'est visible
      // que si l'on n'a vraiment rien à montrer.
      if (!silent || getOrganigramMembers().length === 0) setStatus('error');
    }
  }, []);

  const refreshFromCache = useCallback(() => {
    const list = getOrganigramMembers();
    setMembers(list);
    setStatus((previous) => {
      if (list.length > 0) return 'ready';
      return previous === 'error' ? 'error' : 'empty';
    });
  }, []);

  useEffect(() => {
    window.addEventListener('mfg_data_changed', refreshFromCache);
    void load(getOrganigramMembers().length > 0);
    return () => window.removeEventListener('mfg_data_changed', refreshFromCache);
  }, [load, refreshFromCache]);

  const retry = useCallback(() => load(false), [load]);

  return { members, status, retry };
}
