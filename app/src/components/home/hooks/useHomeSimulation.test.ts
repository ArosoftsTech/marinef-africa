import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useHomeSimulation } from './useHomeSimulation';

// vi.mock est hoisted automatiquement — vi.hoisted fournit une variable initialisée avant le mock
const { mockRunSimulation } = vi.hoisted(() => ({
  mockRunSimulation: vi.fn(),
}));

vi.mock('../../../lib/simulationEngine', () => ({
  runSimulation: mockRunSimulation,
}));

describe('useHomeSimulation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRunSimulation.mockImplementation((_axeId, _actionType, _language, callbacks) => {
      callbacks.setSimulationLogs(['LOG 1', 'LOG 2']);
      callbacks.setIsSimulating(true);
      return () => { /* cleanup */ };
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initialise avec les valeurs par défaut', () => {
    const { result } = renderHook(() => useHomeSimulation('FR'));
    expect(result.current.simulationLogs).toEqual([]);
    expect(result.current.isSimulating).toBe(false);
    expect(result.current.successMessage).toBeNull();
  });

  it('runSimulation lance la simulation et met à jour les états', () => {
    const { result } = renderHook(() => useHomeSimulation('FR'));

    act(() => {
      result.current.runSimulation(1, 'solar');
    });

    expect(result.current.isSimulating).toBe(true);
    expect(result.current.simulationLogs).toEqual(['LOG 1', 'LOG 2']);
    expect(mockRunSimulation).toHaveBeenCalledWith(1, 'solar', 'FR', expect.any(Object));
  });

  it('runSimulation ne fait rien si déjà en cours (isSimulating guard)', () => {
    const { result } = renderHook(() => useHomeSimulation('FR'));

    act(() => { result.current.runSimulation(1, 'solar'); });
    expect(mockRunSimulation).toHaveBeenCalledTimes(1);

    act(() => { result.current.runSimulation(2, 'caravan'); });
    expect(mockRunSimulation).toHaveBeenCalledTimes(1);
  });

  it('fonctionne avec différentes langues', () => {
    const { result } = renderHook(() => useHomeSimulation('EN'));

    act(() => { result.current.runSimulation(3, 'scholar'); });

    expect(mockRunSimulation).toHaveBeenCalledWith(3, 'scholar', 'EN', expect.any(Object));
  });

  it('nettoie la simulation précédente avant d\'en lancer une nouvelle', () => {
    const cleanupMock = vi.fn();

    mockRunSimulation.mockImplementation((_axeId, _actionType, _lang, callbacks) => {
      callbacks.setIsSimulating(false);
      return cleanupMock;
    });

    const { result } = renderHook(() => useHomeSimulation('FR'));

    act(() => { result.current.runSimulation(1, 'solar'); });
    expect(cleanupMock).not.toHaveBeenCalled();

    act(() => { result.current.runSimulation(2, 'caravan'); });
    expect(cleanupMock).toHaveBeenCalledTimes(1);
  });
});
