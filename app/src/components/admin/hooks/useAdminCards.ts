import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { NgoMember } from '../../../types';
import { uploadToSupabase, isSupabaseImage, deleteFromSupabase } from '../../../lib/upload';
import { getMemberCards, saveMemberCards, getCardRequests, saveCardRequests } from '../../../lib/db';
import { esc } from '../../../lib/escape';
import type { MemberCard, CardRequest } from '../../../pages/admin/AdminShared';

export interface UseAdminCardsReturn {
  memberCards: MemberCard[];
  setMemberCards: (v: MemberCard[]) => void;
  cardRequests: CardRequest[];
  setCardRequests: (v: CardRequest[]) => void;
  isCreatingCard: boolean;
  setIsCreatingCard: (v: boolean) => void;
  cardFormMemberId: string;
  setCardFormMemberId: (v: string) => void;
  cardFormValidUntil: string;
  setCardFormValidUntil: (v: string) => void;
  cardFormNotes: string;
  setCardFormNotes: (v: string) => void;
  cardFormPhoto: string;
  setCardFormPhoto: (v: string) => void;
  isUploading: boolean;
  uploadProgress: number;
  uploadImageToSupabase: (file: File, onUrl: (url: string) => void) => Promise<void>;
  deleteSupabaseImage: (url: string) => Promise<void>;
  handleCreateCard: (e: React.FormEvent) => void;
  handleRevokeCard: (cardId: string) => void;
  handleDeleteCard: (cardId: string) => void;
  handlePrintCard: (card: MemberCard) => Promise<void>;
  handleApproveCardRequest: (requestId: string) => void;
  handleRejectCardRequest: (requestId: string) => void;
}

