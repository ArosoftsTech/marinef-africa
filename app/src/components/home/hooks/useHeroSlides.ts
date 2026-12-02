import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, isSupabaseAvailable } from '../../../lib/supabase';
import { mapDbHeroSlideToHeroSlide } from '../../../lib/db';

/* ─── SLIDE DATA ────────────────────────────────────────────────
   Edit here to change hero content. Each slide maps to an image
   in /public/images/hero/. Replace .svg placeholders with your
   real .webp photos (1920×1080 min, <250 Ko).
   ────────────────────────────────────────────────────────────── */
export interface HeroSlideData {
  id: string;
  /** Small golden label above the title */
  eyebrow: string;
  /** Main heading — slide 1 renders as <h1>, others as <h2> */
  title: string;
  /** Body text below the title */
  subtitle: string;
  /** Primary CTA button text */
  primaryBtn: string;
  /** Secondary CTA button text */
  secondaryBtn: string;
  /** Primary button navigation target */
  primaryTarget: string;
  /** Secondary button navigation target */
  secondaryTarget: string;
  /** Image path (relative to public/) */
  image: string;
  /** CSS object-position for face framing (default: "center") */
  imageFocus: string;
}

export const HERO_SLIDES: HeroSlideData[] = [
  {
    id: 'slide-1',
    eyebrow: 'Côte d\u2019Ivoire \u00B7 Afrique francophone',
    title: 'Éduquer les filles, soutenir les femmes, bâtir l\u2019autonomie des communautés',
    subtitle: 'Marine Foundation Africa agit sur le terrain pour l\u2019éducation, l\u2019entrepreneuriat féminin et l\u2019accès des femmes à la terre.',
    primaryBtn: 'Découvrir nos projets',
    secondaryBtn: 'Faire un don',
    primaryTarget: 'projects',
    secondaryTarget: 'donate',
    image: '/images/hero/hero-1.svg',   // ← Replace with hero-1.webp
    imageFocus: 'center 40%',
  },
  {
    id: 'slide-2',
    eyebrow: 'Éducation \u00B7 Projet CFAE',
    title: 'Chaque fille à l\u2019école',
    subtitle: 'Bourses, manuels et vélos pour lever les obstacles qui éloignent les filles de la scolarité.',
    primaryBtn: 'Découvrir le programme',
    secondaryBtn: 'Soutenir une élève',
    primaryTarget: 'projects',
    secondaryTarget: 'donate',
    image: '/images/hero/hero-2.webp',
    imageFocus: 'center 35%',
  },
  {
    id: 'slide-3',
    eyebrow: 'Entrepreneuriat \u00B7 Projet FEFA',
    title: 'Des femmes qui entreprennent, des familles qui avancent',
    subtitle: 'Formation, accompagnement et microcrédit pour renforcer l\u2019autonomie économique des femmes.',
    primaryBtn: 'Découvrir le programme',
    secondaryBtn: 'Devenir partenaire',
    primaryTarget: 'projects',
    secondaryTarget: 'partners',
    image: '/images/hero/hero-3.svg',   // ← Replace with hero-3.webp
    imageFocus: 'center 45%',
  },
  {
    id: 'slide-4',
    eyebrow: 'Foncier \u00B7 Projet FCT',
    title: 'Sécuriser la terre, sécuriser l\u2019avenir',
    subtitle: 'Un appui pour garantir légalement l\u2019accès des femmes rurales à la terre et structurer leurs coopératives.',
    primaryBtn: 'Découvrir le programme',
    secondaryBtn: 'Faire un don',
    primaryTarget: 'projects',
    secondaryTarget: 'donate',
    image: '/images/hero/hero-4.svg',   // ← Replace with hero-4.webp
    imageFocus: 'center 40%',
  },
];

