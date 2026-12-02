import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import Layout from './Layout';

// ============================================================
// Mock des 4 hooks — vi.hoisted() évite le TDZ avec vi.mock
// ============================================================

const { mockUseScrollProgress } = vi.hoisted(() => ({
  mockUseScrollProgress: vi.fn(() => 42),
}));
const { mockUseLayoutToast } = vi.hoisted(() => ({
  mockUseLayoutToast: vi.fn(() => ({ toast: null, setToast: vi.fn() })),
}));
const { mockUseConnectivity } = vi.hoisted(() => ({
  mockUseConnectivity: vi.fn(() => ({ isOnline: true, showConnectionToast: false })),
}));
const { mockUseLivePush } = vi.hoisted(() => ({
  mockUseLivePush: vi.fn(() => ({ livePush: null, dismissPush: vi.fn() })),
}));

vi.mock('./layout/hooks/useScrollProgress', () => ({
  useScrollProgress: (...args: any[]) => (mockUseScrollProgress as any)(...args),
}));
vi.mock('./layout/hooks/useLayoutToast', () => ({
  useLayoutToast: (...args: any[]) => (mockUseLayoutToast as any)(...args),
}));
vi.mock('./layout/hooks/useConnectivity', () => ({
  useConnectivity: (...args: any[]) => (mockUseConnectivity as any)(...args),
}));
vi.mock('./layout/hooks/useLivePush', () => ({
  useLivePush: (...args: any[]) => (mockUseLivePush as any)(...args),
}));

// ============================================================
// Mock des 9 sous-composants — capture des props reçues
// ============================================================

const receivedProps: Record<string, any> = {};

function createMock(name: string, testId: string) {
  const Comp = (props: any) => {
    receivedProps[name] = props;
    return <div data-testid={testId}>{name}</div>;
  };
  return { default: Comp };
}

vi.mock('./layout/ScrollProgressBar', () => createMock('ScrollProgressBar', 'sub-scroll-progress'));
vi.mock('./layout/ConnectivityAlert', () => createMock('ConnectivityAlert', 'sub-connectivity-alert'));
vi.mock('./layout/PushAlertBanner', () => createMock('PushAlertBanner', 'sub-push-alert'));
vi.mock('./layout/AccessibilityWidget', () => createMock('AccessibilityWidget', 'sub-accessibility'));
vi.mock('./layout/CookieBanner', () => createMock('CookieBanner', 'sub-cookie'));
vi.mock('./layout/ToastContainer', () => createMock('ToastContainer', 'sub-toast'));
vi.mock('./layout/SiteHeader', () => createMock('SiteHeader', 'sub-header'));
vi.mock('./layout/SiteFooter', () => createMock('SiteFooter', 'sub-footer'));
vi.mock('./push/PushNotificationManager', () => createMock('PushNotificationManager', 'sub-push-manager'));

// ============================================================
// Helper
// ============================================================

function renderLayout(overrides?: {
  activeView?: string;
  language?: 'FR' | 'EN' | 'PT';
  setActiveView?: any;
  setLanguage?: any;
  setSelectedProject?: any;
  setSelectedPost?: any;
  children?: React.ReactNode;
}) {
  return render(
    <Layout
      activeView={overrides?.activeView ?? 'home'}
      setActiveView={overrides?.setActiveView ?? vi.fn()}
      language={overrides?.language ?? 'FR'}
      setLanguage={overrides?.setLanguage ?? vi.fn()}
      setSelectedProject={overrides?.setSelectedProject ?? vi.fn()}
      setSelectedPost={overrides?.setSelectedPost ?? vi.fn()}
    >
      {overrides?.children ?? <div data-testid="layout-children-content">Children</div>}
    </Layout>
  );
}

// ============================================================
// Tests
// ============================================================

