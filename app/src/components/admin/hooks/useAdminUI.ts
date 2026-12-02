import React, { useState, useCallback, useEffect } from 'react';
import type { AdminSubTab, AdminTheme, ConfirmModalState } from '../../../pages/admin/AdminShared';

export interface UseAdminUIReturn {
  activeSubTab: AdminSubTab;
  setActiveSubTab: (v: AdminSubTab) => void;
  themeMode: AdminTheme;
  toggleThemeMode: () => void;
  confirmModal: ConfirmModalState | null;
  setConfirmModal: (v: ConfirmModalState | null) => void;
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void;
  toastMessage: string | null;
  toastType: 'success' | 'info' | 'error';
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  setToastMessage: (v: string | null) => void;
  handleSaveStatsRef: React.RefObject<HTMLFormElement | null>;
}

export function useAdminUI(): UseAdminUIReturn {
  const [activeSubTab, setActiveSubTab] = useState<AdminSubTab>('stats');
  const [themeMode, setThemeMode] = useState<AdminTheme>(() =>
    (localStorage.getItem('mfg_admin_theme') as AdminTheme) || 'dark'
  );
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('success');

  const toggleThemeMode = () => {
    const nextTheme: AdminTheme = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(nextTheme);
    localStorage.setItem('mfg_admin_theme', nextTheme);
  };

  const showToast = useCallback((msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
  }, []);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const triggerConfirm = useCallback((title: string, message: string, onConfirm: () => void) => {
    setConfirmModal({ isOpen: true, title, message, onConfirm });
  }, []);

  const handleSaveStatsRef = React.useRef<HTMLFormElement>(null);

  return {
    activeSubTab, setActiveSubTab,
    themeMode, toggleThemeMode,
    confirmModal, setConfirmModal, triggerConfirm,
    toastMessage, toastType, showToast, setToastMessage,
    handleSaveStatsRef,
  };
}
