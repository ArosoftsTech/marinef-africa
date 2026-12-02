import { useState } from 'react';
import { Shield, Calendar, CheckCircle, XCircle, Clock, Share2, Download, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import QrShareModal from './ngo/QrShareModal';
import { downloadQrCodePng, sharePublicProfile } from '../lib/qrUtils';

/**
 * Données publiques d'un membre, telles que renvoyées par l'API.
 * Aucun champ sensible (email, téléphone, adresse) n'est présent.
 */
export interface PublicMemberData {
  id: string;
  cardNumber: string;
  memberName: string;
  memberRole: string;
  roleLabel: string;
  photoUrl: string;
  validFrom: string;
  validUntil: string;
  status: 'active' | 'expired' | 'revoked';
  isExpired: boolean;
  notes: string;
  /** Métadonnées de rôle non-sensibles (depuis la table members) */
  roleMetadata?: Record<string, unknown>;
  /** Pays du membre (affiché publiquement) */
  country?: string;
  /** Ville du membre */
  city?: string;
}

interface MemberPublicCardProps {
  member: PublicMemberData;
  /** Si true, désactive les animations de hover */
  compact?: boolean;
  /** Masquer le statut (utile en mode print) */
  hideStatus?: boolean;
  /** Afficher les métadonnées de rôle (ex: zone de couverture, nom de coopérative) */
  showRoleMetadata?: boolean;
}

const statusConfig = {
  active: { icon: CheckCircle, label: 'Actif', color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  expired: { icon: Clock, label: 'Expiré', color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  revoked: { icon: XCircle, label: 'Révoqué', color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
};

export default function MemberPublicCard({ member, compact, hideStatus, showRoleMetadata = false }: MemberPublicCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const cfg = statusConfig[member.status] || statusConfig.active;
  const StatusIcon = cfg.icon;

  const profileUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}#profil/${member.id}`
    : `https://marinef-africa.org/#profil/${member.id}`;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', {
        day: 'numeric', month: 'short', year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const handleShare = async () => {
    const res = await sharePublicProfile({
      title: `Carte Membre ${member.memberName} - Marine Foundation Africa`,
      text: `Vérifiez le profil public officiel de ${member.memberName} (${member.cardNumber})`,
      url: profileUrl,
    });
    if (res.copied) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownload = async () => {
    await downloadQrCodePng(profileUrl, `QR_${member.cardNumber}_${member.memberName.replace(/\s+/g, '_')}`);
  };

  return (
    <>
      <div
        className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden ${
          compact ? '' : 'hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300'
        }`}
      >
        {/* Photo & Identity */}
        <div className="bg-gradient-to-r from-[#0D2B45] to-[#1A4A6B] p-5 md:p-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]" />

          {member.photoUrl ? (
            <img
              src={member.photoUrl}
              alt={member.memberName}
              className="w-20 h-20 rounded-full border-3 border-[#C9A84C]/50 object-cover mx-auto shadow-lg relative z-10"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[#C9A84C]/20 border-3 border-[#C9A84C]/50 flex items-center justify-center mx-auto shadow-lg relative z-10">
              <span className="text-3xl font-bold text-[#C9A84C]">
                {member.memberName?.charAt(0).toUpperCase() || '?'}
              </span>
            </div>
          )}

          <h1 className="text-white font-serif text-xl md:text-2xl font-bold mt-3 relative z-10">
            {member.memberName}
          </h1>
          <p className="text-[#C9A84C] text-xs font-semibold tracking-wider uppercase mt-1 relative z-10">
            {member.roleLabel}
          </p>
        </div>

        {/* Card Details */}
        <div className="p-5 space-y-4">
          {/* Status Badge */}
          {!hideStatus && (
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${cfg.bg} ${cfg.border} border`}>
              <StatusIcon className={`w-4 h-4 ${cfg.color}`} />
              <span className={`text-xs font-bold uppercase tracking-wider ${cfg.color}`}>
                {cfg.label}
              </span>
            </div>
          )}

          {/* Card Number */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#C9A84C]/10 text-[#C9A84C] flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[9px] font-mono uppercase text-gray-400 font-bold">Numéro de Carte</p>
              <p className="text-sm font-bold text-[#0D2B45] font-mono tracking-wider">{member.cardNumber}</p>
            </div>
          </div>

          {/* Validity */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-gray-100">
              <Calendar className="w-4 h-4 text-[#C9A84C] shrink-0" />
              <div>
                <p className="text-[8px] font-mono uppercase text-gray-400 font-bold">Valide du</p>
                <p className="text-xs font-bold text-[#0D2B45]">{formatDate(member.validFrom)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-gray-100">
              <Calendar className="w-4 h-4 text-[#C9A84C] shrink-0" />
              <div>
                <p className="text-[8px] font-mono uppercase text-gray-400 font-bold">Jusqu'au</p>
                <p className={`text-xs font-bold ${member.isExpired ? 'text-rose-500' : 'text-[#0D2B45]'}`}>
                  {formatDate(member.validUntil)}
                </p>
              </div>
            </div>
          </div>

          {/* QR Code section & Quick actions */}
          <div className="p-3 rounded-xl bg-gradient-to-r from-[#0D2B45]/5 to-[#1A4A6B]/10 border border-[#C9A84C]/20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-14 h-14 rounded-lg bg-white p-1 shadow border border-[#C9A84C]/40 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shrink-0"
                title="Cliquer pour agrandir"
              >
                <QRCodeSVG
                  value={profileUrl}
                  size={48}
                  fgColor="#0D2B45"
                  bgColor="#ffffff"
                  level="M"
                />
              </button>
              <div>
                <p className="text-xs font-bold text-[#0D2B45] flex items-center gap-1">
                  <QrCode className="w-3.5 h-3.5 text-[#C9A84C]" /> QR Code Officiel
                </p>
                <p className="text-[10px] text-gray-500 leading-tight">
                  Scannez pour vérifier la légitimité du membre.
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-1.5 shrink-0">
              <button
                onClick={handleShare}
                className="px-2.5 py-1 bg-[#0D2B45] text-white hover:bg-[#C9A84C] hover:text-[#0D2B45] rounded-lg font-mono text-[9px] uppercase font-bold transition-colors cursor-pointer flex items-center gap-1"
                title="Partager le profil"
              >
                <Share2 className="w-3 h-3" />
                {copied ? 'Copié !' : 'Partager'}
              </button>
              <button
                onClick={handleDownload}
                className="px-2.5 py-1 bg-[#C9A84C]/20 text-[#0D2B45] border border-[#C9A84C]/40 hover:bg-[#C9A84C] rounded-lg font-mono text-[9px] uppercase font-bold transition-colors cursor-pointer flex items-center gap-1"
                title="Télécharger l'image PNG HD du QR code"
              >
                <Download className="w-3 h-3" />
                PNG HD
              </button>
            </div>
          </div>

          {/* Localisation (ville + pays) — si fournis */}
          {(member.country || member.city) && (
            <div className="flex items-center gap-2 text-[10px] text-gray-400 font-mono">
              <span>📍</span>
              <span>{[member.city, member.country].filter(Boolean).join(', ')}</span>
            </div>
          )}

          {/* Métadonnées du rôle — affichage optionnel (sans données sensibles) */}
          {showRoleMetadata && member.roleMetadata && Object.keys(member.roleMetadata).length > 0 && (
            <div className="p-3 rounded-xl bg-[#0D2B45]/5 border border-[#0D2B45]/10">
              <p className="text-[8px] font-mono uppercase text-gray-400 font-bold mb-2 tracking-wider">Informations du rôle</p>
              <div className="space-y-1">
                {Object.entries(member.roleMetadata)
                  .filter(([key]) => !['email', 'phone', 'adresse', 'note'].includes(key))
                  .slice(0, 4) /* Maximum 4 champs affichés */
                  .map(([key, value]) => {
                    const label = key
                      .replace(/_/g, ' ')
                      .replace(/\b\w/g, (c) => c.toUpperCase());
                    const displayValue = Array.isArray(value)
                      ? (value as unknown[]).join(', ')
                      : String(value);

                    return (
                      <div key={key} className="flex justify-between items-start gap-2">
                        <span className="text-[9px] text-gray-400 font-mono shrink-0">{label} :</span>
                        <span className="text-[9px] text-[#0D2B45] font-semibold text-right">{displayValue}</span>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Notes */}
          {member.notes && (
            <div className="p-3 rounded-xl bg-[#E8D5A3]/10 border border-[#C9A84C]/20">
              <p className="text-[10px] text-[#A68936] italic">{member.notes}</p>
            </div>
          )}

          {/* Footer */}
          <div className="pt-3 border-t border-gray-100">
            <p className="text-[8px] text-gray-400 text-center font-mono uppercase tracking-widest">
              Marine Foundation Africa · Identification Officielle
            </p>
          </div>
        </div>
      </div>

      {/* Modal Agrandissement / Partage QR */}
      <QrShareModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="QR Code d'Identification"
        memberName={member.memberName}
        cardNumber={member.cardNumber}
        profileUrl={profileUrl}
      />
    </>
  );
}