describe('Layout (intégration orchestrateur + sous-composants)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseScrollProgress.mockReturnValue(42);
    mockUseLayoutToast.mockReturnValue({ toast: null, setToast: vi.fn() });
    mockUseConnectivity.mockReturnValue({ isOnline: true, showConnectionToast: false });
    mockUseLivePush.mockReturnValue({ livePush: null, dismissPush: vi.fn() });
    // Reset captured props
    for (const k in receivedProps) delete receivedProps[k];
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ─── Partie 1 : Composition des 4 hooks ────────────────

  describe('Composition des 4 hooks', () => {
    it('appelle useScrollProgress avec la bonne dépendance', () => {
      renderLayout({ activeView: 'projects' });
      expect(mockUseScrollProgress).toHaveBeenCalled();
      const deps = (mockUseScrollProgress.mock.calls as any[][])[0]?.[0];
      expect(Array.isArray(deps)).toBe(true);
      expect(deps?.[0]).toBe('projects');
    });

    it('appelle useLayoutToast avec la langue', () => {
      renderLayout({ language: 'EN' });
      expect(mockUseLayoutToast).toHaveBeenCalledWith('EN');
    });

    it('appelle useConnectivity', () => {
      renderLayout();
      expect(mockUseConnectivity).toHaveBeenCalled();
    });

    it('appelle useLivePush', () => {
      renderLayout();
      expect(mockUseLivePush).toHaveBeenCalled();
    });

    it('passe scrollProgress à ScrollProgressBar', () => {
      mockUseScrollProgress.mockReturnValue(78);
      renderLayout();
      expect(receivedProps['ScrollProgressBar']?.progress).toBe(78);
    });

    it('passe isOnline et showConnectionToast à ConnectivityAlert', () => {
      mockUseConnectivity.mockReturnValue({ isOnline: false, showConnectionToast: true });
      renderLayout();
      expect(receivedProps['ConnectivityAlert']?.isOnline).toBe(false);
      expect(receivedProps['ConnectivityAlert']?.showConnectionToast).toBe(true);
    });

    it('passe dismissPush à PushAlertBanner', () => {
      const dismissPush = vi.fn();
      mockUseLivePush.mockReturnValue({ livePush: { id: 1, title: 'Test', msg: 'Msg', target: '/' } as any, dismissPush } as any);
      renderLayout();
      expect(receivedProps['PushAlertBanner']?.onDismiss).toBe(dismissPush);
    });

    it('passe toast et onDismiss à ToastContainer', () => {
      const setToast = vi.fn();
      mockUseLayoutToast.mockReturnValue({ toast: { message: 'Test', type: 'success' } as any, setToast } as any);
      renderLayout();
      expect(receivedProps['ToastContainer']?.toast).toEqual({ message: 'Test', type: 'success' });
      expect(typeof receivedProps['ToastContainer']?.onDismiss).toBe('function');
      receivedProps['ToastContainer']?.onDismiss();
      expect(setToast).toHaveBeenCalledWith(null);
    });
  });

  // ─── Partie 2 : Rendu des 9 sous-composants ────────────

  describe('Rendu des 9 sous-composants', () => {
    it('affiche le conteneur principal', () => {
      renderLayout();
      expect(document.getElementById('app-root-layout')).toBeInTheDocument();
    });

    const subTests = [
      { id: 'sub-scroll-progress', name: 'ScrollProgressBar' },
      { id: 'sub-connectivity-alert', name: 'ConnectivityAlert' },
      { id: 'sub-push-alert', name: 'PushAlertBanner' },
      { id: 'sub-accessibility', name: 'AccessibilityWidget' },
      { id: 'sub-cookie', name: 'CookieBanner' },
      { id: 'sub-toast', name: 'ToastContainer' },
      { id: 'sub-push-manager', name: 'PushNotificationManager' },
      { id: 'sub-header', name: 'SiteHeader' },
      { id: 'sub-footer', name: 'SiteFooter' },
    ];

    subTests.forEach(({ id, name }) => {
      it(`affiche ${name}`, () => {
        renderLayout();
        expect(screen.getByTestId(id)).toBeInTheDocument();
      });
    });

    it('affiche les children', () => {
      renderLayout({ children: <div data-testid="custom-child" /> });
      expect(screen.getByTestId('custom-child')).toBeInTheDocument();
    });
  });

  // ─── Partie 3 : Passage de props aux sous-composants ────

  describe('Passage de props', () => {
    it('SiteHeader reçoit les props de navigation', () => {
      const setActiveView = vi.fn();
      const setLanguage = vi.fn();
      renderLayout({ activeView: 'about', language: 'EN', setActiveView, setLanguage });

      expect(receivedProps['SiteHeader']?.activeView).toBe('about');
      expect(receivedProps['SiteHeader']?.setActiveView).toBe(setActiveView);
      expect(receivedProps['SiteHeader']?.language).toBe('EN');
      expect(receivedProps['SiteHeader']?.setLanguage).toBe(setLanguage);
      expect(receivedProps['SiteHeader']?.setSelectedProject).toBeDefined();
      expect(receivedProps['SiteHeader']?.setSelectedPost).toBeDefined();
    });

    it('SiteFooter reçoit les props + onSubscribeSuccess', () => {
      const setActiveView = vi.fn();
      renderLayout({ activeView: 'contact', language: 'PT', setActiveView });

      expect(receivedProps['SiteFooter']?.language).toBe('PT');
      expect(receivedProps['SiteFooter']?.activeView).toBe('contact');
      expect(receivedProps['SiteFooter']?.setActiveView).toBe(setActiveView);
      expect(typeof receivedProps['SiteFooter']?.onSubscribeSuccess).toBe('function');
    });

    it('onSubscribeSuccess de SiteFooter appelle setToast', () => {
      const setToast = vi.fn();
      mockUseLayoutToast.mockReturnValue({ toast: null, setToast });
      renderLayout();

      receivedProps['SiteFooter']?.onSubscribeSuccess('test@mail.com', 'Merci !');
      expect(setToast).toHaveBeenCalledWith({ message: 'Merci !', type: 'success' });
    });
  });

  // ─── Partie 4 : Re-renders ─────────────────────────────

  describe('Re-renders', () => {
    it('useLayoutToast reçoit la nouvelle langue après changement', () => {
      const { rerender } = renderLayout({ language: 'EN' });
      expect(mockUseLayoutToast).toHaveBeenCalledWith('EN');

      rerender(
        <Layout activeView="home" setActiveView={vi.fn()} language="PT" setLanguage={vi.fn()}>
          <div>Children</div>
        </Layout>
      );

      expect(mockUseLayoutToast).toHaveBeenCalledWith('PT');
    });

    it('useScrollProgress reçoit le nouvel activeView dans ses deps', () => {
      const { rerender } = renderLayout({ activeView: 'home' });

      rerender(
        <Layout activeView="blog" setActiveView={vi.fn()} language="FR" setLanguage={vi.fn()}>
          <div>Children</div>
        </Layout>
      );

      const calls = mockUseScrollProgress.mock.calls as any[][];
      const lastDeps = calls[calls.length - 1]?.[0];
      expect(lastDeps?.[0]).toBe('blog');
    });
  });
});
