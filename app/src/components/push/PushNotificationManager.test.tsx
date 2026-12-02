import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import PushNotificationManager from './PushNotificationManager';

// ============================================================
// Mocks hoisted
// ============================================================

const mockRequestPermission = vi.hoisted(() => vi.fn().mockResolvedValue('default'));
const mockSubscribe = vi.hoisted(() => vi.fn().mockResolvedValue(true));
const mockUnsubscribe = vi.hoisted(() => vi.fn().mockResolvedValue(true));
const mockShowLocalNotification = vi.hoisted(() => vi.fn());

const mockUsePushNotifications = vi.hoisted(() => vi.fn());

vi.mock('../../hooks/usePushNotifications', () => ({
  usePushNotifications: mockUsePushNotifications,
}));

// Mock lucide-react icons
vi.mock('lucide-react', () => {
  const icon = (name: string) => (props: any) => {
    const { className, ...rest } = props;
    return <svg data-testid={`icon-${name}`} className={className} {...rest} />;
  };
  return {
    Bell: icon('Bell'),
    BellOff: icon('BellOff'),
    BellRing: icon('BellRing'),
    Loader2: ({ className, ...props }: any) => (
      <svg data-testid="icon-Loader2" className={className} {...props} />
    ),
    X: icon('X'),
    Settings: icon('Settings'),
  };
});

// ============================================================
// Helpers
// ============================================================

function mockPermissionState(overrides: Partial<ReturnType<typeof mockUsePushNotifications>> = {}) {
  const defaults = {
    permission: 'default' as const,
    isSubscribed: false,
    swReady: true,
    requestPermission: mockRequestPermission,
    subscribe: mockSubscribe,
    unsubscribe: mockUnsubscribe,
    showLocalNotification: mockShowLocalNotification,
  };
  mockUsePushNotifications.mockReturnValue({ ...defaults, ...overrides });
}

function installNotification(permission: NotificationPermission = 'default') {
  const Notif = vi.fn() as unknown as typeof Notification & { permission: NotificationPermission; requestPermission: ReturnType<typeof vi.fn> };
  Notif.permission = permission;
  Notif.requestPermission = mockRequestPermission;
  Object.defineProperty(window, 'Notification', { writable: true, configurable: true, value: Notif });
}

function installSW() {
  Object.defineProperty(navigator, 'serviceWorker', {
    writable: true, configurable: true,
    value: { register: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() },
  });
}

function uninstallNotification() { delete (window as any).Notification; }
function uninstallSW() { delete (navigator as any).serviceWorker; }

// ============================================================
// Tests
// ============================================================

