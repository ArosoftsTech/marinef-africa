import React, { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPatch, apiDelete } from '../../../lib/api';
import { logger } from '../../../lib/logger';

export interface MediaItem {
  id: string;
  url: string;
  storage_path: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  alt_fr: string;
  alt_en: string;
  focal_x: number;
  focal_y: number;
  folder: string;
  uploaded_by: string | null;
  created_at: string;
}

export function useAdminMedia(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
) {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [mediaTotal, setMediaTotal] = useState(0);
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaFolder, setMediaFolder] = useState('');
  const [selectedMediaToEdit, setSelectedMediaToEdit] = useState<MediaItem | null>(null);
  const [mediaFormAltFr, setMediaFormAltFr] = useState('');
  const [mediaFormAltEn, setMediaFormAltEn] = useState('');
  const [mediaFormFocalX, setMediaFormFocalX] = useState(0.5);
  const [mediaFormFocalY, setMediaFormFocalY] = useState(0.5);

  const fetchMedia = useCallback(async (search = '', folder = '') => {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (folder) params.set('folder', folder);
      const qs = params.toString();
      const data = await apiGet(`/api/media${qs ? `?${qs}` : ''}`);
      if (data && Array.isArray(data.items)) {
        setMediaList(data.items);
        setMediaTotal(data.total ?? data.items.length);
      }
    } catch (err) {
      logger.error('[useAdminMedia] Failed to fetch media:', err);
    }
  }, []);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const startEditMedia = (m: MediaItem) => {
    setSelectedMediaToEdit(m);
    setMediaFormAltFr(m.alt_fr || '');
    setMediaFormAltEn(m.alt_en || '');
    setMediaFormFocalX(m.focal_x ?? 0.5);
    setMediaFormFocalY(m.focal_y ?? 0.5);
  };

  const resetMediaForm = () => {
    setSelectedMediaToEdit(null);
    setMediaFormAltFr('');
    setMediaFormAltEn('');
    setMediaFormFocalX(0.5);
    setMediaFormFocalY(0.5);
  };

  /** Sauvegarde alt text + point focal */
  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMediaToEdit) return;
    if (!mediaFormAltFr.trim()) {
      showToast('Le texte alternatif (FR) est obligatoire pour l\'accessibilité.', 'error');
      return;
    }
    try {
      await apiPatch(`/api/media/${selectedMediaToEdit.id}`, {
        alt_fr: mediaFormAltFr.trim(),
        alt_en: mediaFormAltEn.trim(),
        focal_x: mediaFormFocalX,
        focal_y: mediaFormFocalY,
      });
      showToast('Média mis à jour !', 'success');
      resetMediaForm();
      fetchMedia(mediaSearch, mediaFolder);
      return true;
    } catch (err) {
      logger.error('[useAdminMedia] Save failed:', err);
      showToast('Erreur lors de la mise à jour du média.', 'error');
      return false;
    }
  };

  /** Suppression protégée — le serveur refuse si le média est utilisé */
  const handleDeleteMedia = (m: MediaItem) => {
    triggerConfirm(
      'Supprimer le média',
      `« ${m.filename} » sera définitivement supprimé du stockage. Si ce média est encore utilisé dans le site, la suppression sera refusée. Confirmez-vous ?`,
      async () => {
        try {
          await apiDelete(`/api/media/${m.id}`);
          showToast('Média supprimé.', 'success');
          resetMediaForm();
          fetchMedia(mediaSearch, mediaFolder);
        } catch (err: unknown) {
          logger.error('[useAdminMedia] Delete failed:', err);
          const msg = err instanceof Error ? err.message : 'Erreur lors de la suppression.';
          showToast(msg, 'error');
        }
      },
    );
  };

  return {
    mediaList,
    mediaTotal,
    mediaSearch, setMediaSearch,
    mediaFolder, setMediaFolder,
    fetchMedia,
    selectedMediaToEdit, setSelectedMediaToEdit,
    mediaFormAltFr, setMediaFormAltFr,
    mediaFormAltEn, setMediaFormAltEn,
    mediaFormFocalX, setMediaFormFocalX,
    mediaFormFocalY, setMediaFormFocalY,
    startEditMedia,
    resetMediaForm,
    handleSaveMedia,
    handleDeleteMedia,
  };
}
