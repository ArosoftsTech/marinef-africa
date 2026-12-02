/**
 * useMemberPermissions
 * ─────────────────────────────────────────────────────────────
 * Hook React qui récupère les permissions du rôle d'un membre
 * depuis la table `role_permissions` de Supabase.
 *
 * Fonctionnalités :
 *  - Chargement des permissions depuis Supabase selon le rôle
 *  - Cache local (sessionStorage) pour éviter les requêtes répétées
 *  - Fallback statique hors ligne (menu minimal garanti)
 *  - Helper `can(action)` pour tester un droit précis
 *  - Dashboard menu prêt à l'emploi selon le rôle
 *
 * Usage :
 *   const { permissions, dashboardMenu, can, isLoading } = useMemberPermissions('enqueteur');
 *   if (can('can_validate_reports')) { ... }
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseAvailable } from '../lib/supabase';
import type {
  MemberRole,
  DbRolePermission,
  DashboardMenuItem,
} from '../lib/supabase';

// ─── Types exportés ────────────────────────────────────────────

export type PermissionKey =
  | 'can_view_directory'
  | 'can_edit_members'
  | 'can_validate_reports'
  | 'can_access_dashboard'
  | 'can_moderate_content';

export interface MemberPermissionsResult {
  /** Permissions complètes de la base de données (null si non chargé) */
  permissions: DbRolePermission | null;
  /** Menu du dashboard adapté au rôle */
  dashboardMenu: DashboardMenuItem[];
  /** Vrai si les permissions sont en cours de chargement */
  isLoading: boolean;
  /** Erreur éventuelle */
  error: string | null;
  /** Helper : teste si une permission spécifique est accordée */
  can: (action: PermissionKey) => boolean;
  /** Vrai si le membre peut accéder à la zone admin (direction/president) */
  isAdmin: boolean;
}

// ─── Fallback statique (utilisé hors ligne ou si Supabase indisponible) ──

