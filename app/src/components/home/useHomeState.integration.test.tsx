import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, renderHook, waitFor } from '@testing-library/react';
import { useHomeState } from './useHomeState';

// ============================================================
// Mock des dépendances externes (bottom layer)
// ============================================================

// Mock supabase pour useHeroSlides
vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        order: vi.fn(() => Promise.resolve({
          data: [
            {
              id: 'slide-1', image_url: 'https://fake.supabase.co/storage/v1/object/public/medias/slides/photo-1',
              title: 'Marine Foundation Global – Africa', subtitle: 'Abidjan, Cocody · Côte d\'Ivoire',
              description: 'Pacific Era For Ocean Civilizations',
              primary_btn_text: 'Découvrir nos projets', secondary_btn_text: 'Faire un Don d\'Impact',
              sort_order: 0,
            },
            {
              id: 'slide-2', image_url: 'https://fake.supabase.co/storage/v1/object/public/medias/slides/photo-2',
              title: 'Bourses d\'Éducation d\'Excellence', subtitle: 'Programme National de Bourses CFAE',
              description: 'Financement intégral des fournitures',
              primary_btn_text: 'Voir notre Impact Éducatif', secondary_btn_text: 'Devenir Sponsor',
              sort_order: 1,
            },
            {
              id: 'slide-3', image_url: 'https://fake.supabase.co/storage/v1/object/public/medias/slides/photo-3',
              title: 'Énergies Hydroliennes Navales', subtitle: 'Souveraineté Énergétique des Côtes',
              description: 'Distribution d\'hydroliennes Waterotor',
              primary_btn_text: 'Découvrir la Technologie', secondary_btn_text: 'Participer au Financement',
              sort_order: 2,
            },
          ],
          error: null,
        })),
      })),
    })),
  },
  isSupabaseAvailable: vi.fn(() => true),
  supabaseUrl: 'https://fake.supabase.co',
}));

// Mock db.ts pour getHeroSlides et mapDbHeroSlideToHeroSlide
vi.mock('../../lib/db', () => ({
  getHeroSlides: vi.fn(() => [
    {
      id: 'slide-1',
      title: 'Marine Foundation Global – Africa',
      subtitle: 'Abidjan, Cocody · Côte d\'Ivoire',
      imageUrl: 'https://images.unsplash.com/photo-1',
      description: 'Pacific Era For Ocean Civilizations',
      primaryBtnText: 'Découvrir nos projets',
      secondaryBtnText: 'Faire un Don d\'Impact',
    },
    {
      id: 'slide-2',
      title: 'Bourses d\'Éducation d\'Excellence',
      subtitle: 'Programme National de Bourses CFAE',
      imageUrl: 'https://images.unsplash.com/photo-2',
      description: 'Financement intégral des fournitures',
      primaryBtnText: 'Voir notre Impact Éducatif',
      secondaryBtnText: 'Devenir Sponsor',
    },
    {
      id: 'slide-3',
      title: 'Énergies Hydroliennes Navales',
      subtitle: 'Souveraineté Énergétique des Côtes',
      imageUrl: 'https://images.unsplash.com/photo-3',
      description: 'Distribution d\'hydroliennes Waterotor',
      primaryBtnText: 'Découvrir la Technologie',
      secondaryBtnText: 'Participer au Financement',
    },
  ]),
  mapDbHeroSlideToHeroSlide: vi.fn((s: any) => ({
    id: s.id,
    imageUrl: s.image_url,
    title: s.title || '',
    subtitle: s.subtitle || '',
    description: s.description || undefined,
    primaryBtnText: s.primary_btn_text || undefined,
    secondaryBtnText: s.secondary_btn_text || undefined,
  })),
  getProjects: vi.fn(() => []),
  getBlogPosts: vi.fn(() => []),
  getPartners: vi.fn(() => []),
  getAfricaCountries: vi.fn(() => []),
  getCampaignStats: vi.fn(() => ({
    capitaux: 1000000,
    boursesCount: 500,
    agricultricesCount: 1240,
    auditNotes: '',
    fundingDistribution: [],
  })),
  getNgoMembers: vi.fn(() => []),
  getCountryLeaders: vi.fn(() => []),
  initDB: vi.fn(),
}));

// Mock simulationEngine
vi.mock('../../lib/simulationEngine', () => ({
  runSimulation: vi.fn(() => () => {}),
}));

// Mock motion/react pour whileInView
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => {
      const { initial, whileInView, viewport, transition, animate, exit, ...rest } = props;
      return <div {...rest}>{children}</div>;
    },
    section: ({ children, ...props }: any) => {
      const { initial, whileInView, viewport, transition, animate, exit, ...rest } = props;
      return <section {...rest}>{children}</section>;
    },
    button: ({ children, ...props }: any) => {
      const { whileHover, whileTap, ...rest } = props;
      return <button {...rest}>{children}</button>;
    },
    span: ({ children, ...props }: any) => {
      const { initial, whileInView, viewport, transition, ...rest } = props;
      return <span {...rest}>{children}</span>;
    },
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock Logo
vi.mock('../Logo', () => ({
  Logo: ({ variant }: any) => <div data-testid="logo-symbol">{variant}</div>,
}));