async function fetchSlidesFromSupabase(): Promise<HeroSlideData[]> {
  if (!isSupabaseAvailable()) return [];
  try {
    const { data, error } = await supabase
      .from('hero_slides')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('[HeroSlides] Supabase query error:', error.message);
      return [];
    }
    if (!data || data.length === 0) return [];

    const mapped = data.map(mapDbHeroSlideToHeroSlide).map(s => ({
      id: s.id,
      image: s.imageUrl,
      title: s.title,
      subtitle: s.subtitle,
      eyebrow: s.eyebrow || '',
      primaryBtn: s.primaryBtnText || '',
      secondaryBtn: s.secondaryBtnText || '',
      primaryTarget: s.primaryTarget || '',
      secondaryTarget: s.secondaryTarget || '',
      imageFocus: s.imageFocus || 'center 40%',
    }));
    return mapped;
  } catch (err) {
    console.error('[HeroSlides] Unexpected error:', err);
    return [];
  }
}

/* ─── AUTOPLAY DURATION ─────────────────────────────────────── */
const SLIDE_DURATION_MS = 7000;

export interface UseHeroSlidesReturn {
  slides: HeroSlideData[];
  dbSlides: HeroSlideData[];
  currentSlideIndex: number;
  setCurrentSlideIndex: (v: number) => void;
  isPaused: boolean;
  togglePause: () => void;
  progress: number;               // 0 → 1 within current slide
  goNext: () => void;
  goPrev: () => void;
}

export function useHeroSlides(): UseHeroSlidesReturn {
  const [dbSlides, setDbSlides] = useState<HeroSlideData[]>([]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const slides: HeroSlideData[] = dbSlides.length > 0 ? (dbSlides as any) as HeroSlideData[] : HERO_SLIDES;
  const slideCount = slides.length;
  const pausedRef = useRef(isPaused);
  pausedRef.current = isPaused;

  const startTimeRef = useRef(Date.now());
  const elapsedBeforePauseRef = useRef(0);
  const rafRef = useRef<number>(0);

  // Fetch DB slides (for admin-managed content if any)
  const refresh = useCallback(async () => {
    const result = await fetchSlidesFromSupabase();
    setDbSlides(result);
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener('mfg_data_changed', refresh);
    return () => window.removeEventListener('mfg_data_changed', refresh);
  }, [refresh]);

  // Navigation
  const goNext = useCallback(() => {
    setCurrentSlideIndex(prev => (prev + 1) % slideCount);
    startTimeRef.current = Date.now();
    elapsedBeforePauseRef.current = 0;
    setProgress(0);
  }, [slideCount]);

  const goPrev = useCallback(() => {
    setCurrentSlideIndex(prev => (prev - 1 + slideCount) % slideCount);
    startTimeRef.current = Date.now();
    elapsedBeforePauseRef.current = 0;
    setProgress(0);
  }, [slideCount]);

  const togglePause = useCallback(() => {
    setIsPaused(prev => {
      if (!prev) {
        // Pausing: record elapsed so far
        elapsedBeforePauseRef.current += Date.now() - startTimeRef.current;
      } else {
        // Resuming: reset start time
        startTimeRef.current = Date.now();
      }
      return !prev;
    });
  }, []);

  // Autoplay + progress via rAF
  useEffect(() => {
    startTimeRef.current = Date.now();
    elapsedBeforePauseRef.current = 0;

    const tick = () => {
      if (!pausedRef.current) {
        const elapsed = elapsedBeforePauseRef.current + (Date.now() - startTimeRef.current);
        const p = Math.min(elapsed / SLIDE_DURATION_MS, 1);
        setProgress(p);

        if (p >= 1) {
          setCurrentSlideIndex(prev => (prev + 1) % slideCount);
          startTimeRef.current = Date.now();
          elapsedBeforePauseRef.current = 0;
          setProgress(0);
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [slideCount]);

  // Pause when tab is hidden (Page Visibility API)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        if (!pausedRef.current) {
          elapsedBeforePauseRef.current += Date.now() - startTimeRef.current;
          pausedRef.current = true;
        }
      } else {
        startTimeRef.current = Date.now();
        pausedRef.current = isPaused; // restore user's pause preference
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [isPaused]);

  // prefers-reduced-motion: pause autoplay
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) setIsPaused(true);
    const handler = (e: MediaQueryListEvent) => { if (e.matches) setIsPaused(true); };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return {
    slides,
    dbSlides,
    currentSlideIndex,
    setCurrentSlideIndex,
    isPaused,
    togglePause,
    progress,
    goNext,
    goPrev,
  };
}
