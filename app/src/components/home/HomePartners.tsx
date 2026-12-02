import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'motion/react';
import { Pause, Play, ExternalLink, ShieldCheck, ArrowRight } from 'lucide-react';
import { getPartners } from '../../lib/db';
import { PARTNER_CATEGORIES, normalizePartnerCategory } from '../../data/partnersData';
import type { Partner, PartnerCategory } from '../../types';

interface HomePartnersProps {
  setActiveView?: (v: string) => void;
  title?: string;
  subtitle?: string;
  speedSeconds?: number;
}

export default function HomePartners({
  setActiveView,
  title = 'Nos partenaires',
  subtitle = "Une coalition panafricaine d'alliances stratégiques, d'institutions souveraines et d'acteurs de premier plan engagés pour la souveraineté maritime et l'élévation des communautés.",
  speedSeconds = 36,
}: HomePartnersProps) {
  // 1. Data state — unified data layer with live sync on change
  const [partners, setPartners] = useState<Partner[]>(() => getPartners());
  const [selectedCategory, setSelectedCategory] = useState<'all' | PartnerCategory>('all');

  // 2. Playback state (pause on hover, focus, touch, or manual toggle)
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouching, setIsTouching] = useState(false);

  // 3. Accessibility: prefers-reduced-motion check
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Touch swipe support
  const touchStartXRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync with live updates from Admin or Supabase
  useEffect(() => {
    const handleDataChange = () => {
      setPartners(getPartners());
    };
    window.addEventListener('mfg_data_changed', handleDataChange);
    return () => window.removeEventListener('mfg_data_changed', handleDataChange);
  }, []);

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener?.('change', handleChange);
    return () => mediaQuery.removeEventListener?.('change', handleChange);
  }, []);

  // Filter only active partners and by selected category
  const activePartners = useMemo(() => {
    return partners.filter((p) => p.active !== false);
  }, [partners]);

  const filteredPartners = useMemo(() => {
    if (selectedCategory === 'all') return activePartners;
    return activePartners.filter((p) => normalizePartnerCategory(p) === selectedCategory);
  }, [activePartners, selectedCategory]);

  // If no active partners exist, the section does NOT render (no empty block)
  if (activePartners.length === 0) {
    return null;
  }

  const isPaused = isManuallyPaused || isHovered || isFocused || isTouching || prefersReducedMotion;

  // Touch event handlers for mobile gesture
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsTouching(true);
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    setTimeout(() => {
      setIsTouching(false);
    }, 1200);
  };

  const toggleManualPause = () => {
    setIsManuallyPaused((prev) => !prev);
  };

  return (
    <section
      id="partners-section"
      aria-labelledby="partners-heading"
      className="relative py-20 md:py-24 bg-white dark:bg-[#07192A] text-gray-900 dark:text-white overflow-hidden border-t border-b border-gray-200 dark:border-[#C9A84C]/20 transition-colors duration-300"
    >
      {/* Background ambient pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.04] pointer-events-none bg-[radial-gradient(#0D2B45_1.5px,transparent_1.5px)] dark:bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:24px_24px]"
        aria-hidden="true"
      />
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#C9A84C]/5 blur-3xl rounded-full pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header with entrance animation */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-3xl mx-auto mb-12 md:mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/30 mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C9A84C]" />
            <span className="font-sans text-xs md:text-sm font-semibold tracking-[0.035em] text-[#0D2B45] dark:text-[#E8D5A3]">
              Alliances &amp; Écosystème
            </span>
          </div>

          <h2
            id="partners-heading"
            className="font-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-[#0D2B45] dark:text-white"
          >
            {title}
          </h2>

          <p className="mt-3.5 text-base sm:text-[1.0625rem] text-slate-700 dark:text-slate-200 leading-relaxed font-sans max-w-2xl mx-auto">
            {subtitle}
          </p>

          <div className="w-14 h-0.5 bg-gradient-to-r from-transparent via-[#C9A84C] to-transparent mx-auto mt-5" />
        </motion.div>

        {/* Category Filters Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-2 md:gap-3 mb-10"
          role="tablist"
          aria-label="Filtrer par catégorie de partenaires"
        >
          {PARTNER_CATEGORIES.map((cat) => {
            const count =
              cat.id === 'all'
                ? activePartners.length
                : activePartners.filter((p) => normalizePartnerCategory(p) === cat.id).length;

            if (cat.id !== 'all' && count === 0) return null;

            const isSelected = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(cat.id)}
                className={`relative px-4 py-2 rounded-full font-sans text-sm font-semibold tracking-normal transition-all duration-300 cursor-pointer flex items-center gap-2 border focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:outline-none ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-bold border-transparent shadow-md scale-105'
                    : 'bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-[#C9A84C]/40'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    isSelected
                      ? 'bg-[#0D2B45]/20 text-[#0D2B45]'
                      : 'bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </motion.div>

        {/* Carousel Container — Single continuous line */}
        <div
          ref={containerRef}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocusCapture={() => setIsFocused(true)}
          onBlurCapture={() => setIsFocused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative py-4"
          aria-label="Carrousel des logos partenaires"
        >
          {/* Edge fade gradient masks matching white background (and dark mode) */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-32 bg-gradient-to-r from-white dark:from-[#07192A] via-white/80 dark:via-[#07192A]/80 to-transparent z-20" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-32 bg-gradient-to-l from-white dark:from-[#07192A] via-white/80 dark:via-[#07192A]/80 to-transparent z-20" />

          {/* Conditional rendering: Accessible Grid for reduced-motion OR Single Infinite Marquee Line */}
          {prefersReducedMotion ? (
            /* Reduced Motion Fallback: Clean Accessible Static Grid */
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 py-4">
              {filteredPartners.map((partner) => (
                <PartnerCard key={partner.id} partner={partner} />
              ))}
            </div>
          ) : (
            /* Single Line Infinite Fluid Marquee */
            <div
              className="overflow-hidden mask-fade-edges"
              style={{ '--marquee-speed': `${speedSeconds}s` } as React.CSSProperties}
            >
              <div className="flex w-fit group">
                {/* Main track */}
                <div
                  className={`flex shrink-0 items-center gap-4 md:gap-6 pr-4 md:pr-6 animate-marquee-left ${
                    isPaused ? 'paused-marquee' : ''
                  }`}
                  style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
                >
                  {filteredPartners.map((partner) => (
                    <PartnerCard key={`row-a-${partner.id}`} partner={partner} />
                  ))}
                </div>
                {/* Duplicate track for seamless infinite looping */}
                <div
                  aria-hidden="true"
                  className={`flex shrink-0 items-center gap-4 md:gap-6 pr-4 md:pr-6 animate-marquee-left ${
                    isPaused ? 'paused-marquee' : ''
                  }`}
                  style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
                >
                  {filteredPartners.map((partner) => (
                    <PartnerCard key={`row-b-${partner.id}`} partner={partner} isClone />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls & Link */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-200 dark:border-white/10 text-sm text-slate-600 dark:text-slate-300 font-sans">
          {/* Accessible Play/Pause Toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleManualPause}
              aria-pressed={isManuallyPaused}
              aria-label={
                isManuallyPaused
                  ? 'Reprendre le défilement automatique'
                  : 'Mettre en pause le défilement automatique'
              }
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200 hover:text-[#0D2B45] dark:hover:text-[#C9A84C] border border-gray-200 dark:border-white/10 hover:border-[#C9A84C]/40 transition-all duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:outline-none"
            >
              {isManuallyPaused ? (
                <>
                  <Play className="w-4 h-4 text-[#C9A84C] fill-current" />
                  <span>Reprendre le défilement</span>
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4 text-[#C9A84C] fill-current" />
                  <span>Mettre en pause</span>
                </>
              )}
            </button>
            <span className="hidden md:inline text-xs text-slate-500 dark:text-slate-400">
              (Pause automatique au survol et au focus clavier)
            </span>
          </div>

          {/* CTA Link to full partners directory if available */}
          {setActiveView && (
            <button
              onClick={() => {
                setActiveView('partners');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D2B45] dark:text-[#E8D5A3] hover:text-[#C9A84C] transition-colors cursor-pointer group"
            >
              <span>Consulter l'annuaire complet des partenaires</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Individual Partner Card tailored for light/white background and dark mode.
 */
interface PartnerCardProps {
  partner: Partner;
  isClone?: boolean;
}

function PartnerCard({ partner, isClone }: PartnerCardProps) {
  const categoryLabel = (() => {
    const cat = normalizePartnerCategory(partner);
    switch (cat) {
      case 'institutionnel':
        return 'Institution';
      case 'banque':
        return 'Banque & Finance';
      case 'entreprise':
        return 'Entreprise & Tech';
      case 'ong':
        return 'ONG & Climat';
      default:
        return 'Partenaire';
    }
  })();

  const cardContent = (
    <div
      tabIndex={isClone ? -1 : 0}
      className="group relative w-[230px] sm:w-[260px] md:w-[280px] h-[145px] md:h-[155px] shrink-0 rounded-2xl p-4 flex flex-col items-center justify-between text-center transition-all duration-300 bg-white dark:bg-white/[0.04] hover:bg-slate-50/90 dark:hover:bg-white/[0.08] border border-gray-200 dark:border-white/10 hover:border-[#C9A84C]/60 dark:hover:border-[#C9A84C]/50 shadow-sm hover:shadow-xl hover:shadow-[#C9A84C]/10 hover:-translate-y-1 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:outline-none"
    >
      {/* Soft hover glow */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#C9A84C]/0 via-[#C9A84C]/0 to-[#C9A84C]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      {/* Top category badge & external icon */}
      <div className="w-full flex items-center justify-between text-xs font-sans font-semibold relative z-10">
        <span className="px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-slate-700 dark:text-slate-300 group-hover:text-[#0D2B45] dark:group-hover:text-[#E8D5A3] group-hover:border-[#C9A84C]/40 transition-colors">
          {categoryLabel}
        </span>
        {partner.website && (
          <span
            className="text-gray-400 dark:text-gray-400 group-hover:text-[#C9A84C] transition-colors"
            title="Ouvrir le site web"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </span>
        )}
      </div>

      {/* Centered Logo with smooth grayscale-to-color + zoom on hover */}
      <div className="relative z-10 flex-1 w-full flex items-center justify-center px-2 py-1">
        {partner.logo ? (
          <img
            src={partner.logo}
            alt={partner.name}
            loading="lazy"
            decoding="async"
            className="max-h-12 md:max-h-14 max-w-full object-contain filter grayscale opacity-70 dark:opacity-85 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 ease-out"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="font-heading text-base font-semibold text-gray-700 dark:text-gray-300 group-hover:text-[#C9A84C] transition-colors">
            {partner.name}
          </div>
        )}
      </div>

      {/* Bottom partner name with truncation */}
      <div className="relative z-10 w-full pt-1.5 border-t border-gray-100 dark:border-white/10">
        <p className="font-sans text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#0B2545] dark:group-hover:text-white truncate transition-colors">
          {partner.name}
        </p>
      </div>
    </div>
  );

  if (partner.website) {
    return (
      <a
        href={partner.website}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isClone ? -1 : 0}
        aria-label={`${partner.name} (${categoryLabel}) - Ouvrir le site web dans un nouvel onglet`}
        className="block focus:outline-none shrink-0"
      >
        {cardContent}
      </a>
    );
  }

  return cardContent;
}
