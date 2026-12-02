import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useScrollProgress } from './useScrollProgress';

describe('useScrollProgress', () => {
  beforeEach(() => {
    // Set up a predictable scroll geometry
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true });
    Object.defineProperty(document.documentElement, 'scrollHeight', { value: 2000, writable: true, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true, configurable: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initialise à 0', () => {
    const { result } = renderHook(() => useScrollProgress());
    expect(result.current).toBe(0);
  });

  it('calcule le pourcentage de progression lors du scroll', () => {
    const { result } = renderHook(() => useScrollProgress());

    act(() => {
      window.scrollY = 500; // 500 / (2000 - 1000) = 50%
      window.dispatchEvent(new Event('scroll'));
    });

    expect(result.current).toBeCloseTo(50, 1);
  });

  it('retourne 0 si la hauteur du document est nulle', () => {
    Object.defineProperty(document.documentElement, 'scrollHeight', { value: 1000, writable: true });
    Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });

    const { result } = renderHook(() => useScrollProgress());

    act(() => {
      window.scrollY = 100;
      window.dispatchEvent(new Event('scroll'));
    });

    expect(result.current).toBe(0);
  });

  it('retourne 100 quand on est tout en bas', () => {
    const { result } = renderHook(() => useScrollProgress());

    act(() => {
      window.scrollY = 1000; // 1000 / (2000 - 1000) = 100%
      window.dispatchEvent(new Event('scroll'));
    });

    expect(result.current).toBeCloseTo(100, 1);
  });

  it('supprime l\'event listener au démontage', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useScrollProgress());

    unmount();

    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
  });

  it('accepte des dépendances personnalisées', () => {
    const { result, rerender } = renderHook(
      (deps: any[]) => useScrollProgress(deps),
      { initialProps: ['a'] as any[] },
    );

    // Déclencher un scroll
    act(() => {
      window.scrollY = 500;
      window.dispatchEvent(new Event('scroll'));
    });

    expect(result.current).toBeCloseTo(50, 1);
  });
});
