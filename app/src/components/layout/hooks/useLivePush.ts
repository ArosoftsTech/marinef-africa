import { useState, useEffect } from 'react';

export interface LivePush {
  id: number;
  title: string;
  msg: string;
  target: string;
}

function playChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.frequency.setValueAtTime(880, now);
    gain1.gain.setValueAtTime(0.08, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.35);
  } catch {
    // Audio may be blocked by browser auto-play policy
  }
}

export function useLivePush(): {
  livePush: LivePush | null;
  dismissPush: () => void;
} {
  const [livePush, setLivePush] = useState<LivePush | null>(null);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'marinef_last_live_push' && e.newValue) {
        try {
          setLivePush(JSON.parse(e.newValue));
          playChime();
        } catch {
          // ignore parse errors
        }
      }
    };

    const handleCustomEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setLivePush(customEvent.detail);
        playChime();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('marinef_custom_live_push', handleCustomEvent);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('marinef_custom_live_push', handleCustomEvent);
    };
  }, []);

  const dismissPush = () => setLivePush(null);

  return { livePush, dismissPush };
}
