import { useEffect, useRef } from 'react';
import { supabase, isSupabaseAvailable } from '../lib/supabase';

/**
 * Hook for Supabase Realtime subscriptions.
 * Automatically triggers a callback when data in a table changes.
 */
export function useRealtimeSubscription(
  table: string,
  onChange: () => void,
  enabled = true
) {
  const channelRef = useRef<any>(null);

  useEffect(() => {
    if (!enabled || !isSupabaseAvailable()) return;

    const channel = supabase
      .channel(`realtime:${table}:${Date.now()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        () => {
          onChange();
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [table, enabled, onChange]);
}
