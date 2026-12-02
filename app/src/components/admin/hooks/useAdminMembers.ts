import React, { useState, useEffect, useCallback } from 'react';
import { saveNgoMembers } from '../../../lib/db';
import { mapDbMemberToNgoMember, mapNgoMemberToDbMember } from '../../../lib/db';
import { NgoMember } from '../../../types';
import { uploadToSupabase, isSupabaseImage, deleteFromSupabase } from '../../../lib/upload';
import { supabase, isSupabaseAvailable } from '../../../lib/supabase';
import { logger } from '../../../lib/logger';

export interface UseAdminMembersReturn {
  ngoMembers: NgoMember[];
  setNgoMembers: (v: NgoMember[]) => void;
  isLoadingMembers: boolean;
  isCreatingMember: boolean;
  setIsCreatingMember: (v: boolean) => void;
  selectedMemberToEdit: NgoMember | null;
  setSelectedMemberToEdit: (v: NgoMember | null) => void;
  memberFormName: string;
  setMemberFormName: (v: string) => void;
  memberFormRole: string;
  setMemberFormRole: (v: any) => void;
  memberFormEmail: string;
  setMemberFormEmail: (v: string) => void;
  memberFormPhone: string;
  setMemberFormPhone: (v: string) => void;
  memberFormOrg: string;
  setMemberFormOrg: (v: string) => void;
  memberFormPhoto: string;
  setMemberFormPhoto: (v: string) => void;
  memberFormRegion: string;
  setMemberFormRegion: (v: string) => void;
  memberFormStatus: 'active' | 'inactive';
  setMemberFormStatus: (v: any) => void;
  isUploading: boolean;
  uploadProgress: number;
  uploadImageToSupabase: (file: File, onUrl: (url: string) => void) => Promise<void>;
  deleteSupabaseImage: (url: string) => Promise<void>;
  handleDeleteMember: (id: string) => void;
  handleCreateMember: (e: React.FormEvent) => void;
  handleSaveMemberEdits: (e: React.FormEvent) => void;
  // Cooperatives
  isCreatingCooperative: boolean;
  setIsCreatingCooperative: (v: boolean) => void;
  selectedCooperativeToEdit: NgoMember | null;
  setSelectedCooperativeToEdit: (v: NgoMember | null) => void;
  coopFormName: string;
  setCoopFormName: (v: string) => void;
  coopFormEmail: string;
  setCoopFormEmail: (v: string) => void;
  coopFormPhone: string;
  setCoopFormPhone: (v: string) => void;
  coopFormOrg: string;
  setCoopFormOrg: (v: string) => void;
  coopFormPhoto: string;
  setCoopFormPhoto: (v: string) => void;
  coopFormStatus: 'active' | 'inactive';
  setCoopFormStatus: (v: any) => void;
  handleDeleteCooperative: (id: string) => void;
  handleCreateCooperative: (e: React.FormEvent) => void;
  handleSaveCooperativeEdits: (e: React.FormEvent) => void;
}

