import React, { useState } from 'react';
import { NgoMember } from '../../../types';
import { NgoGeofenceAlert, NgoGeofenceLog } from '../types';

export interface UseNgoGeofencingReturn {
  geofenceAlerts: NgoGeofenceAlert[]; setGeofenceAlerts: (v: NgoGeofenceAlert[]) => void;
  geofenceLogs: NgoGeofenceLog[]; setGeofenceLogs: (v: NgoGeofenceLog[]) => void;
  geoInvestigatorId: string; setGeoInvestigatorId: (v: string) => void;
  geoRegion: string; setGeoRegion: (v: string) => void;
  geoAlertOnLeave: boolean; setGeoAlertOnLeave: (v: boolean) => void;
  geoAlertOnEnter: boolean; setGeoAlertOnEnter: (v: boolean) => void;
  checkGeofenceAlert: (investigatorId: string, investigatorName: string, targetRegion: string) => void;
  handleCreateGeofence: (e: any) => void;
  handleToggleGeofence: (id: string) => void;
  handleRemoveGeofence: (id: string) => void;
}

export function useNgoGeofencing(
  members: NgoMember[],
  triggerToast: (msg: string) => void,
  playSound: () => void,
): UseNgoGeofencingReturn {
  const [geofenceAlerts, setGeofenceAlerts] = useState<NgoGeofenceAlert[]>(() => {
    try {
      const stored = localStorage.getItem('mfg_geofence_alerts');
      if (stored) return JSON.parse(stored);
    } catch (_) {}
    return [
      { id: 'geo1', investigatorId: 'member2', investigatorName: 'Awa Diallo', assignedRegion: 'Bouaké', alertOnLeave: true, alertOnEnter: true, isActive: true },
      { id: 'geo2', investigatorId: 'member1', investigatorName: 'Adama Traoré', assignedRegion: 'Gagnoa', alertOnLeave: true, alertOnEnter: true, isActive: true },
    ];
  });
  const [geofenceLogs, setGeofenceLogs] = useState<NgoGeofenceLog[]>(() => {
    try {
      const stored = localStorage.getItem('mfg_geofence_logs');
      if (stored) return JSON.parse(stored);
    } catch (_) {}
    return [
      { id: 'log1', alertId: 'geo1', investigatorName: 'Awa Diallo', region: 'Bouaké (Gbébékro)', action: 'entered', timestamp: '2026-06-11T04:20:00Z' },
      { id: 'log2', alertId: 'geo1', investigatorName: 'Awa Diallo', region: 'Yamoussoukro', action: 'left', timestamp: '2026-06-11T05:10:00Z' },
    ];
  });
  const [geoInvestigatorId, setGeoInvestigatorId] = useState('');
  const [geoRegion, setGeoRegion] = useState('Grand-Bassam');
  const [geoAlertOnLeave, setGeoAlertOnLeave] = useState(true);
  const [geoAlertOnEnter, setGeoAlertOnEnter] = useState(true);

  const checkGeofenceAlert = (investigatorId: string, investigatorName: string, targetRegion: string) => {
    const rules = geofenceAlerts.filter((r) => r.investigatorId === investigatorId && r.isActive);
    if (rules.length === 0) return;
    rules.forEach((rule) => {
      const cleanRule = rule.assignedRegion.toLowerCase().trim();
      const cleanTarget = targetRegion.toLowerCase().trim();
      const inside = cleanTarget.includes(cleanRule) || cleanRule.includes(cleanTarget);
      const logsForRule = geofenceLogs.filter((l) => l.alertId === rule.id);
      const last = logsForRule[0];

      if (inside) {
        if ((!last || last.action !== 'entered') && rule.alertOnEnter) {
          const log: NgoGeofenceLog = { id: 'GEOLOG-' + Math.floor(1000 + Math.random() * 9000), alertId: rule.id, investigatorName, region: targetRegion, action: 'entered', timestamp: new Date().toISOString() };
          setGeofenceLogs((prev) => [log, ...prev]);
          triggerToast(`🚨 ${investigatorName} est ENTRÉ dans [${rule.assignedRegion}]`);
          playSound();
        }
      } else {
        const wasEntered = last ? last.action === 'entered' : true;
        if (wasEntered && rule.alertOnLeave) {
          const log: NgoGeofenceLog = { id: 'GEOLOG-' + Math.floor(1000 + Math.random() * 9000), alertId: rule.id, investigatorName, region: targetRegion, action: 'left', timestamp: new Date().toISOString() };
          setGeofenceLogs((prev) => [log, ...prev]);
          triggerToast(`⚠️ ${investigatorName} a QUITTÉ [${rule.assignedRegion}]`);
          playSound();
        }
      }
    });
  };

  const handleCreateGeofence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!geoInvestigatorId) { triggerToast('Sélectionnez un membre.'); return; }
    const member = members.find((m) => m.id === geoInvestigatorId);
    if (!member) return;
    const newRule: NgoGeofenceAlert = {
      id: 'GEO-' + Math.floor(1000 + Math.random() * 9000),
      investigatorId: geoInvestigatorId, investigatorName: member.name,
      assignedRegion: geoRegion, alertOnLeave: geoAlertOnLeave,
      alertOnEnter: geoAlertOnEnter, isActive: true,
    };
    setGeofenceAlerts((prev) => [newRule, ...prev]);
    triggerToast(`Règle active pour ${member.name} sur ${geoRegion}`);
    playSound();
  };

  const handleToggleGeofence = (id: string) => {
    setGeofenceAlerts((prev) => prev.map((r) => (r.id === id ? { ...r, isActive: !r.isActive } : r)));
    triggerToast('Statut mis à jour');
    playSound();
  };

  const handleRemoveGeofence = (id: string) => {
    setGeofenceAlerts((prev) => prev.filter((r) => r.id !== id));
    triggerToast('Règle supprimée');
    playSound();
  };

  return {
    geofenceAlerts, setGeofenceAlerts, geofenceLogs, setGeofenceLogs,
    geoInvestigatorId, setGeoInvestigatorId, geoRegion, setGeoRegion,
    geoAlertOnLeave, setGeoAlertOnLeave, geoAlertOnEnter, setGeoAlertOnEnter,
    checkGeofenceAlert, handleCreateGeofence, handleToggleGeofence, handleRemoveGeofence,
  };
}
