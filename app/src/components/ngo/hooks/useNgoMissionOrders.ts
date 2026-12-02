import { useState, useEffect, useCallback } from 'react';
import { NgoMember } from '../../../types';
import { MissionOrder } from '../types';
import { playSystemSound } from '../utils';
import { esc } from '../../../lib/escape';
import { logger } from '../../../lib/logger';

export interface UseNgoMissionOrdersReturn {
  missionOrders: MissionOrder[]; setMissionOrders: (v: MissionOrder[]) => void;
  newMissionOrderCount: number;
  resetNewMissionOrderCount: () => void;
  handlePrintMissionOrder: (order: MissionOrder) => void;
  handleDownloadMissionOrder: (order: MissionOrder) => void;
}

function buildMissionOrderHtml(order: MissionOrder, currentUser?: NgoMember | null): string {
  const assigneeLabel = currentUser?.id === order.assignedToId ? 'VOUS' : order.assignedToName;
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
      <div class="header"><h1>Marine Foundation Africa</h1><h2>Ordre de Mission Officiel</h2></div>
      <div class="ref">N° Réf: <strong>${esc(order.orderNumber)}</strong> | Date d'émission: ${new Date(order.createdDate).toLocaleDateString('fr-FR')}</div>
      <div class="field"><div class="field-label">Intitulé</div><div class="field-value">${esc(order.title)}</div></div>
      <div class="field"><div class="field-label">Assigné à</div><div class="field-value">${esc(order.assignedToName)} (${esc(assigneeLabel)})</div></div>
      <div class="field"><div class="field-label">Région</div><div class="field-value">${esc(order.region)}</div></div>
      <div class="field"><div class="field-label">Période</div><div class="field-value">Du ${new Date(order.startDate).toLocaleDateString('fr-FR')} au ${new Date(order.endDate).toLocaleDateString('fr-FR')}</div></div>
      <div class="field"><div class="field-label">Description</div><div class="field-value">${esc(order.description || 'Non spécifiée')}</div></div>
      <div class="field"><div class="field-label">Objectifs</div><div class="field-value">${esc(order.objectives || 'Non spécifiés')}</div></div>
      <div class="field"><div class="field-label">Budget</div><div class="field-value">${esc(order.budget)}</div></div>
      <div class="field"><div class="field-label">Transport</div><div class="field-value">${esc(order.transport)}</div></div>
      <div class="field"><div class="field-label">Hébergement</div><div class="field-value">${esc(order.accommodation)}</div></div>
      ${order.notes ? `<div class="field"><div class="field-label">Notes</div><div class="field-value">${esc(order.notes)}</div></div>` : ''}
      <div class="field"><div class="field-label">Statut</div><div class="field-value"><span class="status-badge">${order.status === 'draft' ? 'BROUILLON' : order.status === 'approved' ? 'APPROUVÉ' : order.status === 'in_progress' ? 'EN COURS' : order.status === 'completed' ? 'TERMINÉ' : 'ANNULÉ'}</span></div></div>
      <div class="sig"><div class="sig-box"><div>Approuvé par</div><div class="sig-line">${esc(order.approvedBy || 'Direction Générale')}</div></div><div class="sig-box"><div>Bénéficiaire</div><div class="sig-line">${esc(order.assignedToName)}</div></div></div>
      <div class="footer">Document généré · Marine Foundation Africa · Abidjan, Cocody</div>
    </body></html>
  `;
}

export function useNgoMissionOrders(
  currentUser: NgoMember | null,
  triggerToast: (msg: string) => void,
): UseNgoMissionOrdersReturn {
  const [missionOrders, setMissionOrders] = useState<MissionOrder[]>(() => {
    try {
      const stored = localStorage.getItem('mfg_mission_orders');
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  const [newMissionOrderCount, setNewMissionOrderCount] = useState(() => {
    try {
      const stored = localStorage.getItem('mfg_member_unread_count');
      return stored ? JSON.parse(stored) : 0;
    } catch { return 0; }
  });

  useEffect(() => { localStorage.setItem('mfg_mission_orders', JSON.stringify(missionOrders)); }, [missionOrders]);
  useEffect(() => { localStorage.setItem('mfg_member_unread_count', JSON.stringify(newMissionOrderCount)); }, [newMissionOrderCount]);

  const resetNewMissionOrderCount = useCallback(() => setNewMissionOrderCount(0), []);

  // Cross-tab sync
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'mfg_mission_orders' && e.newValue && e.oldValue) {
        try {
          const updated: MissionOrder[] = JSON.parse(e.newValue);
          const previous: MissionOrder[] = JSON.parse(e.oldValue);
          const prevIds = new Set(previous.map(o => o.id));
          const newOrders = updated.filter(o => !prevIds.has(o.id));
          setMissionOrders(updated);
          if (newOrders.length > 0 && currentUser) {
            const mine = newOrders.filter(o => o.assignedToId === currentUser.id);
            if (mine.length > 0) {
              setNewMissionOrderCount((prev: number) => prev + mine.length);
              mine.forEach((order: MissionOrder) => {
                triggerToast(`📋 Nouvel ordre de mission : \"${order.title}\" — ${order.region}`);
                playSystemSound();
              });
            }
          }
        } catch (_) {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [currentUser]);

  const handlePrintMissionOrder = (order: MissionOrder) => {
    triggerToast(`Génération du document pour ${order.orderNumber}...`);
    const printWindow = window.open('', '_blank');
    if (!printWindow) { triggerToast('Veuillez autoriser les popups.'); return; }
    const html = buildMissionOrderHtml(order, currentUser);
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const handleDownloadMissionOrder = async (order: MissionOrder) => {
    triggerToast(`Génération du PDF ${order.orderNumber}...`);
    try {
      const html = buildMissionOrderHtml(order, currentUser);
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
      triggerToast(`✓ ${order.orderNumber} téléchargé en PDF !`);
      playSystemSound();
    } catch (err) {
      logger.error('PDF generation error:', err);
      triggerToast('Erreur lors de la génération du PDF. Veuillez réessayer.');
    }
  };

  return {
    missionOrders, setMissionOrders,
    newMissionOrderCount, resetNewMissionOrderCount,
    handlePrintMissionOrder, handleDownloadMissionOrder,
  };
}
