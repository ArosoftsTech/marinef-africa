import { useState, useEffect, useCallback } from 'react';
import QRCode from 'qrcode';
import { esc } from '../../../lib/escape';
import { NgoMember } from '../../../types';
import type { MemberCard, CardRequest } from '../../../pages/admin/AdminShared';
import { playSystemSound } from '../utils';

export interface UseNgoCardsReturn {
  memberCards: MemberCard[];
  cardRequests: CardRequest[];
  handleRequestCard: () => void;
  handlePrintCard: (card: MemberCard) => Promise<void>;
}

export function useNgoCards(
  currentUser: NgoMember | null,
  triggerToast: (msg: string) => void,
): UseNgoCardsReturn {
  const [memberCards, setMemberCards] = useState<MemberCard[]>(() => {
    try {
      const stored = localStorage.getItem('mfg_member_cards');
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  const [cardRequests, setCardRequests] = useState<CardRequest[]>(() => {
    try {
      const stored = localStorage.getItem('mfg_card_requests');
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  useEffect(() => { localStorage.setItem('mfg_member_cards', JSON.stringify(memberCards)); }, [memberCards]);
  useEffect(() => { localStorage.setItem('mfg_card_requests', JSON.stringify(cardRequests)); }, [cardRequests]);

  const handleRequestCard = useCallback(() => {
    const user = currentUser;
    if (!user) { triggerToast('Connectez-vous d\'abord.'); return; }
    const existing = cardRequests.find(r => r.memberId === user.id && r.status === 'pending');
    if (existing) { triggerToast('Vous avez déjà une demande en attente.'); return; }
    const newRequest: CardRequest = {
      id: 'creq_' + Date.now(),
      memberId: user.id, memberName: user.name, memberRole: user.role,
      status: 'pending',
      requestedDate: new Date().toISOString().split('T')[0],
    };
    setCardRequests(prev => [newRequest, ...prev]);
    triggerToast('Demande de carte soumise ! L\'administration la traitera sous peu.');
    playSystemSound();
  }, [currentUser, cardRequests, triggerToast]);

  const handlePrintCard = useCallback(async (card: MemberCard) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) { triggerToast('Veuillez autoriser les popups.'); return; }
    const roleLabel = (r: string) => {
      switch(r) {
        case 'moderator': return 'Modérateur'; case 'agent': return 'Agent de Terrain';
        case 'member': return 'Membre ONG'; case 'cooperative': return 'Coopérative';
        case 'president': return 'Président'; case 'leadership': return 'Direction';
        case 'investigator': return 'Enquêteur Certifié'; default: return r;
      }
    };
    const isExpired = new Date(card.validUntil) < new Date();
    const profileUrl = `${window.location.origin}${window.location.pathname}#profil/${card.id}`;

    // Génération du QR code en SVG inline (pas de dépendance réseau)
    // Couleurs : modules foncés (#0D2B45) sur fond blanc — scannable et contrasté
    let qrSvg = '';
    try {
      qrSvg = await QRCode.toString(profileUrl, {
        type: 'svg',
        width: 50,
        margin: 1,
        color: { dark: '#0D2B45', light: '#ffffff' },
      });
    } catch {
      qrSvg = '<div style="color:#ef4444;font-size:7px;">QR erreur</div>';
    }

    printWindow.document.write(`
      <html><head><title>Carte Membre - ${esc(card.memberName)}</title>
      <style>
        @page { size: 85.6mm 54mm; margin: 0; }
        body { margin: 0; padding: 0; font-family: 'Arial', 'Helvetica', sans-serif; width: 85.6mm; height: 54mm; background: #fff; }
        .card { width: 100%; height: 100%; background: linear-gradient(135deg, #0D2B45 0%, #1A4A6B 100%); color: white; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 3mm; box-sizing: border-box; position: relative; overflow: hidden; }
        .card::before { content: ''; position: absolute; top: -20mm; right: -20mm; width: 60mm; height: 60mm; background: rgba(201, 168, 76, 0.08); border-radius: 50%; }
        .card::after { content: ''; position: absolute; bottom: -15mm; left: -15mm; width: 40mm; height: 40mm; background: rgba(201, 168, 76, 0.05); border-radius: 50%; }
        .number { font-size: 7px; letter-spacing: 2px; color: #C9A84C; font-weight: bold; margin-bottom: 1.5mm; }
        .name { font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 1mm; }
        .role { font-size: 7px; color: #C9A84C; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 1.5mm; }
        .meta { font-size: 6px; color: #94a3b8; margin-bottom: 0.5mm; }
        .expired { color: #ef4444; font-size: 7px; font-weight: bold; margin-top: 0.5mm; }
        .qr-row { display: flex; justify-content: center; margin: 1mm 0; }
        .qr-row svg { border-radius: 4px; border: 1px solid #C9A84C; background: #ffffff; }
        .footer-text { position: absolute; bottom: 2mm; font-size: 5px; color: rgba(255,255,255,0.3); letter-spacing: 1px; }
      </style></head><body>
      <div class="card">
        <div class="number">${esc(card.cardNumber)}</div>
        <div class="name">${esc(card.memberName)}</div>
        <div class="role">${esc(roleLabel(card.memberRole))}</div>
        <div class="meta">Valable du ${new Date(card.validFrom).toLocaleDateString('fr-FR')}</div>
        <div class="meta">au ${new Date(card.validUntil).toLocaleDateString('fr-FR')}</div>
        ${isExpired ? '<div class="expired">⚠ CARTE EXPIRÉE</div>' : ''}
        <div class="qr-row">
          ${qrSvg}
        </div>
        ${card.notes ? `<div style="font-size:5px;color:#e2e8f0;margin-top:0.5mm;">${esc(card.notes)}</div>` : ''}
        <div class="footer-text">Marine Foundation Africa — Identification Officielle</div>
      </div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  }, [triggerToast]);

  return { memberCards, cardRequests, handleRequestCard, handlePrintCard };
}
