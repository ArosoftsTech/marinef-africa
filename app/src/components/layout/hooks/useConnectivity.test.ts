import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useConnectivity } from './useConnectivity';

describe('useConnectivity', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Simuler le mode online par défaut
    Object.defineProperty(navigator, 'onLine', { value: true, writable: true, configurable: true });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('initialise en mode online', () => {
    const { result } = renderHook(() => useConnectivity());
    expect(result.current.isOnline).toBe(true);
    expect(result.current.showConnectionToast).toBe(false);
  });

  it('détecte le passage hors-ligne', () => {
    const { result } = renderHook(() => useConnectivity());

    act(() => {
      Object.defineProperty(navigator, 'onLine', { value: false, writable: true });
      window.dispatchEvent(new Event('offline'));
    });

    expect(result.current.isOnline).toBe(false);
    expect(result.current.showConnectionToast).toBe(true);
  });

  it('détecte le retour en ligne', () => {
    const { result } = renderHook(() => useConnectivity());

    // D'abord hors-ligne
    act(() => {
      Object.defineProperty(navigator, 'onLine', { value: false, writable: true });
      window.dispatchEvent(new Event('offline'));
    });
    expect(result.current.isOnline).toBe(false);

    // Puis retour en ligne
    act(() => {
      Object.defineProperty(navigator, 'onLine', { value: true, writable: true });
      window.dispatchEvent(new Event('online'));
    });

    expect(result.current.isOnline).toBe(true);
    expect(result.current.showConnectionToast).toBe(true);
  });

  it('masque le toast de connexion après 4 secondes', () => {
    const { result } = renderHook(() => useConnectivity());

    act(() => {
      Object.defineProperty(navigator, 'onLine', { value: true, writable: true });
      window.dispatchEvent(new Event('online'));
    });
    expect(result.current.showConnectionToast).toBe(true);

    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(result.current.showConnectionToast).toBe(false);
  });

  it('supprime les event listeners au démontage', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useConnectivity());

    unmount();

    expect(removeSpy).toHaveBeenCalledWith('online', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('offline', expect.any(Function));
  });
});
