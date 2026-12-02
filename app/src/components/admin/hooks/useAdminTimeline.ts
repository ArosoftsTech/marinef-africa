import React, { useState } from 'react';
import { getTimelineEvents, saveTimelineEvents } from '../../../lib/db';
import type { TimelineEvent } from '../../../types';
import { uploadToSupabase, isSupabaseImage, deleteFromSupabase } from '../../../lib/upload';

export function useAdminTimeline(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
) {
  const [timelineList, setTimelineList] = useState<TimelineEvent[]>(() => getTimelineEvents());
  const [isCreatingTimeline, setIsCreatingTimeline] = useState(false);
  const [selectedTimelineToEdit, setSelectedTimelineToEdit] = useState<TimelineEvent | null>(null);

  const [formYear, setFormYear] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImage, setFormImage] = useState('');

  // Upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadImageToSupabase = async (file: File, onUrl: (url: string) => void) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder: 'timeline',
        prefix: 'tl_',
        onProgress: (pct) => setUploadProgress(pct),
      });
      if (url) {
        onUrl(url);
        showToast('Image uploadée avec succès !', 'success');
      } else {
        showToast('Erreur lors de l\'upload de l\'image.', 'error');
      }
    } catch (e) {
      showToast('Erreur lors de l\'upload de l\'image.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const deleteSupabaseImage = async (url: string) => {
    if (!isSupabaseImage(url)) return;
    await deleteFromSupabase(url);
    setFormImage('');
  };

  const resetForm = () => {
    setFormYear(''); setFormTitle(''); setFormDescription(''); setFormImage('');
  };

  const handleCreateTimeline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formYear.trim() || !formTitle.trim()) {
      showToast('L\'année et le titre sont obligatoires.', 'error');
      return;
    }
    const id = `tl-${Date.now()}`;
    const newEvent: TimelineEvent = {
      id,
      year: formYear.trim(),
      title: formTitle.trim(),
      description: formDescription.trim(),
      image: formImage || undefined,
      sortOrder: timelineList.length,
    };
    const updated = [...timelineList, newEvent];
    setTimelineList(updated);
    saveTimelineEvents(updated);
    resetForm();
    setIsCreatingTimeline(false);
    showToast(`Événement ${formYear} ajouté à la ligne de vie.`, 'success');
  };

  const handleSaveTimelineEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTimelineToEdit) return;
    const updated = timelineList.map(t => t.id === selectedTimelineToEdit.id ? selectedTimelineToEdit : t);
    setTimelineList(updated);
    saveTimelineEvents(updated);
    setSelectedTimelineToEdit(null);
    showToast('Événement mis à jour.', 'success');
  };

  const handleDeleteTimeline = (id: string) => {
    const event = timelineList.find(t => t.id === id);
    if (!event) return;
    triggerConfirm(
      'Supprimer un événement',
      `Êtes-vous sûr de vouloir supprimer l'événement "${event.year} — ${event.title}" ?`,
      () => {
        // Delete image from Supabase
        if (event.image && isSupabaseImage(event.image)) {
          deleteFromSupabase(event.image);
        }
        const updated = timelineList.filter(t => t.id !== id).map((t, i) => ({ ...t, sortOrder: i }));
        setTimelineList(updated);
        saveTimelineEvents(updated);
        if (selectedTimelineToEdit?.id === id) setSelectedTimelineToEdit(null);
        showToast(`Événement "${event.title}" supprimé.`, 'success');
      },
    );
  };

  return {
    timelineList, setTimelineList,
    isCreatingTimeline, setIsCreatingTimeline,
    selectedTimelineToEdit, setSelectedTimelineToEdit,
    formYear, setFormYear,
    formTitle, setFormTitle,
    formDescription, setFormDescription,
    formImage, setFormImage,
    isUploading, uploadProgress, uploadImageToSupabase, deleteSupabaseImage,
    resetForm,
    handleCreateTimeline,
    handleSaveTimelineEdits,
    handleDeleteTimeline,
  };
}