// Mock lucide-react — icônes utilisées par HomeHero et HomeQuickActions
vi.mock('lucide-react', () => ({
  ArrowRight: () => <svg data-testid="lucide-ArrowRight" />,
  Heart: () => <svg data-testid="lucide-Heart" />,
  ChevronLeft: () => <svg data-testid="lucide-ChevronLeft" />,
  ChevronRight: () => <svg data-testid="lucide-ChevronRight" />,
  X: () => <svg data-testid="lucide-X" />,
  Sparkles: () => <svg data-testid="lucide-Sparkles" />,
  Menu: () => <svg data-testid="lucide-Menu" />,
  ExternalLink: () => <svg data-testid="lucide-ExternalLink" />,
  Globe: () => <svg data-testid="lucide-Globe" />,
  Zap: () => <svg data-testid="lucide-Zap" />,
}));

// Mock des composants enfants lourds (évite la cascade d'icônes lucide + dépendances complexes)
vi.mock('./HomeMissionAxes', () => ({ default: () => <div data-testid="home-mission-axes-mock" /> }));
vi.mock('./HomeAxeDetailPanel', () => ({ default: () => <div data-testid="home-axe-detail-mock" /> }));
vi.mock('./HomeFeaturedProjects', () => ({ default: () => <div data-testid="home-featured-projects-mock" /> }));
vi.mock('./HomeGovernance', () => ({ default: () => <div data-testid="home-governance-mock" /> }));
vi.mock('./HomeTestimonials', () => ({ default: () => <div data-testid="home-testimonials-mock" /> }));
vi.mock('./HomePartners', () => ({ default: () => <div data-testid="home-partners-mock" /> }));
vi.mock('../LatestSocialUpdates', () => ({ default: () => <div data-testid="latest-social-updates-mock" /> }));

// Mock useSEO
vi.mock('../../hooks/useSEO', () => ({ useSEO: vi.fn() }));

// ============================================================
// Tests
// ============================================================

