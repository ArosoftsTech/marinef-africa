import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, renderHook, waitFor } from '@testing-library/react';
import { useHashNavigation } from './useHashNavigation';
import { useAppLanguage } from './useAppLanguage';

// ============================================================
// Setup : forcer la langue FR pour les tests
// ============================================================
beforeEach(() => {
  Object.defineProperty(navigator, 'language', {
    value: 'fr-FR',
    writable: true,
    configurable: true,
  });
});

// ============================================================
// Mock lazyPages.ts — remplace les lazy() par des composants synchrones
// ============================================================

// Composants pages synchrones (évitent Suspense + lazy)
const MockHome = ({ language }: any) => <div data-testid="page-home" data-lang={language}>Home Page</div>;
const MockAbout = ({ language }: any) => <div data-testid="page-about" data-lang={language}>About Page</div>;
const MockProjects = ({ activeView, setActiveView, selectedProject }: any) => (
  <div data-testid="page-projects" data-activeview={activeView}>
    Projects Page
    {selectedProject && <span data-testid="selected-project-name">{selectedProject.name}</span>}
  </div>
);
const MockEntities = () => <div data-testid="page-entities">Entities Page</div>;
const MockBlog = ({ selectedPost }: any) => (
  <div data-testid="page-blog">
    Blog Page
    {selectedPost && <span data-testid="selected-post-title">{selectedPost.title}</span>}
  </div>
);
const MockDonate = () => <div data-testid="page-donate">Donate Page</div>;
const MockPartners = () => <div data-testid="page-partners">Partners Page</div>;
const MockContact = () => <div data-testid="page-contact">Contact Page</div>;
const MockPress = () => <div data-testid="page-press">Press Page</div>;
const MockPortal = () => <div data-testid="page-portal">Portal Page</div>;
const MockAdmin = ({ setActiveView }: any) => (
  <div data-testid="page-admin">
    Admin Page
    <button data-testid="admin-navigate-home" onClick={() => setActiveView('home')}>Exit Admin</button>
  </div>
);
const MockHelpCenter = ({ language }: any) => <div data-testid="page-help-center" data-lang={language}>Help Center</div>;

vi.mock('./lazyPages', () => ({
  LazyHome: MockHome,
  LazyAbout: MockAbout,
  LazyProjects: MockProjects,
  LazyEntities: MockEntities,
  LazyBlog: MockBlog,
  LazyDonate: MockDonate,
  LazyPartners: MockPartners,
  LazyContact: MockContact,
  LazyPress: MockPress,
  LazyPortal: MockPortal,
  LazyAdmin: MockAdmin,
  LazyHelpCenter: MockHelpCenter,
}));

// ============================================================
// Mock Layout et ses sous-composants
// ============================================================

vi.mock('../components/Layout', () => ({
  default: ({ children, activeView, setActiveView, language, setLanguage }: any) => (
    <div data-testid="layout-mock" data-activeview={activeView} data-language={language}>
      <button data-testid="mock-set-language" onClick={() => setLanguage(language === 'FR' ? 'EN' : 'FR')}>
        Toggle Lang
      </button>
      <button data-testid="mock-navigate-home" onClick={() => setActiveView('home')}>
        Home Nav
      </button>
      <div data-testid="layout-children">{children}</div>
    </div>
  ),
}));

vi.mock('../components/layout/ScrollProgressBar', () => ({ default: () => null }));
vi.mock('../components/layout/ConnectivityAlert', () => ({ default: () => null }));
vi.mock('../components/layout/PushAlertBanner', () => ({ default: () => null }));
vi.mock('../components/layout/AccessibilityWidget', () => ({ default: () => null }));
vi.mock('../components/layout/CookieBanner', () => ({ default: () => null }));
vi.mock('../components/layout/ToastContainer', () => ({ default: () => null }));
vi.mock('../components/layout/SiteHeader', () => ({ default: () => null }));
vi.mock('../components/layout/SiteFooter', () => ({ default: () => null }));

