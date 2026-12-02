import React, { useState, useCallback, useEffect } from 'react';
import { NgoMember } from '../../../types';
import { MissionOrder } from '../../ngo/types';
import { logger } from '../../../lib/logger';
import { esc } from '../../../lib/escape';
import { getMissionOrders, saveMissionOrders } from '../../../lib/db';

export interface UseAdminMissionOrdersReturn {
  adminMissionOrders: MissionOrder[];
  setAdminMissionOrders: (v: MissionOrder[]) => void;
  adminUnreadOrderIds: string[];
  adminNewMissionOrderCount: number;
  adminMarkMissionOrderAsRead: (orderId: string) => void;
  resetAdminNewMissionOrderCount: () => void;
  adminMoTitle: string;
  setAdminMoTitle: (v: string) => void;
  adminMoDescription: string;
  setAdminMoDescription: (v: string) => void;
  adminMoObjectives: string;
  setAdminMoObjectives: (v: string) => void;
  adminMoAssigneeId: string;
  setAdminMoAssigneeId: (v: string) => void;
  adminMoRegion: string;
  setAdminMoRegion: (v: string) => void;
  adminMoStartDate: string;
  setAdminMoStartDate: (v: string) => void;
  adminMoEndDate: string;
  setAdminMoEndDate: (v: string) => void;
  adminMoBudget: string;
  setAdminMoBudget: (v: string) => void;
  adminMoTransport: string;
  setAdminMoTransport: (v: string) => void;
  adminMoAccommodation: string;
  setAdminMoAccommodation: (v: string) => void;
  adminMoNotes: string;
  setAdminMoNotes: (v: string) => void;
  adminHandleCreateMissionOrder: (e: React.FormEvent) => void;
  adminHandleUpdateMissionOrderStatus: (orderId: string, status: MissionOrder['status']) => void;
  adminHandleDeleteMissionOrder: (orderId: string) => void;
  adminHandlePrintMissionOrder: (order: MissionOrder) => void;
  adminHandleDownloadMissionOrder: (order: MissionOrder) => Promise<void>;
}

