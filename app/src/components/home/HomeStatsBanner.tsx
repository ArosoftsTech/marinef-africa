import React, { useState, useEffect } from 'react';
import { Users, Globe, Compass, Activity } from 'lucide-react';
import { supabase, isSupabaseAvailable } from '../../lib/supabase';
import { mapDbImpactStatToSiteImpactStat } from '../../lib/db';
import { logger } from '../../lib/logger';

/* ─── CHIFFRES CLÉS (DONNÉES DU SITE) ───────────────────────────
   Valeurs de secours : utilisées telles quelles si la base est vide
   ou injoignable. Sinon, les entrées actives de la table
   `impact_stats` (console admin) remplacent ce tableau.
   ────────────────────────────────────────────────────────────── */
export interface KeyStat {
  id: string | number;
  value: string;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false'; strokeWidth?: number }>;
}

/* Correspondance nom d'icône stocké en base → composant lucide-react */
const STAT_ICONS: Record<string, KeyStat['icon']> = {
  Users,
  Globe,
  Compass,
  Activity,
};

export const KEY_STATS: KeyStat[] = [
  {
    id: 'beneficiaires',
    value: '8 000+',
    label: 'Bénéficiaires directs',
    icon: Users,
  },
  {
    id: 'communautes',
    value: '128',
    label: 'Communautés accompagnées',
    icon: Globe,
  },
  {
    id: 'axes',
    value: '5',
    label: 'Axes d’action',
    icon: Compass,
  },
  {
    id: 'projets-urgence',
    value: '3',
    label: 'Projets d’urgence actifs',
    icon: Activity,
  },
];

export default function HomeStatsBanner() {
  // Chiffres clés publiés depuis la base (console admin) ; fallback : constantes locales.
  const [stats, setStats] = useState<KeyStat[]>(KEY_STATS);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      if (!isSupabaseAvailable()) return;
      try {
        const { data, error } = await supabase
          .from('impact_stats')
          .select('*')
          .eq('actif', true)
          .order('sort_order', { ascending: true });
        if (error) throw error;
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setStats(data.map((row: any) => {
            const mapped = mapDbImpactStatToSiteImpactStat(row);
            return {
              id: mapped.id,
              value: mapped.value,
              label: mapped.label,
              icon: STAT_ICONS[mapped.icon] || Users,
            };
          }));
        }
      } catch (err) {
        logger.error('[HomeStatsBanner] Supabase fetch failed:', err);
      }
    };
    refresh();
    window.addEventListener('mfg_data_changed', refresh);
    return () => {
      cancelled = true;
      window.removeEventListener('mfg_data_changed', refresh);
    };
  }, []);

  return (
    <section
      aria-label="Chiffres clés de l’impact"
      className="bg-[#0B2545] text-white py-12 sm:py-14 px-4 sm:px-6 lg:px-8 border-y border-[#C9A84C]/20"
      id="statistics-banner"
    >
      <div className="max-w-[1200px] mx-auto">
        <ul
          role="list"
          className="grid grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-4 sm:gap-x-8 items-start text-center"
        >
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <li
                key={stat.id}
                className="relative flex flex-col items-center px-2 sm:px-4"
              >
                {/* Icône dorée en trait fin (28px) */}
                <div className="mb-3 text-[#C9A84C] flex items-center justify-center">
                  <Icon
                    className="w-7 h-7"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>

                {/* Chiffre en Playfair Display 700 or */}
                <span className="font-heading font-bold text-[clamp(2.25rem,3vw+1rem,3.25rem)] text-[#C9A84C] leading-none mb-2 tracking-tight">
                  {stat.value}
                </span>

                {/* Libellé en Source Sans 3 (1rem, #E3E9F2, 600) */}
                <span className="font-sans text-base font-semibold text-[#E3E9F2] leading-snug max-w-[18ch]">
                  {stat.label}
                </span>

                {/* Séparateur vertical fin sur ordinateur (entre les colonnes) */}
                {i < stats.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-px h-16 bg-[#C9A84C]/20"
                  />
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
