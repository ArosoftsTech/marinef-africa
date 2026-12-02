import { useState, useEffect, useCallback } from 'react';
import { NgoMember, NgoActivityReport, NgoTask, FieldSurveyOpinion } from '../../../types';
import {
  getNgoMembers, saveNgoMembers,
  getNgoReports, saveNgoReports,
  getNgoTasks, saveNgoTasks,
  getFieldSurveys, saveFieldSurveys,
} from '../../../lib/db';
import { clearCachedFieldReports } from '../../../lib/idb';
import { OfflineQueueItem } from '../types';
import { logger } from '../../../lib/logger';

export interface UseNgoDataReturn {
  members: NgoMember[]; setMembers: (m: NgoMember[]) => void;
  reports: NgoActivityReport[]; setReports: (r: NgoActivityReport[]) => void;
  tasks: NgoTask[]; setTasks: (t: NgoTask[]) => void;
  surveys: FieldSurveyOpinion[]; setSurveys: (s: FieldSurveyOpinion[]) => void;
  offlineQueue: OfflineQueueItem[]; setOfflineQueue: (v: OfflineQueueItem[]) => void;
  isOnline: boolean; setIsOnline: (v: boolean) => void;
  forceOffline: boolean; setForceOffline: (v: boolean) => void;
  isCurrentlyOnline: boolean;
  loadIdbCache: () => Promise<void>;
  handleSyncOfflineData: () => void;
  idbCachedReports: NgoActivityReport[];
}

export function useNgoData(
  triggerToast: (msg: string) => void,
  startSyncSimulation: (type: 'activity' | 'survey' | 'report', id: string, title: string, region: string, description?: string) => void,
  playSound: () => void,
): UseNgoDataReturn {
  const [members, setMembers] = useState<NgoMember[]>([]);
  const [reports, setReports] = useState<NgoActivityReport[]>([]);
  const [tasks, setTasks] = useState<NgoTask[]>([]);
  const [surveys, setSurveys] = useState<FieldSurveyOpinion[]>([]);

  const [offlineQueue, setOfflineQueue] = useState<OfflineQueueItem[]>([]);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [forceOffline, setForceOffline] = useState(false);

  const isCurrentlyOnline = isOnline && !forceOffline;

  const [idbCachedReports, setIdbCachedReports] = useState<NgoActivityReport[]>([]);

  const loadIdbCache = useCallback(async () => {
    if (typeof window !== 'undefined') {
      try {
        const { getCachedFieldReports } = await import('../../../lib/idb');
        const cached = await getCachedFieldReports();
        setIdbCachedReports(cached);
      } catch (e) {
        logger.error('IndexedDB load error:', e);
      }
    }
  }, []);

  const loadEntities = useCallback(() => {
    setMembers(getNgoMembers());
    setReports(getNgoReports());
    setTasks(getNgoTasks());
    setSurveys(getFieldSurveys());
  }, []);

  const handleSyncOfflineData = () => {
    if (offlineQueue.length === 0) return;
    const queue = [...offlineQueue];
    const synced = queue.length;
    const storedR = getNgoReports();
    const storedS = getFieldSurveys();
    let latestR = [...storedR];
    let latestS = [...storedS];
    queue.forEach((item) => {
      if (item.type === 'report' || item.type === 'activity') {
        if (!latestR.some((r) => r.id === item.data.id)) latestR = [item.data, ...latestR];
      } else if (item.type === 'survey') {
        if (!latestS.some((s) => s.id === item.data.id)) latestS = [item.data, ...latestS];
      }
    });
    saveNgoReports(latestR); setReports(latestR);
    saveFieldSurveys(latestS); setSurveys(latestS);
    setOfflineQueue([]);
    localStorage.setItem('mfg_offline_queue', JSON.stringify([]));
    clearCachedFieldReports().then(() => loadIdbCache()).catch(logger.error);
    triggerToast(`🔄 ${synced} fiche(s) synchronisée(s) !`);
    const first = queue[0];
    if (first) {
      startSyncSimulation(
        first.type, first.data.id,
        synced > 1 ? `Sync Multi-fiches (${synced})` : (first.data.title || 'Sondage'),
        first.data.region || 'Côte d\'Ivoire',
        'Fiches chiffrées et intégrées aux archives.',
      );
    }
  };

  useEffect(() => {
    loadEntities();
    loadIdbCache();

    const cachedQueue = localStorage.getItem('mfg_offline_queue');
    if (cachedQueue) {
      try { setOfflineQueue(JSON.parse(cachedQueue)); } catch (_) {}
    }

    const handleOnline = () => { setIsOnline(true); triggerToast('📶 Connexion Internet détectée !'); };
    const handleOffline = () => { setIsOnline(false); triggerToast('📶 Déconnexion Internet. Mode hors-ligne.'); };
    const handleDataChanged = () => loadEntities();

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('mfg_data_changed', handleDataChanged);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('mfg_data_changed', handleDataChanged);
    };
  }, []);

  // Auto-sync offline queue when online
  useEffect(() => {
    if (isCurrentlyOnline && offlineQueue.length > 0) {
      const timer = setTimeout(() => handleSyncOfflineData(), 1500);
      return () => clearTimeout(timer);
    }
  }, [isCurrentlyOnline, offlineQueue.length]);

  return {
    members, setMembers, reports, setReports, tasks, setTasks, surveys, setSurveys,
    offlineQueue, setOfflineQueue, isOnline, setIsOnline, forceOffline, setForceOffline,
    isCurrentlyOnline, loadIdbCache, handleSyncOfflineData, idbCachedReports,
  };
}
