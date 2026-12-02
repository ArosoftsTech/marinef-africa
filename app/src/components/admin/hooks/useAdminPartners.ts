import React, { useState } from 'react';
import { getPartners, savePartners } from '../../../lib/db';
import { Partner } from '../../../types';
import type { PendingPartner } from '../../../pages/admin/AdminShared';
import { uploadToSupabase, isSupabaseImage, deleteFromSupabase } from '../../../lib/upload';

export interface UseAdminPartnersReturn {
  partnersList: Partner[];
  setPartnersList: (v: Partner[]) => void;
  pendingPartners: PendingPartner[];
  setPendingPartners: (v: PendingPartner[]) => void;
  newPartnerName: string;
  setNewPartnerName: (v: string) => void;
  newPartnerType: string;
  setNewPartnerType: (v: any) => void;
  newPartnerLogo: string;
  setNewPartnerLogo: (v: string) => void;
  newPartnerWebsite: string;
  setNewPartnerWebsite: (v: string) => void;
  editingPartner: Partner | null;
  setEditingPartner: (v: Partner | null) => void;
  handleModeratePartner: (id: number, action: 'approve' | 'decline') => void;
  handleRegisterNewPartner: (e: React.FormEvent) => void;
  handleUpdatePartner: (e: React.FormEvent) => void;
  handleDeletePartner: (id: string) => void;
  isUploading: boolean;
  uploadProgress: number;
  uploadImageToSupabase: (file: File, onUrl: (url: string) => void) => Promise<void>;
  isSupabaseImage: (url: string) => boolean;
  deleteLogoFromSupabase: (imageUrl: string, onCleared: () => void) => Promise<void>;
}

export function useAdminPartners(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
): UseAdminPartnersReturn {
  const [partnersList, setPartnersList] = useState<Partner[]>(() => getPartners());
  const [pendingPartners, setPendingPartners] = useState<PendingPartner[]>(() => {
    try {
      const stored = localStorage.getItem('mfg_pending_partners');
      return stored ? JSON.parse(stored) : [
        { id: 101, company: 'Société des Ciments d\'Abidjan', contact: 'M. Kouadio Jean', type: 'Mécénat Logistique', date: 'Aujourd\'hui', msg: 'Désir d\'offrir 50 kits de réparation et pompes pneumatiques pour les vélos CFAE.' },
        { id: 102, company: 'Sénégal Océan Hub', contact: 'Dre. Diagne Fatou', type: 'Coopération Académique', date: 'Hier', msg: 'Proposition d\'alliance sur l\'érosion marine du littoral d\'Abidjan.' }
      ];
    } catch { return []; }
  });
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerType, setNewPartnerType] = useState<string>('institutionnel');
  const [newPartnerLogo, setNewPartnerLogo] = useState('');
  const [newPartnerWebsite, setNewPartnerWebsite] = useState('');
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const deleteLogoFromSupabase = async (imageUrl: string, onCleared: () => void) => {
    if (!isSupabaseImage(imageUrl)) {
      onCleared();
      return;
    }

    triggerConfirm(
      'Supprimer le logo du serveur',
      'Cette action supprimera définitivement le logo du stockage Supabase. Les partenaires qui l\'utilisent ne pourront plus l\'afficher. Continuer ?',
      async () => {
        const ok = await deleteFromSupabase(imageUrl);
        if (ok) {
          showToast('Logo supprimé du serveur.', 'success');
          onCleared();
        } else {
          showToast('Erreur lors de la suppression.', 'error');
        }
      }
    );
  };

  const uploadImageToSupabase = async (file: File, onUrl: (url: string) => void) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder: 'partners',
        prefix: 'partner_',
        onProgress: (pct) => setUploadProgress(pct),
      });
      if (url) {
        if (url.startsWith('data:')) {
          showToast('Supabase indisponible, utilisation du stockage local.', 'error');
        } else {
          showToast('Logo uploadé avec succès !', 'success');
        }
        onUrl(url);
      } else {
        showToast('Erreur lors de l\'upload du logo.', 'error');
        const reader = new FileReader();
        reader.onload = () => onUrl(reader.result as string);
        reader.readAsDataURL(file);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const updatePendingPartnersState = (updatedList: PendingPartner[]) => {
    setPendingPartners(updatedList);
    localStorage.setItem('mfg_pending_partners', JSON.stringify(updatedList));
  };

  const handleModeratePartner = (id: number, action: 'approve' | 'decline') => {
    const candidate = pendingPartners.find(p => p.id === id);
    if (!candidate) return;
    if (action === 'approve') {
      const approvedPartner: Partner = { id: `p-${Date.now()}`, name: candidate.company, type: 'institutionnel', logo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&q=80&w=200', website: 'https://marinefoundation.org', benefits: ['Soutien solidaire', candidate.msg] };
      const updatedPartners = [...partnersList, approvedPartner];
      setPartnersList(updatedPartners); savePartners(updatedPartners);
      showToast(`Coopération validée pour: ${candidate.company}!`, 'success');
    } else {
      showToast(`Demande de ${candidate.company} déclinée.`, 'info');
    }
    updatePendingPartnersState(pendingPartners.filter(p => p.id !== id));
  };

  const handleRegisterNewPartner = (e: React.FormEvent) => {
    e.preventDefault(); if (!newPartnerName) { showToast('Veuillez renseigner le nom.', 'error'); return; }
    const newPar: Partner = { id: `partner-${Date.now()}`, name: newPartnerName, type: newPartnerType as any, logo: newPartnerLogo, website: newPartnerWebsite || undefined, benefits: ['Partenariat enregistré'] };
    const updated = [...partnersList, newPar];
    setPartnersList(updated); savePartners(updated);
    showToast(`Le partenaire ${newPartnerName} a été coopté !`, 'success');
    setNewPartnerName(''); setNewPartnerWebsite('');
  };

  const handleUpdatePartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPartner || !editingPartner.name) { showToast('Veuillez renseigner le nom.', 'error'); return; }
    const updated = partnersList.map(p => p.id === editingPartner.id ? editingPartner : p);
    setPartnersList(updated); savePartners(updated);
    setEditingPartner(null);
    showToast(`Partenaire ${editingPartner.name} mis à jour.`, 'success');
  };

  const handleDeletePartner = (id: string) => {
    triggerConfirm('Retirer l\'accréditation', 'Voulez-vous retirer ce partenaire ?', () => {
      const updated = partnersList.filter(p => p.id !== id);
      setPartnersList(updated); savePartners(updated);
      showToast('Partenaire désaccrédité avec succès.', 'success');
    });
  };

  return {
    partnersList, setPartnersList,
    pendingPartners, setPendingPartners,
    newPartnerName, setNewPartnerName, newPartnerType, setNewPartnerType,
    newPartnerLogo, setNewPartnerLogo, newPartnerWebsite, setNewPartnerWebsite,
    editingPartner, setEditingPartner,
    handleModeratePartner, handleRegisterNewPartner, handleUpdatePartner, handleDeletePartner,
    isUploading, uploadProgress, uploadImageToSupabase,
    isSupabaseImage, deleteLogoFromSupabase,
  };
}
