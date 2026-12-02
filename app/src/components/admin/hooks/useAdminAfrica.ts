import React, { useState } from 'react';
import { getAfricaCountries, saveAfricaCountries } from '../../../lib/db';
import { AfricaCountry } from '../../../data/africaCountries';
import { uploadToSupabase, isSupabaseImage, deleteFromSupabase } from '../../../lib/upload';

const REGIONS: AfricaCountry['region'][] = [
  'Afrique de l\'Ouest', 'Afrique du Nord', 'Afrique Centrale', 'Afrique de l\'Est', 'Afrique Australe'
];

export interface UseAdminAfricaReturn {
  countriesList: AfricaCountry[];
  setCountriesList: (v: AfricaCountry[]) => void;
  selectedCountryToEdit: AfricaCountry | null;
  setSelectedCountryToEdit: (v: AfricaCountry | null) => void;
  handleSaveCountryEdits: (e: React.FormEvent) => void;

  isCreatingCountry: boolean;
  setIsCreatingCountry: (v: boolean) => void;
  countryFormName: string; setCountryFormName: (v: string) => void;
  countryFormMarinef: string; setCountryFormMarinef: (v: string) => void;
  countryFormPresident: string; setCountryFormPresident: (v: string) => void;
  countryFormEmail: string; setCountryFormEmail: (v: string) => void;
  countryFormRegion: string; setCountryFormRegion: (v: string) => void;
  countryFormHq: string; setCountryFormHq: (v: string) => void;
  countryFormWebsite: string; setCountryFormWebsite: (v: string) => void;
  countryFormDate: string; setCountryFormDate: (v: string) => void;
  countryFormFlag: string; setCountryFormFlag: (v: string) => void;

  isUploading: boolean;
  uploadProgress: number;
  uploadImageToSupabase: (file: File, onUrl: (url: string) => void) => Promise<void>;
  deleteSupabaseImage: (url: string) => Promise<void>;

  handleCreateCountry: (e: React.FormEvent) => void;
  handleDeleteCountry: (id: string) => void;
  resetCountryForm: () => void;
}

export function useAdminAfrica(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
): UseAdminAfricaReturn {
  const [countriesList, setCountriesList] = useState<AfricaCountry[]>(() => getAfricaCountries());
  const [selectedCountryToEdit, setSelectedCountryToEdit] = useState<AfricaCountry | null>(null);

  const [isCreatingCountry, setIsCreatingCountry] = useState(false);
  const [countryFormName, setCountryFormName] = useState('');
  const [countryFormMarinef, setCountryFormMarinef] = useState('');
  const [countryFormPresident, setCountryFormPresident] = useState('');
  const [countryFormEmail, setCountryFormEmail] = useState('');
  const [countryFormRegion, setCountryFormRegionState] = useState(REGIONS[0]);
  const setCountryFormRegion = (v: string) => setCountryFormRegionState(v as typeof REGIONS[number]);
  const [countryFormHq, setCountryFormHq] = useState('');
  const [countryFormWebsite, setCountryFormWebsite] = useState('');
  const [countryFormDate, setCountryFormDate] = useState('');
  const [countryFormFlag, setCountryFormFlag] = useState('');

  // Upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadImageToSupabase = async (file: File, onUrl: (url: string) => void) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder: 'africa',
        prefix: 'flag_',
        onProgress: (pct) => setUploadProgress(pct),
      });
      if (url) {
        onUrl(url);
        showToast('Drapeau uploadé avec succès !', 'success');
      } else {
        showToast('Erreur lors de l\'upload du drapeau.', 'error');
      }
    } catch (e) {
      showToast('Erreur lors de l\'upload du drapeau.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const deleteSupabaseImage = async (url: string) => {
    if (!isSupabaseImage(url)) return;
    await deleteFromSupabase(url);
    setCountryFormFlag('');
  };

  const resetCountryForm = () => {
    setCountryFormName(''); setCountryFormMarinef(''); setCountryFormPresident('');
    setCountryFormEmail(''); setCountryFormRegion(REGIONS[0]);
    setCountryFormHq(''); setCountryFormWebsite(''); setCountryFormDate(''); setCountryFormFlag('');
  };

  const handleSaveCountryEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCountryToEdit) return;
    const updated = countriesList.map(c => c.id === selectedCountryToEdit.id ? selectedCountryToEdit : c);
    setCountriesList(updated); saveAfricaCountries(updated); setSelectedCountryToEdit(null);
    showToast(`Les informations de ${selectedCountryToEdit.name} ont été synchronisées !`, 'success');
  };

  const handleCreateCountry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!countryFormName) { showToast('Le nom du pays est obligatoire.', 'error'); return; }
    const id = countryFormName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    if (countriesList.some(c => c.id === id)) { showToast('Ce pays existe déjà.', 'error'); return; }

    const newCountry: AfricaCountry = {
      id,
      name: countryFormName,
      marinefName: countryFormMarinef || `Marinef ${countryFormName}`,
      president: countryFormPresident || 'À nommer',
      region: countryFormRegion as AfricaCountry['region'],
      contactEmail: countryFormEmail,
      hq: countryFormHq || 'À définir',
      website: countryFormWebsite || `https://${id}.marinef-africa.org`,
      creationDate: countryFormDate || new Date().toISOString().split('T')[0],
      flag: countryFormFlag || undefined,
      x: 50, y: 50,
    };

    const updated = [...countriesList, newCountry];
    setCountriesList(updated); saveAfricaCountries(updated);
    resetCountryForm();
    showToast(`${countryFormName} a été ajouté au réseau Africa 54 !`, 'success');
  };

  const handleDeleteCountry = (id: string) => {
    const country = countriesList.find(c => c.id === id);
    if (!country) return;
    if (countriesList.length <= 1) { showToast('Vous devez conserver au moins un pays.', 'error'); return; }
    triggerConfirm(
      'Supprimer un pays',
      `Êtes-vous sûr de vouloir retirer ${country.name} du réseau Africa 54 ?`,
      () => {
        // Delete flag from Supabase
        if (country.flag && isSupabaseImage(country.flag)) {
          deleteFromSupabase(country.flag);
        }
        const updated = countriesList.filter(c => c.id !== id);
        setCountriesList(updated); saveAfricaCountries(updated);
        if (selectedCountryToEdit?.id === id) setSelectedCountryToEdit(null);
        showToast(`${country.name} a été retiré du réseau.`, 'success');
      }
    );
  };

  return {
    countriesList, setCountriesList,
    selectedCountryToEdit, setSelectedCountryToEdit,
    handleSaveCountryEdits,

    isCreatingCountry, setIsCreatingCountry,
    countryFormName, setCountryFormName,
    countryFormMarinef, setCountryFormMarinef,
    countryFormPresident, setCountryFormPresident,
    countryFormEmail, setCountryFormEmail,
    countryFormRegion, setCountryFormRegion,
    countryFormHq, setCountryFormHq,
    countryFormWebsite, setCountryFormWebsite,
    countryFormDate, setCountryFormDate,
    countryFormFlag, setCountryFormFlag,

    isUploading, uploadProgress, uploadImageToSupabase, deleteSupabaseImage,

    handleCreateCountry, handleDeleteCountry,
    resetCountryForm,
  };
}
