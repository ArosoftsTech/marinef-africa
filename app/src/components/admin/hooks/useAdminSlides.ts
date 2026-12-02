import React, { useState, useEffect, useCallback } from 'react';
import { getHeroSlides, saveHeroSlides } from '../../../lib/db';
import { HeroSlide } from '../../../types';
import { supabaseUrl } from '../../../lib/supabase';

const SLIDES_BUCKET = `${supabaseUrl}/storage/v1/object/public/medias/slides/`;
function isFromBucket(url: string) { return url.startsWith(SLIDES_BUCKET); }
function onlyBucketSlides(slides: HeroSlide[]) { return slides.filter(s => isFromBucket(s.imageUrl)); }

export interface UseAdminSlidesReturn {
  heroSlides: HeroSlide[];
  setHeroSlides: (v: HeroSlide[]) => void;
  isCreatingSlide: boolean;
  setIsCreatingSlide: (v: boolean) => void;
  selectedSlideToEdit: HeroSlide | null;
  setSelectedSlideToEdit: (v: HeroSlide | null) => void;
  slideTitle: string;
  setSlideTitle: (v: string) => void;
  slideSubtitle: string;
  setSlideSubtitle: (v: string) => void;
  slideImageUrl: string;
  setSlideImageUrl: (v: string) => void;
  slideDescription: string;
  setSlideDescription: (v: string) => void;
  slidePrimaryBtn: string;
  setSlidePrimaryBtn: (v: string) => void;
  slideSecondaryBtn: string;
  setSlideSecondaryBtn: (v: string) => void;
  handleDeleteSlide: (slideId: string) => void;
  handleCreateSlide: (e: React.FormEvent) => void;
  handleSaveSlideEdits: (e: React.FormEvent) => void;
  uploadProgress: number;
}

export function useAdminSlides(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
): UseAdminSlidesReturn {
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() => getHeroSlides());

  const [isCreatingSlide, setIsCreatingSlide] = useState(false);
  const [selectedSlideToEdit, setSelectedSlideToEdit] = useState<HeroSlide | null>(null);
  const [slideTitle, setSlideTitle] = useState('');
  const [slideSubtitle, setSlideSubtitle] = useState('');
  const [slideImageUrl, setSlideImageUrl] = useState('');
  const [slideDescription, setSlideDescription] = useState('');
  const [slidePrimaryBtn, setSlidePrimaryBtn] = useState('Découvrir nos projets');
  const [slideSecondaryBtn, setSlideSecondaryBtn] = useState('Faire un Don d\'Impact');

  // Recharger depuis localStorage quand syncWithSupabase met à jour les données
  const refreshFromStorage = useCallback(() => {
    setHeroSlides(getHeroSlides());
  }, []);

  useEffect(() => {
    const handleDataChange = () => refreshFromStorage();
    window.addEventListener('mfg_data_changed', handleDataChange);
    return () => window.removeEventListener('mfg_data_changed', handleDataChange);
  }, [refreshFromStorage]);

  const handleDeleteSlide = (slideId: string) => {
    if (heroSlides.length <= 1) { showToast('Erreur: Vous devez conserver au moins un slide.', 'error'); return; }
    triggerConfirm('Supprimer l\'image de fond', 'Êtes-vous sûr de vouloir supprimer cette diapositive ?', async () => {
      const updated = heroSlides.filter(s => s.id !== slideId);
      setHeroSlides(updated);
      const ok = await saveHeroSlides(updated);
      if (ok) showToast('La diapositive a été supprimée.', 'success');
      else showToast('Échec de la suppression dans Supabase.', 'error');
    });
  };

  const [uploadProgress, setUploadProgress] = useState(0);

  const handleCreateSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideTitle || !slideImageUrl) { showToast('Le titre et l\'image URL sont obligatoires.', 'error'); return; }
    const newSlide: HeroSlide = { id: 'slide_' + Date.now(), title: slideTitle, subtitle: slideSubtitle || 'Abidjan · Côte d\'Ivoire', imageUrl: slideImageUrl, description: slideDescription, primaryBtnText: slidePrimaryBtn, secondaryBtnText: slideSecondaryBtn };
    const updated = [...heroSlides, newSlide];
    setHeroSlides(updated);
    const ok = await saveHeroSlides(updated);
    setSlideTitle(''); setSlideSubtitle(''); setSlideImageUrl(''); setSlideDescription('');
    setSlidePrimaryBtn('Découvrir nos projets'); setSlideSecondaryBtn('Faire un Don d\'Impact');
    setIsCreatingSlide(false);
    if (ok) showToast('Nouvelle diapositive créée avec succès !', 'success');
    else showToast('Création locale OK mais échec de la synchronisation Supabase.', 'error');
  };

  const handleSaveSlideEdits = async (e: React.FormEvent) => {
    e.preventDefault(); if (!selectedSlideToEdit) return;
    const updated = heroSlides.map(s => s.id === selectedSlideToEdit.id ? selectedSlideToEdit : s);
    setHeroSlides(updated);
    const ok = await saveHeroSlides(updated);
    setSelectedSlideToEdit(null);
    if (ok) showToast('Diapositive mise à jour.', 'success');
    else showToast('Mise à jour locale OK mais échec de la synchronisation Supabase.', 'error');
  };

  return {
    heroSlides, setHeroSlides,
    isCreatingSlide, setIsCreatingSlide, selectedSlideToEdit, setSelectedSlideToEdit,
    slideTitle, setSlideTitle, slideSubtitle, setSlideSubtitle,
    slideImageUrl, setSlideImageUrl, slideDescription, setSlideDescription,
    slidePrimaryBtn, setSlidePrimaryBtn, slideSecondaryBtn, setSlideSecondaryBtn,
    handleDeleteSlide, handleCreateSlide, handleSaveSlideEdits,
    uploadProgress,
  };
}
