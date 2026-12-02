import React, { useState } from 'react';
import type { PushItem, NotifItem } from '../../../pages/admin/AdminShared';

export interface UseAdminPushesReturn {
  pushTitle: string;
  setPushTitle: (v: string) => void;
  pushTarget: string;
  setPushTarget: (v: string) => void;
  pushMessage: string;
  setPushMessage: (v: string) => void;
  recentPushes: PushItem[];
  setRecentPushes: (v: PushItem[]) => void;
  handleSendPush: (e: React.FormEvent) => void;
}

export function useAdminPushes(
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
  playChime: () => void,
  onPushNotify: (notif: NotifItem) => void,
  onPushPopup: (popup: any) => void,
  onIncrementUnread: () => void,
): UseAdminPushesReturn {
  const [pushTitle, setPushTitle] = useState('');
  const [pushTarget, setPushTarget] = useState('all');
  const [pushMessage, setPushMessage] = useState('');
  const [recentPushes, setRecentPushes] = useState<PushItem[]>([
    { id: 1, title: 'Campagne FEFA Bouaké terminée', target: 'Donateurs', date: '02 Juin 2026', msg: 'L\'objectif de 450 000€ a été atteint grâce à l\'aide conjointe de l\'OIF.' },
    { id: 2, title: 'Distribution de bicyclettes', target: 'Bénéficiaires', date: '15 Mai 2026', msg: 'Les boursières de l\'axe Daloa recevront leurs bicyclettes avec kits ce samedi.' }
  ]);

  const handleSendPush = (e: React.FormEvent) => {
    e.preventDefault(); if (!pushTitle || !pushMessage) { showToast('Veuillez renseigner le titre et le corps de l\'alerte.', 'error'); return; }
    const newPush: PushItem = { id: Math.floor(Math.random() * 9999), title: pushTitle, target: pushTarget === 'all' ? 'Tous les publics' : pushTarget === 'donors' ? 'Donateurs' : 'Bénéficiaires', date: 'Aujourd\'hui', msg: pushMessage };
    setRecentPushes([newPush, ...recentPushes]);
    onPushPopup({ title: pushTitle, msg: pushMessage, target: newPush.target });
    playChime();
    const newSystemNotif: NotifItem = { id: Math.random().toString(), title: `⚡ Alerte lancée: ${pushTitle}`, desc: `Signal envoyé pour les ${newPush.target}. Message: "${pushMessage.substring(0, 45)}..."`, read: false, time: 'À l\'instant' };
    onPushNotify(newSystemNotif);
    onIncrementUnread();
    try { localStorage.setItem('marinef_last_live_push', JSON.stringify({ id: newPush.id, title: newPush.title, msg: newPush.msg, target: newPush.target, timestamp: Date.now() })); } catch (_) {}
    window.dispatchEvent(new CustomEvent('marinef_custom_live_push', { detail: { id: newPush.id, title: newPush.title, msg: newPush.msg, target: newPush.target } }));
    showToast('Alerte diffusée en temps-réel ! ✨', 'success');
    setPushTitle(''); setPushMessage('');
  };

  return {
    pushTitle, setPushTitle, pushTarget, setPushTarget, pushMessage, setPushMessage,
    recentPushes, setRecentPushes, handleSendPush,
  };
}
