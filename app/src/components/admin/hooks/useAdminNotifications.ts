import React, { useState } from 'react';
import type { NotifItem } from '../../../pages/admin/AdminShared';

export interface UseAdminNotificationsReturn {
  unreadCount: number;
  setUnreadCount: React.Dispatch<React.SetStateAction<number>>;
  showNotifDropdown: boolean;
  setShowNotifDropdown: (v: boolean) => void;
  notifItems: NotifItem[];
  setNotifItems: React.Dispatch<React.SetStateAction<NotifItem[]>>;
  notificationPopup: any;
  setNotificationPopup: React.Dispatch<React.SetStateAction<any>>;
  requestNotificationPermission: () => void;
  testExternalSignal: () => void;
}

export function useAdminNotifications(
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
  playChime: () => void,
): UseAdminNotificationsReturn {
  const [unreadCount, setUnreadCount] = useState(3);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [notifItems, setNotifItems] = useState<NotifItem[]>([
    { id: '1', title: 'Cooptation Partenaire 🤝', desc: 'Le partenaire "Danoa Coop de l\'Ouest" a envoyé ses pièces justificatives.', read: false, time: 'Il y a 5 min' },
    { id: '2', title: 'Transmission d\'Alerte 📡', desc: 'L\'alerte d\'urgence "FEFA Bouaké" est confirmée dans le corridor de raccordement.', read: false, time: 'Il y a 12 min' },
    { id: '3', title: 'Apport de subvention 💰', desc: 'La Banque d\'Économie Maritime a déposé un avenant de validation de 25 000€.', read: false, time: 'Il y a 1h' },
  ]);
  const [notificationPopup, setNotificationPopup] = useState<any>(null);

  const requestNotificationPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          showToast('Notifications de bureau autorisées avec succès ! ✔', 'success');
          playChime();
        } else {
          showToast('Permission de notification refusée ou bloquée.', 'error');
        }
      });
    } else {
      showToast('Votre navigateur ne supporte pas l\'API Notification.', 'info');
    }
  };

  const testExternalSignal = () => {
    const titles = ['Alerte satellite radar 🛰️', 'Dépôt d\'ordonnance global 📋', 'Avis de transit maritime 🚢', 'Secours humanitaire déployé 🩺'];
    const descs = [
      'Détection d\'une perturbation hydro-climatique dans le corridor de l\'Est d\'Assinie.',
      'Le protocole d\'accord d\'excellence entre Abidjan et Yamoussoukro est signé et en vigueur.',
      'Arrivée imminente de la cargaison Waterotor d\'Afrique de l\'Ouest au Port Autonome d\'Abidjan.',
      'L\'équipe médicale d\'urgence de la fondation a installé le premier dôme de santé mobile.'
    ];
    const idx = Math.floor(Math.random() * titles.length);
    const fakePush = { id: Math.random().toString(), title: titles[idx], desc: descs[idx], read: false, time: 'À l\'instant' };
    setNotifItems(prev => [fakePush, ...prev]);
    setUnreadCount(prev => prev + 1);
    playChime();
    showToast(`Signal de test entrant simulé avec succès: ${titles[idx]}`, 'info');
  };

  return {
    unreadCount, setUnreadCount,
    showNotifDropdown, setShowNotifDropdown,
    notifItems, setNotifItems,
    notificationPopup, setNotificationPopup,
    requestNotificationPermission,
    testExternalSignal,
  };
}