describe('PushNotificationManager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    installNotification('default');
    installSW();
    mockPermissionState();
  });

  afterEach(() => {
    uninstallNotification();
    uninstallSW();
    vi.useRealTimers();
  });

  // ─── Non supporté ──────────────────────────────────

  describe('non supporte', () => {
    it('retourne null si Notification absent', () => {
      uninstallNotification();
      const { container } = render(<PushNotificationManager />);
      expect(container.innerHTML).toBe('');
    });

    it('retourne null si serviceWorker absent', () => {
      uninstallSW();
      const { container } = render(<PushNotificationManager />);
      expect(container.innerHTML).toBe('');
    });
  });

  // ─── Permission = default ───────────────────────────

  describe('permission default', () => {
    beforeEach(() => {
      mockPermissionState({ permission: 'default', isSubscribed: false, swReady: true });
    });

    it('affiche le bouton cloche quand permission=default', () => {
      render(<PushNotificationManager />);
      expect(screen.getByLabelText('Activer les notifications')).toBeInTheDocument();
    });

    it('le panneau est masque par defaut', () => {
      render(<PushNotificationManager />);
      expect(screen.queryByText('Activer les alertes')).not.toBeInTheDocument();
    });

    it('affiche le panneau apres clic sur la cloche', async () => {
      render(<PushNotificationManager />);
      await act(async () => {
        fireEvent.click(screen.getByLabelText('Activer les notifications'));
      });
      expect(screen.getByText('Activer les alertes')).toBeInTheDocument();
      expect(screen.getByText('Plus tard')).toBeInTheDocument();
    });

    it('affiche le bouton Activer les notifications', async () => {
      render(<PushNotificationManager />);
      await act(async () => {
        fireEvent.click(screen.getByLabelText('Activer les notifications'));
      });
      expect(screen.getByText('Activer les notifications')).toBeInTheDocument();
    });

    it('montre le message de preparation si swReady=false', async () => {
      mockPermissionState({ permission: 'default', swReady: false });
      render(<PushNotificationManager />);
      await act(async () => {
        fireEvent.click(screen.getByLabelText('Activer les notifications'));
      });
      expect(screen.getByText(/Préparation du service de notification/)).toBeInTheDocument();
    });

    it('appelle requestPermission puis subscribe au clic sur Activer', async () => {
      mockRequestPermission.mockResolvedValue('granted');
      render(<PushNotificationManager />);
      await act(async () => {
        fireEvent.click(screen.getByLabelText('Activer les notifications'));
      });
      await act(async () => {
        fireEvent.click(screen.getByText('Activer les notifications'));
      });
      expect(mockRequestPermission).toHaveBeenCalled();
      expect(mockSubscribe).toHaveBeenCalled();
    });

    it('ne souscrit pas si requestPermission retourne denied', async () => {
      mockRequestPermission.mockResolvedValue('denied');
      render(<PushNotificationManager />);
      await act(async () => {
        fireEvent.click(screen.getByLabelText('Activer les notifications'));
      });
      await act(async () => {
        fireEvent.click(screen.getByText('Activer les notifications'));
      });
      expect(mockRequestPermission).toHaveBeenCalled();
      expect(mockSubscribe).not.toHaveBeenCalled();
    });

    it('ferme le panneau au clic sur Plus tard', async () => {
      render(<PushNotificationManager />);
      await act(async () => {
        fireEvent.click(screen.getByLabelText('Activer les notifications'));
      });
      expect(screen.getByText('Activer les alertes')).toBeInTheDocument();

      await act(async () => {
        fireEvent.click(screen.getByText('Plus tard'));
      });
      expect(screen.queryByText('Activer les alertes')).not.toBeInTheDocument();
    });
  });

  // ─── Permission = granted + subscribed ──────────────

  describe('permission granted et subscribed', () => {
    beforeEach(() => {
      mockPermissionState({ permission: 'granted', isSubscribed: true, swReady: true });
    });

    it('affiche l icone compacte BellRing', () => {
      render(<PushNotificationManager />);
      expect(screen.getByTitle('Notifications activées')).toBeInTheDocument();
    });

    it('le panneau est masque par defaut', () => {
      render(<PushNotificationManager />);
      expect(screen.queryByText('Notifications actives')).not.toBeInTheDocument();
    });

    it('affiche le panneau apres clic sur BellRing', async () => {
      render(<PushNotificationManager />);
      await act(async () => {
        fireEvent.click(screen.getByTitle('Notifications activées'));
      });
      expect(screen.getByText('Notifications actives')).toBeInTheDocument();
      expect(screen.getByText('Tester')).toBeInTheDocument();
    });

    it('appelle showLocalNotification au clic sur Tester', async () => {
      render(<PushNotificationManager />);
      await act(async () => {
        fireEvent.click(screen.getByTitle('Notifications activées'));
      });
      await act(async () => {
        fireEvent.click(screen.getByText('Tester'));
      });
      expect(mockShowLocalNotification).toHaveBeenCalledWith({
        title: expect.stringContaining('Test'),
        body: expect.any(String),
        tag: 'test-notification',
      });
    });

    it('appelle unsubscribe au clic sur le bouton BellOff', async () => {
      render(<PushNotificationManager />);
      await act(async () => {
        fireEvent.click(screen.getByTitle('Notifications activées'));
      });
      // Le bouton BellOff n'a pas de texte — utiliser le testid
      const unsubscribeContainer = screen.getByTestId('icon-BellOff').closest('button');
      expect(unsubscribeContainer).toBeTruthy();
      await act(async () => {
        fireEvent.click(unsubscribeContainer!);
      });
      expect(mockUnsubscribe).toHaveBeenCalled();
    });

    it('ferme le panneau apres unsubscribe', async () => {
      render(<PushNotificationManager />);
      await act(async () => {
        fireEvent.click(screen.getByTitle('Notifications activées'));
      });
      expect(screen.getByText('Notifications actives')).toBeInTheDocument();

      const bellOffBtn = screen.getByTestId('icon-BellOff').closest('button')!;
      await act(async () => {
        fireEvent.click(bellOffBtn);
      });
      // Le panneau se ferme
      expect(screen.queryByText('Notifications actives')).not.toBeInTheDocument();
    });
  });

  // ─── Permission = denied ────────────────────────────

  describe('permission denied', () => {
    it('retourne null quand permission=denied', () => {
      mockPermissionState({ permission: 'denied', isSubscribed: false });
      const { container } = render(<PushNotificationManager />);
      expect(container.innerHTML).toBe('');
    });
  });

  // ─── Permutation entre etats ────────────────────────

  describe('permutation', () => {
    it('passe de default a granted+subscribed apres subscribe', async () => {
      // Commence en etat default
      mockPermissionState({ permission: 'default', isSubscribed: false, swReady: true });
      const { rerender } = render(<PushNotificationManager />);
      expect(screen.getByLabelText('Activer les notifications')).toBeInTheDocument();

      // Simule le changement d'etat apres subscription
      mockPermissionState({ permission: 'granted', isSubscribed: true, swReady: true });
      rerender(<PushNotificationManager />);
      expect(screen.getByTitle('Notifications activées')).toBeInTheDocument();
    });
  });

  // ─── Collapse automatique ───────────────────────────

  describe('collapse auto', () => {
    it('ferme le panneau apres 8 secondes', async () => {
      vi.useFakeTimers();
      render(<PushNotificationManager />);

      await act(async () => {
        fireEvent.click(screen.getByLabelText('Activer les notifications'));
      });
      expect(screen.getByText('Activer les alertes')).toBeInTheDocument();

      // Avancer de 8 secondes
      await act(async () => {
        vi.advanceTimersByTime(8000);
      });

      expect(screen.queryByText('Activer les alertes')).not.toBeInTheDocument();
      vi.useRealTimers();
    });

    it('annule le timer si le panneau est referme manuellement avant 8s', async () => {
      vi.useFakeTimers();
      render(<PushNotificationManager />);

      await act(async () => {
        fireEvent.click(screen.getByLabelText('Activer les notifications'));
      });
      expect(screen.getByText('Activer les alertes')).toBeInTheDocument();

      // Refermer manuellement apres 2s
      await act(async () => {
        fireEvent.click(screen.getByLabelText('Activer les notifications'));
      });

      // Avancer a 10s — le timer aurait du etre annule
      await act(async () => {
        vi.advanceTimersByTime(10000);
      });

      // Ne devrait pas se rouvrir
      expect(screen.queryByText('Activer les alertes')).not.toBeInTheDocument();
      vi.useRealTimers();
    });
  });
});
