import React, { useState } from 'react';
import { getReports, saveReports } from '../../../lib/db';
import type { Report } from '../../../types';
import { uploadToSupabase } from '../../../lib/upload';

const defaultColor = 'border-emerald-500/25 text-emerald-400 bg-emerald-500/5';

export function useAdminReports(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [reportsList, setReportsList] = useState<Report[]>(() => getReports());
  const [isCreatingReport, setIsCreatingReport] = useState(false);
  const [selectedReportToEdit, setSelectedReportToEdit] = useState<Report | null>(null);
  const [filterCategory, setFilterCategory] = useState<'all' | Report['category']>('all');

  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState<Report['category']>('annual');
  const [formYear, setFormYear] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formFileName, setFormFileName] = useState('');
  const [formFileSize, setFormFileSize] = useState('');
  const [formFileData, setFormFileData] = useState<string>('');
  const [formBadge, setFormBadge] = useState('');
  const [formColor, setFormColor] = useState(defaultColor);

  const resetForm = () => {
    setFormTitle(''); setFormDescription(''); setFormCategory('annual');
    setFormYear(''); setFormDate(''); setFormFileName(''); setFormFileSize(''); setFormFileData('');
    setFormBadge(''); setFormColor(defaultColor);
  };

  const uploadPdfToSupabase = async (file: File, onUrl: (url: string) => void) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder: 'reports',
        prefix: 'report_',
        acceptMime: ['application/pdf'],
        onProgress: (pct) => setUploadProgress(pct),
      });
      if (url) {
        if (url.startsWith('data:')) {
          showToast('Supabase indisponible, utilisation du stockage local.', 'error');
        } else {
          showToast('PDF uploadé avec succès !', 'success');
        }
        onUrl(url);
      } else {
        showToast('Erreur lors de l\'upload du PDF.', 'error');
        const reader = new FileReader();
        reader.onload = () => onUrl(reader.result as string);
        reader.readAsDataURL(file);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileSelect = (file: File | null) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showToast('Seuls les fichiers PDF sont acceptés.', 'error');
      return;
    }
    setFormFileName(file.name);
    setFormFileSize(formatFileSize(file.size));
    uploadPdfToSupabase(file, (url) => setFormFileData(url));
  };

  const handleEditFileSelect = (file: File | null, report: Report, setReport: (r: Report) => void) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showToast('Seuls les fichiers PDF sont acceptés.', 'error');
      return;
    }
    setReport({ ...report, fileName: file.name, fileSize: formatFileSize(file.size) });
    uploadPdfToSupabase(file, (url) => setReport({ ...report, fileName: file.name, fileSize: formatFileSize(file.size), fileUrl: url }));
  };

  const filteredReports = filterCategory === 'all'
    ? reportsList
    : reportsList.filter(r => r.category === filterCategory);

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formYear.trim()) {
      showToast('Le titre et l\'année sont obligatoires.', 'error');
      return;
    }
    const id = `rpt-${Date.now()}`;
    const newReport: Report = {
      id,
      title: formTitle.trim(),
      description: formDescription.trim(),
      category: formCategory,
      fileName: formFileName.trim() || `${formTitle.trim().replace(/\s+/g, '_')}.pdf`,
      fileSize: formFileSize.trim() || '—',
      fileUrl: formFileData || undefined,
      year: formYear.trim(),
      date: formDate.trim(),
      badge: formBadge.trim() || undefined,
      color: formColor || undefined,
      sortOrder: reportsList.length,
    };
    const updated = [...reportsList, newReport];
    setReportsList(updated);
    saveReports(updated);
    resetForm();
    setIsCreatingReport(false);
    showToast(`Rapport "${formTitle}" ajouté.`, 'success');
  };

  const handleSaveReportEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportToEdit) return;
    const updated = reportsList.map(r => r.id === selectedReportToEdit.id ? selectedReportToEdit : r);
    setReportsList(updated);
    saveReports(updated);
    setSelectedReportToEdit(null);
    showToast('Rapport mis à jour.', 'success');
  };

  const handleDeleteReport = (id: string) => {
    const report = reportsList.find(r => r.id === id);
    if (!report) return;
    triggerConfirm(
      'Supprimer un rapport',
      `Êtes-vous sûr de vouloir supprimer "${report.title}" (${report.year}) ?`,
      () => {
        const updated = reportsList.filter(r => r.id !== id).map((r, i) => ({ ...r, sortOrder: i }));
        setReportsList(updated);
        saveReports(updated);
        if (selectedReportToEdit?.id === id) setSelectedReportToEdit(null);
        showToast(`Rapport "${report.title}" supprimé.`, 'success');
      },
    );
  };

  return {
    reportsList, setReportsList,
    isCreatingReport, setIsCreatingReport,
    selectedReportToEdit, setSelectedReportToEdit,
    filterCategory, setFilterCategory,
    filteredReports,
    formTitle, setFormTitle,
    formDescription, setFormDescription,
    formCategory, setFormCategory,
    formYear, setFormYear,
    formDate, setFormDate,
    formFileName, setFormFileName,
    formFileSize, setFormFileSize,
    formFileData, setFormFileData,
    formBadge, setFormBadge,
    formColor, setFormColor,
    resetForm,
    isUploading,
    uploadProgress,
    handleFileSelect,
    handleEditFileSelect,
    handleCreateReport,
    handleSaveReportEdits,
    handleDeleteReport,
  };
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}
