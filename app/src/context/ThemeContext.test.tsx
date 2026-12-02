import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, renderHook } from '@testing-library/react';
import { ThemeProvider, useTheme } from './ThemeContext';

// ============================================================
// Helpers
// ============================================================

function renderWithProvider(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

/** Consumer hook test helper */
function renderUseTheme() {
  return renderHook(() => useTheme(), { wrapper: ThemeProvider });
}

// ============================================================
// Tests
// ============================================================

describe('ThemeContext', () => {
  let localStorageStore: Record<string, string>;

  beforeEach(() => {
    localStorageStore = {};
    // Mock localStorage
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key: string) => localStorageStore[key] ?? null),
      setItem: vi.fn((key: string, value: string) => { localStorageStore[key] = value; }),
      removeItem: vi.fn((key: string) => { delete localStorageStore[key]; }),
      clear: vi.fn(() => { localStorageStore = {}; }),
      get length() { return Object.keys(localStorageStore).length; },
      key: vi.fn((i: number) => Object.keys(localStorageStore)[i] ?? null),
    });

    // Mock matchMedia (default: light mode)
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })));

    // Clean document classes
    document.documentElement.classList.remove('dark');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('ThemeProvider — rendu', () => {
    it('affiche les enfants passes au provider', () => {
      renderWithProvider(<div data-testid="child">Hello</div>);
      expect(screen.getByTestId('child')).toBeInTheDocument();
      expect(screen.getByText('Hello')).toBeInTheDocument();
    });

    it('affiche plusieurs enfants', () => {
      renderWithProvider(
        <>
          <span data-testid="a">A</span>
          <span data-testid="b">B</span>
        </>
      );
      expect(screen.getByTestId('a')).toBeInTheDocument();
      expect(screen.getByTestId('b')).toBeInTheDocument();
    });
  });

  describe('ThemeProvider — theme initial', () => {
    it('initialise a light par defaut (pas de localStorage, pas de prefers-dark)', () => {
      const { result } = renderUseTheme();
      expect(result.current.theme).toBe('light');
    });

    it('initialise a light quand localStorage stocke light', () => {
      localStorageStore['mfg_theme'] = 'light';
      const { result } = renderUseTheme();
      expect(result.current.theme).toBe('light');
    });

    it('initialise a dark quand localStorage stocke dark', () => {
      localStorageStore['mfg_theme'] = 'dark';
      const { result } = renderUseTheme();
      expect(result.current.theme).toBe('dark');
    });

    it('initialise a dark via prefers-color-scheme si pas de localStorage', () => {
      vi.stubGlobal('matchMedia', vi.fn(() => ({
        matches: true,
        media: '(prefers-color-scheme: dark)',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })));
      const { result } = renderUseTheme();
      expect(result.current.theme).toBe('dark');
    });

    it('ignore une valeur localStorage invalide et utilise prefers-color-scheme', () => {
      localStorageStore['mfg_theme'] = 'invalid';
      vi.stubGlobal('matchMedia', vi.fn(() => ({
        matches: true,
        media: '(prefers-color-scheme: dark)',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })));
      const { result } = renderUseTheme();
      expect(result.current.theme).toBe('dark');
    });

    it('utilise light si localStorage et matchMedia echouent', () => {
      localStorageStore['mfg_theme'] = 'invalid';
      // matchMedia returns matches: false (default in beforeEach)
      const { result } = renderUseTheme();
      expect(result.current.theme).toBe('light');
    });

    it('utilise light si localStorage.getItems lance une erreur', () => {
      vi.stubGlobal('localStorage', {
        getItem: vi.fn(() => { throw new Error('Storage error'); }),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn(),
        get length() { return 0; },
        key: vi.fn(() => null),
      });
      const { result } = renderUseTheme();
      expect(result.current.theme).toBe('light');
    });
  });

  describe('ThemeProvider — toggleTheme', () => {
    it('passe de light a dark', () => {
      const { result } = renderUseTheme();
      expect(result.current.theme).toBe('light');
      act(() => result.current.toggleTheme());
      expect(result.current.theme).toBe('dark');
    });

    it('passe de dark a light', () => {
      localStorageStore['mfg_theme'] = 'dark';
      const { result } = renderUseTheme();
      expect(result.current.theme).toBe('dark');
      act(() => result.current.toggleTheme());
      expect(result.current.theme).toBe('light');
    });
  });

  describe('ThemeProvider — setTheme', () => {
    it('definit le theme sur light', () => {
      const { result } = renderUseTheme();
      act(() => result.current.setTheme('light'));
      expect(result.current.theme).toBe('light');
    });

    it('definit le theme sur dark', () => {
      const { result } = renderUseTheme();
      act(() => result.current.setTheme('dark'));
      expect(result.current.theme).toBe('dark');
    });
  });

  describe('ThemeProvider — effets de bord', () => {
    it('sauvegarde le theme dans localStorage au changement', () => {
      const { result } = renderUseTheme();
      act(() => result.current.setTheme('dark'));
      expect(localStorageStore['mfg_theme']).toBe('dark');
      act(() => result.current.setTheme('light'));
      expect(localStorageStore['mfg_theme']).toBe('light');
    });

    it('ajoute la classe dark sur <html> quand le theme est dark', () => {
      const { result } = renderUseTheme();
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      act(() => result.current.setTheme('dark'));
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('retire la classe dark de <html> quand le theme repasse a light', () => {
      const { result } = renderUseTheme();
      act(() => result.current.setTheme('dark'));
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      act(() => result.current.setTheme('light'));
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('ne crash pas si localStorage.setItem lance une erreur', () => {
      // Surcharge setItem pour lancer une erreur apres l'init
      let setItemCalled = false;
      const fragileSetItem = vi.fn((key: string, value: string) => {
        if (setItemCalled) throw new Error('Quota exceeded');
        setItemCalled = true;
        localStorageStore[key] = value;
      });
      vi.stubGlobal('localStorage', {
        getItem: vi.fn((key: string) => localStorageStore[key] ?? null),
        setItem: fragileSetItem,
        removeItem: vi.fn(),
        clear: vi.fn(),
        get length() { return Object.keys(localStorageStore).length; },
        key: vi.fn(() => null),
      });

      const { result } = renderUseTheme();
      expect(() => {
        act(() => result.current.setTheme('dark'));
      }).not.toThrow();
      // La classe dark a ete ajoutee meme si localStorage a echoue
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });
  });

  describe('ThemeProvider — re-rendus', () => {
    it('preserve le theme entre re-rendus', () => {
      const { result, rerender } = renderUseTheme();
      act(() => result.current.setTheme('dark'));
      rerender();
      expect(result.current.theme).toBe('dark');
    });

    it('toggle fonctionne apres un re-rendu', () => {
      const { result, rerender } = renderUseTheme();
      act(() => result.current.setTheme('dark'));
      rerender();
      act(() => result.current.toggleTheme());
      expect(result.current.theme).toBe('light');
    });
  });

  describe('useTheme — hors du provider', () => {
    it('retourne les valeurs par defaut (theme=light)', () => {
      const { result } = renderHook(() => useTheme());
      expect(result.current.theme).toBe('light');
      expect(typeof result.current.toggleTheme).toBe('function');
      expect(typeof result.current.setTheme).toBe('function');
    });

    it('toggleTheme hors provider ne crash pas', () => {
      const { result } = renderHook(() => useTheme());
      expect(() => result.current.toggleTheme()).not.toThrow();
    });
  });

  describe('ThemeProvider — integration composant consommateur', () => {
    it('un composant consommateur peut lire et modifier le theme', () => {
      function Consumer() {
        const { theme, toggleTheme } = useTheme();
        return (
          <div>
            <span data-testid="theme-value">{theme}</span>
            <button data-testid="toggle-btn" onClick={toggleTheme}>Toggle</button>
          </div>
        );
      }

      renderWithProvider(<Consumer />);
      expect(screen.getByTestId('theme-value').textContent).toBe('light');

      act(() => screen.getByTestId('toggle-btn').click());
      expect(screen.getByTestId('theme-value').textContent).toBe('dark');
    });
  });
});
