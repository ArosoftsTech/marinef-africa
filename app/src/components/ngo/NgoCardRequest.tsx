import { useState } from 'react';
import { CreditCard, CheckCircle, Clock, XCircle, Printer, Shield, Calendar, User, Share2, Download, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { NgoMember } from '../../types';
import type { CardRequest, MemberCard } from '../../pages/admin/AdminShared';
import QrShareModal from './QrShareModal';
import { downloadQrCodePng, sharePublicProfile } from '../../lib/qrUtils';

const statusBadge = (status: string) => {
  switch (status) {
    case 'active': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-emerald-500/15 text-emerald-400 flex items-center gap-1 w-fit"><CheckCircle className="w-2.5 h-2.5" /> Active</span>;
    case 'expired': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-amber-500/15 text-amber-400 flex items-center gap-1 w-fit"><Clock className="w-2.5 h-2.5" /> Expirée</span>;
    case 'revoked': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-rose-500/15 text-rose-400 flex items-center gap-1 w-fit"><XCircle className="w-2.5 h-2.5" /> Révoquée</span>;
    case 'pending': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-amber-500/15 text-amber-400 flex items-center gap-1 w-fit"><Clock className="w-2.5 h-2.5" /> En attente</span>;
    case 'rejected': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-rose-500/15 text-rose-400 flex items-center gap-1 w-fit"><XCircle className="w-2.5 h-2.5" /> Refusée</span>;
    default: return null;
  }
};

export default function NgoCardRequest({
  currentUser,
  memberCards,
  cardRequests,
  handleRequestCard,
  handlePrintCard,
}: {
  currentUser: NgoMember;
  memberCards: MemberCard[];
  cardRequests: CardRequest[];
  handleRequestCard: () => void;
  handlePrintCard: (card: MemberCard) => void;
}) {
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const userCard = memberCards.find(c => c.memberId === currentUser.id && c.status === 'active');
  const allUserCards = memberCards.filter(c => c.memberId === currentUser.id);
  const pendingRequest = cardRequests.find(r => r.memberId === currentUser.id && r.status === 'pending');

  const profileUrl = userCard
    ? `${window.location.origin}${window.location.pathname}#profil/${userCard.id}`
    : '';

  const handleShareCard = async () => {
    if (!userCard || !profileUrl) return;
    const res = await sharePublicProfile({
      title: `Carte Membre ${userCard.memberName} - Marine Foundation Africa`,
      text: `Vérifiez ma carte d'identification officielle de membre sur Marine Foundation Africa`,
      url: profileUrl,
    });
    if (res.copied) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadQrPng = async () => {
    if (!userCard || !profileUrl) return;
    await downloadQrCodePng(profileUrl, `QR_${userCard.cardNumber}_${userCard.memberName.replace(/\s+/g, '_')}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="ngo-card-request">
      <div className="bg-[#102D45] p-6 rounded-2xl border border-[#C9A84C]/20">
        <h3 className="font-heading text-lg text-white uppercase tracking-wider font-bold flex items-center gap-2 mb-2">
          <CreditCard className="text-[#C9A84C] w-5 h-5" />
          Ma Carte Membre
        </h3>
        <p className="text-gray-400 text-xs">
          Consultez votre carte d'identification officielle ou faites-en la demande auprès de l'administration.
        </p>
      </div>

      {/* Active card display */}
      {userCard ? (
        <div className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] p-6 rounded-2xl border-2 border-[#C9A84C]/40 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-[#C9A84C]/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="w-24 h-24 rounded-full bg-[#C9A84C]/20 border-2 border-[#C9A84C]/40 flex items-center justify-center shrink-0 overflow-hidden">
              <img referrerPolicy="no-referrer" src={userCard.photoUrl} alt={userCard.memberName}
                className="w-full h-full object-cover" />
            </div>
            <div className="flex-grow space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[#C9A84C] font-mono text-[9px] font-bold tracking-wider">{userCard.cardNumber}</span>
                {statusBadge(userCard.status)}
              </div>
              <h4 className="font-heading text-xl text-white font-bold uppercase">{userCard.memberName}</h4>
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-300">
                <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-[#C9A84C]" /> Rôle : {getRoleLabel(userCard.memberRole)}</span>
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#C9A84C]" /> Expire le {new Date(userCard.validUntil).toLocaleDateString('fr-FR')}</span>
              </div>
              <p className="text-[10px] text-gray-500">Émise le {new Date(userCard.issuedDate).toLocaleDateString('fr-FR')} par {userCard.issuedBy}</p>
              <div className="flex items-center flex-wrap gap-2.5 mt-3">
                <button onClick={() => handlePrintCard(userCard)}
                  className="px-3.5 py-2 bg-[#C9A84C] text-[#0D2B45] font-mono text-[10px] uppercase font-bold rounded-lg hover:bg-[#E8D5A3] transition-colors cursor-pointer flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5" /> Imprimer Carte
                </button>
                <button onClick={handleShareCard}
                  className="px-3.5 py-2 bg-[#10385C] border border-[#C9A84C]/40 text-white font-mono text-[10px] uppercase font-bold rounded-lg hover:bg-[#154673] transition-colors cursor-pointer flex items-center gap-1.5">
                  <Share2 className="w-3.5 h-3.5 text-[#C9A84C]" /> {copied ? 'Copié !' : 'Partager Fiche'}
                </button>
                <button onClick={handleDownloadQrPng}
                  className="px-3 py-2 bg-white/10 text-[#E8D5A3] hover:bg-white/20 font-mono text-[10px] uppercase font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 border border-white/10"
                  title="Télécharger l'image PNG haute résolution du QR Code">
                  <Download className="w-3.5 h-3.5" /> Telecharger PNG
                </button>
              </div>
            </div>
          </div>
          {/* QR Code — scan to view public profile */}
          <div className="mt-5 pt-4 border-t border-[#C9A84C]/20 flex items-center justify-between">
            <div className="text-[9px] text-gray-400 leading-tight">
              <p className="text-[#C9A84C] font-bold text-[10px] flex items-center gap-1">
                <QrCode className="w-3.5 h-3.5" /> Scannez pour vérifier
              </p>
              <p>Redirige vers la fiche membre officielle</p>
            </div>
            <button
              onClick={() => setIsQrModalOpen(true)}
              className="w-16 h-16 rounded-xl bg-white p-1 shadow-inner flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
              title="Cliquer pour agrandir le QR Code"
            >
              <QRCodeSVG
                value={profileUrl}
                size={56}
                fgColor="#0D2B45"
                bgColor="#ffffff"
                level="M"
              />
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[#102D45] p-8 rounded-2xl border border-[#C9A84C]/20 text-center space-y-4">
          <CreditCard className="w-16 h-16 text-gray-600 mx-auto" />
          <h4 className="font-heading text-white text-base uppercase font-bold">Vous n'avez pas encore de carte</h4>
          <p className="text-gray-400 text-xs max-w-md mx-auto">
            Faites une demande auprès de l'administration centrale pour recevoir votre carte d'identification officielle de membre.
          </p>
          {pendingRequest ? (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400 text-xs font-mono">
              <Clock className="w-4 h-4" /> Demande en cours de traitement...
            </div>
          ) : (
            <button onClick={handleRequestCard}
              className="px-6 py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-heading text-xs font-bold uppercase tracking-widest rounded-xl hover:shadow-lg transition-all cursor-pointer">
              Demander ma Carte Membre
            </button>
          )}
        </div>
      )}

      {/* Card history */}
      {allUserCards.length > 0 && (
        <div className="bg-[#102D45] p-5 rounded-2xl border border-white/5">
          <h4 className="font-heading text-sm text-white uppercase font-bold mb-4 flex items-center gap-2">
            <Clock className="text-[#C9A84C] w-4 h-4" /> Historique de mes Cartes
          </h4>
          <div className="space-y-3">
            {allUserCards.map(card => (
              <div key={card.id} className="flex items-center justify-between bg-[#0D243A] p-3 rounded-xl border border-white/5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#C9A84C] font-mono text-[9px] font-bold">{card.cardNumber}</span>
                    {statusBadge(card.status)}
                  </div>
                  <p className="text-gray-400 text-[10px] mt-0.5">
                    Émise le {new Date(card.issuedDate).toLocaleDateString('fr-FR')} — Expire le {new Date(card.validUntil).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <button onClick={() => handlePrintCard(card)}
                  className="p-2 text-[#1ABB9C] hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors cursor-pointer"
                  title="Imprimer">
                  <Printer className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Member info summary */}
      <div className="bg-[#102D45] p-5 rounded-2xl border border-white/5">
        <h4 className="font-heading text-sm text-white uppercase font-bold mb-3 flex items-center gap-2">
          <User className="text-[#C9A84C] w-4 h-4" /> Mes Informations
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-[#0D243A] p-3 rounded-xl border border-white/5">
            <span className="text-[9px] text-gray-500 font-mono uppercase block">Nom</span>
            <span className="text-sm text-white font-bold">{currentUser.name}</span>
          </div>
          <div className="bg-[#0D243A] p-3 rounded-xl border border-white/5">
            <span className="text-[9px] text-gray-500 font-mono uppercase block">Rôle</span>
            <span className="text-sm text-[#C9A84C] font-bold">{getRoleLabel(currentUser.role)}</span>
          </div>
          <div className="bg-[#0D243A] p-3 rounded-xl border border-white/5">
            <span className="text-[9px] text-gray-500 font-mono uppercase block">Email</span>
            <span className="text-sm text-white">{currentUser.email}</span>
          </div>
          <div className="bg-[#0D243A] p-3 rounded-xl border border-white/5">
            <span className="text-[9px] text-gray-500 font-mono uppercase block">Organisation</span>
            <span className="text-sm text-white">{currentUser.organization || 'N/A'}</span>
          </div>
        </div>
      </div>
      {/* Modal QR Code Share */}
      {userCard && (
        <QrShareModal
          isOpen={isQrModalOpen}
          onClose={() => setIsQrModalOpen(false)}
          title="Mon QR Code Membre"
          memberName={userCard.memberName}
          cardNumber={userCard.cardNumber}
          profileUrl={profileUrl}
        />
      )}
    </div>
  );
}

function getRoleLabel(role: string): string {
  switch(role) {
    case 'moderator': return 'Modérateur'; case 'agent': return 'Agent Terrain';
    case 'member': return 'Membre ONG'; case 'cooperative': return 'Coopérative';
    case 'president': return 'Président'; case 'leadership': return 'Direction';
    case 'investigator': return 'Enquêteur'; default: return role;
  }
}
