import { useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from '../components/ui/Toast';
import { logger } from '../lib/logger';

// ─── Types ────────────────────────────────────────────

export type PushPermission = 'default' | 'granted' | 'denied';

export interface PushAction {
  action: string;
  title: string;
  icon?: string;
}

export interface PushPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: Record<string, any>;
  requireInteraction?: boolean;
  actions?: PushAction[];
}

export interface PushSubscriptionInfo {
  endpoint: string;
  p256dh: string;
  auth: string;
}

interface UsePushNotificationsReturn {
  permission: PushPermission;
  isSubscribed: boolean;
  subscription: PushSubscriptionInfo | null;
  swReady: boolean;
  requestPermission: () => Promise<PushPermission>;
  subscribe: () => Promise<boolean>;
  unsubscribe: () => Promise<boolean>;
  showLocalNotification: (payload: PushPayload) => void;
}

// ─── Helpers ──────────────────────────────────────────

const SW_PATH = '/sw.js';
const SUBSCRIPTION_STORAGE_KEY = 'mfg_push_subscription';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

function getStoredSubscription(): PushSubscriptionInfo | null {
  try {
    return JSON.parse(localStorage.getItem(SUBSCRIPTION_STORAGE_KEY) || "null");
  } catch { return null; }
}

function storeSubscription(info: PushSubscriptionInfo | null) {
  if (info) {
    localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, JSON.stringify(info));
  } else {
    localStorage.removeItem(SUBSCRIPTION_STORAGE_KEY);
  }
}

function registerSW(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return Promise.resolve(null);
  return navigator.serviceWorker.register(SW_PATH).catch(() => null);
}

function getSW(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return Promise.resolve(null);
  return navigator.serviceWorker.ready.catch(() => null);
}

// ─── Hook ─────────────────────────────────────────────

