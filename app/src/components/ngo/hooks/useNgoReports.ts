import React, { useCallback } from 'react';
import { NgoMember, NgoActivityReport } from '../../../types';
import { saveNgoReports } from '../../../lib/db';
import { cacheFieldReport } from '../../../lib/idb';
import { useLocalStorageDraft } from '../../../hooks/useLocalStorageDraft';

export interface UseNgoReportsReturn {
  reportTitle: string; setReportTitle: (v: string) => void;
  reportRegion: string; setReportRegion: (v: string) => void;
  reportContent: string; setReportContent: (v: string) => void;
  isDraftRestored: boolean; setIsDraftRestored: (v: boolean) => void;
  handleSubmitReport: (e: any) => void;
}

export function useNgoReports(
  currentUser: NgoMember | null,
  reports: NgoActivityReport[],
  setReports: (r: NgoActivityReport[]) => void,
  isCurrentlyOnline: boolean,
  offlineQueue: { id: string; type: 'activity' | 'survey' | 'report'; data: any; timestamp: string }[],
  setOfflineQueue: (q: any[]) => void,
  triggerToast: (msg: string) => void,
  checkGeofenceAlert: (investigatorId: string, investigatorName: string, targetRegion: string) => void,
  startSyncSimulation: (type: 'activity' | 'survey' | 'report', id: string, title: string, region: string, description?: string) => void,
  loadIdbCache: () => Promise<void>,
  playSound: () => void,
  addToast: (type: 'error' | 'success' | 'info', title: string, msg?: string) => void,
): UseNgoReportsReturn {
  const {
    values: reportDraft,
    updateField: updateReportDraftField,
    isRestored: isDraftRestored,
    setIsRestored: setIsDraftRestored,
    clearDraft: clearReportDraft,
  } = useLocalStorageDraft(
    currentUser ? `mfg_report_draft_${currentUser.id}` : 'mfg_report_draft_guest',
    { title: '', region: 'Abidjan Central', content: '' },
  );
  const reportTitle = reportDraft.title;
  const reportRegion = reportDraft.region;
  const reportContent = reportDraft.content;
  const setReportTitle = (val: string) => updateReportDraftField('title', val);
  const setReportRegion = (val: string) => updateReportDraftField('region', val);
  const setReportContent = (val: string) => updateReportDraftField('content', val);

  const handleSubmitReport = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!reportTitle.trim() || !reportContent.trim()) { addToast('error', 'Champ requis', 'Titre ou contenu invalide.'); return; }
    const newReport: NgoActivityReport = {
      id: 'REP-' + Math.floor(1000 + Math.random() * 9000),
      memberId: currentUser.id, memberName: currentUser.name, memberRole: currentUser.role,
      title: reportTitle, content: reportContent,
      date: new Date().toISOString().split('T')[0],
      region: reportRegion, status: 'pending',
    };
    clearReportDraft();
    cacheFieldReport({ ...newReport, isSynced: !!isCurrentlyOnline }).then(() => loadIdbCache()).catch(console.error);

    if (!isCurrentlyOnline) {
      const item = { id: 'OFFLINE-' + Math.floor(1000 + Math.random() * 9000), type: 'report' as const, data: newReport, timestamp: new Date().toISOString() };
      const next = [item, ...offlineQueue];
      setOfflineQueue(next); localStorage.setItem('mfg_offline_queue', JSON.stringify(next));
      setReports([newReport, ...reports]);
      checkGeofenceAlert(currentUser.id, currentUser.name, reportRegion);
      triggerToast('⚡ Hors-Ligne: Rapport sauvegardé.');
      playSound(); return;
    }
    const next = [newReport, ...reports];
    saveNgoReports(next); setReports(next);
    checkGeofenceAlert(currentUser.id, currentUser.name, reportRegion);
    startSyncSimulation('report', newReport.id, newReport.title, newReport.region, newReport.content);
  }, [currentUser, reportTitle, reportContent, reportRegion, reports, isCurrentlyOnline, offlineQueue]);

  return {
    reportTitle, setReportTitle, reportRegion, setReportRegion, reportContent, setReportContent,
    isDraftRestored, setIsDraftRestored, handleSubmitReport,
  };
}
