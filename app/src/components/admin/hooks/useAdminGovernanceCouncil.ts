import React, { useState } from 'react';
import { getGovernanceCouncilMembers, saveGovernanceCouncilMembers } from '../../../lib/db';
import type { GovernanceCouncilMember } from '../../../types';
import { uploadToSupabase, isSupabaseImage, deleteFromSupabase } from '../../../lib/upload';

export function useAdminGovernanceCouncil(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
) {
  const [councilList, setCouncilList] = useState<GovernanceCouncilMember[]>(() => getGovernanceCouncilMembers());
  const [isCreatingCouncil, setIsCreatingCouncil] = useState(false);
  const [selectedCouncilToEdit, setSelectedCouncilToEdit] = useState<GovernanceCouncilMember | null>(null);

  const [formName, setFormName] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formBio, setFormBio] = useState('');
  const [formPhoto, setFormPhoto] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadImageToSupabase = async (file: File, onUrl: (url: string) => void) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder: 'governance',
        prefix: 'gc_',
        onProgress: (pct) => setUploadProgress(pct),
      });
      if (url) {
        onUrl(url);
        showToast('Photo uploadée avec succès !', 'success');
      } else {
        showToast("Erreur lors de l'upload de la photo.", 'error');
      }
    } catch (e) {
      showToast("Erreur lors de l'upload de la photo.", 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const deleteSupabaseImage = async (url: string) => {
    if (!isSupabaseImage(url)) return;
    await deleteFromSupabase(url);
  };

  const resetForm = () => {
    setFormName(''); setFormTitle(''); setFormBio('');
    setFormPhoto(''); setFormEmail(''); setFormPhone('');
  };

  const handleCreateCouncil = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formTitle.trim()) {
      showToast('Le nom et le titre sont obligatoires.', 'error');
      return;
    }
    const id = `gc-${Date.now()}`;
    const newMember: GovernanceCouncilMember = {
      id,
      name: formName.trim(),
      title: formTitle.trim(),
      bio: formBio.trim(),
      photo: formPhoto || undefined,
      email: formEmail.trim() || undefined,
      phone: formPhone.trim() || undefined,
      sortOrder: councilList.length,
    };
    const updated = [...councilList, newMember];
    setCouncilList(updated);
    saveGovernanceCouncilMembers(updated);
    resetForm();
    setIsCreatingCouncil(false);
    showToast(`${formName} ajouté au conseil de gouvernance.`, 'success');
  };

  const handleSaveCouncilEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCouncilToEdit) return;
    const updated = councilList.map(m => m.id === selectedCouncilToEdit.id ? selectedCouncilToEdit : m);
    setCouncilList(updated);
    saveGovernanceCouncilMembers(updated);
    setSelectedCouncilToEdit(null);
    showToast('Membre mis à jour.', 'success');
  };

  const handleDeleteCouncil = (id: string) => {
    const member = councilList.find(m => m.id === id);
    if (!member) return;
    triggerConfirm('Supprimer un membre', `Êtes-vous sûr de vouloir supprimer "${member.name}" (${member.title}) ?`, () => {
      if (member.photo && isSupabaseImage(member.photo)) {
        deleteFromSupabase(member.photo);
      }
      const updated = councilList.filter(m => m.id !== id).map((m, i) => ({ ...m, sortOrder: i }));
      setCouncilList(updated);
      saveGovernanceCouncilMembers(updated);
      if (selectedCouncilToEdit?.id === id) setSelectedCouncilToEdit(null);
      showToast(`"${member.name}" supprimé.`, 'success');
    });
  };

  return {
    councilList, setCouncilList,
    isCreatingCouncil, setIsCreatingCouncil,
    selectedCouncilToEdit, setSelectedCouncilToEdit,
    formName, setFormName,
    formTitle, setFormTitle,
    formBio, setFormBio,
    formPhoto, setFormPhoto,
    formEmail, setFormEmail,
    formPhone, setFormPhone,
    isUploading, uploadProgress, uploadImageToSupabase, deleteSupabaseImage,
    resetForm,
    handleCreateCouncil,
    handleSaveCouncilEdits,
    handleDeleteCouncil,
  };
}
