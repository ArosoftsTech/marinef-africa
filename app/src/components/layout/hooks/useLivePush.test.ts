import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLivePush, LivePush } from './useLivePush';

describe('useLivePush', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('initialise avec livePush null', () => {
    const { result } = renderHook(() => useLivePush());
    expect(result.current.livePush).toBeNull();
  });

  it('dismissPush remet livePush à null', () => {
    const { result } = renderHook(() => useLivePush());

    // Simuler une réception de push via event custom
    act(() => {
      window.dispatchEvent(new CustomEvent('marinef_custom_live_push', {
        detail: { id: 1, title: 'Test', msg: 'Message', target: 'all' },
      }));
    });
    expect(result.current.livePush).not.toBeNull();

    act(() => {
      result.current.dismissPush();
    });
    expect(result.current.livePush).toBeNull();
  });

  it('reçoit un push via storage event', () => {
    const { result } = renderHook(() => useLivePush());

    const pushData: LivePush = { id: 42, title: 'Urgent', msg: 'Alerte test', target: 'all' };

    act(() => {
      const event = new StorageEvent('storage', {
        key: 'marinef_last_live_push',
        newValue: JSON.stringify(pushData),
      });
      window.dispatchEvent(event);
    });

    expect(result.current.livePush).toEqual(pushData);
  });

  it('reçoit un push via custom event', () => {
    const { result } = renderHook(() => useLivePush());

    const pushData: LivePush = { id: 99, title: 'Nouveau', msg: 'Message custom', target: 'admin' };

    act(() => {
      window.dispatchEvent(new CustomEvent('marinef_custom_live_push', {
        detail: pushData,
      }));
    });

    expect(result.current.livePush).toEqual(pushData);
  });

  it('ignore un storage event avec une clé différente', () => {
    const { result } = renderHook(() => useLivePush());

    act(() => {
      const event = new StorageEvent('storage', {
        key: 'some_other_key',
        newValue: JSON.stringify({ id: 1 }),
      });
      window.dispatchEvent(event);
    });

    expect(result.current.livePush).toBeNull();
  });

  it('supprime les event listeners au démontage', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useLivePush());

    unmount();

    expect(removeSpy).toHaveBeenCalledWith('storage', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('marinef_custom_live_push', expect.any(Function));
  });
});
