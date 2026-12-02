import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { usePushNotifications, type PushSubscriptionInfo } from './usePushNotifications';

// ============================================================
// Mocks hoisted (accessibles dans vi.mock ET dans les tests)
// ============================================================

const mockAddToast = vi.hoisted(() => vi.fn());

const mockRegistration = vi.hoisted(() => ({
  pushManager: {
    getSubscription: vi.fn(),
    subscribe: vi.fn(),
  },
  showNotification: vi.fn(),
}));

const mockSWContainer = vi.hoisted(() => ({
  register: vi.fn().mockResolvedValue(mockRegistration),
  ready: Promise.resolve(mockRegistration),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

// Mock useToast
vi.mock('../components/ui/Toast', () => ({
  useToast: () => ({ addToast: mockAddToast }),
}));

// ============================================================
// Helpers
// ============================================================

function createMockSubscription(overrides?: Partial<PushSubscription>): PushSubscription {
  return {
    endpoint: 'https://example.com/push/abc123',
    getKey: (name: string) => {
      if (name === 'p256dh') return new Uint8Array([1, 2, 3, 4, 5]).buffer as ArrayBuffer;
      if (name === 'auth') return new Uint8Array([10, 20, 30]).buffer as ArrayBuffer;
      return null;
    },
    unsubscribe: vi.fn().mockResolvedValue(true),
    toJSON: () => ({}),
    options: {},
    ...overrides,
  } as unknown as PushSubscription;
}

function installSW() {
  Object.defineProperty(navigator, 'serviceWorker', {
    writable: true,
    configurable: true,
    value: mockSWContainer,
  });
}

function uninstallSW() {
  delete (navigator as any).serviceWorker;
}

function installNotification(permission: NotificationPermission = 'default') {
  const Notif = vi.fn() as unknown as typeof Notification & {
    permission: NotificationPermission;
    requestPermission: ReturnType<typeof vi.fn>;
  };
  Notif.permission = permission;
  Notif.requestPermission = vi.fn().mockResolvedValue(permission);
  Object.defineProperty(window, 'Notification', {
    writable: true,
    configurable: true,
    value: Notif,
  });
}

function uninstallNotification() {
  delete (window as any).Notification;
}

// ============================================================
// Tests
// ============================================================

describe('usePushNotifications', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.location.hash = '';
    installNotification('default');
    installSW();
    mockRegistration.pushManager.getSubscription.mockResolvedValue(null);
    mockRegistration.pushManager.subscribe.mockResolvedValue(createMockSubscription());
    mockSWContainer.register.mockResolvedValue(mockRegistration);
  });

  afterEach(() => {
    uninstallNotification();
    uninstallSW();
  });

  // ─── Initial state ──────────────────────────────────

  describe('etat initial', () => {
    it('initialise permission=default, isSubscribed=false, swReady=false', async () => {
      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));

      expect(result.current.permission).toBe('default');
      expect(result.current.isSubscribed).toBe(false);
      expect(result.current.subscription).toBeNull();
    });

    it('restaure un abonnement depuis localStorage', async () => {
      const stored: PushSubscriptionInfo = {
        endpoint: 'https://example.com/push/restored',
        p256dh: 'AQIDBAU=',
        auth: 'ChQe',
      };
      localStorage.setItem('mfg_push_subscription', JSON.stringify(stored));
      mockRegistration.pushManager.getSubscription.mockResolvedValue(null);

      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));

      expect(result.current.isSubscribed).toBe(true);
      expect(result.current.subscription).toEqual(stored);
    });

    it('initialise permission=denied si Notification absent', () => {
      uninstallNotification();
      const { result } = renderHook(() => usePushNotifications());
      expect(result.current.permission).toBe('denied');
    });

    it('detecte un abonnement SW actif', async () => {
      const activeSub = createMockSubscription({ endpoint: 'https://example.com/push/active' });
      mockRegistration.pushManager.getSubscription.mockResolvedValue(activeSub);

      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.isSubscribed).toBe(true));

      expect(result.current.subscription!.endpoint).toBe('https://example.com/push/active');
    });
  });

  // ─── SW Registration ────────────────────────────────

  describe('enregistrement SW', () => {
    it('appelle navigator.serviceWorker.register au montage', async () => {
      renderHook(() => usePushNotifications());
      await waitFor(() => {
        expect(mockSWContainer.register).toHaveBeenCalledWith('/sw.js');
      });
    });

    it('passe swReady a true apres enregistrement', async () => {
      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));
    });

    it('reste swReady=false si serviceWorker absent', () => {
      uninstallSW();
      const { result } = renderHook(() => usePushNotifications());
      expect(result.current.swReady).toBe(false);
    });

    it('nettoie le message listener au demontage', async () => {
      const { unmount } = renderHook(() => usePushNotifications());
      await waitFor(() => {
        expect(mockSWContainer.addEventListener).toHaveBeenCalledWith('message', expect.any(Function));
      });
      unmount();
      expect(mockSWContainer.removeEventListener).toHaveBeenCalledWith('message', expect.any(Function));
    });
  });

  // ─── SW Message listener ────────────────────────────

  describe('messages SW', () => {
    function msgCb(): (event: MessageEvent) => void {
      const cb = mockSWContainer.addEventListener.mock.calls.find(
        ([e]: string[]) => e === 'message',
      )?.[1] as ((event: MessageEvent) => void) | undefined;
      expect(cb).toBeDefined();
      return cb!;
    }

    it('navigue vers la vue sur message NAVIGATE', async () => {
      renderHook(() => usePushNotifications());
      await waitFor(() => expect(mockSWContainer.addEventListener).toHaveBeenCalled());
      act(() => {
        msgCb()(new MessageEvent('message', {
          data: { type: 'NAVIGATE', payload: { view: 'blog' } },
        }));
      });
      expect(window.location.hash).toBe('#blog');
    });

    it('ignore les messages inconnus', async () => {
      renderHook(() => usePushNotifications());
      await waitFor(() => expect(mockSWContainer.addEventListener).toHaveBeenCalled());
      act(() => {
        msgCb()(new MessageEvent('message', { data: { type: 'UNKNOWN' } }));
      });
      expect(window.location.hash).toBe('');
    });

    it('ignore les messages sans view', async () => {
      renderHook(() => usePushNotifications());
      await waitFor(() => expect(mockSWContainer.addEventListener).toHaveBeenCalled());
      act(() => {
        msgCb()(new MessageEvent('message', {
          data: { type: 'NAVIGATE', payload: { postId: '123' } },
        }));
      });
      expect(window.location.hash).toBe('');
    });
  });

  // ─── requestPermission ──────────────────────────────

  describe('requestPermission', () => {
    it('retourne granted avec toast de succes', async () => {
      installNotification('granted');
      const { result } = renderHook(() => usePushNotifications());
      let perm!: string;
      await act(async () => { perm = await result.current.requestPermission(); });
      expect(perm).toBe('granted');
      expect(result.current.permission).toBe('granted');
      expect(mockAddToast).toHaveBeenCalledWith('success', expect.stringContaining('Notifications'), expect.any(String));
    });

    it('retourne denied avec toast derreur', async () => {
      installNotification('denied');
      const { result } = renderHook(() => usePushNotifications());
      let perm!: string;
      await act(async () => { perm = await result.current.requestPermission(); });
      expect(perm).toBe('denied');
      expect(mockAddToast).toHaveBeenCalledWith('error', expect.stringContaining('Notifications'), expect.any(String));
    });

    it('retourne denied si Notification absent', async () => {
      uninstallNotification();
      const { result } = renderHook(() => usePushNotifications());
      let perm!: string;
      await act(async () => { perm = await result.current.requestPermission(); });
      expect(perm).toBe('denied');
      expect(mockAddToast).toHaveBeenCalledWith('error', expect.stringContaining('Notifications non support'), expect.any(String));
    });

    it('tombe en fallback Notification.permission si requestPermission jette', async () => {
      const notif = (window as any).Notification;
      notif.permission = 'granted';
      notif.requestPermission.mockRejectedValue(new Error('error'));
      const { result } = renderHook(() => usePushNotifications());
      let perm!: string;
      await act(async () => { perm = await result.current.requestPermission(); });
      expect(perm).toBe('granted');
      expect(result.current.permission).toBe('granted');
    });
  });

  // ─── subscribe ───────────────────────────────────────

  describe('subscribe', () => {
    it('s abonne avec cle VAPID', async () => {
      const sub = createMockSubscription({ endpoint: 'https://example.com/push/vapid' });
      mockRegistration.pushManager.subscribe.mockResolvedValue(sub);
      installNotification('granted');

      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));

      let ok!: boolean;
      await act(async () => { ok = await result.current.subscribe(); });
      expect(ok).toBe(true);
      expect(result.current.isSubscribed).toBe(true);
      expect(result.current.subscription!.endpoint).toBe('https://example.com/push/vapid');
      expect(mockRegistration.pushManager.subscribe).toHaveBeenCalledWith({
        userVisibleOnly: true,
        applicationServerKey: expect.any(Uint8Array),
      });
      expect(mockAddToast).toHaveBeenCalledWith('success', expect.any(String), expect.any(String));
    });

    it('tombe en fallback sans VAPID si premier appel echoue', async () => {
      const sub = createMockSubscription({ endpoint: 'https://example.com/push/fallback' });
      mockRegistration.pushManager.subscribe
        .mockRejectedValueOnce(new Error('VAPID failed'))
        .mockResolvedValueOnce(sub);
      installNotification('granted');

      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));

      let ok!: boolean;
      await act(async () => { ok = await result.current.subscribe(); });
      expect(ok).toBe(true);
      expect(mockRegistration.pushManager.subscribe).toHaveBeenCalledTimes(2);
      expect(mockRegistration.pushManager.subscribe).toHaveBeenLastCalledWith({
        userVisibleOnly: true,
      });
    });

    it('refuse si permission pas granted', async () => {
      installNotification('denied');
      const { result } = renderHook(() => usePushNotifications());
      let ok!: boolean;
      await act(async () => { ok = await result.current.subscribe(); });
      expect(ok).toBe(false);
      expect(mockAddToast).toHaveBeenCalled();
      expect(mockRegistration.pushManager.subscribe).not.toHaveBeenCalled();
    });

    it('refuse si pas de SW', async () => {
      uninstallSW();
      mockSWContainer.register.mockResolvedValue(null);
      installNotification('granted');

      const { result } = renderHook(() => usePushNotifications());
      let ok!: boolean;
      await act(async () => { ok = await result.current.subscribe(); });
      expect(ok).toBe(false);
      expect(mockAddToast).toHaveBeenCalled();
    });

    it('retourne false si abonnement echoue', async () => {
      mockRegistration.pushManager.subscribe.mockRejectedValue(new Error('Network error'));
      installNotification('granted');

      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));

      let ok!: boolean;
      await act(async () => { ok = await result.current.subscribe(); });
      expect(ok).toBe(false);
      expect(mockAddToast).toHaveBeenCalledWith('error', expect.any(String), expect.any(String));
    });

    it('persiste dans localStorage', async () => {
      const sub = createMockSubscription({ endpoint: 'https://example.com/push/persist' });
      mockRegistration.pushManager.subscribe.mockResolvedValue(sub);
      installNotification('granted');

      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));

      await act(async () => { await result.current.subscribe(); });
      const stored = JSON.parse(localStorage.getItem('mfg_push_subscription') || 'null');
      expect(stored).toBeTruthy();
      expect(stored.endpoint).toBe('https://example.com/push/persist');
    });
  });

  // ─── unsubscribe ─────────────────────────────────────

  describe('unsubscribe', () => {
    async function subscribeFirst(r: { current: { subscribe: () => Promise<boolean>; isSubscribed: boolean } }) {
      await act(async () => { await r.current.subscribe(); });
      expect(r.current.isSubscribed).toBe(true);
    }

    it('se desabonne et nettoye', async () => {
      const sub = createMockSubscription();
      mockRegistration.pushManager.subscribe.mockResolvedValue(sub);
      mockRegistration.pushManager.getSubscription.mockResolvedValue(sub);
      installNotification('granted');

      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));
      await subscribeFirst(result);

      let ok!: boolean;
      await act(async () => { ok = await result.current.unsubscribe(); });
      expect(ok).toBe(true);
      expect(result.current.isSubscribed).toBe(false);
      expect(result.current.subscription).toBeNull();
      expect(sub.unsubscribe).toHaveBeenCalled();
      expect(mockAddToast).toHaveBeenCalled();
    });

    it('nettoie localStorage', async () => {
      const sub = createMockSubscription();
      mockRegistration.pushManager.subscribe.mockResolvedValue(sub);
      mockRegistration.pushManager.getSubscription.mockResolvedValue(sub);
      installNotification('granted');

      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));
      await subscribeFirst(result);
      expect(localStorage.getItem('mfg_push_subscription')).toBeTruthy();

      await act(async () => { await result.current.unsubscribe(); });
      expect(localStorage.getItem('mfg_push_subscription')).toBeNull();
    });

    it('gere absence dabonnement', async () => {
      mockRegistration.pushManager.getSubscription.mockResolvedValue(null);
      installNotification('granted');

      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));

      let ok!: boolean;
      await act(async () => { ok = await result.current.unsubscribe(); });
      expect(ok).toBe(true);
      expect(result.current.isSubscribed).toBe(false);
    });

    it('retourne false si pas de SW', async () => {
      uninstallSW();
      installNotification('granted');

      const { result } = renderHook(() => usePushNotifications());
      let ok!: boolean;
      await act(async () => { ok = await result.current.unsubscribe(); });
      expect(ok).toBe(false);
    });
  });

  // ─── showLocalNotification ──────────────────────────

  describe('showLocalNotification', () => {
    const payload = {
      title: 'Test Notification',
      body: 'Ceci est un test.',
      tag: 'test-tag',
      data: { view: 'blog' },
    };

    it('affiche via SW registration.showNotification', async () => {
      installNotification('granted');
      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));

      act(() => { result.current.showLocalNotification(payload); });

      expect(mockRegistration.showNotification).toHaveBeenCalledWith('Test Notification', {
        body: 'Ceci est un test.',
        icon: '/logo.svg',
        badge: '/logo.svg',
        tag: 'test-tag',
        data: { view: 'blog' },
        requireInteraction: true,
        actions: undefined,
        vibrate: [200, 100, 200],
      });
    });

    it('ne fait rien si permission pas granted', () => {
      installNotification('denied');
      const { result } = renderHook(() => usePushNotifications());
      act(() => { result.current.showLocalNotification(payload); });
      expect(mockRegistration.showNotification).not.toHaveBeenCalled();
    });

    it('ne fait rien si Notification absent', () => {
      uninstallNotification();
      const { result } = renderHook(() => usePushNotifications());
      act(() => { result.current.showLocalNotification(payload); });
      expect(mockRegistration.showNotification).not.toHaveBeenCalled();
    });

    it('ne plante pas si SW pas disponible', () => {
      installNotification('granted');
      uninstallSW();
      const { result } = renderHook(() => usePushNotifications());
      expect(() => {
        act(() => { result.current.showLocalNotification(payload); });
      }).not.toThrow();
    });
  });

  // ─── Permission listener ────────────────────────────

  describe('permission au focus', () => {
    it('detecte un changement de permission au focus', () => {
      const { result } = renderHook(() => usePushNotifications());
      expect(result.current.permission).toBe('default');

      (window as any).Notification.permission = 'granted';
      act(() => { window.dispatchEvent(new Event('focus')); });
      expect(result.current.permission).toBe('granted');
    });

    it('nettoie le focus listener au demontage', () => {
      const removeSpy = vi.spyOn(window, 'removeEventListener');
      const { unmount } = renderHook(() => usePushNotifications());
      unmount();
      expect(removeSpy).toHaveBeenCalledWith('focus', expect.any(Function));
      removeSpy.mockRestore();
    });
  });

  // ─── Gestion derreur ────────────────────────────────

  describe('gestion derreur', () => {
    it('affiche message generique si erreur sans message', async () => {
      mockRegistration.pushManager.subscribe.mockRejectedValue(new Error());
      installNotification('granted');

      const { result } = renderHook(() => usePushNotifications());
      await waitFor(() => expect(result.current.swReady).toBe(true));

      await act(async () => { await result.current.subscribe(); });
      expect(mockAddToast).toHaveBeenCalledWith('error', expect.any(String), "Erreur lors de l'abonnement.");
    });

    it('swReady ne devient pas true si register echoue', async () => {
      mockSWContainer.register.mockResolvedValue(null);
      const { result } = renderHook(() => usePushNotifications());
      // Pas de waitFor ici — on veut verifier que ca reste false
      await new Promise((r) => setTimeout(r, 100));
      expect(result.current.swReady).toBe(false);
    });
  });
});