/** Menu minimal garanti pour tous les rôles (en cas de panne Supabase) */
const FALLBACK_MENU: Record<MemberRole, DashboardMenuItem[]> = {
  diplomate: [
    { key: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { key: 'missions', label: 'Missions diplomatiques', icon: 'public' },
    { key: 'carte', label: 'Ma carte', icon: 'badge' },
  ],
  representant_regional: [
    { key: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { key: 'region', label: 'Ma région', icon: 'location_on' },
    { key: 'rapports', label: 'Rapports', icon: 'description' },
    { key: 'carte', label: 'Ma carte', icon: 'badge' },
  ],
  agent_terrain: [
    { key: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { key: 'missions', label: 'Mes missions', icon: 'task' },
    { key: 'rapports', label: 'Mes rapports', icon: 'description' },
    { key: 'carte', label: 'Ma carte', icon: 'badge' },
  ],
  direction: [
    { key: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { key: 'membres', label: 'Membres', icon: 'group' },
    { key: 'rapports', label: 'Rapports', icon: 'description' },
    { key: 'carte', label: 'Cartes Membres', icon: 'badge' },
    { key: 'missions', label: 'Missions', icon: 'task' },
    { key: 'moderation', label: 'Modération', icon: 'shield' },
    { key: 'parametres', label: 'Paramètres', icon: 'settings' },
  ],
  enqueteur: [
    { key: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { key: 'rapports', label: 'Rapports de terrain', icon: 'description' },
    { key: 'enquetes', label: 'Enquêtes', icon: 'search' },
    { key: 'carte', label: 'Ma carte', icon: 'badge' },
  ],
  membre_ong: [
    { key: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { key: 'projets', label: 'Projets', icon: 'folder_open' },
    { key: 'carte', label: 'Ma carte', icon: 'badge' },
  ],
  moderateur: [
    { key: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { key: 'moderation', label: 'Modération', icon: 'shield' },
    { key: 'contenu', label: 'Contenu', icon: 'article' },
    { key: 'signalements', label: 'Signalements', icon: 'flag' },
  ],
  cooperative: [
    { key: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { key: 'cooperative', label: 'Ma coopérative', icon: 'groups' },
    { key: 'finances', label: 'Finances', icon: 'account_balance' },
    { key: 'carte', label: 'Ma carte', icon: 'badge' },
  ],
  president: [
    { key: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { key: 'membres', label: 'Membres', icon: 'group' },
    { key: 'rapports', label: 'Rapports', icon: 'description' },
    { key: 'carte', label: 'Cartes Membres', icon: 'badge' },
    { key: 'missions', label: 'Missions', icon: 'task' },
    { key: 'moderation', label: 'Modération', icon: 'shield' },
    { key: 'finances', label: 'Finances', icon: 'account_balance' },
    { key: 'parametres', label: 'Paramètres', icon: 'settings' },
  ],
  benevole: [
    { key: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { key: 'missions', label: 'Mes missions', icon: 'volunteer_activism' },
    { key: 'carte', label: 'Ma carte', icon: 'badge' },
  ],
};

/** Permissions par défaut (accès minimal) utilisées si hors ligne */
const FALLBACK_PERMISSIONS: Record<MemberRole, Omit<DbRolePermission, 'dashboard_menu'>> = {
  diplomate:             { role: 'diplomate',             can_view_directory: true,  can_edit_members: false, can_validate_reports: false, can_access_dashboard: true,  can_moderate_content: false },
  representant_regional: { role: 'representant_regional', can_view_directory: true,  can_edit_members: false, can_validate_reports: false, can_access_dashboard: true,  can_moderate_content: false },
  agent_terrain:         { role: 'agent_terrain',         can_view_directory: true,  can_edit_members: false, can_validate_reports: false, can_access_dashboard: true,  can_moderate_content: false },
  direction:             { role: 'direction',             can_view_directory: true,  can_edit_members: true,  can_validate_reports: true,  can_access_dashboard: true,  can_moderate_content: false },
  enqueteur:             { role: 'enqueteur',             can_view_directory: true,  can_edit_members: false, can_validate_reports: true,  can_access_dashboard: true,  can_moderate_content: false },
  membre_ong:            { role: 'membre_ong',            can_view_directory: true,  can_edit_members: false, can_validate_reports: false, can_access_dashboard: true,  can_moderate_content: false },
  moderateur:            { role: 'moderateur',            can_view_directory: true,  can_edit_members: false, can_validate_reports: false, can_access_dashboard: true,  can_moderate_content: true  },
  cooperative:           { role: 'cooperative',           can_view_directory: true,  can_edit_members: false, can_validate_reports: false, can_access_dashboard: true,  can_moderate_content: false },
  president:             { role: 'president',             can_view_directory: true,  can_edit_members: true,  can_validate_reports: true,  can_access_dashboard: true,  can_moderate_content: true  },
  benevole:              { role: 'benevole',              can_view_directory: true,  can_edit_members: false, can_validate_reports: false, can_access_dashboard: true,  can_moderate_content: false },
};

// ─── Clé de cache sessionStorage ──────────────────────────────
const CACHE_KEY = (role: MemberRole) => `mfg_perms_${role}`;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/** Rôles considérés comme administrateurs (accès total) */
const ADMIN_ROLES: MemberRole[] = ['direction', 'president'];

// ─── Hook principal ────────────────────────────────────────────

export function useMemberPermissions(role: MemberRole | null): MemberPermissionsResult {
  const [permissions, setPermissions] = useState<DbRolePermission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPermissions = useCallback(async (memberRole: MemberRole) => {
    setIsLoading(true);
    setError(null);

    // 1. Vérifier le cache sessionStorage
    try {
      const cached = sessionStorage.getItem(CACHE_KEY(memberRole));
      if (cached) {
        const { data, timestamp } = JSON.parse(cached) as {
          data: DbRolePermission;
          timestamp: number;
        };
        if (Date.now() - timestamp < CACHE_TTL_MS) {
          setPermissions(data);
          setIsLoading(false);
          return;
        }
      }
    } catch {
      // Ignorer les erreurs de sessionStorage
    }

    // 2. Requête Supabase
    if (isSupabaseAvailable()) {
      try {
        const { data, error: sbError } = await supabase
          .from('role_permissions')
          .select('*')
          .eq('role', memberRole)
          .single();

        if (!sbError && data) {
          // Mettre en cache
          try {
            sessionStorage.setItem(CACHE_KEY(memberRole), JSON.stringify({
              data,
              timestamp: Date.now(),
            }));
          } catch {
            // sessionStorage peut être bloqué (mode privé strict)
          }

          setPermissions(data as DbRolePermission);
          setIsLoading(false);
          return;
        }
      } catch (fetchErr) {
        console.warn('[useMemberPermissions] Supabase non disponible, utilisation du fallback :', fetchErr);
        setError('Connexion Supabase indisponible — permissions statiques appliquées.');
      }
    }

    // 3. Fallback statique si Supabase indisponible
    const fallback: DbRolePermission = {
      ...FALLBACK_PERMISSIONS[memberRole],
      dashboard_menu: FALLBACK_MENU[memberRole],
    };
    setPermissions(fallback);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!role) {
      // Aucun rôle : permissions vides
      setPermissions(null);
      setIsLoading(false);
      return;
    }
    loadPermissions(role);
  }, [role, loadPermissions]);

  /** Teste si une permission spécifique est accordée */
  const can = useCallback(
    (action: PermissionKey): boolean => {
      if (!permissions) return false;
      return permissions[action] === true;
    },
    [permissions]
  );

  /** Menu du dashboard — utilise le fallback si Supabase n'a pas chargé */
  const dashboardMenu: DashboardMenuItem[] = permissions?.dashboard_menu
    ?? (role ? FALLBACK_MENU[role] : []);

  /** Vrai si le membre a accès admin complet */
  const isAdmin = role ? ADMIN_ROLES.includes(role) : false;

  return {
    permissions,
    dashboardMenu,
    isLoading,
    error,
    can,
    isAdmin,
  };
}
