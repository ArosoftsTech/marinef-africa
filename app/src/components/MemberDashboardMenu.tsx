/**
 * MemberDashboardMenu
 * ─────────────────────────────────────────────────────────────
 * Menu de navigation latéral du dashboard, adaptatif selon le rôle du membre.
 *
 * Affiche uniquement les entrées de menu autorisées par la table `role_permissions`.
 * Chaque rôle a un menu différent :
 *   - benevole      → Tableau de bord, Mes missions, Ma carte
 *   - enqueteur     → Tableau de bord, Rapports de terrain, Enquêtes, Ma carte
 *   - moderateur    → Tableau de bord, Modération, Contenu, Signalements
 *   - direction/president → Accès complet à toutes les sections
 */

import { motion } from 'motion/react';
import MaterialIcon from '../icons/MaterialIcon';
import { useMemberPermissions } from '../hooks/useMemberPermissions';
import type { MemberRole } from '../lib/supabase';
import { MEMBER_ROLE_LABELS } from '../lib/supabase';

// ─── Props ─────────────────────────────────────────────────────

interface MemberDashboardMenuProps {
  /** Rôle du membre connecté */
  role: MemberRole | null;
  /** Clé de la section actuellement active */
  activeKey: string;
  /** Callback lors du changement de section */
  onNavigate: (key: string) => void;
  /** Nom du membre (affiché en haut du menu) */
  memberName?: string;
  /** Photo du membre */
  memberPhoto?: string;
  /** Mode sombre ou clair */
  themeMode?: 'dark' | 'light';
  /** Classe CSS additionnelle sur le conteneur */
  className?: string;
}

// ─── Configuration des couleurs par rôle ──────────────────────

const ROLE_COLOR: Record<MemberRole, string> = {
  diplomate:              '#4F8EF7',
  representant_regional:  '#10B981',
  agent_terrain:          '#F59E0B',
  direction:              '#C9A84C',
  enqueteur:              '#8B5CF6',
  membre_ong:             '#06B6D4',
  moderateur:             '#EF4444',
  cooperative:            '#84CC16',
  president:              '#C9A84C',
  benevole:               '#F97316',
};

// ─── Composant ─────────────────────────────────────────────────

export default function MemberDashboardMenu({
  role,
  activeKey,
  onNavigate,
  memberName,
  memberPhoto,
  themeMode = 'dark',
  className = '',
}: MemberDashboardMenuProps) {
  const { dashboardMenu, isLoading, isAdmin } = useMemberPermissions(role);

  const isDark = themeMode === 'dark';
  const accentColor = role ? ROLE_COLOR[role] : '#C9A84C';
  const roleLabel = role ? MEMBER_ROLE_LABELS[role] : 'Membre';

  // ─── Loading skeleton ────────────────────────────────────────
  if (isLoading) {
    return (
      <div
        className={`flex flex-col gap-1 p-3 ${className}`}
        role="navigation"
        aria-label="Menu du dashboard en chargement"
      >
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`h-10 rounded-xl animate-pulse ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}
            style={{ animationDelay: `${i * 75}ms` }}
          />
        ))}
      </div>
    );
  }

  return (
    <nav
      className={`flex flex-col h-full ${className}`}
      role="navigation"
      aria-label="Menu principal du dashboard"
    >
      {/* ─── Identité du membre ─── */}
      {(memberName || memberPhoto) && (
        <div
          className={`flex items-center gap-3 p-4 mb-4 rounded-2xl border ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white border-gray-100 shadow-sm'
          }`}
        >
          {/* Avatar */}
          <div
            className="w-10 h-10 rounded-full border-2 shrink-0 overflow-hidden flex items-center justify-center font-bold text-sm"
            style={{ borderColor: accentColor + '80', background: accentColor + '20', color: accentColor }}
          >
            {memberPhoto ? (
              <img src={memberPhoto} alt={memberName} className="w-full h-full object-cover" />
            ) : (
              (memberName?.charAt(0).toUpperCase() || '?')
            )}
          </div>

          {/* Nom + rôle */}
          <div className="min-w-0">
            <p className={`text-xs font-bold truncate ${isDark ? 'text-white' : 'text-[#0D2B45]'}`}>
              {memberName || 'Membre'}
            </p>
            <p
              className="text-[9px] font-mono uppercase tracking-wider truncate"
              style={{ color: accentColor }}
            >
              {roleLabel}
            </p>
          </div>

          {/* Badge admin */}
          {isAdmin && (
            <div
              className="ml-auto shrink-0 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase"
              style={{ background: accentColor + '20', color: accentColor }}
            >
              ADMIN
            </div>
          )}
        </div>
      )}

      {/* ─── Items du menu ─── */}
      <div className="flex flex-col gap-1 flex-1">
        {dashboardMenu.map((item, index) => {
          const isActive = activeKey === item.key;

          return (
            <motion.button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.04 }}
              aria-current={isActive ? 'page' : undefined}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left
                transition-all duration-200 cursor-pointer group
                ${isActive
                  ? isDark
                    ? 'text-white'
                    : 'text-white'
                  : isDark
                    ? 'text-gray-400 hover:text-white hover:bg-white/5'
                    : 'text-gray-500 hover:text-[#0D2B45] hover:bg-gray-50'
                }
              `}
              style={isActive ? { background: accentColor + '25', color: isDark ? '#fff' : '#0D2B45' } : {}}
            >
              {/* Indicateur actif (barre gauche) */}
              <div
                className="w-0.5 h-4 rounded-full shrink-0 transition-all duration-200"
                style={{
                  background: isActive ? accentColor : 'transparent',
                  opacity: isActive ? 1 : 0,
                }}
              />

              {/* Icône */}
              <MaterialIcon
                icon={item.icon}
                className={`text-[18px] shrink-0 transition-colors duration-200`}
                style={{ color: isActive ? accentColor : 'inherit' }}
              />

              {/* Label */}
              <span className="text-[11px] font-mono font-bold tracking-wide truncate">
                {item.label}
              </span>

              {/* Chevron pour les actifs */}
              {isActive && (
                <MaterialIcon
                  icon="chevron_right"
                  className="ml-auto text-[14px] shrink-0"
                  style={{ color: accentColor }}
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* ─── Footer avec rôle badge ─── */}
      <div
        className={`mt-4 pt-4 border-t ${isDark ? 'border-white/10' : 'border-gray-100'}`}
      >
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{ background: accentColor + '10' }}
        >
          <div
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: accentColor }}
          />
          <p
            className="text-[9px] font-mono uppercase tracking-widest"
            style={{ color: accentColor }}
          >
            {roleLabel}
          </p>
        </div>
      </div>
    </nav>
  );
}
