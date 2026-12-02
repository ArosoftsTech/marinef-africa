import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { useHomeState } from '../components/home/useHomeState';

// ============================================================
// Mock useHomeState — on verifie que les props sont transmises
// ============================================================

const mockHomeState = vi.hoisted(() => ({

  projectThemeFilter: '',
  setProjectThemeFilter: vi.fn(),
  quickActionsOpen: false,
  setQuickActionsOpen: vi.fn(),
  selectedAxe: null,
  setSelectedAxe: vi.fn(),
  simulationLogs: [],
  isSimulating: false,
  successMessage: null,
  runSimulation: vi.fn(),
  slides: [] as any[],
  currentSlideIndex: 0,
  setCurrentSlideIndex: vi.fn(),
  testimonialIndex: 0,
  setTestimonialIndex: vi.fn(),
  testimonials: [] as any[],
  handleNextTestimonial: vi.fn(),
  handlePrevTestimonial: vi.fn(),
  filteredProjects: [],
  language: 'FR' as 'FR' | 'EN' | 'PT',
}));

vi.mock('../components/home/useHomeState', () => ({
  useHomeState: vi.fn(() => ({ ...mockHomeState })),
}));

// ============================================================
// Mock useSEO — on capture les appels pour les verifier
// ============================================================

const mockUseSEO = vi.hoisted(() => vi.fn());
vi.mock('../hooks/useSEO', () => ({
  useSEO: mockUseSEO,
}));

// ============================================================
// Mock des sous-composants — capture des props
// ============================================================

const receivedProps: Record<string, any> = {};

function createMock(name: string, testId: string) {
  const Comp = (props: any) => {
    receivedProps[name] = props;
    return <div data-testid={testId}>{name}</div>;
  };
  return { default: Comp };
}

vi.mock('../components/home/HomeHero', () => createMock('HomeHero', 'mock-hero'));
vi.mock('../components/home/HomeStatsBanner', () => createMock('HomeStatsBanner', 'mock-stats'));
vi.mock('../components/home/HomeMissionAxes', () => createMock('HomeMissionAxes', 'mock-mission'));
vi.mock('../components/home/HomeAxeDetailPanel', () => createMock('HomeAxeDetailPanel', 'mock-axe-detail'));
vi.mock('../components/home/HomeFeaturedProjects', () => createMock('HomeFeaturedProjects', 'mock-featured'));
vi.mock('../components/home/HomeGovernance', () => createMock('HomeGovernance', 'mock-governance'));
vi.mock('../components/home/HomeTestimonials', () => createMock('HomeTestimonials', 'mock-testimonials'));
vi.mock('../components/home/HomePartners', () => createMock('HomePartners', 'mock-partners'));
vi.mock('../components/home/HomeBlog', () => createMock('HomeBlog', 'mock-blog'));
vi.mock('../components/home/HomeQuickActions', () => createMock('HomeQuickActions', 'mock-actions'));
vi.mock('../components/LatestSocialUpdates', () => createMock('LatestSocialUpdates', 'mock-social'));

// ============================================================
// Import du composant APRES les mocks
// ============================================================

import Home from './Home';

// ============================================================
// Tests
// ============================================================

