import { useState, useEffect } from 'react';
import { logger } from '../lib/logger';

/**
 * Custom React hook to automatically save form state into browser local storage on change.
 * Useful for restoring drafts in case of accidental refresh.
 * 
 * @param key Local storage key
 * @param initialValues Fallback values if no draft exists
 */
export function useLocalStorageDraft<T extends Record<string, any>>(key: string, initialValues: T) {
  const [values, setValues] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValues;
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure parsed properties merge nicely with initial properties
        return { ...initialValues, ...parsed };
      }
    } catch (e) {
      logger.error('Error reading localStorage key:', key, e);
    }
    return initialValues;
  });

  const [isRestored, setIsRestored] = useState(false);

  // Check if saved draft on mount has actual text/data content
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        const hasContent = Object.values(parsed).some(
          (val) => typeof val === 'string' && val.trim().length > 0
        );
        if (hasContent) {
          setIsRestored(true);
        }
      }
    } catch (e) {}
  }, [key]);

  // Save values to localStorage on every update
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(values));
    } catch (e) {
      logger.error('Error saving localStorage key:', key, e);
    }
  }, [values, key]);

  const clearDraft = () => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(key);
      setValues(initialValues);
      setIsRestored(false);
    } catch (e) {
      logger.error('Error clearing localStorage key:', key, e);
    }
  };

  const updateField = (field: keyof T, value: any) => {
    setValues((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  return {
    values,
    setValues,
    updateField,
    isRestored,
    setIsRestored,
    clearDraft
  };
}
