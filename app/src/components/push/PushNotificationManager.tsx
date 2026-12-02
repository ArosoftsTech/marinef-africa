import { useState, useEffect } from 'react';
import { Bell, BellOff, BellRing, Loader2, Settings, X } from 'lucide-react';
import { usePushNotifications } from '../../hooks/usePushNotifications';

export default function PushNotificationManager() {
  const {
    permission,
    isSubscribed,
    swReady,
    requestPermission,
    subscribe,
    unsubscribe,
    showLocalNotification,
  } = usePushNotifications();

  const [expanded, setExpanded] = useState(false);
  const [testing, setTesting] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  // Auto-hide if notifications are not supported or already fully set up
  const isSupported = 'Notification' in window && 'serviceWorker' in navigator;

  useEffect(() => {
    if (!expanded) return;
    // Auto-collapse after 8 seconds
    const timer = setTimeout(() => setExpanded(false), 8000);
    return () => clearTimeout(timer);
  }, [expanded]);

  if (!isSupported) return null;

  // If permission is granted and subscribed, show compact icon only
  if (permission === 'granted' && isSubscribed) {
    return (
      <div className="fixed bottom-36 right-4 z-[9999]">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-9 h-9 rounded-full bg-emerald-500/90 text-white hover:bg-emerald-600 shadow-lg flex items-center justify-center transition-all cursor-pointer"
          title="Notifications activées"
          aria-label="Notifications activées"
        >
          <BellRing className="w-4 h-4" />
        </button>
        {expanded && (
          <div className="absolute bottom-12 right-0 w-64 bg-white border border-gray-100 rounded-xl shadow-xl p-4 space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BellRing className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold text-gray-800">Notifications actives</span>
              </div>
              <button onClick={() => setExpanded(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[10px] text-gray-500 font-sans leading-relaxed">
              Vous recevez les alertes et annonces en temps réel.
            </p>
            <div className="flex gap-2">
              <button
                onClick={async () => {
                  setTesting(true);
                  showLocalNotification({
                    title: '🔔 Test Marine Foundation',
                    body: 'Ceci est une notification de test. Les alertes fonctionnent correctement !',
                    tag: 'test-notification',
                  });
                  setTimeout(() => setTesting(false), 1000);
                }}
                className="flex-1 py-2 bg-[#0D2B45] text-white rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider hover:bg-[#1A4A6B] transition-colors cursor-pointer flex items-center justify-center gap-1"
              >
                {testing ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                <span>Tester</span>
              </button>
              <button
                onClick={async () => { setSubscribing(true); await unsubscribe(); setSubscribing(false); setExpanded(false); }}
                className="px-3 py-2 bg-red-500/10 text-red-500 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider hover:bg-red-500/20 transition-colors cursor-pointer flex items-center gap-1"
              >
                {subscribing ? <Loader2 className="w-3 h-3 animate-spin" /> : <BellOff className="w-3 h-3" />}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // If permission is denied, show nothing (user can re-enable via browser settings)
  if (permission === 'denied') return null;

  // Default state: show subtle prompt to enable notifications
  if (permission === 'default') {
    return (
      <div className="fixed bottom-36 right-4 z-[9999]">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-9 h-9 rounded-full bg-[#C9A84C]/90 text-[#0D2B45] hover:bg-[#C9A84C] shadow-lg flex items-center justify-center transition-all cursor-pointer animate-pulse"
          title="Activer les notifications"
          aria-label="Activer les notifications"
        >
          <Bell className="w-4 h-4" />
        </button>
        {expanded && (
          <div className="absolute bottom-12 right-0 w-72 bg-white border border-[#C9A84C]/30 rounded-xl shadow-xl p-5 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-800">Activer les alertes</h4>
                <p className="text-[10px] text-gray-500 font-sans mt-1 leading-relaxed">
                  Recevez les annonces d'impact, les nouveaux articles et les alertes terrain en temps réel.
                </p>
              </div>
            </div>

            {!swReady && (
              <div className="flex items-center gap-2 text-[10px] text-gray-400 font-mono">
                <Loader2 className="w-3 h-3 animate-spin text-[#C9A84C]" />
                <span>Préparation du service de notification...</span>
              </div>
            )}

            <button
              onClick={async () => {
                const result = await requestPermission();
                if (result === 'granted') {
                  setSubscribing(true);
                  await subscribe();
                  setSubscribing(false);
                }
                setExpanded(false);
              }}
              disabled={!swReady || subscribing}
              className="w-full py-2.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider hover:shadow-lg transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {subscribing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Bell className="w-3.5 h-3.5" />
              )}
              <span>Activer les notifications</span>
            </button>

            <button
              onClick={() => setExpanded(false)}
              className="w-full text-center text-[9px] text-gray-400 font-mono hover:text-gray-600 transition-colors cursor-pointer"
            >
              Plus tard
            </button>
          </div>
        )}
      </div>
    );
  }

  return null;
}
