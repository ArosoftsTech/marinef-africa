import React, { useState, useCallback } from 'react';
import { NgoMember, FieldSurveyOpinion } from '../../../types';
import { saveFieldSurveys } from '../../../lib/db';

export interface UseNgoSurveysReturn {
  surveyRespondent: string; setRespondent: (v: string) => void;
  surveyRegion: string; setSurveyRegion: (v: string) => void;
  surveySubject: 'water_access' | 'solar_energy' | 'female_microfinance' | 'school_bikes';
  setSurveySubject: (v: any) => void;
  surveyOpinionText: string; setSurveyOpinionText: (v: string) => void;
  surveyRating: number; setSurveyRating: (v: number) => void;
  surveyCoords: string; setSurveyCoords: (v: string) => void;
  isGpsActive: boolean; setIsGpsActive: (v: boolean) => void;
  handleSubmitSurvey: (e: any) => void;
}

export function useNgoSurveys(
  currentUser: NgoMember | null,
  surveys: FieldSurveyOpinion[],
  setSurveys: (s: FieldSurveyOpinion[]) => void,
  isCurrentlyOnline: boolean,
  offlineQueue: { id: string; type: 'activity' | 'survey' | 'report'; data: any; timestamp: string }[],
  setOfflineQueue: (q: any[]) => void,
  triggerToast: (msg: string) => void,
  checkGeofenceAlert: (investigatorId: string, investigatorName: string, targetRegion: string) => void,
  startSyncSimulation: (type: 'activity' | 'survey' | 'report', id: string, title: string, region: string, description?: string) => void,
  playSound: () => void,
  addToast: (type: 'error' | 'success' | 'info', title: string, msg?: string) => void,
): UseNgoSurveysReturn {
  const [surveyRespondent, setRespondent] = useState('');
  const [surveyRegion, setSurveyRegion] = useState('Grand-Bassam');
  const [surveySubject, setSurveySubject] = useState<'water_access' | 'solar_energy' | 'female_microfinance' | 'school_bikes'>('water_access');
  const [surveyOpinionText, setSurveyOpinionText] = useState('');
  const [surveyRating, setSurveyRating] = useState(5);
  const [surveyCoords, setSurveyCoords] = useState('5.3129, -3.9854');
  const [isGpsActive, setIsGpsActive] = useState(true);

  const handleSubmitSurvey = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!surveyRespondent.trim() || !surveyOpinionText.trim()) { addToast('error', 'Champs requis', 'Champs obligatoires.'); return; }
    const newSurvey: FieldSurveyOpinion = {
      id: 'SURV-' + Math.floor(10000 + Math.random() * 90000),
      investigatorId: currentUser.id, investigatorName: currentUser.name,
      respondentGroup: surveyRespondent, region: surveyRegion,
      subject: surveySubject, opinionText: surveyOpinionText,
      satisfactionLevel: surveyRating, date: new Date().toISOString().split('T')[0],
      locationCoords: isGpsActive ? surveyCoords : undefined,
    };

    if (!isCurrentlyOnline) {
      const item = { id: 'OFFLINE-' + Math.floor(1000 + Math.random() * 9000), type: 'survey' as const, data: newSurvey, timestamp: new Date().toISOString() };
      const next = [item, ...offlineQueue];
      setOfflineQueue(next); localStorage.setItem('mfg_offline_queue', JSON.stringify(next));
      setSurveys([newSurvey, ...surveys]);
      setRespondent(''); setSurveyOpinionText(''); setSurveyRating(5);
      checkGeofenceAlert(currentUser.id, currentUser.name, surveyRegion);
      triggerToast('⚡ Hors-Ligne: Opinion enregistrée.');
      playSound(); return;
    }
    const next = [newSurvey, ...surveys];
    saveFieldSurveys(next); setSurveys(next);
    if (isGpsActive) {
      const lat = parseFloat(surveyCoords.split(',')[0]);
      const lng = parseFloat(surveyCoords.split(',')[1]);
      setSurveyCoords(`${(lat + (Math.random() - 0.5) * 0.015).toFixed(4)}, ${(lng + (Math.random() - 0.5) * 0.015).toFixed(4)}`);
    }
    setRespondent(''); setSurveyOpinionText(''); setSurveyRating(5);
    checkGeofenceAlert(currentUser.id, currentUser.name, surveyRegion);
    startSyncSimulation('survey', newSurvey.id, `Enquête: ${newSurvey.respondentGroup}`, newSurvey.region, newSurvey.opinionText);
  }, [currentUser, surveyRespondent, surveyOpinionText, surveyRegion, surveySubject, surveyRating, surveyCoords, isGpsActive, surveys, isCurrentlyOnline, offlineQueue]);

  return {
    surveyRespondent, setRespondent, surveyRegion, setSurveyRegion,
    surveySubject, setSurveySubject, surveyOpinionText, setSurveyOpinionText,
    surveyRating, setSurveyRating, surveyCoords, setSurveyCoords,
    isGpsActive, setIsGpsActive, handleSubmitSurvey,
  };
}
