import type { AppLanguageUpper } from '../../lib/i18n';
import { useHomeUI } from './hooks/useHomeUI';
import { useHeroSlides, type UseHeroSlidesReturn } from './hooks/useHeroSlides';
import { useTestimonials } from './hooks/useTestimonials';
import { useHomeSimulation } from './hooks/useHomeSimulation';
import { Project } from '../../types';

export interface HomeState {
  projectThemeFilter: string;
  setProjectThemeFilter: (v: string) => void;
  quickActionsOpen: boolean;
  setQuickActionsOpen: (v: boolean) => void;
  selectedAxe: number | null;
  setSelectedAxe: (v: number | null) => void;
  simulationLogs: string[];
  isSimulating: boolean;
  successMessage: string | null;
  runSimulation: (axeId: number, actionType: string) => void;
  // Hero slider properties
  slides: any[];
  currentSlideIndex: number;
  setCurrentSlideIndex: (v: number) => void;
  hero?: UseHeroSlidesReturn;
  testimonialIndex: number;
  setTestimonialIndex: (v: number) => void;
  testimonials: { quote: string; name: string; role: string; image: string }[];
  handleNextTestimonial: () => void;
  handlePrevTestimonial: () => void;
  filteredProjects: Project[];
  language: AppLanguageUpper;
}

export function useHomeState(language: AppLanguageUpper): HomeState {
  const ui = useHomeUI();
  const hero = useHeroSlides();
  const testimonials = useTestimonials();
  const simulation = useHomeSimulation(language);

  return {
    // UI Filters & misc
    ...ui,
    // Hero carousel
    hero,
    slides: hero.slides,
    currentSlideIndex: hero.currentSlideIndex,
    setCurrentSlideIndex: hero.setCurrentSlideIndex,
    // Testimonials
    ...testimonials,
    // Simulation engine
    ...simulation,
    // Language (pass-through)
    language,
  };
}
