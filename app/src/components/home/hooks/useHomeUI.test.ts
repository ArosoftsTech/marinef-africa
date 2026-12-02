import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useHomeUI } from './useHomeUI';

describe('useHomeUI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initialise avec les valeurs par défaut', () => {
    const { result } = renderHook(() => useHomeUI());
    expect(result.current.projectThemeFilter).toBe('all');
    expect(result.current.quickActionsOpen).toBe(false);
    expect(result.current.selectedAxe).toBeNull();
  });

  it('setProjectThemeFilter met à jour le filtre', () => {
    const { result } = renderHook(() => useHomeUI());
    act(() => result.current.setProjectThemeFilter('Éducation'));
    expect(result.current.projectThemeFilter).toBe('Éducation');
  });

  it('setQuickActionsOpen bascule l\'état', () => {
    const { result } = renderHook(() => useHomeUI());
    act(() => result.current.setQuickActionsOpen(true));
    expect(result.current.quickActionsOpen).toBe(true);
    act(() => result.current.setQuickActionsOpen(false));
    expect(result.current.quickActionsOpen).toBe(false);
  });

  it('setSelectedAxe définit l\'axe', () => {
    const { result } = renderHook(() => useHomeUI());
    act(() => result.current.setSelectedAxe(3));
    expect(result.current.selectedAxe).toBe(3);
    act(() => result.current.setSelectedAxe(null));
    expect(result.current.selectedAxe).toBeNull();
  });

  it('filteredProjects retourne tous les projets quand filtre=all', () => {
    const { result } = renderHook(() => useHomeUI());
    expect(result.current.filteredProjects.length).toBeGreaterThanOrEqual(4);
  });

  it('filteredProjects filtre par catégorie', () => {
    const { result } = renderHook(() => useHomeUI());
    act(() => result.current.setProjectThemeFilter('éducation'));
    expect(result.current.filteredProjects.every(p => p.category.toLowerCase() === 'éducation')).toBe(true);
  });
});
