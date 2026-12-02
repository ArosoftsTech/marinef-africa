import React, { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost } from '../../../lib/api';
import { logger } from '../../../lib/logger';

/* ─── Lignes brutes des tables (snake_case, telles que renvoyées par l'API) ─── */

export interface ImpactStatRow {
  id: string;
  value: string;
  label_fr: string;
  label_en: string;
  icon: string;
  sort_order: number;
  actif: boolean;
}

export interface ImpactMetricRow {
  id: string;
  label_fr: string;
  label_en: string;
  target_value: number;
  suffix: string;
  icon: string;
  description_fr: string;
  description_en: string;
  sort_order: number;
  actif: boolean;
}

export interface ImpactProgressRow {
  id: string;
  label_fr: string;
  label_en: string;
  pct: number;
  dark: boolean;
  sort_order: number;
  actif: boolean;
}

export interface CharteImpactRow {
  id: string;
  title_fr: string;
  title_en: string;
  description_fr: string;
  description_en: string;
  besoin_financement: string | null;
  sort_order: number;
  actif: boolean;
}

/**
 * Administration du contenu chiffré de la page d'accueil :
 *  - chiffres clés du bandeau (impact_stats)
 *  - indicateurs d'impact animés (impact_metrics)
 *  - barres de progression "Suivi des financements" (impact_progress)
 * Chaque section suit le même schéma que useAdminAxes : liste complète
 * renvoyée à l'API (upsert + suppression des orphelins côté serveur).
 */
