import { useState, useEffect, useCallback } from 'react';
import type { DiplomaticEntity } from '../types';
import { getDiplomaticEntities, saveDiplomaticEntities, updateDiplomaticEntity, addEntityEditLog } from '../lib/db';

export interface UseDiplomaticEditReturn {
  entities: DiplomaticEntity[];
  editingSlug: string | null;
  editForm: Partial<DiplomaticEntity>;
  setEditingSlug: (slug: string | null) => void;
  setEditForm: (form: Partial<DiplomaticEntity>) => void;
  handleFieldChange: (field: keyof DiplomaticEntity, value: any) => void;
  startEditing: (slug: string) => void;
  cancelEditing: () => void;
  saveEntity: (slug: string, editorName?: string) => void;
  deleteActivity: (slug: string, index: number) => void;
  deleteAchievement: (slug: string, index: number) => void;
  addActivity: (slug: string, activity: string) => void;
  addAchievement: (slug: string, achievement: string) => void;
}

export function useDiplomaticEdit(editorName?: string): UseDiplomaticEditReturn {
  const [entities, setEntities] = useState<DiplomaticEntity[]>(() => getDiplomaticEntities());
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<DiplomaticEntity>>({});

  useEffect(() => {
    const handler = () => setEntities(getDiplomaticEntities());
    window.addEventListener('mfg_diplomatic_updated', handler);
    window.addEventListener('mfg_data_changed', handler);
    return () => {
      window.removeEventListener('mfg_diplomatic_updated', handler);
      window.removeEventListener('mfg_data_changed', handler);
    };
  }, []);

  const handleFieldChange = useCallback((field: keyof DiplomaticEntity, value: any) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  }, []);

  const startEditing = useCallback((slug: string) => {
    const entity = entities.find(e => e.slug === slug);
    if (entity) {
      setEditForm({ ...entity });
      setEditingSlug(slug);
    }
  }, [entities]);

  const cancelEditing = useCallback(() => {
    setEditingSlug(null);
    setEditForm({});
  }, []);

  const saveEntity = useCallback((slug: string, name?: string) => {
    const original = entities.find(e => e.slug === slug);
    if (!original || !editForm) return;

    const changedFields: { field: string; oldVal: string; newVal: string }[] = [];
    (Object.keys(editForm) as (keyof DiplomaticEntity)[]).forEach(key => {
      if (key === 'id' || key === 'slug' || key === 'sortOrder' || key === 'updatedAt' || key === 'updatedBy') return;
      const oldVal = JSON.stringify(original[key]);
      const newVal = JSON.stringify(editForm[key]);
      if (oldVal !== newVal) {
        changedFields.push({ field: key, oldVal, newVal });
      }
    });

    const editor = name || editorName || 'Administration Centrale';
    updateDiplomaticEntity(slug, editForm, editor);

    changedFields.forEach(({ field, oldVal, newVal }) => {
      addEntityEditLog({
        entitySlug: slug,
        fieldName: field,
        oldValue: oldVal,
        newValue: newVal,
        editedBy: editor,
        editedByName: editor,
        editedAt: new Date().toISOString(),
      });
    });

    setEntities(getDiplomaticEntities());
    setEditingSlug(null);
    setEditForm({});
  }, [entities, editorName]);

  const deleteActivity = useCallback((slug: string, index: number) => {
    const entity = entities.find(e => e.slug === slug);
    if (!entity) return;
    const updated = [...entity.activities];
    updated.splice(index, 1);
    saveDiplomaticEntities(entities.map(e => e.slug === slug ? { ...e, activities: updated, updatedAt: new Date().toISOString(), updatedBy: editorName } : e));
    setEntities(getDiplomaticEntities());
  }, [entities, editorName]);

  const deleteAchievement = useCallback((slug: string, index: number) => {
    const entity = entities.find(e => e.slug === slug);
    if (!entity) return;
    const updated = [...entity.achievements];
    updated.splice(index, 1);
    saveDiplomaticEntities(entities.map(e => e.slug === slug ? { ...e, achievements: updated, updatedAt: new Date().toISOString(), updatedBy: editorName } : e));
    setEntities(getDiplomaticEntities());
  }, [entities, editorName]);

  const addActivity = useCallback((slug: string, activity: string) => {
    if (!activity.trim()) return;
    const entity = entities.find(e => e.slug === slug);
    if (!entity) return;
    saveDiplomaticEntities(entities.map(e => e.slug === slug ? { ...e, activities: [...e.activities, activity.trim()], updatedAt: new Date().toISOString(), updatedBy: editorName } : e));
    setEntities(getDiplomaticEntities());
  }, [entities, editorName]);

  const addAchievement = useCallback((slug: string, achievement: string) => {
    if (!achievement.trim()) return;
    const entity = entities.find(e => e.slug === slug);
    if (!entity) return;
    saveDiplomaticEntities(entities.map(e => e.slug === slug ? { ...e, achievements: [...e.achievements, achievement.trim()], updatedAt: new Date().toISOString(), updatedBy: editorName } : e));
    setEntities(getDiplomaticEntities());
  }, [entities, editorName]);

  return {
    entities, editingSlug, editForm,
    setEditingSlug, setEditForm,
    handleFieldChange, startEditing, cancelEditing,
    saveEntity, deleteActivity, deleteAchievement, addActivity, addAchievement,
  };
}
