import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QrCode, Download, Share2, Copy, Check, X, Shield, ExternalLink } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { downloadQrCodePng, sharePublicProfile } from '../../lib/qrUtils';

interface QrShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  memberName?: string;
  cardNumber?: string;
  profileUrl: string;
}

export default function QrShareModal({
  isOpen,
  onClose,
  title = 'Partager la Fiche Membre',
  memberName,
  cardNumber,
  profileUrl,
}: QrShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!isOpen) return null;

  const handleShare = async () => {
    const res = await sharePublicProfile({
      title: `Fiche Membre ${memberName || ''} - Marine Foundation Africa`,
      text: `Vérifiez la carte d'identification officielle de ${memberName || 'ce membre'} (${cardNumber || ''})`,
      url: profileUrl,
    });
    if (res.copied) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    const filename = `QR_${cardNumber || 'profil'}_${memberName ? memberName.replace(/\s+/g, '_') : 'membre'}`;
    await downloadQrCodePng(profileUrl, filename);
    setDownloading(false);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-[#0D2B45] text-white w-full max-w-sm rounded-2xl border border-[#C9A84C]/40 shadow-2xl p-6 relative overflow-hidden"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="text-center space-y-1 mb-5">
            <div className="w-12 h-12 rounded-full bg-[#C9A84C]/15 border border-[#C9A84C]/30 flex items-center justify-center mx-auto mb-2 text-[#C9A84C]">
              <QrCode className="w-6 h-6" />
            </div>
            <h3 className="font-heading text-lg font-bold uppercase tracking-wider text-white">
              {title}
            </h3>
            {memberName && (
              <p className="text-xs text-[#C9A84C] font-semibold">{memberName}</p>
            )}
            {cardNumber && (
              <p className="text-[10px] text-gray-400 font-mono">{cardNumber}</p>
            )}
          </div>

          {/* Big QR Display */}
          <div className="bg-white p-4 rounded-2xl shadow-inner flex flex-col items-center justify-center border-2 border-[#C9A84C]/30 mx-auto w-fit mb-5">
            <QRCodeSVG
              value={profileUrl}
              size={180}
              fgColor="#0D2B45"
              bgColor="#ffffff"
              level="H"
              includeMargin
            />
            <p className="text-[9px] text-[#0D2B45] font-mono font-bold mt-2 tracking-wider uppercase flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#C9A84C]" /> Marine Foundation Africa
            </p>
          </div>

          {/* Actions */}
          <div className="space-y-2.5">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {downloading ? 'Téléchargement...' : 'Télécharger Image (PNG HD)'}
            </button>

            <button
              onClick={handleShare}
              className="w-full py-2.5 px-4 bg-[#10385C] border border-[#C9A84C]/30 text-white font-mono text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-[#154673] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Lien copié dans le presse-papier !</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-[#C9A84C]" />
                  <span>Partager la fiche (Web Share / Lien)</span>
                </>
              )}
            </button>
          </div>

          {/* URL preview */}
          <div className="mt-4 pt-3 border-t border-white/10 text-center">
            <p className="text-[9px] text-gray-400 font-mono truncate px-2">
              {profileUrl}
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
