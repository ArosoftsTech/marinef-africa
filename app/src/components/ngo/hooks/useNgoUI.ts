import { useState, useCallback } from 'react';
import { NgoMember } from '../../../types';
import { SyncModalState, MapPinState } from '../types';
import { playSystemSound } from '../utils';

export type NgoActiveTab = 'dashboard' | 'survey' | 'report' | 'tasks' | 'admin-desk' | 'dynamic-org' | 'mission-orders' | 'card';

export interface UseNgoUIReturn {
  activeTab: NgoActiveTab; setActiveTab: (v: NgoActiveTab) => void;
  toastMessage: string | null; setToastMessage: (v: string | null) => void;
  syncModal: SyncModalState | null; setSyncModal: (v: SyncModalState | null) => void;
  isScannerOpen: boolean; setIsScannerOpen: (v: boolean) => void;
  scannerTargetField: 'survey' | 'activity'; setScannerTargetField: (v: any) => void;
  triggerToast: (msg: string) => void;
  startSyncSimulation: (type: 'activity' | 'survey' | 'report', id: string, title: string, region: string, description?: string) => void;
  selectedCalendarDate: string; setSelectedCalendarDate: (v: string) => void;
  calendarMonth: number; setCalendarMonth: (v: number) => void;
  calendarYear: number; setCalendarYear: (v: number) => void;
  selectedChartMember: NgoMember | null; setSelectedChartMember: (v: NgoMember | null) => void;
  searchRespondent: string; setSearchRespondent: (v: string) => void;
  selectedRegionFilter: string; setSelectedRegionFilter: (v: string) => void;
  selectedSubjectFilter: string; setSelectedSubjectFilter: (v: string) => void;
  isSimulatingFeed: boolean; setIsSimulatingFeed: (v: boolean) => void;
  adminTaskFilterStatus: string; setAdminTaskFilterStatus: (v: string) => void;
  selectedMapPin: MapPinState | null; setSelectedMapPin: (v: MapPinState | null) => void;
}

export function useNgoUI(): UseNgoUIReturn {
  const [activeTab, setActiveTab] = useState<NgoActiveTab>('dashboard');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [syncModal, setSyncModal] = useState<SyncModalState | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerTargetField, setScannerTargetField] = useState<'survey' | 'activity'>('survey');

  const [selectedCalendarDate, setSelectedCalendarDate] = useState('2026-06-11');
  const [calendarMonth, setCalendarMonth] = useState(5);
  const [calendarYear, setCalendarYear] = useState(2026);

  const [selectedChartMember, setSelectedChartMember] = useState<NgoMember | null>(null);
  const [searchRespondent, setSearchRespondent] = useState('');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState('all');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('all');
  const [isSimulatingFeed, setIsSimulatingFeed] = useState(false);
  const [adminTaskFilterStatus, setAdminTaskFilterStatus] = useState('all');
  const [selectedMapPin, setSelectedMapPin] = useState<MapPinState | null>(null);

  const triggerToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  }, []);

  const startSyncSimulation = useCallback((type: 'activity' | 'survey' | 'report', id: string, title: string, region: string, description?: string) => {
    setSyncModal({ visible: true, step: 1, type, id, title, region, date: new Date().toISOString().split('T')[0], description });
    playSystemSound();
    let count = 1;
    const interval = setInterval(() => {
      count++;
      setSyncModal((prev) => {
        if (!prev) { clearInterval(interval); return null; }
        if (count > 4) { clearInterval(interval); return { ...prev, step: 4 }; }
        return { ...prev, step: count };
      });
      playSystemSound();
    }, 550);
  }, []);

  return {
    activeTab, setActiveTab,
    toastMessage, setToastMessage,
    syncModal, setSyncModal,
    isScannerOpen, setIsScannerOpen,
    scannerTargetField, setScannerTargetField,
    triggerToast, startSyncSimulation,
    selectedCalendarDate, setSelectedCalendarDate,
    calendarMonth, setCalendarMonth, calendarYear, setCalendarYear,
    selectedChartMember, setSelectedChartMember,
    searchRespondent, setSearchRespondent,
    selectedRegionFilter, setSelectedRegionFilter,
    selectedSubjectFilter, setSelectedSubjectFilter,
    isSimulatingFeed, setIsSimulatingFeed,
    adminTaskFilterStatus, setAdminTaskFilterStatus,
    selectedMapPin, setSelectedMapPin,
  };
}