// Mock motion/react
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => {
      const { initial, animate, exit, transition, ...rest } = props;
      return <div {...rest}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// ============================================================
// Helper partagé
// ============================================================

async function renderApp(hash?: string) {
  if (hash) window.location.hash = hash;
  const AppModule = await import('../App');
  const App = AppModule.default;
  return render(<App />);
}

// ============================================================
// Tests
// ============================================================

describe('App (intégration orchestrateur)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.location.hash = '';
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  });

  afterEach(() => {
    window.location.hash = '';
    localStorage.clear();
  });

  // ─── Partie 1 : Composition des 3 modules ─────────────────

  describe('useHashNavigation', () => {
    it('retourne les bons champs', () => {
      const { result } = renderHook(() => useHashNavigation());
      expect(result.current).toHaveProperty('activeView');
      expect(result.current).toHaveProperty('navigateToView');
      expect(result.current).toHaveProperty('selectedProject');
      expect(result.current).toHaveProperty('selectedPost');
    });

    it('initialise activeView à "home" par défaut', () => {
      const { result } = renderHook(() => useHashNavigation());
      expect(result.current.activeView).toBe('home');
    });

    it('lit le hash initial', () => {
      window.location.hash = '#about';
      const { result } = renderHook(() => useHashNavigation());
      expect(result.current.activeView).toBe('about');
    });

    it('navigateToView change la vue et le hash', () => {
      const { result } = renderHook(() => useHashNavigation());
      act(() => { result.current.navigateToView('projects'); });
      expect(result.current.activeView).toBe('projects');
      expect(window.location.hash).toBe('#projects');
    });

    it('préserve selectedProject sur navigation vers projects', () => {
      const { result } = renderHook(() => useHashNavigation());
      act(() => { result.current.setSelectedProject({ id: 't', name: 'Test' } as any); });
      act(() => { result.current.navigateToView('projects'); });
      expect(result.current.selectedProject).not.toBeNull();
    });

    it('efface selectedProject en quittant projects', () => {
      const { result } = renderHook(() => useHashNavigation());
      act(() => {
        result.current.setSelectedProject({ id: 't', name: 'Test' } as any);
        result.current.navigateToView('projects');
      });
      act(() => { result.current.navigateToView('about'); });
      expect(result.current.selectedProject).toBeNull();
    });

    it('préserve selectedPost sur navigation vers blog', () => {
      const { result } = renderHook(() => useHashNavigation());
      act(() => { result.current.setSelectedPost({ id: 'p', title: 'Post' } as any); });
      act(() => { result.current.navigateToView('blog'); });
      expect(result.current.selectedPost).not.toBeNull();
    });

    it('efface selectedPost en quittant blog', () => {
      const { result } = renderHook(() => useHashNavigation());
      act(() => {
        result.current.setSelectedPost({ id: 'p', title: 'Post' } as any);
        result.current.navigateToView('blog');
      });
      act(() => { result.current.navigateToView('about'); });
      expect(result.current.selectedPost).toBeNull();
    });
  });

  describe('useAppLanguage', () => {
    it('retourne language et setLanguage', () => {
      const { result } = renderHook(() => useAppLanguage());
      expect(result.current).toHaveProperty('language');
      expect(result.current).toHaveProperty('setLanguage');
    });

    it('initialise avec FR quand navigator.language est fr-FR', () => {
      const { result } = renderHook(() => useAppLanguage());
      expect(result.current.language).toBe('FR');
    });

    it('setLanguage change la langue', () => {
      const { result } = renderHook(() => useAppLanguage());
      act(() => { result.current.setLanguage('PT'); });
      expect(result.current.language).toBe('PT');
    });

    it('initialise avec EN quand navigator.language est en-US', () => {
      Object.defineProperty(navigator, 'language', {
        value: 'en-US',
        writable: true,
        configurable: true,
      });
      const { result } = renderHook(() => useAppLanguage());
      expect(result.current.language).toBe('EN');
    });

    it('initialise avec PT quand navigator.language est pt-BR', () => {
      Object.defineProperty(navigator, 'language', {
        value: 'pt-BR',
        writable: true,
        configurable: true,
      });
      const { result } = renderHook(() => useAppLanguage());
      expect(result.current.language).toBe('PT');
    });
  });

  // ─── Partie 2 : Rendu des pages via hash ──────────────

  describe('Rendu des pages', () => {
    it('affiche la page home par défaut', async () => {
      await renderApp();
      expect(screen.getByTestId('page-home')).toBeInTheDocument();
      expect(screen.getByText('Home Page')).toBeInTheDocument();
    });

    it('affiche le Layout avec activeView=home et language=FR', async () => {
      await renderApp();
      const layout = screen.getByTestId('layout-mock');
      expect(layout.getAttribute('data-activeview')).toBe('home');
      expect(layout.getAttribute('data-language')).toBe('FR');
    });

    const pageCases = [
      { hash: '#about', testId: 'page-about' },
      { hash: '#projects', testId: 'page-projects' },
      { hash: '#entities', testId: 'page-entities' },
      { hash: '#blog', testId: 'page-blog' },
      { hash: '#donate', testId: 'page-donate' },
      { hash: '#partners', testId: 'page-partners' },
      { hash: '#contact', testId: 'page-contact' },
      { hash: '#press', testId: 'page-press' },
      { hash: '#portal', testId: 'page-portal' },
      { hash: '#help-center', testId: 'page-help-center' },
    ];

    pageCases.forEach(({ hash, testId }) => {
      it(`affiche la page ${hash.replace('#', '')}`, async () => {
        await renderApp(hash);
        expect(screen.getByTestId(testId)).toBeInTheDocument();
      });
    });

    it('une vue inconnue n\'affiche aucune page (activeView = hash)', async () => {
      await renderApp('#inconnu');
      expect(screen.queryByTestId('page-home')).not.toBeInTheDocument();
      expect(screen.queryByTestId('page-about')).not.toBeInTheDocument();
    });
  });

  // ─── Partie 3 : Navigation entre vues ─────────────────

  describe('Navigation entre vues', () => {
    it('hashchange navigue vers projects', async () => {
      await renderApp();

      act(() => {
        window.location.hash = '#projects';
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });

      expect(screen.getByTestId('page-projects')).toBeInTheDocument();
    });

    it('le Layout reçoit le activeView mis à jour', async () => {
      await renderApp();
      const layout = screen.getByTestId('layout-mock');
      expect(layout.getAttribute('data-activeview')).toBe('home');

      act(() => {
        window.location.hash = '#entities';
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });

      await waitFor(() => {
        expect(layout.getAttribute('data-activeview')).toBe('entities');
      });
    });

    it('remplace home par donate quand le hash change', async () => {
      await renderApp();
      expect(screen.getByTestId('page-home')).toBeInTheDocument();

      act(() => {
        window.location.hash = '#donate';
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });

      await waitFor(() => {
        expect(screen.getByTestId('page-donate')).toBeInTheDocument();
        expect(screen.queryByTestId('page-home')).not.toBeInTheDocument();
      });
    });
  });

  // ─── Partie 4 : Section Admin ──────────────────────────

  describe('Section Admin', () => {
    it('affiche admin sans Layout', async () => {
      await renderApp('#admin');
      expect(screen.getByTestId('page-admin')).toBeInTheDocument();
      expect(screen.queryByTestId('layout-mock')).not.toBeInTheDocument();
    });

    it('quitter admin ramène au Layout + home', async () => {
      await renderApp('#admin');

      fireEvent.click(screen.getByTestId('admin-navigate-home'));

      await waitFor(() => {
        expect(screen.getByTestId('layout-mock')).toBeInTheDocument();
        expect(screen.getByTestId('page-home')).toBeInTheDocument();
      });
    });
  });

  // ─── Partie 5 : Langue ─────────────────────────────────

  describe('Langue', () => {
    it('Layout reçoit FR par défaut', async () => {
      await renderApp();
      expect(screen.getByTestId('layout-mock').getAttribute('data-language')).toBe('FR');
    });

    it('les pages reçoivent la langue FR', async () => {
      await renderApp();
      expect(screen.getByTestId('page-home').getAttribute('data-lang')).toBe('FR');
    });
  });
});
