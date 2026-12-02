import React, { useState, useEffect } from 'react';
import { Shield, HeartPulse, GraduationCap, TrendingUp, Leaf } from 'lucide-react';
import { supabase, isSupabaseAvailable } from '../../lib/supabase';
import { mapDbMissionAxeToSiteMissionAxe } from '../../lib/db';
import { logger } from '../../lib/logger';

/* ─── NOS CINQ AXES D'ACTION (DONNÉES) ─────────────────────────
   Valeurs de secours : utilisées telles quelles si la base est vide
   ou injoignable. Sinon, les axes publiés de la table `mission_axes`
   (console admin) remplacent ce tableau.
   ────────────────────────────────────────────────────────────── */
export interface MissionAxe {
  id: number | string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false'; strokeWidth?: number }>;
}

/* Correspondance nom d'icône stocké en base → composant lucide-react */
const AXE_ICONS: Record<string, MissionAxe['icon']> = {
  Shield,
  HeartPulse,
  GraduationCap,
  TrendingUp,
  Leaf,
};

export const MISSION_AXES: MissionAxe[] = [
  {
    id: 1,
    title: 'Héberger',
    description:
      'Construire des structures d’accueil dignes et intégrées. À travers Sea of Dreams, nous offrons un abri sécurisé aux communautés côtières.',
    icon: Shield,
  },
  {
    id: 2,
    title: 'Soigner',
    description:
      'Apporter la médecine d’urgence au cœur des terroirs grâce aux caravanes gratuites de la Health Development Agency (HDA).',
    icon: HeartPulse,
  },
  {
    id: 3,
    title: 'Instruire',
    description:
      'Faire émerger l’excellence africaine grâce aux bourses CFAE et aux formations en biotechnologies marines de Global University.',
    icon: GraduationCap,
  },
  {
    id: 4,
    title: 'Entreprendre',
    description:
      'Promouvoir l’entrepreneuriat féminin grâce aux microcrédits solidaires FEFA et au mentorat des coopératives de pêche.',
    icon: TrendingUp,
  },
  {
    id: 5,
    title: 'Préserver',
    description:
      'Garantir la souveraineté écologique : protection des mangroves, électrification solaire et conservation de la biodiversité marine.',
    icon: Leaf,
  },
];

export interface HomeMissionAxesProps {
  s?: any;
}

export default function HomeMissionAxes(_props: HomeMissionAxesProps) {
  // Axes publiés depuis la base (console admin) ; fallback : constantes locales.
  const [axes, setAxes] = useState<MissionAxe[]>(MISSION_AXES);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      if (!isSupabaseAvailable()) return;
      try {
        const { data, error } = await supabase
          .from('mission_axes')
          .select('*')
          .eq('status', 'published')
          .order('sort_order', { ascending: true });
        if (error) throw error;
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setAxes(data.map((row: any) => {
            const mapped = mapDbMissionAxeToSiteMissionAxe(row);
            return {
              id: mapped.id,
              title: mapped.title,
              description: mapped.description,
              icon: AXE_ICONS[mapped.icon] || Shield,
            };
          }));
        }
      } catch (err) {
        logger.error('[HomeMissionAxes] Supabase fetch failed:', err);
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
      aria-labelledby="mission-axes-title"
      className="bg-white py-14 lg:py-24"
      id="mission-overview-section"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* En-tête de section centré */}
        <div className="text-center mb-12 lg:mb-16">
          <span className="text-[#7A5F10] font-sans text-sm sm:text-[0.9375rem] font-bold uppercase tracking-[0.06em] block mb-2">
            Notre action
          </span>

          <h2
            id="mission-axes-title"
            className="font-heading text-3xl sm:text-4xl text-[#0B2545] font-bold tracking-tight text-balance"
          >
            Nos cinq axes d’action
          </h2>

          <p className="font-sans text-[1.125rem] text-[#3A4658] leading-relaxed max-w-[640px] mx-auto mt-4">
            La fondation intervient autour de cinq axes : l’abri, la santé, l’éducation, l’entrepreneuriat et l’environnement.
          </p>
        </div>

        {/* Grille des 5 cartes : 3 en haut, 2 en bas centrées sur ordinateur */}
        <div className="flex flex-wrap justify-center gap-6 lg:gap-8">
          {axes.map((axe) => {
            const Icon = axe.icon;
            return (
              <article
                key={axe.id}
                className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1.35rem)] bg-white border border-[#E1E5EC] rounded-xl p-8 flex flex-col justify-start"
              >
                {/* Carré arrondi marine 56x56 px avec icône dorée fine */}
                <div
                  className="w-14 h-14 rounded-xl bg-[#0B2545] flex items-center justify-center mb-6 shrink-0"
                  aria-hidden="true"
                >
                  <Icon
                    className="w-7 h-7 text-[#C9A84C]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>

                {/* Titre H3 Playfair Display 24 px */}
                <h3 className="font-heading text-2xl font-bold text-[#0B2545] mb-3 leading-snug">
                  {axe.title}
                </h3>

                {/* Description en 17 px, interligne 1.6, couleur #3A4658 */}
                <p className="font-sans text-[1.0625rem] leading-[1.6] text-[#3A4658] m-0">
                  {axe.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