describe('Home page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset captured props
    for (const k in receivedProps) delete receivedProps[k];
    // Reset home state mock to defaults
    mockHomeState.language = 'FR';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // ─── Rendu des sous-composants ───────────────────────

  describe('rendu des sous-composants', () => {
    it('affiche le conteneur principal', () => {
      render(<Home setActiveView={vi.fn()} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} />);
      expect(document.getElementById('home-view-container')).toBeInTheDocument();
    });

    it('affiche tous les sous-composants mockes', () => {
      render(<Home setActiveView={vi.fn()} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} />);

      const expectedTestIds = [
        'mock-hero', 'mock-stats', 'mock-mission', 'mock-axe-detail',
        'mock-featured', 'mock-governance',
        'mock-testimonials', 'mock-partners',
        'mock-actions',
      ];

      expectedTestIds.forEach(id => {
        expect(screen.getByTestId(id)).toBeInTheDocument();
      });
    });

    it('passe les props s et setActiveView a HomeHero', () => {
      const setActiveView = vi.fn();
      render(<Home setActiveView={setActiveView} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} />);
      expect(receivedProps['HomeHero']?.s).toBeDefined();
      expect(receivedProps['HomeHero']?.setActiveView).toBe(setActiveView);
    });

    it('passe les props s, setActiveView et setSelectedProject a HomeFeaturedProjects', () => {
      const setActiveView = vi.fn();
      const setSelectedProject = vi.fn();
      render(<Home setActiveView={setActiveView} setSelectedProject={setSelectedProject} setSelectedArticle={vi.fn()} />);
      expect(receivedProps['HomeFeaturedProjects']?.s).toBeDefined();
      expect(receivedProps['HomeFeaturedProjects']?.setActiveView).toBe(setActiveView);
      expect(receivedProps['HomeFeaturedProjects']?.setSelectedProject).toBe(setSelectedProject);
    });

    it('passe les props aux sous-composants de navigation', () => {
      const setActiveView = vi.fn();
      render(<Home setActiveView={setActiveView} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} />);
      expect(receivedProps['HomeGovernance']?.setActiveView).toBe(setActiveView);
      expect(receivedProps['HomePartners']?.setActiveView).toBe(setActiveView);
      expect(receivedProps['HomeQuickActions']?.setActiveView).toBe(setActiveView);
    });

    it('appelle useHomeState avec la langue passee', () => {
      render(<Home setActiveView={vi.fn()} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} language="EN" />);
      expect(useHomeState).toHaveBeenCalledWith('EN');
    });

    it('utilise FR par defaut si language non fourni', () => {
      render(<Home setActiveView={vi.fn()} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} />);
      expect(useHomeState).toHaveBeenCalledWith('FR');
    });
  });

  // ─── useSEO ──────────────────────────────────────────

  describe('useSEO', () => {
    it('appelle useSEO avec le bon titre et description', () => {
      render(<Home setActiveView={vi.fn()} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} />);
      expect(mockUseSEO).toHaveBeenCalledWith({
        title: 'Marine Foundation Africa',
        description: expect.stringContaining('souveraineté africaine'),
      });
    });
  });

  // ─── Bouton Explore (handleExplore) ──────────────────

  describe('bouton Explore', () => {
    it('affiche le bouton avec le texte FR par defaut', () => {
      render(<Home setActiveView={vi.fn()} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} />);
      expect(screen.getByText(/Découvrir l'Histoire/)).toBeInTheDocument();
    });

    it('affiche le texte EN quand language=EN', () => {
      mockHomeState.language = 'EN';
      render(<Home setActiveView={vi.fn()} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} language="EN" />);
      expect(screen.getByText(/Discover Our Headquarters/)).toBeInTheDocument();
    });

    it('affiche le texte PT quand language=PT', () => {
      mockHomeState.language = 'PT';
      render(<Home setActiveView={vi.fn()} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} language="PT" />);
      expect(screen.getByText(/Descobrir Nossa Hist/)).toBeInTheDocument();
    });

    it('appelle setActiveView("about") au clic', () => {
      const setActiveView = vi.fn();
      render(<Home setActiveView={setActiveView} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} />);
      const exploreBtn = screen.getByText(/Découvrir l'Histoire/);
      act(() => { fireEvent.click(exploreBtn); });
      expect(setActiveView).toHaveBeenCalledWith('about');
    });

    it('appelle window.scrollTo au clic', () => {
      vi.stubGlobal('scrollTo', vi.fn());
      const setActiveView = vi.fn();
      render(<Home setActiveView={setActiveView} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} />);
      const exploreBtn = screen.getByText(/Découvrir l'Histoire/);
      act(() => { fireEvent.click(exploreBtn); });
      expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
    });
  });

  // ─── Gestion d'erreur / cas limites ─────────────────

  describe('cas limites', () => {
    it('ne crash pas si setActiveView est undefined', () => {
      expect(() => {
        render(<Home setActiveView={undefined as any} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} />);
      }).not.toThrow();
    });

    it('render sans setSelectedProject ne crash pas', () => {
      expect(() => {
        render(<Home setActiveView={vi.fn()} setSelectedProject={undefined as any} setSelectedArticle={vi.fn()} />);
      }).not.toThrow();
    });

    it('render avec toutes les props EN', () => {
      mockHomeState.language = 'EN';
      render(<Home setActiveView={vi.fn()} setSelectedProject={vi.fn()} setSelectedArticle={vi.fn()} language="EN" />);
      expect(document.getElementById('home-view-container')).toBeInTheDocument();
    });
  });
});