export function useAdminImpact(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
) {
  // ─── 1. Chiffres clés (impact_stats) ─────────────────────────
  const [statsList, setStatsList] = useState<ImpactStatRow[]>([]);
  const [isCreatingStat, setIsCreatingStat] = useState(false);
  const [selectedStatToEdit, setSelectedStatToEdit] = useState<ImpactStatRow | null>(null);

  const [statFormValue, setStatFormValue] = useState('');
  const [statFormLabelFr, setStatFormLabelFr] = useState('');
  const [statFormLabelEn, setStatFormLabelEn] = useState('');
  const [statFormIcon, setStatFormIcon] = useState('Users');
  const [statFormSortOrder, setStatFormSortOrder] = useState('1');
  const [statFormActif, setStatFormActif] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const data = await apiGet('/api/data/impact_stats?order=sort_order');
      if (Array.isArray(data)) setStatsList(data);
    } catch (err) {
      logger.error('[useAdminImpact] Failed to fetch impact_stats:', err);
    }
  }, []);

  const resetStatForm = () => {
    setStatFormValue('');
    setStatFormLabelFr('');
    setStatFormLabelEn('');
    setStatFormIcon('Users');
    setStatFormSortOrder(String(statsList.length + 1));
    setStatFormActif(true);
  };

  const startStatEdit = (stat: ImpactStatRow) => {
    setSelectedStatToEdit(stat);
    setIsCreatingStat(false);
    setStatFormValue(stat.value || '');
    setStatFormLabelFr(stat.label_fr || '');
    setStatFormLabelEn(stat.label_en || '');
    setStatFormIcon(stat.icon || 'Users');
    setStatFormSortOrder(String(stat.sort_order ?? 0));
    setStatFormActif(stat.actif !== false);
  };

  const persistStats = async (list: ImpactStatRow[]) => {
    setStatsList(list);
    try {
      await apiPost('/api/data/impact_stats', list);
    } catch (err) {
      logger.error('[useAdminImpact] Sync impact_stats failed:', err);
      showToast('Erreur : synchronisation Supabase impossible.', 'error');
      return false;
    }
    window.dispatchEvent(new Event('mfg_data_changed'));
    return true;
  };

  const handleCreateStat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statFormValue.trim() || !statFormLabelFr.trim()) {
      showToast('La valeur et le libellé (français) sont obligatoires.', 'error');
      return;
    }
    const newStat: ImpactStatRow = {
      id: `stat-${Date.now()}`,
      value: statFormValue.trim(),
      label_fr: statFormLabelFr.trim(),
      label_en: statFormLabelEn.trim() || statFormLabelFr.trim(),
      icon: statFormIcon,
      sort_order: parseInt(statFormSortOrder, 10) || statsList.length + 1,
      actif: statFormActif,
    };
    const ok = await persistStats([...statsList, newStat]);
    if (ok) {
      showToast('Chiffre clé ajouté avec succès !', 'success');
      resetStatForm();
      setIsCreatingStat(false);
    }
  };

  const handleSaveStatEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStatToEdit) return;
    if (!statFormValue.trim() || !statFormLabelFr.trim()) {
      showToast('La valeur et le libellé (français) sont obligatoires.', 'error');
      return;
    }
    const updated = statsList.map(st =>
      st.id === selectedStatToEdit.id
        ? {
            ...st,
            value: statFormValue.trim(),
            label_fr: statFormLabelFr.trim(),
            label_en: statFormLabelEn.trim() || statFormLabelFr.trim(),
            icon: statFormIcon,
            sort_order: parseInt(statFormSortOrder, 10) || st.sort_order,
            actif: statFormActif,
          }
        : st,
    );
    const ok = await persistStats(updated);
    if (ok) {
      showToast('Chiffre clé mis à jour !', 'success');
      setSelectedStatToEdit(null);
      resetStatForm();
    }
  };

  const handleDeleteStat = (id: string) => {
    triggerConfirm(
      'Supprimer le chiffre clé',
      'Cette action est définitive. Confirmez-vous la suppression ?',
      async () => {
        const ok = await persistStats(statsList.filter(st => st.id !== id));
        if (ok) showToast('Chiffre clé supprimé.', 'success');
      },
    );
  };

  // ─── 2. Indicateurs d'impact (impact_metrics) ────────────────
  const [metricsList, setMetricsList] = useState<ImpactMetricRow[]>([]);
  const [isCreatingMetric, setIsCreatingMetric] = useState(false);
  const [selectedMetricToEdit, setSelectedMetricToEdit] = useState<ImpactMetricRow | null>(null);

  const [metricFormLabelFr, setMetricFormLabelFr] = useState('');
  const [metricFormLabelEn, setMetricFormLabelEn] = useState('');
  const [metricFormTargetValue, setMetricFormTargetValue] = useState('');
  const [metricFormSuffix, setMetricFormSuffix] = useState('');
  const [metricFormIcon, setMetricFormIcon] = useState('Users');
  const [metricFormDescFr, setMetricFormDescFr] = useState('');
  const [metricFormDescEn, setMetricFormDescEn] = useState('');
  const [metricFormSortOrder, setMetricFormSortOrder] = useState('1');
  const [metricFormActif, setMetricFormActif] = useState(true);

  const fetchMetrics = useCallback(async () => {
    try {
      const data = await apiGet('/api/data/impact_metrics?order=sort_order');
      if (Array.isArray(data)) setMetricsList(data);
    } catch (err) {
      logger.error('[useAdminImpact] Failed to fetch impact_metrics:', err);
    }
  }, []);

  const resetMetricForm = () => {
    setMetricFormLabelFr('');
    setMetricFormLabelEn('');
    setMetricFormTargetValue('');
    setMetricFormSuffix('');
    setMetricFormIcon('Users');
    setMetricFormDescFr('');
    setMetricFormDescEn('');
    setMetricFormSortOrder(String(metricsList.length + 1));
    setMetricFormActif(true);
  };

  const startMetricEdit = (metric: ImpactMetricRow) => {
    setSelectedMetricToEdit(metric);
    setIsCreatingMetric(false);
    setMetricFormLabelFr(metric.label_fr || '');
    setMetricFormLabelEn(metric.label_en || '');
    setMetricFormTargetValue(String(metric.target_value ?? 0));
    setMetricFormSuffix(metric.suffix || '');
    setMetricFormIcon(metric.icon || 'Users');
    setMetricFormDescFr(metric.description_fr || '');
    setMetricFormDescEn(metric.description_en || '');
    setMetricFormSortOrder(String(metric.sort_order ?? 0));
    setMetricFormActif(metric.actif !== false);
  };

  const persistMetrics = async (list: ImpactMetricRow[]) => {
    setMetricsList(list);
    try {
      await apiPost('/api/data/impact_metrics', list);
    } catch (err) {
      logger.error('[useAdminImpact] Sync impact_metrics failed:', err);
      showToast('Erreur : synchronisation Supabase impossible.', 'error');
      return false;
    }
    window.dispatchEvent(new Event('mfg_data_changed'));
    return true;
  };

  const handleCreateMetric = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!metricFormLabelFr.trim() || !metricFormTargetValue.trim()) {
      showToast('Le libellé (français) et la valeur cible sont obligatoires.', 'error');
      return;
    }
    const newMetric: ImpactMetricRow = {
      id: `metric-${Date.now()}`,
      label_fr: metricFormLabelFr.trim(),
      label_en: metricFormLabelEn.trim() || metricFormLabelFr.trim(),
      target_value: parseInt(metricFormTargetValue, 10) || 0,
      suffix: metricFormSuffix.trim(),
      icon: metricFormIcon,
      description_fr: metricFormDescFr.trim(),
      description_en: metricFormDescEn.trim(),
      sort_order: parseInt(metricFormSortOrder, 10) || metricsList.length + 1,
      actif: metricFormActif,
    };
    const ok = await persistMetrics([...metricsList, newMetric]);
    if (ok) {
      showToast('Indicateur ajouté avec succès !', 'success');
      resetMetricForm();
      setIsCreatingMetric(false);
    }
  };

  const handleSaveMetricEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMetricToEdit) return;
    if (!metricFormLabelFr.trim() || !metricFormTargetValue.trim()) {
      showToast('Le libellé (français) et la valeur cible sont obligatoires.', 'error');
      return;
    }
    const updated = metricsList.map(m =>
      m.id === selectedMetricToEdit.id
        ? {
            ...m,
            label_fr: metricFormLabelFr.trim(),
            label_en: metricFormLabelEn.trim() || metricFormLabelFr.trim(),
            target_value: parseInt(metricFormTargetValue, 10) || 0,
            suffix: metricFormSuffix.trim(),
            icon: metricFormIcon,
            description_fr: metricFormDescFr.trim(),
            description_en: metricFormDescEn.trim(),
            sort_order: parseInt(metricFormSortOrder, 10) || m.sort_order,
            actif: metricFormActif,
          }
        : m,
    );
    const ok = await persistMetrics(updated);
    if (ok) {
      showToast('Indicateur mis à jour !', 'success');
      setSelectedMetricToEdit(null);
      resetMetricForm();
    }
  };

  const handleDeleteMetric = (id: string) => {
    triggerConfirm(
      "Supprimer l'indicateur",
      'Cette action est définitive. Confirmez-vous la suppression ?',
      async () => {
        const ok = await persistMetrics(metricsList.filter(m => m.id !== id));
        if (ok) showToast('Indicateur supprimé.', 'success');
      },
    );
  };

  // ─── 3. Barres de progression (impact_progress) ──────────────
  const [progressList, setProgressList] = useState<ImpactProgressRow[]>([]);
  const [isCreatingProgress, setIsCreatingProgress] = useState(false);
  const [selectedProgressToEdit, setSelectedProgressToEdit] = useState<ImpactProgressRow | null>(null);

  const [progressFormLabelFr, setProgressFormLabelFr] = useState('');
  const [progressFormLabelEn, setProgressFormLabelEn] = useState('');
  const [progressFormPct, setProgressFormPct] = useState('');
  const [progressFormDark, setProgressFormDark] = useState(false);
  const [progressFormSortOrder, setProgressFormSortOrder] = useState('1');
  const [progressFormActif, setProgressFormActif] = useState(true);

  const fetchProgress = useCallback(async () => {
    try {
      const data = await apiGet('/api/data/impact_progress?order=sort_order');
      if (Array.isArray(data)) setProgressList(data);
    } catch (err) {
      logger.error('[useAdminImpact] Failed to fetch impact_progress:', err);
    }
  }, []);

  const resetProgressForm = () => {
    setProgressFormLabelFr('');
    setProgressFormLabelEn('');
    setProgressFormPct('');
    setProgressFormDark(false);
    setProgressFormSortOrder(String(progressList.length + 1));
    setProgressFormActif(true);
  };

  const startProgressEdit = (progress: ImpactProgressRow) => {
    setSelectedProgressToEdit(progress);
    setIsCreatingProgress(false);
    setProgressFormLabelFr(progress.label_fr || '');
    setProgressFormLabelEn(progress.label_en || '');
    setProgressFormPct(String(progress.pct ?? 0));
    setProgressFormDark(!!progress.dark);
    setProgressFormSortOrder(String(progress.sort_order ?? 0));
    setProgressFormActif(progress.actif !== false);
  };

  const persistProgress = async (list: ImpactProgressRow[]) => {
    setProgressList(list);
    try {
      await apiPost('/api/data/impact_progress', list);
    } catch (err) {
      logger.error('[useAdminImpact] Sync impact_progress failed:', err);
      showToast('Erreur : synchronisation Supabase impossible.', 'error');
      return false;
    }
    window.dispatchEvent(new Event('mfg_data_changed'));
    return true;
  };

  const handleCreateProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progressFormLabelFr.trim() || progressFormPct === '') {
      showToast('Le libellé (français) et le pourcentage sont obligatoires.', 'error');
      return;
    }
    const pct = parseInt(progressFormPct, 10);
    if (isNaN(pct) || pct < 0 || pct > 100) {
      showToast('Le pourcentage doit être compris entre 0 et 100.', 'error');
      return;
    }
    const newProgress: ImpactProgressRow = {
      id: `progress-${Date.now()}`,
      label_fr: progressFormLabelFr.trim(),
      label_en: progressFormLabelEn.trim() || progressFormLabelFr.trim(),
      pct,
      dark: progressFormDark,
      sort_order: parseInt(progressFormSortOrder, 10) || progressList.length + 1,
      actif: progressFormActif,
    };
    const ok = await persistProgress([...progressList, newProgress]);
    if (ok) {
      showToast('Barre de progression ajoutée avec succès !', 'success');
      resetProgressForm();
      setIsCreatingProgress(false);
    }
  };

  const handleSaveProgressEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProgressToEdit) return;
    if (!progressFormLabelFr.trim() || progressFormPct === '') {
      showToast('Le libellé (français) et le pourcentage sont obligatoires.', 'error');
      return;
    }
    const pct = parseInt(progressFormPct, 10);
    if (isNaN(pct) || pct < 0 || pct > 100) {
      showToast('Le pourcentage doit être compris entre 0 et 100.', 'error');
      return;
    }
    const updated = progressList.map(p =>
      p.id === selectedProgressToEdit.id
        ? {
            ...p,
            label_fr: progressFormLabelFr.trim(),
            label_en: progressFormLabelEn.trim() || progressFormLabelFr.trim(),
            pct,
            dark: progressFormDark,
            sort_order: parseInt(progressFormSortOrder, 10) || p.sort_order,
            actif: progressFormActif,
          }
        : p,
    );
    const ok = await persistProgress(updated);
    if (ok) {
      showToast('Barre de progression mise à jour !', 'success');
      setSelectedProgressToEdit(null);
      resetProgressForm();
    }
  };

  const handleDeleteProgress = (id: string) => {
    triggerConfirm(
      'Supprimer la barre de progression',
      'Cette action est définitive. Confirmez-vous la suppression ?',
      async () => {
        const ok = await persistProgress(progressList.filter(p => p.id !== id));
        if (ok) showToast('Barre de progression supprimée.', 'success');
      },
    );
  };

  const [charteList, setCharteList] = useState<CharteImpactRow[]>([]);
  const [isCreatingCharte, setIsCreatingCharte] = useState(false);
  const [selectedCharteToEdit, setSelectedCharteToEdit] = useState<CharteImpactRow | null>(null);

  const [charteFormTitleFr, setCharteFormTitleFr] = useState('');
  const [charteFormTitleEn, setCharteFormTitleEn] = useState('');
  const [charteFormDescFr, setCharteFormDescFr] = useState('');
  const [charteFormDescEn, setCharteFormDescEn] = useState('');
  const [charteFormBesoinFinancement, setCharteFormBesoinFinancement] = useState('');
  const [charteFormSortOrder, setCharteFormSortOrder] = useState('1');
  const [charteFormActif, setCharteFormActif] = useState(true);

  const resetCharteForm = () => {
    setCharteFormTitleFr('');
    setCharteFormTitleEn('');
    setCharteFormDescFr('');
    setCharteFormDescEn('');
    setCharteFormBesoinFinancement('');
    setCharteFormSortOrder(String(charteList.length + 1));
    setCharteFormActif(true);
  };

  const startCharteEdit = (charte: CharteImpactRow) => {
    setSelectedCharteToEdit(charte);
    setIsCreatingCharte(false);
    setCharteFormTitleFr(charte.title_fr || '');
    setCharteFormTitleEn(charte.title_en || '');
    setCharteFormDescFr(charte.description_fr || '');
    setCharteFormDescEn(charte.description_en || '');
    setCharteFormBesoinFinancement(charte.besoin_financement ?? '');
    setCharteFormSortOrder(String(charte.sort_order ?? 0));
    setCharteFormActif(charte.actif !== false);
  };

  const persistCharte = async (list: CharteImpactRow[]) => {
    setCharteList(list);
    try {
      await apiPost('/api/data/charte_impact', list);
    } catch (err) {
      logger.error('[useAdminImpact] Sync charte_impact failed:', err);
      showToast('Erreur : synchronisation Supabase impossible.', 'error');
      return false;
    }
    window.dispatchEvent(new Event('mfg_data_changed'));
    return true;
  };

  const handleCreateCharte = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!charteFormTitleFr.trim() || !charteFormDescFr.trim()) {
      showToast('Le titre (français) et la description sont obligatoires.', 'error');
      return;
    }
    const newCharte: CharteImpactRow = {
      id: `charte-${Date.now()}`,
      title_fr: charteFormTitleFr.trim(),
      title_en: charteFormTitleEn.trim() || charteFormTitleFr.trim(),
      description_fr: charteFormDescFr.trim(),
      description_en: charteFormDescEn.trim(),
      besoin_financement: charteFormBesoinFinancement.trim() || null,
      sort_order: parseInt(charteFormSortOrder, 10) || charteList.length + 1,
      actif: charteFormActif,
    };
    const ok = await persistCharte([...charteList, newCharte]);
    if (ok) {
      showToast('Élément de charte ajouté avec succès !', 'success');
      resetCharteForm();
      setIsCreatingCharte(false);
    }
  };

  const handleSaveCharteEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCharteToEdit) return;
    if (!charteFormTitleFr.trim() || !charteFormDescFr.trim()) {
      showToast('Le titre (français) et la description sont obligatoires.', 'error');
      return;
    }
    const updated = charteList.map(c =>
      c.id === selectedCharteToEdit.id
        ? {
            ...c,
            title_fr: charteFormTitleFr.trim(),
            title_en: charteFormTitleEn.trim() || charteFormTitleFr.trim(),
            description_fr: charteFormDescFr.trim(),
            description_en: charteFormDescEn.trim(),
            besoin_financement: charteFormBesoinFinancement.trim() || c.besoin_financement,
            sort_order: parseInt(charteFormSortOrder, 10) || c.sort_order,
            actif: charteFormActif,
          }
        : c,
    );
    const ok = await persistCharte(updated);
    if (ok) {
      showToast('Élément de charte mis à jour !', 'success');
      setSelectedCharteToEdit(null);
      resetCharteForm();
      setIsCreatingCharte(false);
    }
  };

  const handleDeleteCharte = (id: string) => {
    triggerConfirm(
      'Supprimer l\'élément de charte',
      'Cette action est définitive. Confirmez-vous la suppression ?',
      async () => {
        const ok = await persistCharte(charteList.filter(c => c.id !== id));
        if (ok) showToast('Élément de charte supprimé.', 'success');
      },
    );
  };

  const fetchCharte = useCallback(async () => {
    try {
      const data = await apiGet('/api/data/charte_impact?order=sort_order');
      if (Array.isArray(data)) setCharteList(data);
    } catch (err) {
      logger.error('[useAdminImpact] Failed to fetch charte_impact:', err);
    }
  }, []);

  // ─── Chargement initial des quatre sections ───────────────────
  useEffect(() => {
    fetchStats();
    fetchMetrics();
    fetchProgress();
    fetchCharte();
  }, [fetchStats, fetchMetrics, fetchProgress, fetchCharte]);

  return {
    // Chiffres clés
    statsList, fetchStats,
    isCreatingStat, setIsCreatingStat,
    selectedStatToEdit, setSelectedStatToEdit,
    statFormValue, setStatFormValue,
    statFormLabelFr, setStatFormLabelFr,
    statFormLabelEn, setStatFormLabelEn,
    statFormIcon, setStatFormIcon,
    statFormSortOrder, setStatFormSortOrder,
    statFormActif, setStatFormActif,
    resetStatForm, startStatEdit,
    handleCreateStat, handleSaveStatEdits, handleDeleteStat,
    // Indicateurs d'impact
    metricsList, fetchMetrics,
    isCreatingMetric, setIsCreatingMetric,
    selectedMetricToEdit, setSelectedMetricToEdit,
    metricFormLabelFr, setMetricFormLabelFr,
    metricFormLabelEn, setMetricFormLabelEn,
    metricFormTargetValue, setMetricFormTargetValue,
    metricFormSuffix, setMetricFormSuffix,
    metricFormIcon, setMetricFormIcon,
    metricFormDescFr, setMetricFormDescFr,
    metricFormDescEn, setMetricFormDescEn,
    metricFormSortOrder, setMetricFormSortOrder,
    metricFormActif, setMetricFormActif,
    resetMetricForm, startMetricEdit,
    handleCreateMetric, handleSaveMetricEdits, handleDeleteMetric,
    // Barres de progression
    progressList, fetchProgress,
    isCreatingProgress, setIsCreatingProgress,
    selectedProgressToEdit, setSelectedProgressToEdit,
    progressFormLabelFr, setProgressFormLabelFr,
    progressFormLabelEn, setProgressFormLabelEn,
    progressFormPct, setProgressFormPct,
    progressFormDark, setProgressFormDark,
    progressFormSortOrder, setProgressFormSortOrder,
    progressFormActif, setProgressFormActif,
    resetProgressForm, startProgressEdit,
    handleCreateProgress, handleSaveProgressEdits, handleDeleteProgress,

    // Charte d'impact
    charteList, fetchCharte,
    isCreatingCharte, setIsCreatingCharte,
    selectedCharteToEdit, setSelectedCharteToEdit,
    charteFormTitleFr, setCharteFormTitleFr,
    charteFormTitleEn, setCharteFormTitleEn,
    charteFormDescFr, setCharteFormDescFr,
    charteFormDescEn, setCharteFormDescEn,
    charteFormBesoinFinancement, setCharteFormBesoinFinancement,
    charteFormSortOrder, setCharteFormSortOrder,
    charteFormActif, setCharteFormActif,
    resetCharteForm, startCharteEdit,
    handleCreateCharte, handleSaveCharteEdits, handleDeleteCharte,
  };
}
