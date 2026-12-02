import { useRef, useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ArrowDown, Pause, Play } from 'lucide-react';
import { useHeroSlides, type UseHeroSlidesReturn } from './hooks/useHeroSlides';

/* ───────────────────────────────────────────────────────────────
   CINEMATIC HERO SLIDER — Marine Foundation Africa
   ─────────────────────────────────────────────────────────────── */

export interface HomeHeroProps {
  s?: any;
  setActiveView: (v: string) => void;
}

/** Stagger delays for text cascade (ms) */
const STAGGER = 120;

export default function HomeHero({ s, setActiveView }: HomeHeroProps) {
  const fallbackHook = useHeroSlides();
  const heroState: UseHeroSlidesReturn = s && typeof s === 'object' && 'goNext' in s
    ? s
    : s && typeof s === 'object' && s.hero && 'goNext' in s.hero
      ? s.hero
      : fallbackHook;

  const {
    slides, currentSlideIndex, isPaused, togglePause,
    progress, goNext, goPrev,
  } = heroState;

  const slide = slides[currentSlideIndex];
  if (!slide) return null;

  const total = slides.length;
  const counter = `${String(currentSlideIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  /* ── Touch / Swipe handling ─────────────────────────────────── */
  const touchStartX = useRef(0);
  const touchDelta = useRef(0);
  const heroRef = useRef<HTMLElement>(null);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchDelta.current = 0;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    touchDelta.current = e.touches[0].clientX - touchStartX.current;
  }, []);

  const onTouchEnd = useCallback(() => {
    if (touchDelta.current > 50) goPrev();
    else if (touchDelta.current < -50) goNext();
  }, [goNext, goPrev]);

  /* ── Keyboard navigation ────────────────────────────────────── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [goNext, goPrev]);

  /* ── Hover pause ────────────────────────────────────────────── */
  const [hovering, setHovering] = useState(false);
  const userPausedRef = useRef(isPaused);

  const onMouseEnter = useCallback(() => {
    setHovering(true);
    userPausedRef.current = isPaused;
    if (!isPaused) togglePause();
  }, [isPaused, togglePause]);

  const onMouseLeave = useCallback(() => {
    setHovering(false);
    if (!userPausedRef.current && isPaused) togglePause();
  }, [isPaused, togglePause]);

  /* ── Reduced motion ─────────────────────────────────────────── */
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const h = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);

  /* ── Scroll to next section ─────────────────────────────────── */
  const scrollToNext = useCallback(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const next = hero.nextElementSibling as HTMLElement | null;
    if (next) next.scrollIntoView({ behavior: 'smooth' });
  }, []);

  /* ── Ken Burns scale values ─────────────────────────────────── */
  const kbFrom = reducedMotion ? 1 : 1.0;
  const kbTo = reducedMotion ? 1 : 1.06;

  const textFade = (delay: number) => ({
    initial: { opacity: 0, y: reducedMotion ? 0 : 24 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? 0.3 : 0.55,
        delay: reducedMotion ? 0 : delay / 1000,
        ease: 'easeOut' as const,
      },
    },
    exit: {
      opacity: 0,
      y: reducedMotion ? 0 : -12,
      transition: { duration: reducedMotion ? 0.2 : 0.25 },
    },
  });

  const HeadingTag = currentSlideIndex === 0 ? 'h1' : 'h2';

  return (
    <section
      ref={heroRef}
      role="region"
      aria-roledescription="carrousel"
      aria-label="Diaporama principal Marine Foundation Africa"
      className="relative w-full overflow-hidden bg-[#071524]"
      style={{ height: 'min(calc(100svh - 80px), 820px)', minHeight: '560px' }}
      id="hero-banner-viewport"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* ── Background images with Ken Burns ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, scale: kbFrom }}
          animate={{ opacity: 1, scale: kbTo }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 0.9, ease: 'easeInOut' },
            scale: { duration: 7, ease: 'linear' },
          }}
          className="absolute inset-0 z-0 will-change-transform"
          aria-hidden="true"
        >
          <img
            src={slide.image}
            alt=""
            className="w-full h-full object-cover select-none"
            style={{ objectPosition: slide.imageFocus }}
            loading={currentSlideIndex === 0 ? 'eager' : 'lazy'}
            fetchPriority={currentSlideIndex === 0 ? 'high' : undefined}
            draggable={false}
            decoding={currentSlideIndex === 0 ? 'sync' : 'async'}
          />
        </motion.div>
      </AnimatePresence>

      {/* ── Gradient overlay (left-heavy for text readability) ── */}
      <div className="absolute inset-0 z-[1] pointer-events-none" aria-hidden="true">
        {/* Strong left overlay for text contrast ≥ 4.5:1 */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#071524]/[0.92] via-[#071524]/60 to-[#071524]/[0.15]" />
        {/* Bottom vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#071524]/80 via-transparent to-[#071524]/30" />
      </div>

      {/* ── Slide content (left-aligned) ── */}
      <div className="relative z-10 h-full flex items-center">
        <div className="w-full max-w-[1200px] mx-auto px-6 sm:px-10 lg:px-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id + '-text'}
              role="group"
              aria-roledescription="diapositive"
              aria-label={`${currentSlideIndex + 1} sur ${total}`}
              aria-live={isPaused ? 'polite' : 'off'}
              className="max-w-2xl"
            >
              {/* Eyebrow */}
              <motion.span
                {...textFade(0)}
                className="inline-block text-[#C9A84C] font-sans text-[0.9375rem] font-bold tracking-[0.06em] uppercase mb-4"
              >
                {slide.eyebrow}
              </motion.span>

              {/* Title */}
              <motion.div {...textFade(STAGGER)}>
                <HeadingTag className="font-heading text-[clamp(2.2rem,4vw+1rem,3.75rem)] font-bold text-white leading-[1.12] tracking-tight [text-wrap:balance] mb-5 drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                  {slide.title}
                </HeadingTag>
              </motion.div>

              {/* Subtitle */}
              <motion.p
                {...textFade(STAGGER * 2)}
                className="font-sans text-[clamp(1.125rem,1.5vw,1.3rem)] text-[#E3E9F2] leading-[1.65] max-w-xl mb-8 line-clamp-3 md:line-clamp-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
              >
                {slide.subtitle}
              </motion.p>

              {/* Buttons */}
              <motion.div
                {...textFade(STAGGER * 3)}
                className="flex flex-col sm:flex-row gap-4"
              >
                <button
                  onClick={() => { setActiveView(slide.primaryTarget); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="inline-flex items-center justify-center gap-2 bg-[#C9A84C] hover:bg-[#DBBF6C] text-[#0B2545] font-sans font-bold text-base px-8 min-h-[48px] rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071524]"
                >
                  {slide.primaryBtn}
                </button>
                <button
                  onClick={() => { setActiveView(slide.secondaryTarget); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="inline-flex items-center justify-center gap-2 border-2 border-white/80 hover:border-white text-white hover:bg-white/10 font-sans font-semibold text-base px-8 min-h-[48px] rounded-xl transition-all duration-200 active:scale-[0.97] cursor-pointer backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071524]"
                >
                  {slide.secondaryBtn}
                </button>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ── Arrow navigation (desktop) ── */}
      <button
        onClick={goPrev}
        aria-label="Diapositive précédente"
        className="hidden md:flex absolute left-6 lg:left-10 top-1/2 -translate-y-1/2 z-20 w-12 h-12 items-center justify-center rounded-full bg-[#0B2545]/60 hover:bg-[#0B2545]/90 backdrop-blur-sm border border-[#C9A84C]/30 hover:border-[#C9A84C]/70 text-[#C9A84C] transition-all duration-200 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={goNext}
        aria-label="Diapositive suivante"
        className="hidden md:flex absolute right-6 lg:right-10 top-1/2 -translate-y-1/2 z-20 w-12 h-12 items-center justify-center rounded-full bg-[#0B2545]/60 hover:bg-[#0B2545]/90 backdrop-blur-sm border border-[#C9A84C]/30 hover:border-[#C9A84C]/70 text-[#C9A84C] transition-all duration-200 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* ── Bottom controls bar ── */}
      <div className="absolute bottom-0 left-0 right-0 z-20">
        {/* Progress bar */}
        <div className="h-[3px] bg-white/10 w-full">
          <div
            className="h-full bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] transition-none"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        {/* Controls row */}
        <div className="flex items-center justify-between px-6 sm:px-10 lg:px-16 py-4 bg-gradient-to-t from-[#071524]/70 to-transparent">
          {/* Counter */}
          <span className="font-sans text-sm font-semibold text-white/70 tracking-wide tabular-nums select-none" aria-hidden="true">
            {counter}
          </span>

          {/* Dots */}
          <div className="flex items-center gap-2" role="tablist" aria-label="Sélection de diapositive">
            {slides.map((sl, i) => (
              <button
                key={sl.id}
                role="tab"
                aria-selected={i === currentSlideIndex}
                aria-label={`Diapositive ${i + 1}`}
                onClick={() => {
                  s.setCurrentSlideIndex(i);
                }}
                className={`rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] ${
                  i === currentSlideIndex
                    ? 'w-8 h-2.5 bg-[#C9A84C]'
                    : 'w-2.5 h-2.5 bg-white/30 hover:bg-white/60'
                }`}
              />
            ))}
          </div>

          {/* Pause / Play button (WCAG 2.2.2) */}
          <button
            onClick={togglePause}
            aria-label={isPaused ? 'Reprendre la lecture automatique' : 'Mettre en pause la lecture automatique'}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white border border-white/10 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
          >
            {isPaused ? <Play className="w-4 h-4 ml-0.5" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* ── Scroll indicator ── */}
      <button
        onClick={scrollToNext}
        aria-label="Défiler vers la section suivante"
        className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 text-white/50 hover:text-white/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] rounded-lg p-2"
      >
        <span className="font-sans text-xs font-semibold tracking-wide uppercase">Défiler</span>
        <ArrowDown className="w-4 h-4 animate-bounce" />
      </button>
    </section>
  );
}
