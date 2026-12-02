import React, { useState } from 'react';
import { getProjects, saveProjects } from '../../../lib/db';
import { Project } from '../../../types';
import { uploadToSupabase, isSupabaseImage, deleteFromSupabase } from '../../../lib/upload';

export interface UseAdminProjectsReturn {
  projectsList: Project[];
  setProjectsList: (v: Project[]) => void;
  selectedProjToEdit: Project | null;
  setSelectedProjToEdit: (v: Project | null) => void;
  isUploading: boolean;
  uploadProgress: number;
  uploadImageToSupabase: (file: File, onUrl: (url: string) => void) => Promise<void>;
  deleteSupabaseImage: (url: string) => Promise<void>;
  handleSaveProjectEdits: (e: React.FormEvent) => void;
}

export function useAdminProjects(
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
): UseAdminProjectsReturn {
  const [projectsList, setProjectsList] = useState<Project[]>(() => getProjects());
  const [selectedProjToEdit, setSelectedProjToEdit] = useState<Project | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadImageToSupabase = async (file: File, onUrl: (url: string) => void) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder: 'projects',
        prefix: 'project_',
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
    if (selectedProjToEdit) {
      setSelectedProjToEdit({ ...selectedProjToEdit, image: '' });
    }
  };

  const handleSaveProjectEdits = (e: React.FormEvent) => {
    e.preventDefault(); if (!selectedProjToEdit) return;
    const updated = projectsList.map(p => p.id === selectedProjToEdit.id ? selectedProjToEdit : p);
    setProjectsList(updated); saveProjects(updated); setSelectedProjToEdit(null);
    showToast(`Les indicateurs du Projet ${selectedProjToEdit.name} ont été validés !`, 'success');
  };

  return {
    projectsList, setProjectsList,
    selectedProjToEdit, setSelectedProjToEdit,
    isUploading, uploadProgress, uploadImageToSupabase, deleteSupabaseImage,
    handleSaveProjectEdits,
  };
}
