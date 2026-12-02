import React, { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost } from '../../../lib/api';
import { logger } from '../../../lib/logger';

export interface MissionAxe {
  id: string;
  category: 'hebergement' | 'soigner' | 'instruire' | 'entreprendre' | 'preserver';
  title_fr: string;
  title_en: string;
  description_fr: string;
  description_en: string;
  icon: string;
  sort_order: number;
  status: 'draft' | 'published' | 'archived';
}

export function useAdminAxes(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
) {
  const [axesList, setAxesList] = useState<MissionAxe[]>([]);
  const [isCreatingAxe, setIsCreatingAxe] = useState(false);
  const [selectedAxeToEdit, setSelectedAxeToEdit] = useState<MissionAxe | null>(null);

  // Champs du formulaire
  const [axeFormCategory, setAxeFormCategory] = useState<MissionAxe['category']>('hebergement');
  const [axeFormTitleFr, setAxeFormTitleFr] = useState('');
  const [axeFormTitleEn, setAxeFormTitleEn] = useState('');
  const [axeFormDescFr, setAxeFormDescFr] = useState('');
  const [axeFormDescEn, setAxeFormDescEn] = useState('');
  const [axeFormIcon, setAxeFormIcon] = useState('Shield');
  const [axeFormStatus, setAxeFormStatus] = useState<'draft' | 'published' | 'archived'>('published');

  const fetchAxes = useCallback(async () => {
    try {
      const data = await apiGet('/api/data/mission_axes?order=sort_order');
      if (Array.isArray(data)) setAxesList(data);
    } catch (err) {
      logger.error('[useAdminAxes] Failed to fetch axes:', err);
    }
  }, []);

  useEffect(() => {
    fetchAxes();
  }, [fetchAxes]);

  const resetForm = () => {
    setAxeFormCategory('hebergement');
    setAxeFormTitleFr('');
    setAxeFormTitleEn('');
    setAxeFormDescFr('');
    setAxeFormDescEn('');
    setAxeFormIcon('Shield');
    setAxeFormStatus('published');
  };

  const startEdit = (axe: MissionAxe) => {
    setSelectedAxeToEdit(axe);
    setIsCreatingAxe(false);
    setAxeFormCategory(axe.category);
    setAxeFormTitleFr(axe.title_fr);
    setAxeFormTitleEn(axe.title_en);
    setAxeFormDescFr(axe.description_fr || '');
    setAxeFormDescEn(axe.description_en || '');
    setAxeFormIcon(axe.icon || 'Shield');
    setAxeFormStatus(axe.status || 'published');
  };

  /** Sauvegarde : upsert du tableau complet via l'API générique */
  const persist = async (list: MissionAxe[]) => {
    setAxesList(list);
    try {
      await apiPost('/api/data/mission_axes', list);
    } catch (err) {
      logger.error('[useAdminAxes] Sync failed:', err);
      showToast('Erreur : synchronisation Supabase impossible.', 'error');
      return false;
    }
    window.dispatchEvent(new Event('mfg_data_changed'));
    return true;
  };

  const handleCreateAxe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!axeFormTitleFr.trim()) {
      showToast('Le titre (français) est obligatoire.', 'error');
      return;
    }
    const newAxe: MissionAxe = {
      id: `axe-${Date.now()}`,
      category: axeFormCategory,
      title_fr: axeFormTitleFr.trim(),
      title_en: axeFormTitleEn.trim() || axeFormTitleFr.trim(),
      description_fr: axeFormDescFr.trim(),
      description_en: axeFormDescEn.trim(),
      icon: axeFormIcon,
      sort_order: axesList.length + 1,
      status: axeFormStatus,
    };
    const ok = await persist([...axesList, newAxe]);
    if (ok) {
      showToast('Axe d\'action ajouté avec succès !', 'success');
      resetForm();
      setIsCreatingAxe(false);
    }
  };

  const handleSaveAxeEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAxeToEdit) return;
    if (!axeFormTitleFr.trim()) {
      showToast('Le titre (français) est obligatoire.', 'error');
      return;
    }
    const updated = axesList.map(a =>
      a.id === selectedAxeToEdit.id
        ? {
            ...a,
            category: axeFormCategory,
            title_fr: axeFormTitleFr.trim(),
            title_en: axeFormTitleEn.trim() || axeFormTitleFr.trim(),
            description_fr: axeFormDescFr.trim(),
            description_en: axeFormDescEn.trim(),
            icon: axeFormIcon,
            status: axeFormStatus,
          }
        : a,
    );
    const ok = await persist(updated);
    if (ok) {
      showToast('Axe d\'action mis à jour !', 'success');
      setSelectedAxeToEdit(null);
      resetForm();
    }
  };

  const handleDeleteAxe = (id: string) => {
    triggerConfirm(
      'Supprimer l\'axe d\'action',
      'Cette action est définitive. Confirmez-vous la suppression ?',
      async () => {
        const updated = axesList.filter(a => a.id !== id);
        const ok = await persist(updated);
        if (ok) showToast('Axe d\'action supprimé.', 'success');
      },
    );
  };

  return {
    axesList,
    fetchAxes,
    isCreatingAxe, setIsCreatingAxe,
    selectedAxeToEdit, setSelectedAxeToEdit,
    axeFormCategory, setAxeFormCategory,
    axeFormTitleFr, setAxeFormTitleFr,
    axeFormTitleEn, setAxeFormTitleEn,
    axeFormDescFr, setAxeFormDescFr,
    axeFormDescEn, setAxeFormDescEn,
    axeFormIcon, setAxeFormIcon,
    axeFormStatus, setAxeFormStatus,
    resetForm,
    startEdit,
    handleCreateAxe,
    handleSaveAxeEdits,
    handleDeleteAxe,
  };
}