export function useAdminMissionOrders(
  ngoMembers: NgoMember[],
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
  userEmail?: string,
  playChime?: () => void,
): UseAdminMissionOrdersReturn {
  // ─── Admin Mission Orders ─────────────────────────────
  const [adminMissionOrders, setAdminMissionOrders] = useState<MissionOrder[]>(() => getMissionOrders());

  // ─── IDs des ordres non-lus ───────────────────────────
  const [adminUnreadOrderIds, setAdminUnreadOrderIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('mfg_admin_unread_orders');
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('mfg_admin_unread_orders', JSON.stringify(adminUnreadOrderIds));
  }, [adminUnreadOrderIds]);

  const adminNewMissionOrderCount = adminUnreadOrderIds.length;

  const adminMarkMissionOrderAsRead = useCallback((orderId: string) => {
    setAdminUnreadOrderIds(prev => prev.filter(id => id !== orderId));
  }, []);

  const resetAdminNewMissionOrderCount = useCallback(() => {
    setAdminUnreadOrderIds([]);
  }, []);

  // ─── Synchronisation cross-tab ────────────────────────
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'mfg_mission_orders' && e.newValue && e.oldValue) {
        try {
          const updated: MissionOrder[] = JSON.parse(e.newValue);
          const previous: MissionOrder[] = JSON.parse(e.oldValue);
          const prevIds = new Set(previous.map(o => o.id));
          const newOrders = updated.filter(o => !prevIds.has(o.id));
          if (newOrders.length > 0) {
            const newIds = newOrders.map(o => o.id);
            setAdminUnreadOrderIds(prev => [...new Set([...prev, ...newIds])]);
          }
        } catch (_) {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // ─── Form State ───────────────────────────────────────
  const [adminMoTitle, setAdminMoTitle] = useState('');
  const [adminMoDescription, setAdminMoDescription] = useState('');
  const [adminMoObjectives, setAdminMoObjectives] = useState('');
  const [adminMoAssigneeId, setAdminMoAssigneeId] = useState('');
  const [adminMoRegion, setAdminMoRegion] = useState('Abidjan Central');
  const [adminMoStartDate, setAdminMoStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [adminMoEndDate, setAdminMoEndDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [adminMoBudget, setAdminMoBudget] = useState('');
  const [adminMoTransport, setAdminMoTransport] = useState('Prise en charge fondation');
  const [adminMoAccommodation, setAdminMoAccommodation] = useState('Prise en charge fondation');
  const [adminMoNotes, setAdminMoNotes] = useState('');

  useEffect(() => {
    saveMissionOrders(adminMissionOrders);
  }, [adminMissionOrders]);

  const adminGenerateOrderNumber = () => {
    const year = new Date().getFullYear();
    const count = adminMissionOrders.length + 1;
    return `MISSION-${year}-${String(count).padStart(4, '0')}`;
  };

  const adminHandleCreateMissionOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminMoTitle.trim() || !adminMoAssigneeId) {
      showToast('Veuillez renseigner le titre et le bénéficiaire.', 'error');
      return;
    }
    const assignee = ngoMembers.find(m => m.id === adminMoAssigneeId);
    if (!assignee) return;

    const newOrder: MissionOrder = {
      id: 'MO-' + Date.now(),
      orderNumber: adminGenerateOrderNumber(),
      title: adminMoTitle.trim(),
      description: adminMoDescription.trim(),
      objectives: adminMoObjectives.trim(),
      assignedToId: assignee.id,
      assignedToName: assignee.name,
      region: adminMoRegion,
      startDate: adminMoStartDate,
      endDate: adminMoEndDate,
      budget: adminMoBudget || 'Non spécifié',
      transport: adminMoTransport,
      accommodation: adminMoAccommodation,
      status: 'draft',
      createdDate: new Date().toISOString().split('T')[0],
      approvedBy: userEmail || 'Administration Centrale',
      notes: adminMoNotes.trim(),
    };
    setAdminMissionOrders(prev => [newOrder, ...prev]);
    playChime?.();
    showToast(`Ordre de mission ${newOrder.orderNumber} créé avec succès !`, 'success');
    setAdminMoTitle(''); setAdminMoDescription(''); setAdminMoObjectives('');
    setAdminMoBudget(''); setAdminMoTransport('Prise en charge fondation');
    setAdminMoAccommodation('Prise en charge fondation'); setAdminMoNotes('');
  };

  const adminHandleUpdateMissionOrderStatus = (orderId: string, status: MissionOrder['status']) => {
    setAdminMissionOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    playChime?.();
    showToast(`Statut de la mission mis à jour : ${status}`, 'success');
  };

  const adminHandleDeleteMissionOrder = (orderId: string) => {
    triggerConfirm('Supprimer l\'ordre de mission', 'Êtes-vous sûr de vouloir supprimer cet ordre ?', () => {
      setAdminMissionOrders(prev => prev.filter(o => o.id !== orderId));
      showToast('Ordre de mission supprimé.', 'info');
    });
  };

  const adminHandleDownloadMissionOrder = async (order: MissionOrder) => {
    showToast(`Génération du PDF ${order.orderNumber}...`, 'info');
    try {
      const html = buildMissionOrderHtml(order);
      const { default: html2pdf } = await import('html2pdf.js');
      const container = document.createElement('div');
      container.innerHTML = html;
      await html2pdf()
        .from(container)
        .set({
          margin: [0.5, 0.5, 0.5, 0.5],
          filename: `Ordre_Mission_${order.orderNumber.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`,
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
        })
        .save();
      showToast(`✓ ${order.orderNumber} téléchargé en PDF !`, 'success');
      playChime?.();
    } catch (err) {
      logger.error('PDF generation error:', err);
      showToast('Erreur lors de la génération du PDF. Veuillez réessayer.', 'error');
    }
  };

  const adminHandlePrintMissionOrder = (order: MissionOrder) => {
    showToast(`Génération du document pour ${order.orderNumber}...`, 'info');
    const printWindow = window.open('', '_blank');
    if (!printWindow) { showToast('Veuillez autoriser les popups.', 'error'); return; }
    const html = buildMissionOrderHtml(order);
    printWindow.document.write(html);
    printWindow.document.close();
  };

  return {
    adminMissionOrders, setAdminMissionOrders,
    adminUnreadOrderIds,
    adminNewMissionOrderCount,
    adminMarkMissionOrderAsRead,
    resetAdminNewMissionOrderCount,
    adminMoTitle, setAdminMoTitle, adminMoDescription, setAdminMoDescription,
    adminMoObjectives, setAdminMoObjectives, adminMoAssigneeId, setAdminMoAssigneeId,
    adminMoRegion, setAdminMoRegion, adminMoStartDate, setAdminMoStartDate,
    adminMoEndDate, setAdminMoEndDate, adminMoBudget, setAdminMoBudget,
    adminMoTransport, setAdminMoTransport, adminMoAccommodation, setAdminMoAccommodation,
    adminMoNotes, setAdminMoNotes,
    adminHandleCreateMissionOrder, adminHandleUpdateMissionOrderStatus,
    adminHandleDeleteMissionOrder, adminHandlePrintMissionOrder,
    adminHandleDownloadMissionOrder,
  };
}

// ─── Helper: génère le HTML d'un ordre de mission ──
function buildMissionOrderHtml(order: MissionOrder): string {
  return `
    <html><head>
      <meta charset="UTF-8">
      <title>Ordre de Mission ${esc(order.orderNumber)}</title>
      <style>
        body { font-family: 'Courier New', monospace; padding: 40px; color: #1e293b; }
        .header { text-align: center; border-bottom: 3px double #0D2B45; padding-bottom: 15px; margin-bottom: 25px; }
        .header h1 { font-size: 18px; text-transform: uppercase; color: #0D2B45; margin: 0; letter-spacing: 2px; }
        .header h2 { font-size: 14px; color: #C9A84C; margin: 5px 0 0 0; }
        .ref { font-size: 11px; text-align: right; margin-bottom: 20px; color: #64748b; }
        .field { margin-bottom: 12px; }
        .field-label { font-weight: bold; font-size: 10px; text-transform: uppercase; color: #0D2B45; letter-spacing: 1px; }
        .field-value { font-size: 13px; padding: 4px 0 8px 0; border-bottom: 1px dashed #e2e8f0; }
        .sig { margin-top: 40px; display: flex; justify-content: space-between; }
        .sig-box { text-align: center; }
        .sig-line { width: 200px; border-top: 1px solid #000; margin-top: 35px; padding-top: 5px; font-size: 10px; text-transform: uppercase; }
        .footer { margin-top: 50px; text-align: center; font-size: 9px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 15px; }
        .status-badge { display: inline-block; padding: 3px 12px; border-radius: 4px; font-size: 10px; font-weight: bold; text-transform: uppercase; }
      </style>
    </head><body>
      <div class="header">
        <h1>Marine Foundation Africa</h1>
        <h2>Ordre de Mission Officiel</h2>
      </div>
      <div class="ref">N° Réf: <strong>${esc(order.orderNumber)}</strong> | Date d'émission: ${new Date(order.createdDate).toLocaleDateString('fr-FR')}</div>
      <div class="field"><div class="field-label">Intitulé de la Mission</div><div class="field-value">${esc(order.title)}</div></div>
      <div class="field"><div class="field-label">Assigné à</div><div class="field-value">${esc(order.assignedToName)}</div></div>
      <div class="field"><div class="field-label">Région / District</div><div class="field-value">${esc(order.region)}</div></div>
      <div class="field"><div class="field-label">Période</div><div class="field-value">Du ${new Date(order.startDate).toLocaleDateString('fr-FR')} au ${new Date(order.endDate).toLocaleDateString('fr-FR')}</div></div>
      <div class="field"><div class="field-label">Description</div><div class="field-value">${esc(order.description || 'Non spécifiée')}</div></div>
      <div class="field"><div class="field-label">Objectifs</div><div class="field-value">${esc(order.objectives || 'Non spécifiés')}</div></div>
      <div class="field"><div class="field-label">Budget Alloué</div><div class="field-value">${esc(order.budget)}</div></div>
      <div class="field"><div class="field-label">Transport</div><div class="field-value">${esc(order.transport)}</div></div>
      <div class="field"><div class="field-label">Hébergement</div><div class="field-value">${esc(order.accommodation)}</div></div>
      ${order.notes ? `<div class="field"><div class="field-label">Notes</div><div class="field-value">${esc(order.notes)}</div></div>` : ''}
      <div class="field"><div class="field-label">Statut</div><div class="field-value"><span class="status-badge">${order.status === 'draft' ? 'BROUILLON' : order.status === 'approved' ? 'APPROUVÉ' : order.status === 'in_progress' ? 'EN COURS' : order.status === 'completed' ? 'TERMINÉ' : 'ANNULÉ'}</span></div></div>
      <div class="sig">
        <div class="sig-box"><div>Approuvé par</div><div class="sig-line">${esc(order.approvedBy || 'Direction Générale')}</div></div>
        <div class="sig-box"><div>Le bénéficiaire</div><div class="sig-line">${esc(order.assignedToName)}</div></div>
      </div>
      <div class="footer">Document généré automatiquement · Marine Foundation Africa · Abidjan, Cocody</div>
    </body></html>
  `;
}
