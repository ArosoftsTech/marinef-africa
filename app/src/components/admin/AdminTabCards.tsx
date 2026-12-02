import { useState } from 'react';
import { CreditCard, Plus, Printer, XCircle, Trash2, Calendar, Shield, CheckCircle, Clock, QrCode } from 'lucide-react';
import DropZone from '../ui/DropZone';
import { isSupabaseImage } from '../../lib/upload';
import type { AdminState } from './useAdminState';
import AdminQrGenerator from './AdminQrGenerator';
import type { NgoMember } from '../../types';

export default function AdminTabCards({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const isLight = t === 'light';
  const activeCards = s.memberCards.filter(c => c.status === 'active');
  const revokedCards = s.memberCards.filter(c => c.status === 'revoked');
  const expiredCards = s.memberCards.filter(c => c.status === 'expired');
  const pendingRequests = s.cardRequests.filter(r => r.status === 'pending');

  // ── QR Generator state ──
  const [qrPanelOpen, setQrPanelOpen] = useState(false);
  const [qrTargetMember, setQrTargetMember] = useState<NgoMember | null>(null);

  const handleOpenQr = (card?: typeof s.memberCards[0]) => {
    if (card) {
      const member = s.ngoMembers.find(m => m.id === card.memberId || m.name === card.memberName);
      setQrTargetMember(member || null);
    } else {
      setQrTargetMember(null);
    }
    setQrPanelOpen(true);
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'active': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-emerald-500/15 text-emerald-400">Active</span>;
      case 'expired': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-amber-500/15 text-amber-400">Expirée</span>;
      case 'revoked': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-rose-500/15 text-rose-400">Révoquée</span>;
      case 'pending': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-amber-500/15 text-amber-400 flex items-center gap-1"><Clock className="w-2.5 h-2.5" />En attente</span>;
      case 'approved': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-emerald-500/15 text-emerald-400 flex items-center gap-1"><CheckCircle className="w-2.5 h-2.5" />Approuvée</span>;
      case 'rejected': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-rose-500/15 text-rose-400 flex items-center gap-1"><XCircle className="w-2.5 h-2.5" />Refusée</span>;
      default: return null;
    }
  };

  const roleLabel = (r: string) => {
    switch(r) {
      case 'moderator': return 'Modérateur'; case 'agent': return 'Agent Terrain';
      case 'member': return 'Membre ONG'; case 'cooperative': return 'Coopérative';
      case 'president': return 'Président'; case 'leadership': return 'Direction';
      case 'investigator': return 'Enquêteur'; default: return r;
    }
  };

  return (
    <div className="space-y-8 animate-in duration-300" id="member-cards-backoffice">

      {/* ── Header ── */}
      <div className={`p-6 rounded-xl border space-y-2 ${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#2A3F54]/40 border-white/5'}`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold flex items-center gap-2 ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>
              <CreditCard className="w-5 h-5 text-[#1ABB9C]" />Gestion des Cartes Membres
            </h4>
            <p className={`text-xs mt-1 ${t === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
              Émettez, gérez et imprimez les cartes d'identification officielles. Générez des QR codes personnalisés avec le logo Marinef.
            </p>
          </div>
          {/* Bouton principal QR Generator */}
          <button
            onClick={() => handleOpenQr()}
            className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded-xl hover:shadow-lg transition-all cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            Générateur QR Code
          </button>
        </div>
      </div>

      {/* ── QR Generator Panel ── */}
      {qrPanelOpen && (
        <div className={`rounded-2xl border overflow-hidden ${t === 'light' ? 'border-[#C9A84C]/30 bg-white shadow-xl' : 'border-[#C9A84C]/20 bg-[#091D2F]'}`}>
          {/* Banner */}
          <div className="bg-gradient-to-r from-[#0D2B45] to-[#1A4A6B] px-6 py-3 flex items-center justify-between border-b border-[#C9A84C]/20">
            <div className="flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#C9A84C]" />
              <span className="text-white font-mono text-xs font-bold uppercase tracking-wider">
                Générateur QR Code — Logo Marinef
              </span>
            </div>
            <button
              onClick={() => { setQrPanelOpen(false); setQrTargetMember(null); }}
              className="text-gray-400 hover:text-white text-xs font-mono px-2 py-1 rounded hover:bg-white/10 transition-colors cursor-pointer"
            >
              ✕ Fermer
            </button>
          </div>
          <div className="p-6">
            <AdminQrGenerator
              members={s.ngoMembers}
              themeMode={t}
              preSelectedMember={qrTargetMember}
              onClose={() => { setQrPanelOpen(false); setQrTargetMember(null); }}
            />
          </div>
        </div>
      )}

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Demandes', count: pendingRequests.length, color: 'text-amber-400' },
          { label: 'Cartes Actives', count: activeCards.length, color: 'text-emerald-400' },
          { label: 'Révoquées', count: revokedCards.length, color: 'text-rose-400' },
          { label: 'Expirées', count: expiredCards.length, color: 'text-amber-400' },
          { label: 'Total', count: s.memberCards.length, color: t === 'light' ? 'text-slate-800' : 'text-white' },
        ].map(stat => (
          <div key={stat.label} className={`p-4 rounded-xl border text-center ${t === 'light' ? 'bg-white border-gray-200' : 'bg-[#1A4A6B]/20 border-white/5'}`}>
            <span className={`font-mono text-xl font-bold ${stat.color}`}>{stat.count}</span>
            <span className={`block text-[9px] font-mono uppercase font-bold mt-0.5 ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{stat.label}</span>
          </div>
        ))}
      </div>

      {/* ── Pending Card Requests ── */}
      {pendingRequests.length > 0 && (
        <div className={`p-6 rounded-xl border space-y-3 ${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-[#C9A84C]/30'}`}>
          <div className="flex items-center gap-2 border-b border-gray-200/40 pb-2">
            <Clock className="w-4 h-4 text-[#C9A84C]" />
            <h4 className={`font-heading text-xs font-bold uppercase tracking-wider ${t === 'light' ? 'text-slate-800' : 'text-[#C9A84C]'}`}>
              Demandes de Cartes en Attente ({pendingRequests.length})
            </h4>
          </div>
          <div className="space-y-3">
            {pendingRequests.map(req => (
              <div key={req.id} className={`p-4 rounded-xl border flex items-start gap-4 justify-between ${t === 'light' ? 'bg-amber-50 border-amber-200' : 'bg-[#0d2134]/90 border-[#C9A84C]/20'}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`font-mono text-[9px] font-bold ${t === 'light' ? 'text-amber-700' : 'text-[#C9A84C]'}`}>{req.memberId}</span>
                    <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-amber-500/15 text-amber-400 flex items-center gap-1"><Clock className="w-2.5 h-2.5" />En attente</span>
                  </div>
                  <h5 className={`font-heading text-sm font-semibold ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>{req.memberName}</h5>
                  <div className="flex gap-4 text-[10px] font-mono text-gray-500 mt-1">
                    <span className="flex items-center gap-1"><Shield className="w-3 h-3 text-[#C9A84C]" /> {roleLabel(req.memberRole)}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-[#C9A84C]" /> Demandé le {new Date(req.requestedDate).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => s.handleApproveCardRequest(req.id)}
                    className="py-1.5 px-3 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 font-mono text-[9px] uppercase font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5">
                    <CheckCircle className="w-3 h-3" /> Approuver
                  </button>
                  <button onClick={() => s.handleRejectCardRequest(req.id)}
                    className="py-1.5 px-3 bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 font-mono text-[9px] uppercase font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5">
                    <XCircle className="w-3 h-3" /> Refuser
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Card List + Form ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left: Card list */}
        <div className={`lg:col-span-7 p-6 rounded-xl border space-y-4 ${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`}>
          <div className="flex justify-between items-center border-b border-gray-200/40 pb-2">
            <h4 className={`font-heading text-xs font-bold uppercase tracking-wider ${t === 'light' ? 'text-slate-800' : 'text-[#C9A84C]'}`}>
              Registre des Cartes ({s.memberCards.length})
            </h4>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleOpenQr()}
                className="py-1 px-2.5 bg-[#C9A84C]/15 text-[#C9A84C] hover:bg-[#C9A84C]/25 border border-[#C9A84C]/30 font-mono text-[9px] uppercase font-bold rounded cursor-pointer flex items-center gap-1 transition-colors"
                title="Générateur QR Code"
              >
                <QrCode className="w-3 h-3" /> QR Codes
              </button>
              <button onClick={() => s.setIsCreatingCard(true)}
                className="py-1 px-2.5 bg-[#1ABB9C] text-[#0D2B45] hover:bg-emerald-400 font-mono text-[9px] uppercase font-bold rounded cursor-pointer flex items-center gap-1">
                <Plus className="w-3 h-3" /> Émettre une Carte
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {s.memberCards.map(card => (
              <div key={card.id} className={`p-4 rounded-xl border flex items-start gap-4 justify-between ${t === 'light' ? 'bg-slate-50 border-gray-200 hover:border-[#C9A84C]/30' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/30'} transition-all`}>
                <div className="flex gap-4 flex-1 min-w-0">
                  <img referrerPolicy="no-referrer" src={card.photoUrl} alt={card.memberName}
                    className="w-12 h-12 rounded-full object-cover border-2 border-[#C9A84C]/30 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`font-mono text-[9px] font-bold ${t === 'light' ? 'text-slate-500' : 'text-[#C9A84C]'}`}>{card.cardNumber}</span>
                      {statusBadge(card.status)}
                    </div>
                    <h5 className={`font-heading text-sm font-semibold uppercase ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>{card.memberName}</h5>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-mono text-gray-500 mt-1">
                      <span className="flex items-center gap-1"><Shield className="w-3 h-3 text-[#C9A84C]" /> {roleLabel(card.memberRole)}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-[#C9A84C]" /> Exp.: {new Date(card.validUntil).toLocaleDateString('fr-FR')}</span>
                    </div>
                    <p className="text-[9px] text-gray-500 font-sans mt-1">Émise le {new Date(card.issuedDate).toLocaleDateString('fr-FR')} par {card.issuedBy}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  {/* Bouton QR code par carte */}
                  <button
                    onClick={() => handleOpenQr(card)}
                    className="p-1.5 text-[#C9A84C] hover:text-yellow-300 hover:bg-[#C9A84C]/10 rounded transition-colors cursor-pointer"
                    title="Générer le QR Code"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => s.handlePrintCard(card)}
                    className="p-1.5 text-[#1ABB9C] hover:text-emerald-400 hover:bg-emerald-500/10 rounded transition-colors cursor-pointer"
                    title="Imprimer la carte">
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                  {card.status === 'active' && (
                    <button onClick={() => s.handleRevokeCard(card.id)}
                      className="p-1.5 text-amber-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors cursor-pointer"
                      title="Révoquer la carte">
                      <XCircle className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button onClick={() => s.handleDeleteCard(card.id)}
                    className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded transition-colors cursor-pointer"
                    title="Supprimer définitivement">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {s.memberCards.length === 0 && (
              <div className="text-center py-12 text-gray-500 italic text-xs">
                <CreditCard className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                <p>Aucune carte membre pour le moment.</p>
                <p className="text-[10px] mt-1">Cliquez sur "Émettre une Carte" pour générer la première.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Issue card form */}
        <div className={`lg:col-span-5 p-6 rounded-xl border space-y-4 ${t === 'light' ? 'bg-white border-gray-200' : 'bg-[#1A4A6B]/25 border-white/5'}`}>
          {s.isCreatingCard ? (
            <form onSubmit={s.handleCreateCard} className="space-y-4 text-xs font-sans">
              <h4 className={`font-heading text-xs font-bold uppercase flex items-center gap-2 border-b border-gray-200/40 pb-2 mb-4 ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>
                <Plus className="w-4 h-4 text-[#1ABB9C]" />Émettre une Nouvelle Carte Membre
              </h4>
              <div>
                <label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>
                  Membre Bénéficiaire *
                </label>
                <select required value={s.cardFormMemberId} onChange={e => s.setCardFormMemberId(e.target.value)}
                  className={`w-full border rounded py-2 px-2.5 outline-none ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`}>
                  <option value="">-- Sélectionner un membre --</option>
                  {s.ngoMembers.map(m => (
                    <option key={m.id} value={m.id}>{m.name} — {m.role} ({m.organization || 'N/A'})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>
                  Date d'Expiration *
                </label>
                <input type="date" required value={s.cardFormValidUntil} onChange={e => s.setCardFormValidUntil(e.target.value)}
                  className={`w-full border rounded py-2 px-2.5 outline-none font-mono ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} />
              </div>
              <div>
                <label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>
                  Photo du membre
                </label>
                <DropZone
                  id="card-photo-upload"
                  fileUrl={s.cardFormPhoto}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.cardFormPhoto)}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel="Cliquez ou glissez-déposez une photo"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setCardFormPhoto(url), 'cards', 'card_')}
                  onDelete={() => { s.deleteSupabaseImage(s.cardFormPhoto); s.setCardFormPhoto(''); }}
                  onClear={() => s.setCardFormPhoto('')}
                />
              </div>
              <div>
                <label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>
                  Notes (optionnel)
                </label>
                <textarea rows={3} value={s.cardFormNotes} onChange={e => s.setCardFormNotes(e.target.value)}
                  placeholder="Mentions spéciales, restrictions, accréditations..."
                  className={`w-full border rounded py-2 px-2.5 outline-none resize-none font-sans ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} />
              </div>
              <div className="flex gap-2">
                <button type="submit"
                  className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-heading text-xs font-bold uppercase tracking-widest rounded-xl transition-all cursor-pointer hover:shadow-lg flex items-center justify-center gap-2">
                  <CreditCard className="w-4 h-4" /> Émettre la Carte
                </button>
                <button type="button" onClick={() => s.setIsCreatingCard(false)}
                  className={`px-4 py-3 border rounded uppercase font-mono text-xs ${t === 'light' ? 'bg-white text-gray-800 border-gray-300' : 'bg-[#0d2134] text-white border-white/10'}`}>
                  Annuler
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="text-center py-10 text-gray-400 font-mono text-xs space-y-3">
                <CreditCard className="w-10 h-10 mx-auto text-[#C9A84C]" />
                <p className="text-[#C9A84C] font-bold">Émission de Cartes Membres</p>
                <p className="max-w-xs mx-auto leading-relaxed text-[11px]">
                  Cliquez sur "Émettre une Carte" pour générer une carte d'identification officielle pour un membre.
                </p>
                <div className={`inline-block px-4 py-2 rounded-lg border text-[10px] ${t === 'light' ? 'bg-slate-50 border-gray-200' : 'bg-[#0D2B45] border-white/10'}`}>
                  {s.ngoMembers.length} membre{s.ngoMembers.length !== 1 ? 's' : ''} disponibles
                </div>
              </div>
              {/* Shortcut QR */}
              <button
                onClick={() => handleOpenQr()}
                className={`w-full py-3 flex items-center justify-center gap-2 rounded-xl border font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  isLight
                    ? 'border-[#C9A84C]/30 bg-[#C9A84C]/5 text-[#A68936] hover:bg-[#C9A84C]/10'
                    : 'border-[#C9A84C]/20 bg-[#C9A84C]/5 text-[#C9A84C] hover:bg-[#C9A84C]/10'
                }`}
              >
                <QrCode className="w-4 h-4" />
                Générer des QR Codes Membres
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Info footer ── */}
      <div className={`p-4 rounded-xl border ${t === 'light' ? 'bg-amber-50 border-amber-200' : 'bg-[#C9A84C]/5 border-[#C9A84C]/20'}`}>
        <p className={`text-xs flex items-center gap-2 ${t === 'light' ? 'text-amber-800' : 'text-[#E8D5A3]'}`}>
          <QrCode className="w-4 h-4 shrink-0 text-[#C9A84C]" />
          Les QR codes générés intègrent le logo Marinef au centre avec correction d'erreur niveau H (30%). Chaque QR code pointe vers le profil public du membre. Format d'export : <strong>600×600 px PNG</strong>.
        </p>
      </div>
    </div>
  );
}
