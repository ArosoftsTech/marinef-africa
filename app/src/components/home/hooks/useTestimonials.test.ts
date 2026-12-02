import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTestimonials } from './useTestimonials';

describe('useTestimonials', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('initialise avec 5 témoignages et index 0', () => {
    const { result } = renderHook(() => useTestimonials());
    expect(result.current.testimonials).toHaveLength(5);
    expect(result.current.testimonialIndex).toBe(0);
  });

  it('setTestimonialIndex définit l\'index', () => {
    const { result } = renderHook(() => useTestimonials());
    act(() => result.current.setTestimonialIndex(2));
    expect(result.current.testimonialIndex).toBe(2);
  });

  it('handleNextTestimonial passe au suivant', () => {
    const { result } = renderHook(() => useTestimonials());
    act(() => result.current.handleNextTestimonial());
    expect(result.current.testimonialIndex).toBe(1);
  });

  it('handleNextTestimonial revient à 0 après le dernier', () => {
    const { result } = renderHook(() => useTestimonials());
    act(() => result.current.setTestimonialIndex(4));
    act(() => result.current.handleNextTestimonial());
    expect(result.current.testimonialIndex).toBe(0);
  });

  it('handlePrevTestimonial recule', () => {
    const { result } = renderHook(() => useTestimonials());
    act(() => result.current.setTestimonialIndex(2));
    act(() => result.current.handlePrevTestimonial());
    expect(result.current.testimonialIndex).toBe(1);
  });

  it('handlePrevTestimonial revient au dernier depuis 0', () => {
    const { result } = renderHook(() => useTestimonials());
    act(() => result.current.handlePrevTestimonial());
    expect(result.current.testimonialIndex).toBe(4);
  });

  it('auto-advance après 7s', () => {
    const { result } = renderHook(() => useTestimonials());
    expect(result.current.testimonialIndex).toBe(0);

    act(() => { vi.advanceTimersByTime(7000); });
    expect(result.current.testimonialIndex).toBe(1);

    act(() => { vi.advanceTimersByTime(7000); });
    expect(result.current.testimonialIndex).toBe(2);
  });

  it('chaque témoignage a les champs requis', () => {
    const { result } = renderHook(() => useTestimonials());
    result.current.testimonials.forEach(t => {
      expect(t).toHaveProperty('quote');
      expect(t).toHaveProperty('name');
      expect(t).toHaveProperty('role');
      expect(t).toHaveProperty('image');
      expect(t.quote.length).toBeGreaterThan(10);
    });
  });
});
