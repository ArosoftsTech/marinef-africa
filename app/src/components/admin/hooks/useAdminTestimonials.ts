import React, { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost } from '../../../lib/api';
import { logger } from '../../../lib/logger';

export interface Testimonial {
  id: string;
  quote_fr: string;
  quote_en: string;
  name: string;
  role: string;
  photo_url: string;
  sort_order: number;
  status: 'draft' | 'published' | 'archived';
  actif: boolean;
}

export function useAdminTestimonials(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
) {
  const [testimonialsList, setTestimonialsList] = useState<Testimonial[]>([]);
  const [isCreatingTestimonial, setIsCreatingTestimonial] = useState(false);
  const [selectedTestimonialToEdit, setSelectedTestimonialToEdit] = useState<Testimonial | null>(null);

  // Champs du formulaire
  const [testimonialFormQuoteFr, setTestimonialFormQuoteFr] = useState('');
  const [testimonialFormQuoteEn, setTestimonialFormQuoteEn] = useState('');
  const [testimonialFormName, setTestimonialFormName] = useState('');
  const [testimonialFormRole, setTestimonialFormRole] = useState('');
  const [testimonialFormPhoto, setTestimonialFormPhoto] = useState('');
  const [testimonialFormStatus, setTestimonialFormStatus] = useState<'draft' | 'published' | 'archived'>('published');
  const [testimonialUploadProgress, setTestimonialUploadProgress] = useState(0);

  const fetchTestimonials = useCallback(async () => {
    try {
      const data = await apiGet('/api/data/testimonials?order=sort_order');
      if (Array.isArray(data)) setTestimonialsList(data);
    } catch (err) {
      logger.error('[useAdminTestimonials] Failed to fetch testimonials:', err);
    }
  }, []);

  useEffect(() => {
    fetchTestimonials();
  }, [fetchTestimonials]);

  const resetForm = () => {
    setTestimonialFormQuoteFr('');
    setTestimonialFormQuoteEn('');
    setTestimonialFormName('');
    setTestimonialFormRole('');
    setTestimonialFormPhoto('');
    setTestimonialFormStatus('published');
  };

  const startEdit = (t: Testimonial) => {
    setSelectedTestimonialToEdit(t);
    setIsCreatingTestimonial(false);
    setTestimonialFormQuoteFr(t.quote_fr);
    setTestimonialFormQuoteEn(t.quote_en);
    setTestimonialFormName(t.name);
    setTestimonialFormRole(t.role || '');
    setTestimonialFormPhoto(t.photo_url || '');
    setTestimonialFormStatus(t.status || 'published');
  };

  /** Sauvegarde générique : upsert tableau complet → API générique */
  const persist = async (list: Testimonial[]) => {
    setTestimonialsList(list);
    try {
      await apiPost('/api/data/testimonials', list);
    } catch (err) {
      logger.error('[useAdminTestimonials] Sync failed:', err);
      showToast('Erreur : synchronisation Supabase impossible.', 'error');
      return false;
    }
    window.dispatchEvent(new Event('mfg_data_changed'));
    return true;
  };

  const handleCreateTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testimonialFormName.trim() || !testimonialFormQuoteFr.trim()) {
      showToast('Le nom et la citation (FR) sont obligatoires.', 'error');
      return;
    }
    const newTestimonial: Testimonial = {
      id: `tm-${Date.now()}`,
      quote_fr: testimonialFormQuoteFr.trim(),
      quote_en: testimonialFormQuoteEn.trim(),
      name: testimonialFormName.trim(),
      role: testimonialFormRole.trim(),
      photo_url: testimonialFormPhoto,
      sort_order: testimonialsList.length + 1,
      status: testimonialFormStatus,
      actif: true,
    };
    const ok = await persist([...testimonialsList, newTestimonial]);
    if (ok) {
      showToast('Témoignage ajouté avec succès !', 'success');
      resetForm();
      setIsCreatingTestimonial(false);
    }
  };

  const handleSaveTestimonialEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTestimonialToEdit) return;
    if (!testimonialFormName.trim() || !testimonialFormQuoteFr.trim()) {
      showToast('Le nom et la citation (FR) sont obligatoires.', 'error');
      return;
    }
    const updated = testimonialsList.map(t =>
      t.id === selectedTestimonialToEdit.id
        ? {
            ...t,
            quote_fr: testimonialFormQuoteFr.trim(),
            quote_en: testimonialFormQuoteEn.trim(),
            name: testimonialFormName.trim(),
            role: testimonialFormRole.trim(),
            photo_url: testimonialFormPhoto,
            status: testimonialFormStatus,
          }
        : t,
    );
    const ok = await persist(updated);
    if (ok) {
      showToast('Témoignage mis à jour !', 'success');
      setSelectedTestimonialToEdit(null);
      resetForm();
    }
  };

  const handleDeleteTestimonial = (id: string) => {
    triggerConfirm(
      'Supprimer le témoignage',
      'Cette action est définitive. Confirmez-vous la suppression ?',
      async () => {
        const updated = testimonialsList.filter(t => t.id !== id);
        const ok = await persist(updated);
        if (ok) showToast('Témoignage supprimé.', 'success');
      },
    );
  };

  return {
    testimonialsList,
    fetchTestimonials,
    isCreatingTestimonial, setIsCreatingTestimonial,
    selectedTestimonialToEdit, setSelectedTestimonialToEdit,
    testimonialFormQuoteFr, setTestimonialFormQuoteFr,
    testimonialFormQuoteEn, setTestimonialFormQuoteEn,
    testimonialFormName, setTestimonialFormName,
    testimonialFormRole, setTestimonialFormRole,
    testimonialFormPhoto, setTestimonialFormPhoto,
    testimonialFormStatus, setTestimonialFormStatus,
    testimonialUploadProgress, setTestimonialUploadProgress,
    resetForm,
    startEdit,
    handleCreateTestimonial,
    handleSaveTestimonialEdits,
    handleDeleteTestimonial,
  };
}