export function useAdminMembers(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
): UseAdminMembersReturn {
  const [ngoMembers, setNgoMembersState] = useState<NgoMember[]>([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(true);

  // ─── Chargement Supabase-first avec fallback localStorage ────
  useEffect(() => {
    let cancelled = false;
    async function loadMembers() {
      setIsLoadingMembers(true);
      try {
        if (isSupabaseAvailable()) {
          const { data, error } = await supabase
            .from('members')
            .select('*')
            .order('created_at', { ascending: false });

          if (!error && data && data.length > 0 && !cancelled) {
            const mapped = data.map(mapDbMemberToNgoMember);
            setNgoMembersState(mapped);
            saveNgoMembers(mapped); // Mise à jour du cache local
            return;
          }
        }
      } catch (e) {
        logger.warn('[useAdminMembers] Supabase fetch failed, using localStorage cache:', e);
      }

      // Fallback sur le cache localStorage
      if (!cancelled) {
        try {
          const cached = JSON.parse(localStorage.getItem('mfg_ngo_members') || '[]');
          setNgoMembersState(cached);
        } catch {
          setNgoMembersState([]);
        }
      }
    }

    loadMembers().finally(() => { if (!cancelled) setIsLoadingMembers(false); });
    return () => { cancelled = true; };
  }, []);

  const setNgoMembers = useCallback((members: NgoMember[]) => {
    setNgoMembersState(members);
    // ⚠️ BUGFIX : ne pas re-sauvegarder si le cache localStorage est déjà identique.
    // saveNgoMembers() dispatch `mfg_data_changed`, et useAdminState réécoute cet
    // événement → il rappelle setNgoMembers(getNgoMembers()) → re-sauvegarde → boucle
    // infinie (RangeError: Maximum call stack size exceeded). En gardant l'appel,
    // on casse le cycle : données identiques ⇒ pas de dispatch ⇒ pas de boucle.
    try {
      if (localStorage.getItem('mfg_ngo_members') !== JSON.stringify(members)) {
        saveNgoMembers(members); // Mise à jour du cache local
      }
    } catch {
      saveNgoMembers(members);
    }
  }, []);

  // ─── Upload photo ────────────────────────────────────────────
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadImageToSupabase = async (file: File, onUrl: (url: string) => void) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder: 'members',
        prefix: 'member_',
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

  // ─── Formulaire membre ───────────────────────────────────────
  const [isCreatingMember, setIsCreatingMember] = useState(false);
  const [selectedMemberToEdit, setSelectedMemberToEdit] = useState<NgoMember | null>(null);
  const [memberFormName, setMemberFormName] = useState('');
  const [memberFormRole, setMemberFormRole] = useState<string>('member');
  const [memberFormEmail, setMemberFormEmail] = useState('');
  const [memberFormPhone, setMemberFormPhone] = useState('');
  const [memberFormOrg, setMemberFormOrg] = useState('');
  const [memberFormPhoto, setMemberFormPhoto] = useState('');
  const [memberFormStatus, setMemberFormStatus] = useState<'active' | 'inactive'>('active');
  const [memberFormRegion, setMemberFormRegion] = useState('');

  const handleDeleteMember = (id: string) => {
    triggerConfirm('Supprimer le membre', 'Êtes-vous sûr de vouloir supprimer ce membre définitivement ?', async () => {
      const member = ngoMembers.find(m => m.id === id);
      const updated = ngoMembers.filter(m => m.id !== id);
      setNgoMembers(updated);
      if (member?.photo && isSupabaseImage(member.photo)) {
        deleteFromSupabase(member.photo);
      }
      // Suppression dans Supabase
      if (isSupabaseAvailable()) {
        try {
          await supabase.from('members').delete().eq('id', id);
        } catch (e) {
          logger.warn('[useAdminMembers] Delete from Supabase failed:', e);
        }
      }
      showToast('Membre retiré de la base de données avec succès.', 'success');
    });
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberFormName || !memberFormEmail) {
      showToast("Le nom et l'email sont obligatoires.", 'error');
      return;
    }
    const newMember: NgoMember = {
      id: 'member_' + Date.now(),
      name: memberFormName,
      role: memberFormRole as any,
      email: memberFormEmail,
      phone: memberFormPhone || undefined,
      organization: memberFormOrg || undefined,
      photo: memberFormPhoto || undefined,
      status: memberFormStatus as any,
      registeredDate: new Date().toISOString().split('T')[0],
      region: memberFormRegion || undefined,
    };

    // Insertion dans Supabase
    if (isSupabaseAvailable()) {
      try {
        const dbRecord = mapNgoMemberToDbMember(newMember);
        const { data, error } = await supabase.from('members').insert(dbRecord).select().single();
        if (!error && data) {
          newMember.id = data.id; // Utiliser l'UUID généré par Supabase
        } else if (error) {
          logger.warn('[useAdminMembers] Insert to Supabase failed:', error.message);
        }
      } catch (e) {
        logger.warn('[useAdminMembers] Insert to Supabase exception:', e);
      }
    }

    const updated = [...ngoMembers, newMember];
    setNgoMembers(updated);
    setMemberFormName(''); setMemberFormRole('member'); setMemberFormEmail('');
    setMemberFormPhone(''); setMemberFormOrg(''); setMemberFormPhoto('');
    setMemberFormStatus('active'); setMemberFormRegion('');
    setIsCreatingMember(false);
    showToast('Nouveau collaborateur enregistré avec succès !', 'success');
  };

  const handleSaveMemberEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemberToEdit) return;
    const updated = ngoMembers.map(m => m.id === selectedMemberToEdit.id ? selectedMemberToEdit : m);
    setNgoMembers(updated);

    // Mise à jour dans Supabase
    if (isSupabaseAvailable()) {
      try {
        const dbRecord = mapNgoMemberToDbMember(selectedMemberToEdit);
        const { error } = await supabase.from('members').update(dbRecord).eq('id', selectedMemberToEdit.id);
        if (error) logger.warn('[useAdminMembers] Update in Supabase failed:', error.message);
      } catch (e) {
        logger.warn('[useAdminMembers] Update in Supabase exception:', e);
      }
    }

    setSelectedMemberToEdit(null);
    showToast('Profil du collaborateur mis à jour avec succès !', 'success');
  };

  // ─── Formulaire coopérative ──────────────────────────────────
  const [isCreatingCooperative, setIsCreatingCooperative] = useState(false);
  const [selectedCooperativeToEdit, setSelectedCooperativeToEdit] = useState<NgoMember | null>(null);
  const [coopFormName, setCoopFormName] = useState('');
  const [coopFormEmail, setCoopFormEmail] = useState('');
  const [coopFormPhone, setCoopFormPhone] = useState('');
  const [coopFormOrg, setCoopFormOrg] = useState('');
  const [coopFormPhoto, setCoopFormPhoto] = useState('');
  const [coopFormStatus, setCoopFormStatus] = useState<'active' | 'inactive'>('active');

  const handleDeleteCooperative = (id: string) => {
    triggerConfirm('Supprimer la coopérative', 'Êtes-vous sûr de vouloir retirer cette coopérative ?', async () => {
      const coop = ngoMembers.find(m => m.id === id);
      const updated = ngoMembers.filter(m => m.id !== id);
      setNgoMembers(updated);
      if (coop?.photo && isSupabaseImage(coop.photo)) {
        deleteFromSupabase(coop.photo);
      }
      if (isSupabaseAvailable()) {
        try {
          await supabase.from('members').delete().eq('id', id);
        } catch (e) {
          logger.warn('[useAdminMembers] Delete cooperative from Supabase failed:', e);
        }
      }
      showToast('Coopérative supprimée avec succès.', 'success');
    });
  };

  const handleCreateCooperative = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coopFormName || !coopFormEmail) {
      showToast("Le nom et l'email sont obligatoires.", 'error');
      return;
    }
    const newCoop: NgoMember = {
      id: 'coop_' + Date.now(),
      name: coopFormName,
      role: 'cooperative' as any,
      email: coopFormEmail,
      phone: coopFormPhone || undefined,
      organization: coopFormOrg || undefined,
      photo: coopFormPhoto || undefined,
      status: coopFormStatus as any,
      registeredDate: new Date().toISOString().split('T')[0],
    };

    if (isSupabaseAvailable()) {
      try {
        const dbRecord = mapNgoMemberToDbMember(newCoop);
        const { data, error } = await supabase.from('members').insert(dbRecord).select().single();
        if (!error && data) newCoop.id = data.id;
        else if (error) logger.warn('[useAdminMembers] Insert cooperative to Supabase failed:', error.message);
      } catch (e) {
        logger.warn('[useAdminMembers] Insert cooperative exception:', e);
      }
    }

    const updated = [...ngoMembers, newCoop];
    setNgoMembers(updated);
    setCoopFormName(''); setCoopFormEmail(''); setCoopFormPhone('');
    setCoopFormOrg(''); setCoopFormPhoto(''); setCoopFormStatus('active');
    setIsCreatingCooperative(false);
    showToast("Coopérative d'impact enregistrée avec succès !", 'success');
  };

  const handleSaveCooperativeEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCooperativeToEdit) return;
    const updated = ngoMembers.map(m => m.id === selectedCooperativeToEdit.id ? selectedCooperativeToEdit : m);
    setNgoMembers(updated);

    if (isSupabaseAvailable()) {
      try {
        const dbRecord = mapNgoMemberToDbMember(selectedCooperativeToEdit);
        const { error } = await supabase.from('members').update(dbRecord).eq('id', selectedCooperativeToEdit.id);
        if (error) logger.warn('[useAdminMembers] Update cooperative in Supabase failed:', error.message);
      } catch (e) {
        logger.warn('[useAdminMembers] Update cooperative exception:', e);
      }
    }

    setSelectedCooperativeToEdit(null);
    showToast('Données de la coopérative mises à jour !', 'success');
  };

  return {
    ngoMembers, setNgoMembers,
    isLoadingMembers,
    isCreatingMember, setIsCreatingMember, selectedMemberToEdit, setSelectedMemberToEdit,
    memberFormName, setMemberFormName, memberFormRole, setMemberFormRole,
    memberFormEmail, setMemberFormEmail, memberFormPhone, setMemberFormPhone,
    memberFormOrg, setMemberFormOrg, memberFormPhoto, setMemberFormPhoto,
    memberFormRegion, setMemberFormRegion,
    memberFormStatus, setMemberFormStatus,
    isUploading, uploadProgress, uploadImageToSupabase, deleteSupabaseImage,
    handleDeleteMember, handleCreateMember, handleSaveMemberEdits,
    isCreatingCooperative, setIsCreatingCooperative, selectedCooperativeToEdit, setSelectedCooperativeToEdit,
    coopFormName, setCoopFormName, coopFormEmail, setCoopFormEmail,
    coopFormPhone, setCoopFormPhone, coopFormOrg, setCoopFormOrg,
    coopFormPhoto, setCoopFormPhoto,
    coopFormStatus, setCoopFormStatus, handleDeleteCooperative, handleCreateCooperative, handleSaveCooperativeEdits,
  };
}
