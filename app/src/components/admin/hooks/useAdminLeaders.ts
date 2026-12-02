import React, { useState } from 'react';
import { getCountryLeaders, saveCountryLeaders } from '../../../lib/db';
import { CountryLeader } from '../../../types';
import { uploadToSupabase, isSupabaseImage, deleteFromSupabase } from '../../../lib/upload';

export interface UseAdminLeadersReturn {
  countryLeaders: CountryLeader[];
  setCountryLeaders: (v: CountryLeader[]) => void;
  isCreatingLeader: boolean;
  setIsCreatingLeader: (v: boolean) => void;
  selectedLeaderToEdit: CountryLeader | null;
  setSelectedLeaderToEdit: (v: CountryLeader | null) => void;
  leaderFormName: string;
  setLeaderFormName: (v: string) => void;
  leaderFormCountry: string;
  setLeaderFormCountry: (v: string) => void;
  leaderFormEmail: string;
  setLeaderFormEmail: (v: string) => void;
  leaderFormPhone: string;
  setLeaderFormPhone: (v: string) => void;
  leaderFormPhoto: string;
  setLeaderFormPhoto: (v: string) => void;
  leaderFormStatus: 'active' | 'suspended';
  setLeaderFormStatus: (v: any) => void;
  isUploading: boolean;
  uploadProgress: number;
  uploadImageToSupabase: (file: File, onUrl: (url: string) => void) => Promise<void>;
  deleteSupabaseImage: (url: string) => Promise<void>;
  handleDeleteLeader: (id: string) => void;
  handleCreateLeader: (e: React.FormEvent) => void;
  handleSaveLeaderEdits: (e: React.FormEvent) => void;
}

export function useAdminLeaders(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
): UseAdminLeadersReturn {
  const [countryLeaders, setCountryLeaders] = useState<CountryLeader[]>(() => getCountryLeaders());

  const [isCreatingLeader, setIsCreatingLeader] = useState(false);
  const [selectedLeaderToEdit, setSelectedLeaderToEdit] = useState<CountryLeader | null>(null);
  const [leaderFormName, setLeaderFormName] = useState('');
  const [leaderFormCountry, setLeaderFormCountry] = useState('');
  const [leaderFormEmail, setLeaderFormEmail] = useState('');
  const [leaderFormPhone, setLeaderFormPhone] = useState('');
  const [leaderFormPhoto, setLeaderFormPhoto] = useState('');
  const [leaderFormStatus, setLeaderFormStatus] = useState<'active' | 'suspended'>('active');

  // Upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadImageToSupabase = async (file: File, onUrl: (url: string) => void) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder: 'leaders',
        prefix: 'leader_',
        onProgress: (pct) => setUploadProgress(pct),
      });
      if (url) {
        onUrl(url);
        showToast('Photo uploadée avec succès !', 'success');
      } else {
        showToast('Erreur lors de l\'upload de la photo.', 'error');
      }
    } catch (e) {
      showToast('Erreur lors de l\'upload de la photo.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const deleteSupabaseImage = async (url: string) => {
    if (!isSupabaseImage(url)) return;
    await deleteFromSupabase(url);
  };

  const handleDeleteLeader = (id: string) => {
    triggerConfirm('Supprimer le dirigeant national', 'Êtes-vous sûr de vouloir supprimer ce dirigeant ?', () => {
      const leader = countryLeaders.find(l => l.id === id);
      const updated = countryLeaders.filter(l => l.id !== id);
      setCountryLeaders(updated); saveCountryLeaders(updated);
      // Delete photo from Supabase
      if (leader?.photo && isSupabaseImage(leader.photo)) {
        deleteFromSupabase(leader.photo);
      }
      showToast('Le dirigeant national a été supprimé des effectifs.', 'success');
    });
  };

  const handleCreateLeader = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaderFormName || !leaderFormCountry || !leaderFormEmail) { showToast('Le nom, le pays et l\'email sont obligatoires.', 'error'); return; }
    const newLeader: CountryLeader = { id: 'leader_' + Date.now(), name: leaderFormName, country: leaderFormCountry, email: leaderFormEmail, phone: leaderFormPhone || undefined, photo: leaderFormPhoto || undefined, hubResponsible: 'Hub Central Côte d\'Ivoire', status: leaderFormStatus, assignedDate: new Date().toISOString().split('T')[0] };
    const updated = [...countryLeaders, newLeader];
    setCountryLeaders(updated); saveCountryLeaders(updated);
    setLeaderFormName(''); setLeaderFormCountry(''); setLeaderFormEmail(''); setLeaderFormPhone(''); setLeaderFormPhoto(''); setLeaderFormStatus('active');
    setIsCreatingLeader(false);
    showToast('Nouveau dirigeant enregistré sous mandat d\'Abidjan.', 'success');
  };

  const handleSaveLeaderEdits = (e: React.FormEvent) => {
    e.preventDefault(); if (!selectedLeaderToEdit) return;
    const updated = countryLeaders.map(l => l.id === selectedLeaderToEdit.id ? selectedLeaderToEdit : l);
    setCountryLeaders(updated); saveCountryLeaders(updated); setSelectedLeaderToEdit(null);
    showToast('Mandat mis à jour avec succès.', 'success');
  };

  return {
    countryLeaders, setCountryLeaders,
    isCreatingLeader, setIsCreatingLeader, selectedLeaderToEdit, setSelectedLeaderToEdit,
    leaderFormName, setLeaderFormName, leaderFormCountry, setLeaderFormCountry,
    leaderFormEmail, setLeaderFormEmail, leaderFormPhone, setLeaderFormPhone,
    leaderFormPhoto, setLeaderFormPhoto,
    leaderFormStatus, setLeaderFormStatus,
    isUploading, uploadProgress, uploadImageToSupabase, deleteSupabaseImage,
    handleDeleteLeader, handleCreateLeader, handleSaveLeaderEdits,
  };
}
