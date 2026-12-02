import React, { useState, useCallback } from 'react';
import { NgoMember, NgoActivityReport } from '../../../types';
import { saveNgoReports } from '../../../lib/db';
import { cacheFieldReport } from '../../../lib/idb';

export interface UseNgoActivitiesReturn {
  dailyActType: string; setDailyActType: (v: string) => void;
  dailyHours: number; setDailyHours: (v: number) => void;
  dailyNotes: string; setDailyNotes: (v: string) => void;
  dailyRegion: string; setDailyRegion: (v: string) => void;
  capturedPhoto: string | null; setCapturedPhoto: (v: string | null) => void;
  capturedCoords: string | null; setCapturedCoords: (v: string | null) => void;
  isCameraActive: boolean; setIsCameraActive: (v: boolean) => void;
  handleLogDailyActivity: (e: any) => void;
  handlePerformSimulatedScan: (code: string) => void;
}

export function useNgoActivities(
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
  scannerTargetField: 'survey' | 'activity',
  setIsScannerOpen: (v: boolean) => void,
  setSurveyRespondent?: (v: string) => void,
  setSurveyRegion?: (v: string) => void,
  setSurveySubject?: (v: any) => void,
  setSurveyRating?: (v: number) => void,
  setSurveyOpinionText?: (v: string) => void,
): UseNgoActivitiesReturn {
  const [dailyActType, setDailyActType] = useState('Sondage de population');
  const [dailyHours, setDailyHours] = useState(4);
  const [dailyNotes, setDailyNotes] = useState('');
  const [dailyRegion, setDailyRegion] = useState('Grand-Bassam');
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [capturedCoords, setCapturedCoords] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const handleLogDailyActivity = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!dailyNotes.trim()) { addToast('error', 'Champ requis', 'Détails requis.'); return; }
    const cleanTitle = `Journal de Terrain : ${dailyActType} (${dailyHours}h)`;
    const cleanContent = `Date: ${new Date().toLocaleDateString('fr-FR')}\\nDétails: ${dailyNotes}\\n\\nActivité cryptographiquement transmise.`;
    const newReport: NgoActivityReport = {
      id: 'REP-' + Math.floor(1000 + Math.random() * 9000),
      memberId: currentUser.id, memberName: currentUser.name, memberRole: currentUser.role,
      title: cleanTitle, content: cleanContent,
      date: new Date().toISOString().split('T')[0],
      region: dailyRegion, status: 'pending',
      evidencePhoto: capturedPhoto || undefined, evidenceCoords: capturedCoords || undefined,
    };
    setCapturedPhoto(null); setCapturedCoords(null); setIsCameraActive(false);

    if (!isCurrentlyOnline) {
      const item = { id: 'OFFLINE-' + Math.floor(1000 + Math.random() * 9000), type: 'activity' as const, data: newReport, timestamp: new Date().toISOString() };
      const next = [item, ...offlineQueue];
      setOfflineQueue(next); localStorage.setItem('mfg_offline_queue', JSON.stringify(next));
      setReports([newReport, ...reports]);
      setDailyNotes('');
      checkGeofenceAlert(currentUser.id, currentUser.name, dailyRegion);
      triggerToast('⚡ Hors-Ligne: Fiche stockée avec preuve géotaggée.');
      playSound(); return;
    }
    const next = [newReport, ...reports];
    saveNgoReports(next); setReports(next);
    setDailyNotes('');
    checkGeofenceAlert(currentUser.id, currentUser.name, dailyRegion);
    startSyncSimulation('activity', newReport.id, cleanTitle, newReport.region, cleanContent);
  }, [currentUser, dailyActType, dailyHours, dailyNotes, dailyRegion, capturedPhoto, capturedCoords, reports, isCurrentlyOnline, offlineQueue]);

  const handlePerformSimulatedScan = useCallback((code: string) => {
    playSound();
    if (scannerTargetField === 'survey' && setSurveyRespondent) {
      if (code === 'VELO-885') {
        setSurveyRespondent('Épouses de la coopérative Grand-Bassam');
        setSurveyRegion?.('Grand-Bassam');
        setSurveySubject?.('school_bikes');
        setSurveyRating?.(5);
        setSurveyOpinionText?.('QR LECTEUR ACTIFS : Lot de 12 vélos CFAE légers, certifiés conformes.');
      } else if (code === 'BAIL-FCT-09') {
        setSurveyRespondent('Productrices Foncières de Bouaké');
        setSurveyRegion?.('Bouaké');
        setSurveySubject?.('female_microfinance');
        setSurveyRating?.(5);
        setSurveyOpinionText?.('CODE-BARRES CADASTRE : Bornages validés pour le titre foncier FCT-09.');
      } else if (code === 'WAT-HYDRO-3') {
        setSurveyRespondent('Collectif des Pêcheurs de San Pedro');
        setSurveyRegion?.('San Pedro');
        setSurveySubject?.('solar_energy');
        setSurveyRating?.(4);
        setSurveyOpinionText?.('QR CODE HYDRO-TURBINE : Diagnostic Waterotor 20kW, taux de charge stable.');
      } else if (code === 'HDA-MED-44') {
        setSurveyRespondent('Familles de Koun-Fao ruraux');
        setSurveyRegion?.('Bondoukou');
        setSurveySubject?.('water_access');
        setSurveyRating?.(5);
        setSurveyOpinionText?.('CODE-BARRES CLINIQUE : 32 enfants vaccinés, pastilles de purification Aquatabs.');
      }
      triggerToast('✓ Scan QR réussi !');
    } else {
      if (code === 'VELO-885') {
        setDailyActType('Maintenance & logistique'); setDailyHours(4);
        setDailyRegion('Grand-Bassam');
        setDailyNotes('Inventaire VELO-885: ajustements des selles et gonflage achevés.');
      } else if (code === 'WAT-HYDRO-3') {
        setDailyActType('Maintenance & logistique'); setDailyHours(6);
        setDailyRegion('San Pedro');
        setDailyNotes('Scan QR hydraulique. Raccordement réseau OID de la turbine navale.');
      } else {
        setDailyActType('Sondage de population'); setDailyHours(3);
        setDailyRegion('Bouaké');
        setDailyNotes('Enquête démographique rattachée au code cadastral BAIL-FCT-09.');
      }
      triggerToast('✓ Scan équipement réussi !');
    }
    setIsScannerOpen(false);
  }, [scannerTargetField]);

  return {
    dailyActType, setDailyActType, dailyHours, setDailyHours,
    dailyNotes, setDailyNotes, dailyRegion, setDailyRegion,
    capturedPhoto, setCapturedPhoto, capturedCoords, setCapturedCoords,
    isCameraActive, setIsCameraActive,
    handleLogDailyActivity, handlePerformSimulatedScan,
  };
}
