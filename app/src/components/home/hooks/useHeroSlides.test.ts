import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useHeroSlides } from './useHeroSlides';

const FAKE_SUPABASE_URL = 'https://fake.supabase.co';

const mockSlidesData = [
  { id: 's1', image_url: `${FAKE_SUPABASE_URL}/storage/v1/object/public/medias/slides/img1.jpg`, title: 'Slide 1', subtitle: 'Sub 1', description: 'Desc 1', primary_btn_text: 'Btn 1', secondary_btn_text: 'Btn 2', sort_order: 0 },
  { id: 's2', image_url: `${FAKE_SUPABASE_URL}/storage/v1/object/public/medias/slides/img2.jpg`, title: 'Slide 2', subtitle: 'Sub 2', description: 'Desc 2', primary_btn_text: 'Btn 3', secondary_btn_text: 'Btn 4', sort_order: 1 },
  { id: 's3', image_url: `${FAKE_SUPABASE_URL}/storage/v1/object/public/medias/slides/img3.jpg`, title: 'Slide 3', subtitle: 'Sub 3', description: 'Desc 3', primary_btn_text: 'Btn 5', secondary_btn_text: 'Btn 6', sort_order: 2 },
];

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        order: vi.fn(() => Promise.resolve({ data: mockSlidesData, error: null })),
      })),
    })),
  },
  isSupabaseAvailable: vi.fn(() => true),
  supabaseUrl: 'https://fake.supabase.co',
}));

vi.mock('../../../lib/db', () => ({
  mapDbHeroSlideToHeroSlide: vi.fn((s: any) => ({
    id: s.id,
    imageUrl: s.image_url,
    title: s.title || '',
    subtitle: s.subtitle || '',
    description: s.description || undefined,
    primaryBtnText: s.primary_btn_text || undefined,
    secondaryBtnText: s.secondary_btn_text || undefined,
  })),
}));

describe('useHeroSlides', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('charge les slides au montage', async () => {
    const { result } = renderHook(() => useHeroSlides());
    await vi.waitFor(() => expect(result.current.slides.length).toBe(3));
    expect(result.current.slides[0].title).toBe('Slide 1');
  });

  it('initialise currentSlideIndex à 0', () => {
    const { result } = renderHook(() => useHeroSlides());
    expect(result.current.currentSlideIndex).toBe(0);
  });

  it('setCurrentSlideIndex définit l\'index', () => {
    const { result } = renderHook(() => useHeroSlides());
    act(() => result.current.setCurrentSlideIndex(2));
    expect(result.current.currentSlideIndex).toBe(2);
  });

  it('auto-advance après 6.5s', async () => {
    const { result } = renderHook(() => useHeroSlides());
    await vi.waitFor(() => expect(result.current.slides.length).toBe(3));
    expect(result.current.currentSlideIndex).toBe(0);

    act(() => { vi.advanceTimersByTime(6500); });
    expect(result.current.currentSlideIndex).toBe(1);

    act(() => { vi.advanceTimersByTime(6500); });
    expect(result.current.currentSlideIndex).toBe(2);
  });

  it('revient à 0 après le dernier slide', async () => {
    const { result } = renderHook(() => useHeroSlides());
    await vi.waitFor(() => expect(result.current.slides.length).toBe(3));
    act(() => result.current.setCurrentSlideIndex(2));

    act(() => { vi.advanceTimersByTime(6500); });
    expect(result.current.currentSlideIndex).toBe(0);
  });

  it('supprime les event listeners au démontage', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useHeroSlides());

    unmount();

    expect(removeSpy).toHaveBeenCalledWith('mfg_data_changed', expect.any(Function));
  });
});
