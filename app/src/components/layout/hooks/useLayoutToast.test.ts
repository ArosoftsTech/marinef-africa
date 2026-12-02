import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLayoutToast } from './useLayoutToast';

describe('useLayoutToast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('initialise avec toast null', () => {
    const { result } = renderHook(() => useLayoutToast('FR'));
    expect(result.current.toast).toBeNull();
  });

  it('ne montre pas de toast au premier rendu (isFirstMount ignore le montage initial)', () => {
    const { result } = renderHook(() => useLayoutToast('FR'));
    // Le tout premier rendu avec la langue initiale ne déclenche pas de toast
    expect(result.current.toast).toBeNull();
  });

  it('montre un toast dès le premier changement de langue', () => {
    const { result, rerender } = renderHook((lang: string) => useLayoutToast(lang), {
      initialProps: 'FR',
    });

    // Premier changement de langue (FR → EN) → doit montrer le toast
    rerender('EN');
    expect(result.current.toast).not.toBeNull();
    expect(result.current.toast?.message).toContain('English');
    expect(result.current.toast?.type).toBe('success');
  });

  it('montre un toast au deuxième changement de langue', () => {
    const { result, rerender } = renderHook((lang: string) => useLayoutToast(lang), {
      initialProps: 'FR',
    });

    // Premier changement
    rerender('EN');
    expect(result.current.toast).not.toBeNull();

    // Deuxième changement
    rerender('PT');
    expect(result.current.toast?.message).toContain('Português');
    expect(result.current.toast?.type).toBe('success');
  });

  it('affiche le message Français quand la langue n\'est pas reconnue', () => {
    const { result, rerender } = renderHook((lang: string) => useLayoutToast(lang), {
      initialProps: 'FR',
    });

    rerender('DE'); // Langue inconnue
    rerender('FR'); // Déclenche le toast (2e changement après FR initial)
    expect(result.current.toast?.message).toContain('Français');
  });

  it('auto-dismiss le toast après 4500ms', () => {
    const { result, rerender } = renderHook((lang: string) => useLayoutToast(lang), {
      initialProps: 'FR',
    });

    // 2 changements pour déclencher le toast
    rerender('EN');
    rerender('PT');
    expect(result.current.toast).not.toBeNull();

    // Avancer le temps de 4500ms
    act(() => {
      vi.advanceTimersByTime(4500);
    });

    expect(result.current.toast).toBeNull();
  });

  it('setToast peut définir manuellement un toast', () => {
    const { result } = renderHook(() => useLayoutToast('FR'));

    act(() => {
      result.current.setToast({ message: 'Message test', type: 'error' });
    });

    expect(result.current.toast).toEqual({ message: 'Message test', type: 'error' });
  });

  it('setToast(null) efface le toast manuellement', () => {
    const { result } = renderHook(() => useLayoutToast('FR'));

    act(() => {
      result.current.setToast({ message: 'Test', type: 'success' });
    });
    expect(result.current.toast).not.toBeNull();

    act(() => {
      result.current.setToast(null);
    });
    expect(result.current.toast).toBeNull();
  });
});