export function usePushNotifications(): UsePushNotificationsReturn {
  const { addToast } = useToast();
  const [permission, setPermission] = useState<PushPermission>(
    "Notification" in window ? Notification.permission as PushPermission : "denied"
  );
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscription, setSubscription] = useState<PushSubscriptionInfo | null>(getStoredSubscription());
  const [swReady, setSwReady] = useState(false);
  const swRegistrationRef = useRef<ServiceWorkerRegistration | null>(null);

  // Register SW on mount + listen for navigation messages from SW
  useEffect(() => {
    // Listen for navigation messages from service worker (notification clicks)
    const handleSWMessage = (event: MessageEvent) => {
      if (event.data?.type === 'NAVIGATE') {
        const { view } = event.data.payload || {};
        if (view) {
          // Navigate to the target view — the hashchange listener picks it up
          window.location.hash = view;
        }
        // Note: postId selection (scrolling to a specific blog post) is handled
        // via React state (setSelectedPost), not URL hash. The user lands on
        // the blog page and can click the post from there.
      }
    };

    navigator.serviceWorker?.addEventListener('message', handleSWMessage);

    registerSW().then((reg) => {
      if (reg) {
        swRegistrationRef.current = reg;
        setSwReady(true);

        // Check existing subscription
        reg.pushManager.getSubscription().then((sub) => {
          if (sub) {
            const subInfo: PushSubscriptionInfo = {
              endpoint: sub.endpoint,
              p256dh: arrayBufferToBase64(sub.getKey("p256dh")),
              auth: arrayBufferToBase64(sub.getKey("auth")),
            };
            setSubscription(subInfo);
            setIsSubscribed(true);
            storeSubscription(subInfo);
          } else {
            // Check stored subscription
            const stored = getStoredSubscription();
            if (stored) {
              setSubscription(stored);
              setIsSubscribed(true);
            }
          }
        });
      }
    });

    return () => {
      navigator.serviceWorker?.removeEventListener('message', handleSWMessage);
    };
  }, []);

  // Listen for permission changes
  useEffect(() => {
    if (!("Notification" in window)) return;
    const checkPermission = () => setPermission(Notification.permission as PushPermission);
    window.addEventListener("focus", checkPermission);
    return () => window.removeEventListener("focus", checkPermission);
  }, []);

  // ─── Request Permission ────────────────────────────
  const requestPermission = useCallback(async (): Promise<PushPermission> => {
    if (!("Notification" in window)) {
      addToast("error", "Notifications non supportées", "Votre navigateur ne supporte pas les notifications.");
      return "denied";
    }

    let result: PushPermission;
    try {
      result = await Notification.requestPermission() as PushPermission;
    } catch {
      result = Notification.permission as PushPermission;
    }

    setPermission(result);

    if (result === "granted") {
      addToast("success", "Notifications activées", "Vous recevrez les alertes et annonces en temps réel.");
    } else if (result === "denied") {
      addToast("error", "Notifications bloquées", "Vous pouvez modifier ce choix dans les paramètres de votre navigateur.");
    }

    return result;
  }, [addToast]);

  // ─── Subscribe to Push ─────────────────────────────
  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!("Notification" in window) || Notification.permission !== "granted") {
      addToast("error", "Permission requise", "Veuillez d'abord activer les notifications.");
      return false;
    }

    try {
      const reg = swRegistrationRef.current || await getSW();
      if (!reg) {
        addToast("error", "Service Worker", "Impossible d'enregistrer le service worker.");
        return false;
      }

      // TODO: Replace with your VAPID public key from your push server (https://console.firebase.google.com or web-push-codelab.glitch.me)
      // This mock key allows testing on localhost without a push server
      const vapidPublicKey = "BEl62iUYgUivxIkv69yViEuiBIa-Ib9Smcrv7cyo1cf8YiQ5hGmtHg3qVrFZfO0f2D3aG3nG3nG3nG3nG3nG3nE";
      const applicationServerKey = urlBase64ToUint8Array(vapidPublicKey);

      let sub: PushSubscription;
      try {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: applicationServerKey as unknown as BufferSource,
        });
      } catch {
        // Fallback: subscribe without VAPID key (works on localhost / for local dev)
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
        });
      }

      const subInfo: PushSubscriptionInfo = {
        endpoint: sub.endpoint,
        p256dh: arrayBufferToBase64(sub.getKey("p256dh")),
        auth: arrayBufferToBase64(sub.getKey("auth")),
      };

      setSubscription(subInfo);
      setIsSubscribed(true);
      storeSubscription(subInfo);

      addToast("success", "Abonné aux alertes", "Vous recevrez les notifications push en temps réel.");
      return true;
    } catch (err: any) {
      logger.error("[PushNotifications] Subscribe failed:", err);
      addToast("error", "Abonnement échoué", err?.message || "Erreur lors de l'abonnement.");
      return false;
    }
  }, [addToast]);

  // ─── Unsubscribe ────────────────────────────────────
  const unsubscribe = useCallback(async (): Promise<boolean> => {
    try {
      const reg = swRegistrationRef.current || await getSW();
      if (!reg) return false;

      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await sub.unsubscribe();
      }

      setSubscription(null);
      setIsSubscribed(false);
      storeSubscription(null);

      addToast("info", "Désabonné", "Vous ne recevrez plus de notifications push.");
      return true;
    } catch (err: any) {
      logger.error("[PushNotifications] Unsubscribe failed:", err);
      return false;
    }
  }, [addToast]);

  // ─── Show Local Notification ───────────────────────
  const showLocalNotification = useCallback((payload: PushPayload) => {
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    try {
      if (swRegistrationRef.current) {
        (swRegistrationRef.current as any).showNotification(payload.title, {
          body: payload.body,
          icon: payload.icon || "/logo.svg",
          badge: payload.badge || "/logo.svg",
          tag: payload.tag,
          data: payload.data,
          requireInteraction: payload.requireInteraction ?? true,
          actions: payload.actions,
          vibrate: [200, 100, 200],
        });
      } else {
        new Notification(payload.title, {
          body: payload.body,
          icon: payload.icon || "/logo.svg",
          tag: payload.tag,
          data: payload.data,
          requireInteraction: payload.requireInteraction ?? true,
        });
      }
    } catch (err) {
      logger.warn("[PushNotifications] showNotification failed:", err);
    }
  }, []);

  return {
    permission,
    isSubscribed,
    subscription,
    swReady,
    requestPermission,
    subscribe,
    unsubscribe,
    showLocalNotification,
  };
}

// ─── Utility ──────────────────────────────────────────

function arrayBufferToBase64(buffer: ArrayBuffer | null): string {
  if (!buffer) return "";
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