export function useAdminCards(
  ngoMembers: NgoMember[],
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
  userEmail?: string,
  playChime?: () => void,
): UseAdminCardsReturn {
  const [memberCards, setMemberCards] = useState<MemberCard[]>(() => {
    const stored = getMemberCards();
    if (stored.length > 0) return stored;
    return [
      { id: 'card1', cardNumber: 'MF-CARD-001', memberId: 'member1', memberName: 'Adama Traoré', memberRole: 'moderator', photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150', validFrom: '2026-01-15', validUntil: '2027-01-15', status: 'active', issuedDate: '2026-01-15', issuedBy: 'Administration Centrale', notes: 'Carte de modérateur principal' },
      { id: 'card2', cardNumber: 'MF-CARD-002', memberId: 'member2', memberName: 'Awa Diallo', memberRole: 'agent', photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150', validFrom: '2026-03-22', validUntil: '2027-03-22', status: 'active', issuedDate: '2026-03-22', issuedBy: 'Administration Centrale', notes: 'Agent de liaison - Bouaké' },
    ];
  });

  const [cardRequests, setCardRequests] = useState<CardRequest[]>(() => getCardRequests());

  const [isCreatingCard, setIsCreatingCard] = useState(false);
  const [cardFormMemberId, setCardFormMemberId] = useState('');
  const [cardFormValidUntil, setCardFormValidUntil] = useState(() => {
    const d = new Date(); d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().split('T')[0];
  });
  const [cardFormNotes, setCardFormNotes] = useState('');
  const [cardFormPhoto, setCardFormPhoto] = useState('');

  // Upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadImageToSupabase = async (file: File, onUrl: (url: string) => void) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder: 'cards',
        prefix: 'card_',
        onProgress: (pct) => setUploadProgress(pct),
      });
      if (url) {
        onUrl(url);
        showToast('Photo uploadée avec succès !', 'success');
      } else {
        showToast('Erreur lors de l\'upload de la photo.', 'error');
      }
    } catch (e) {
      showToast('Erreur lors de l\'upload de la photo.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const deleteSupabaseImage = async (url: string) => {
    if (!isSupabaseImage(url)) return;
    await deleteFromSupabase(url);
    setCardFormPhoto('');
  };

  useEffect(() => { saveMemberCards(memberCards); }, [memberCards]);
  useEffect(() => { saveCardRequests(cardRequests); }, [cardRequests]);

  const generateCardNumber = () => {
    const count = memberCards.length + 1;
    return `MF-CARD-${String(count).padStart(3, '0')}`;
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardFormMemberId) { showToast('Veuillez sélectionner un membre.', 'error'); return; }
    const member = ngoMembers.find(m => m.id === cardFormMemberId);
    if (!member) return;

    // Use uploaded photo, or member's photo, or fallback
    const photo = cardFormPhoto || member.photo || (member.role === 'moderator'
      ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150'
      : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150');

    const newCard: MemberCard = {
      id: 'card_' + Date.now(), cardNumber: generateCardNumber(),
      memberId: member.id, memberName: member.name, memberRole: member.role,
      photoUrl: photo,
      validFrom: new Date().toISOString().split('T')[0],
      validUntil: cardFormValidUntil, status: 'active',
      issuedDate: new Date().toISOString().split('T')[0],
      issuedBy: userEmail || 'Administration Centrale',
      notes: cardFormNotes.trim(),
    };
    setMemberCards(prev => [newCard, ...prev]);
    setCardFormMemberId(''); setCardFormNotes(''); setCardFormPhoto('');
    setIsCreatingCard(false);
    showToast(`Carte ${newCard.cardNumber} émise pour ${member.name} !`, 'success');
    playChime?.();
  };

  const handleRevokeCard = (cardId: string) => {
    triggerConfirm('Révoquer la carte membre', 'Cette action désactivera la carte. Continuer ?', () => {
      const card = memberCards.find(c => c.id === cardId);
      setMemberCards(prev => prev.map(c => c.id === cardId ? { ...c, status: 'revoked' as const } : c));
      // Delete photo from Supabase if it's a Supabase-hosted image
      if (card?.photoUrl && isSupabaseImage(card.photoUrl)) {
        deleteFromSupabase(card.photoUrl);
      }
      showToast('Carte membre révoquée avec succès.', 'info');
    });
  };

  const handleDeleteCard = (cardId: string) => {
    triggerConfirm('Supprimer la carte membre', 'Cette action est irréversible. Continuer ?', () => {
      const card = memberCards.find(c => c.id === cardId);
      setMemberCards(prev => prev.filter(c => c.id !== cardId));
      // Delete photo from Supabase if it's a Supabase-hosted image
      if (card?.photoUrl && isSupabaseImage(card.photoUrl)) {
        deleteFromSupabase(card.photoUrl);
      }
      showToast('Carte membre supprimée définitivement.', 'info');
    });
  };

  const handlePrintCard = async (card: MemberCard) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) { showToast('Veuillez autoriser les popups.', 'error'); return; }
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
        width: 80,
        margin: 1,
        color: { dark: '#0D2B45', light: '#ffffff' },
      });
    } catch {
      qrSvg = '<div style="color:#ef4444;font-size:9px;">QR Code erreur</div>';
    }

    printWindow.document.write(`
      <html><head>
        <title>Carte Membre ${esc(card.cardNumber)}</title>
        <style>
          body { font-family: 'Courier New', monospace; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 100vh; background: #f1f5f9; margin: 0; padding: 20px; }
          .card { width: 320px; background: linear-gradient(135deg, #0D2B45, #1A4A6B); border-radius: 16px; padding: 24px; color: white; border: 2px solid #C9A84C; box-shadow: 0 20px 60px rgba(0,0,0,0.3); position: relative; overflow: hidden; }
          .card-bg { position: absolute; top: -50%; right: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(201,168,76,0.03) 0%, transparent 70%); pointer-events: none; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; position: relative; z-index: 1; }
          .logo-text { font-size: 9px; text-transform: uppercase; letter-spacing: 2px; color: #C9A84C; }
          .card-number { font-size: 10px; font-family: monospace; color: #C9A84C; letter-spacing: 1px; }
          .photo { width: 56px; height: 56px; border-radius: 50%; border: 3px solid #C9A84C; object-fit: cover; margin: 0 auto 12px; display: block; }
          .name { font-size: 14px; font-weight: bold; text-align: center; text-transform: uppercase; letter-spacing: 1px; margin: 0; position: relative; z-index: 1; }
          .role { text-align: center; font-size: 10px; color: #C9A84C; text-transform: uppercase; letter-spacing: 2px; margin: 4px 0 12px; font-weight: bold; position: relative; z-index: 1; }
          .info { display: flex; justify-content: space-between; font-size: 8px; font-family: monospace; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 12px; margin-top: 8px; position: relative; z-index: 1; color: #94a3b8; }
          .info span { text-align: center; flex: 1; }
          .info strong { display: block; color: white; font-size: 9px; margin-top: 2px; }
          .qr-section { display: flex; justify-content: center; align-items: center; margin-top: 16px; position: relative; z-index: 1; }
          .qr-section svg { border-radius: 8px; border: 2px solid #C9A84C; background: #ffffff; }
          .footer-text { text-align: center; font-size: 7px; color: rgba(201,168,76,0.4); margin-top: 8px; text-transform: uppercase; letter-spacing: 3px; position: relative; z-index: 1; }
        </style>
      </head><body>
        <div class="card">
          <div class="card-bg"></div>
          <div class="header">
            <div class="logo-text">Marine<br/>Foundation<br/>Africa</div>
            <div class="card-number">${esc(card.cardNumber)}</div>
          </div>
          <img src="${esc(card.photoUrl)}" alt="Photo" class="photo" referrerpolicy="no-referrer" />
          <p class="name">${esc(card.memberName)}</p>
          <p class="role">${esc(roleLabel(card.memberRole))}</p>
          <div class="info">
            <span>Valide du<br/><strong>${new Date(card.validFrom).toLocaleDateString('fr-FR')}</strong></span>
            <span>Statut<br/><strong style="color:${card.status === 'active' ? '#10b981' : '#ef4444'}">${card.status === 'active' ? 'ACTIF' : 'RÉVOQUÉ'}</strong></span>
            <span>Jusqu'au<br/><strong>${new Date(card.validUntil).toLocaleDateString('fr-FR')}</strong></span>
          </div>
          ${isExpired ? '<div style="text-align:center;color:#ef4444;font-size:9px;font-weight:bold;margin-top:8px;position:relative;z-index:1;">⚠ CARTE EXPIRÉE</div>' : ''}
          <div class="qr-section">
            ${qrSvg}
          </div>
          <div class="footer-text">Marine Foundation · Abidjan Cocody</div>
        </div>
        <div style="text-align:center;margin-top:16px;"><button onclick="window.print()" style="padding:10px 24px;background:#C9A84C;border:none;border-radius:8px;color:#0D2B45;font-weight:bold;font-size:12px;cursor:pointer;">🖨️ Imprimer</button></div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  };

  const handleApproveCardRequest = (requestId: string) => {
    const req = cardRequests.find(r => r.id === requestId);
    if (!req) return;
    setCardRequests(prev => prev.map(r =>
      r.id === requestId ? { ...r, status: 'approved' as const, processedDate: new Date().toISOString().split('T')[0], processedBy: userEmail || 'Administration Centrale' } : r
    ));
    showToast(`Demande de carte approuvée pour ${req.memberName}.`, 'success');
    playChime?.();
  };

  const handleRejectCardRequest = (requestId: string) => {
    const req = cardRequests.find(r => r.id === requestId);
    if (!req) return;
    triggerConfirm('Rejeter la demande de carte', `Refuser la carte pour ${req.memberName} ?`, () => {
      setCardRequests(prev => prev.map(r =>
        r.id === requestId ? { ...r, status: 'rejected' as const, processedDate: new Date().toISOString().split('T')[0], processedBy: userEmail || 'Administration Centrale' } : r
      ));
      showToast(`Demande de carte refusée pour ${req.memberName}.`, 'info');
    });
  };

  return {
    memberCards, setMemberCards,
    cardRequests, setCardRequests,
    isCreatingCard, setIsCreatingCard,
    cardFormMemberId, setCardFormMemberId,
    cardFormValidUntil, setCardFormValidUntil,
    cardFormNotes, setCardFormNotes,
    cardFormPhoto, setCardFormPhoto,
    isUploading, uploadProgress, uploadImageToSupabase, deleteSupabaseImage,
    handleCreateCard, handleRevokeCard, handleDeleteCard, handlePrintCard,
    handleApproveCardRequest, handleRejectCardRequest,
  };
}
