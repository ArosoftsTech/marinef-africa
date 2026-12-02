import { useState, useEffect, useRef } from 'react';
import { Users, CheckSquare, Target, GraduationCap } from 'lucide-react';
import { supabase, isSupabaseAvailable } from '../lib/supabase';
import { mapDbImpactMetricToSiteImpactMetric } from '../lib/db';
import { logger } from '../lib/logger';

/* ─── NOTRE INFLUENCE RÉELLE EN CHIFFRES (DONNÉES) ─────────────
   Valeurs de secours : utilisées telles quelles si la base est vide
   ou injoignable. Sinon, les entrées actives de la table
   `impact_metrics` (console admin) remplacent ce tableau.
   ────────────────────────────────────────────────────────────── */
export interface ImpactMetricItem {
  id: string | number;
  label: string;
  targetValue: number;
  suffix: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  description: string;
}

/* Correspondance nom d'icône stocké en base → composant lucide-react */
const METRIC_ICONS: Record<string, ImpactMetricItem['icon']> = {
  Users,
  CheckSquare,
  Target,
  GraduationCap,
};

export const IMPACT_METRICS: ImpactMetricItem[] = [
  {
    id: 'femmes-autonomes',
    label: 'Femmes autonomes',
    targetValue: 4250,
    suffix: '+',
    icon: Users,
    description:
      'Mères de famille et micro-entrepreneuses financées et formées via la coopérative FCT et la Marine Bank of Development.',
  },
  {
    id: 'projets-finalises',
    label: 'Projets terrain finalisés',
    targetValue: 32,
    suffix: '',
    icon: CheckSquare,
    description:
      'Aménagements d’habitats d’urgence, adduction d’eau salubre, installations solaires et cliniques mobiles gratuites achevés.',
  },
  {
    id: 'communautes-impactees',
    label: 'Communautés impactées',
    targetValue: 128,
    suffix: '',
    icon: Target,
    description:
      'Localités littorales d’Abidjan et villages coopératifs de brousse en Côte d’Ivoire rattachés au réseau d’excellence.',
  },
  {
    id: 'bourses-scolarite',
    label: 'Bourses de scolarité octroyées',
    targetValue: 980,
    suffix: '+',
    icon: GraduationCap,
    description:
      'Parcours et manuels du collège au master financés intégralement par notre Comité de Solidarité Académique CFAE.',
  },
];

function formatNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export default function ImpactMetrics() {
  const [isVisible, setIsVisible] = useState(false);
  // Indicateurs publiés depuis la base (console admin) ; fallback : constantes locales.
  const [metrics, setMetrics] = useState<ImpactMetricItem[]>(IMPACT_METRICS);
  const [counts, setCounts] = useState<number[]>(() => IMPACT_METRICS.map(() => 0));
  const containerRef = useRef<HTMLElement>(null);

  // Chargement initial + rafraîchissement live quand l'admin sauvegarde
  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      if (!isSupabaseAvailable()) return;
      try {
        const { data, error } = await supabase
          .from('impact_metrics')
          .select('*')
          .eq('actif', true)
          .order('sort_order', { ascending: true });
        if (error) throw error;
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setMetrics(data.map((row: any) => {
            const mapped = mapDbImpactMetricToSiteImpactMetric(row);
            return {
              id: mapped.id,
              label: mapped.label,
              targetValue: mapped.targetValue,
              suffix: mapped.suffix,
              description: mapped.description,
              icon: METRIC_ICONS[mapped.icon] || Users,
            };
          }));
        }
      } catch (err) {
        logger.error('[ImpactMetrics] Supabase fetch failed:', err);
      }
    };
    refresh();
    window.addEventListener('mfg_data_changed', refresh);
    return () => {
      cancelled = true;
      window.removeEventListener('mfg_data_changed', refresh);
    };
  }, []);

  // Détection prefers-reduced-motion
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // IntersectionObserver pour déclencher l'animation d'entrée
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Animation de comptage en 1,4 seconde (ease-out) — rejouée si la liste change
  useEffect(() => {
    if (!isVisible) return;

    if (reducedMotion) {
      setCounts(metrics.map((m) => m.targetValue));
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    let animationFrameId: number;

    const tick = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic: 1 - (1 - t)^3
      const eased = 1 - Math.pow(1 - progress, 3);

      setCounts(
        metrics.map((m) => Math.floor(eased * m.targetValue))
      );

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(tick);
      } else {
        setCounts(metrics.map((m) => m.targetValue));
      }
    };

    animationFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isVisible, reducedMotion, metrics]);

  return (
    <section
      ref={containerRef}
      aria-labelledby="impact-metrics-heading"
      className="relative overflow-hidden bg-[#071A2F] py-20 lg:py-24 text-white isolate"
      id="dynamic-impact-metrics-tracker"
      style={
        {
          '--impact-bg-opacity': '0.20',
        } as React.CSSProperties
      }
    >
      {/* ── Fond image avec effet parallaxe découpé et dégradé fondu ── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0 [clip-path:inset(0)]"
      >
        {/* Calque d'image fixe (parallaxe sur desktop, statique sur mobile / touch ou reduced-motion) */}
        <div
          className="fixed inset-0 w-screen h-screen pointer-events-none select-none [@media(hover:none)]:absolute [@media(hover:none)]:w-full [@media(hover:none)]:h-full [@media(max-width:768px)]:absolute [@media(max-width:768px)]:w-full [@media(max-width:768px)]:h-full [@media(prefers-reduced-motion:reduce)]:absolute [@media(prefers-reduced-motion:reduce)]:w-full [@media(prefers-reduced-motion:reduce)]:h-full"
          style={{
            opacity: 'var(--impact-bg-opacity, 0.20)',
          }}
        >
          <picture className="w-full h-full block">
            <source type="image/avif" srcSet="/images/impact/impact-bg.avif" />
            <source type="image/webp" srcSet="/images/impact/impact-bg.webp" />
            <img
              src="/images/impact/impact-bg.jpg"
              alt=""
              loading="lazy"
              decoding="async"
              aria-hidden="true"
              className="w-full h-full object-cover object-center pointer-events-none select-none"
            />
          </picture>
        </div>

        {/* Voile dégradé bleu nuit (haut et bas 100% opaques, centre doux ~55%) pour fondre sans cassure */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#071A2F] via-[#071A2F]/55 to-[#071A2F]"
        />
      </div>

      {/* Contenu principal */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-6">
        {/* En-tête de section */}
        <div className="text-center mb-14 lg:mb-16">
          <span className="text-[#C9A84C] font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.06em] block mb-2">
            Indicateurs d’impact clés
          </span>
          <h2
            id="impact-metrics-heading"
            className="font-heading text-3xl sm:text-4xl lg:text-[2.65rem] text-white font-bold tracking-tight text-balance"
          >
            Notre influence réelle en chiffres
          </h2>
          <p className="font-sans text-base sm:text-lg text-[#E3E9F2] max-w-xl mx-auto mt-4 leading-relaxed">
            Des actions concrètes sur le terrain, mesurées et suivies par des indicateurs précis.
          </p>
        </div>

        {/* Grille de 4 cartes en verre sombre */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {metrics.map((metric, idx) => {
            const Icon = metric.icon;
            const currentCount = counts[idx] ?? 0;

            return (
              <div
                key={metric.id}
                style={{
                  transitionDelay: reducedMotion ? '0ms' : `${idx * 100}ms`,
                }}
                className={`bg-white/[0.05] border border-white/[0.14] rounded-[14px] backdrop-blur-[6px] p-8 flex flex-col justify-between transition-all duration-700 ease-out ${isVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-5 pointer-events-none'
                  }`}
              >
                <div>
                  {/* Icône dorée en trait fin dans cercle marine translucide 56 px */}
                  <div
                    aria-hidden="true"
                    className="w-14 h-14 rounded-full bg-[#0D2B45]/70 border border-[#C9A84C]/35 flex items-center justify-center text-[#C9A84C] mb-6 shrink-0"
                  >
                    <Icon className="w-7 h-7" strokeWidth={1.75} aria-hidden="true" />
                  </div>

                  {/* Chiffre en Playfair Display 700 or */}
                  <div className="font-heading font-bold text-[clamp(2.5rem,3vw+1rem,3.5rem)] text-[#C9A84C] leading-none tracking-tight">
                    <span>{formatNumber(currentCount)}</span>
                    <span className="font-bold text-[#C9A84C]">{metric.suffix}</span>
                  </div>

                  {/* Libellé en Source Sans 3 (1.0625rem, 600, blanc, casse normale) */}
                  <h3 className="font-sans text-[1.0625rem] text-white font-semibold mt-4 mb-3 leading-snug">
                    {metric.label}
                  </h3>
                </div>

                {/* Description en 16 px, #D6DEEA, interligne 1.6 */}
                <p className="font-sans text-base text-[#D6DEEA] leading-[1.6] m-0 mt-2">
                  {metric.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
