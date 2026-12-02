import { useState, useRef, useEffect, useCallback } from 'react';
import { runSimulation as runSimulationEngine } from '../../../lib/simulationEngine';

export interface UseHomeSimulationReturn {
  simulationLogs: string[];
  isSimulating: boolean;
  successMessage: string | null;
  runSimulation: (axeId: number, actionType: string) => void;
}

export function useHomeSimulation(language: 'FR' | 'EN' | 'PT' | 'ES' | 'AR' | 'RU' | 'JP' | 'HE' | 'KO'): UseHomeSimulationReturn {
  const [simulationLogs, setSimulationLogs] = useState<string[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const runSimulation = useCallback((axeId: number, actionType: string) => {
    if (isSimulating) return;

    // Nettoyage de la simulation précédente si elle existe encore
    if (cleanupRef.current) {
      cleanupRef.current();
    }

    cleanupRef.current = runSimulationEngine(axeId, actionType, language, {
      setIsSimulating,
      setSuccessMessage,
      setSimulationLogs,
    });
  }, [isSimulating, language]);

  // Nettoyage au démontage
  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
    };
  }, []);

  return {
    simulationLogs, isSimulating, successMessage, runSimulation,
  };
}