describe('useHomeState (intégration orchestrateur + composants)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  // ─── Partie 1 : Composition de l'orchestrateur ───────────

  describe('Composition des 4 hooks', () => {
    it('retourne toutes les propriétés de useHomeUI', () => {
      const { result } = renderHook(() => useHomeState('FR'));

      expect(result.current).toHaveProperty('projectThemeFilter');
      expect(result.current).toHaveProperty('setProjectThemeFilter');
      expect(result.current).toHaveProperty('quickActionsOpen');
      expect(result.current).toHaveProperty('setQuickActionsOpen');
      expect(result.current).toHaveProperty('selectedAxe');
      expect(result.current).toHaveProperty('setSelectedAxe');
      expect(result.current).toHaveProperty('filteredProjects');
    });

    it('retourne toutes les propriétés de useHeroSlides', async () => {
      const { result } = renderHook(() => useHomeState('FR'));

      expect(result.current).toHaveProperty('slides');
      expect(Array.isArray(result.current.slides)).toBe(true);
      await waitFor(() => expect(result.current.slides.length).toBe(3));
      expect(result.current).toHaveProperty('currentSlideIndex');
      expect(result.current.currentSlideIndex).toBe(0);
      expect(result.current).toHaveProperty('setCurrentSlideIndex');
    });

    it('retourne toutes les propriétés de useTestimonials', () => {
      const { result } = renderHook(() => useHomeState('FR'));

      expect(result.current).toHaveProperty('testimonialIndex');
      expect(result.current).toHaveProperty('setTestimonialIndex');
      expect(result.current).toHaveProperty('testimonials');
      expect(Array.isArray(result.current.testimonials)).toBe(true);
      expect(result.current.testimonials.length).toBeGreaterThan(0);
      expect(result.current).toHaveProperty('handleNextTestimonial');
      expect(result.current).toHaveProperty('handlePrevTestimonial');
    });

    it('retourne toutes les propriétés de useHomeSimulation', () => {
      const { result } = renderHook(() => useHomeState('FR'));

      expect(result.current).toHaveProperty('simulationLogs');
      expect(result.current).toHaveProperty('isSimulating');
      expect(result.current).toHaveProperty('successMessage');
      expect(result.current).toHaveProperty('runSimulation');
      expect(Array.isArray(result.current.simulationLogs)).toBe(true);
      expect(result.current.isSimulating).toBe(false);
      expect(result.current.successMessage).toBeNull();
    });

    it('retourne la propriété language pass-through', () => {
      const { result: resultEN } = renderHook(() => useHomeState('EN'));
      const { result: resultPT } = renderHook(() => useHomeState('PT'));
      const { result: resultFR } = renderHook(() => useHomeState('FR'));

      expect(resultEN.current.language).toBe('EN');
      expect(resultPT.current.language).toBe('PT');
      expect(resultFR.current.language).toBe('FR');
    });

    it('runSimulation ne lance pas d\'erreur avec différentes langues', () => {
      const { result: resultEN } = renderHook(() => useHomeState('EN'));
      const { result: resultPT } = renderHook(() => useHomeState('PT'));

      expect(() => {
        act(() => { resultEN.current.runSimulation(1, 'solar'); });
      }).not.toThrow();

      expect(() => {
        act(() => { resultPT.current.runSimulation(2, 'caravan'); });
      }).not.toThrow();
    });
  });

  // ─── Partie 2 : Interaction entre hooks composés ────────

  describe('Interactions entre hooks', () => {
    it('handleNextTestimonial modifie testimonialIndex', () => {
      const { result } = renderHook(() => useHomeState('FR'));

      act(() => { result.current.handleNextTestimonial(); });
      expect(result.current.testimonialIndex).toBe(1);
    });

    it('handlePrevTestimonial recule testimonialIndex', () => {
      const { result } = renderHook(() => useHomeState('FR'));

      act(() => { result.current.handleNextTestimonial(); });
      act(() => { result.current.handleNextTestimonial(); });
      expect(result.current.testimonialIndex).toBe(2);

      act(() => { result.current.handlePrevTestimonial(); });
      expect(result.current.testimonialIndex).toBe(1);
    });

    it('setCurrentSlideIndex modifie l\'index du slide', () => {
      const { result } = renderHook(() => useHomeState('FR'));

      act(() => { result.current.setCurrentSlideIndex(2); });
      expect(result.current.currentSlideIndex).toBe(2);
    });

    it('setSelectedAxe met à jour la valeur', () => {
      const { result } = renderHook(() => useHomeState('FR'));

      expect(result.current.selectedAxe).toBeNull();
      act(() => { result.current.setSelectedAxe(3); });
      expect(result.current.selectedAxe).toBe(3);
    });
  });

  // ─── Partie 3 : Rendu intégré du Home avec composants enfants ──

  describe('Rendu de Home avec composants enfants', () => {
    async function renderHome(overrides?: {
      setActiveView?: any;
      setSelectedProject?: any;
      setSelectedArticle?: any;
      language?: 'FR' | 'EN' | 'PT';
    }) {
      const HomeModule = await import('../../pages/Home');
      const Home = HomeModule.default;
      return render(
        <Home
          setActiveView={overrides?.setActiveView ?? vi.fn()}
          setSelectedProject={overrides?.setSelectedProject ?? vi.fn()}
          setSelectedArticle={overrides?.setSelectedArticle ?? vi.fn()}
          language={overrides?.language ?? 'FR'}
        />
      );
    }

    it('affiche le conteneur principal', async () => {
      await renderHome();
      expect(document.getElementById('home-view-container')).toBeInTheDocument();
    });

    it('affiche la section hero avec les slides', async () => {
      await renderHome();
      expect(document.getElementById('hero-banner-viewport')).toBeInTheDocument();
      expect(screen.getAllByText('Marine Foundation Global – Africa').length).toBeGreaterThanOrEqual(1);
    });

    it('affiche le logo dans la hero', async () => {
      await renderHome();
      expect(screen.getByTestId('logo-symbol')).toBeInTheDocument();
    });

    it('affiche la section statistics banner', async () => {
      await renderHome();
      expect(document.getElementById('statistics-banner')).toBeInTheDocument();
      expect(screen.getByText('★ 3')).toBeInTheDocument();
    });

    it('affiche les composants enfants mockés', async () => {
      await renderHome();
      expect(screen.getByTestId('home-mission-axes-mock')).toBeInTheDocument();
      expect(screen.getByTestId('home-axe-detail-mock')).toBeInTheDocument();
      expect(screen.getByTestId('home-featured-projects-mock')).toBeInTheDocument();
      expect(screen.getByTestId('home-governance-mock')).toBeInTheDocument();
      expect(screen.getByTestId('home-testimonials-mock')).toBeInTheDocument();
      expect(screen.getByTestId('home-partners-mock')).toBeInTheDocument();
    });

    it('affiche le FAB quick-actions', async () => {
      await renderHome();
      expect(document.getElementById('quick-actions-fab')).toBeInTheDocument();
    });

    it('les boutons CTA de la hero appellent setActiveView', async () => {
      const setActiveView = vi.fn();
      await renderHome({ setActiveView });

      fireEvent.click(screen.getByText('Découvrir nos projets'));
      expect(setActiveView).toHaveBeenCalledWith('projects');
    });

    it('affiche le texte traduit en EN (Scroll to Discover)', async () => {
      await renderHome({ language: 'EN' });
      expect(screen.getByText('Scroll to Discover')).toBeInTheDocument();
    });
  });
});
