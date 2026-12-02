import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  QrCode, Download, Share2, Copy, Check, X, Printer,
  RefreshCw, Shield, ExternalLink, Eye, Zap, Users,
} from 'lucide-react';
import { generateQrWithLogo, downloadQrCodePng, sharePublicProfile } from '../../lib/qrUtils';
import { esc } from '../../lib/escape';
import logoMarinef from '../../assets/images/logo Marinf icon bleu.svg';
import type { NgoMember } from '../../types';

interface AdminQrGeneratorProps {
  /** Liste des membres NGO disponibles */
  members: NgoMember[];
  /** Thème: 'dark' | 'light' */
  themeMode?: 'dark' | 'light';
  /** Pré-sélectionner un membre */
  preSelectedMember?: NgoMember | null;
  onClose?: () => void;
}

const BASE_PUBLIC_URL = `${window.location.origin}/#public-card`;

function getMemberPublicUrl(memberId: string, cardNumber?: string): string {
  const params = new URLSearchParams({ id: memberId });
  if (cardNumber) params.set('card', cardNumber);
  return `${BASE_PUBLIC_URL}?${params.toString()}`;
}

export default function AdminQrGenerator({
  members,
  themeMode = 'dark',
  preSelectedMember = null,
  onClose,
}: AdminQrGeneratorProps) {
  const t = themeMode;
  const isLight = t === 'light';

  // ─── State ───────────────────────────────────────────
  const [selectedMemberId, setSelectedMemberId] = useState<string>(preSelectedMember?.id || '');
  const [qrSize, setQrSize] = useState<number>(300);
  const [qrColor, setQrColor] = useState<string>('#0D2B45');
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [withLogo, setWithLogo] = useState<boolean>(true);
  const [logoRatio, setLogoRatio] = useState<number>(0.22);
  const [generatedDataUrl, setGeneratedDataUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'batch'>('preview');

  // Batch selection
  const [batchSelected, setBatchSelected] = useState<Set<string>>(new Set());
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // ─── Derived ─────────────────────────────────────────
  const selectedMember = members.find(m => m.id === selectedMemberId) || null;
  const profileUrl = selectedMember ? getMemberPublicUrl(selectedMember.id, `MF-${selectedMember.id}`) : '';

  // ─── Generate QR preview ─────────────────────────────
  const generatePreview = useCallback(async () => {
    if (!selectedMember || !profileUrl) {
      setGeneratedDataUrl(null);
      return;
    }
    setIsGenerating(true);
    try {
      const dataUrl = await generateQrWithLogo(profileUrl, 600, undefined, logoRatio);
      setGeneratedDataUrl(dataUrl);
    } catch {
      setGeneratedDataUrl(null);
    } finally {
      setIsGenerating(false);
    }
  }, [selectedMember, profileUrl, logoRatio, withLogo]);

  useEffect(() => {
    if (selectedMember) generatePreview();
  }, [selectedMember, qrColor, bgColor, logoRatio, withLogo]);

  // ─── Handlers ────────────────────────────────────────
  const handleCopyUrl = async () => {
    if (!profileUrl) return;
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  const handleDownload = async () => {
    if (!selectedMember || !profileUrl) return;
    setDownloading(true);
    const safeName = selectedMember.name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '');
    await downloadQrCodePng(profileUrl, `QR_Marinef_${safeName}`, selectedMember.id, withLogo);
    setDownloading(false);
  };

  const handleShare = async () => {
    if (!selectedMember || !profileUrl) return;
    await sharePublicProfile({
      title: `Carte Membre — ${selectedMember.name} | Marine Foundation Africa`,
      text: `Vérifiez la fiche officielle de ${selectedMember.name} sur Marine Foundation Africa`,
      url: profileUrl,
    });
  };

  const handlePrint = () => {
    if (!generatedDataUrl || !selectedMember) return;
    const win = window.open('', '_blank', 'width=700,height=700');
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>QR Code — ${esc(selectedMember.name)}</title>
        <style>
          body { margin: 0; background: white; font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; }
          .qr-card { text-align: center; border: 2px solid #C9A84C; border-radius: 16px; padding: 32px; max-width: 380px; }
          .logo-text { font-size: 10px; color: #0D2B45; font-weight: bold; letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 16px; }
          img { width: 280px; height: 280px; display: block; margin: 0 auto 16px; }
          h2 { font-size: 14px; color: #0D2B45; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; margin: 0 0 4px; }
          p { font-size: 10px; color: #555; margin: 2px 0; }
          .footer { margin-top: 14px; font-size: 8px; color: #aaa; border-top: 1px solid #eee; padding-top: 8px; }
        </style>
      </head>
      <body onload="setTimeout(()=>window.print(),400)">
        <div class="qr-card">
          <p class="logo-text">🌊 Marine Foundation Africa</p>
          <img src="${generatedDataUrl}" alt="QR Code Membre" />
          <h2>${esc(selectedMember.name)}</h2>
          <p>${esc(selectedMember.role)} — ${esc(selectedMember.organization || '')}</p>
          <p>${esc(selectedMember.email)}</p>
          <div class="footer">
            Scannez ce QR code pour accéder à la fiche officielle du membre<br/>
            ${esc(profileUrl)}
          </div>
        </div>
      </body>
      </html>
    `);
    win.document.close();
  };

  // ─── Batch download ───────────────────────────────────
  const toggleBatchMember = (id: string) => {
    setBatchSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleBatchDownload = async () => {
    const ids = Array.from(batchSelected);
    if (ids.length === 0) return;
    setBatchProgress({ done: 0, total: ids.length });
    for (let i = 0; i < ids.length; i++) {
      const member = members.find(m => m.id === ids[i]);
      if (!member) continue;
      const url = getMemberPublicUrl(member.id, `MF-${member.id}`);
      const safeName = member.name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '');
      await downloadQrCodePng(url, `QR_Marinef_${safeName}`, member.id, true);
      await new Promise(r => setTimeout(r, 600)); // délai pour éviter le blocage navigateur
      setBatchProgress({ done: i + 1, total: ids.length });
    }
    setTimeout(() => setBatchProgress(null), 2000);
  };

  // ─── Helpers ────────────────────────────────────────
  const roleLabel = (r: string) => {
    const map: Record<string, string> = {
      moderator: 'Modérateur', agent: 'Agent Terrain', member: 'Membre ONG',
      cooperative: 'Coopérative', president: 'Président', leadership: 'Direction',
      investigator: 'Enquêteur', diplomate: 'Diplômate', representant_region: 'Rep. Région',
    };
    return map[r] || r;
  };

  const card = `rounded-2xl border ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/25 border-white/8'}`;
  const inputCls = `w-full border rounded-xl py-2.5 px-3 text-xs outline-none font-mono transition-all ${
    isLight
      ? 'bg-slate-50 border-gray-300 text-slate-900 focus:border-[#C9A84C]'
      : 'bg-[#0D2B45] border-white/10 text-white focus:border-[#C9A84C]'
  }`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1.5 font-bold ${isLight ? 'text-slate-500' : 'text-gray-400'}`;

  return (
    <div className="space-y-6 animate-in duration-300" id="admin-qr-generator">

      {/* ── Header ── */}
      <div className={`p-5 ${card} flex items-start justify-between gap-4`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C9A84C]/20 to-[#0D2B45]/30 border border-[#C9A84C]/30 flex items-center justify-center">
            <QrCode className="w-5 h-5 text-[#C9A84C]" />
          </div>
          <div>
            <h3 className={`font-heading text-sm font-bold uppercase tracking-wider ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Générateur QR Code Membre
            </h3>
            <p className={`text-xs mt-0.5 ${isLight ? 'text-gray-500' : 'text-gray-400'}`}>
              QR codes personnalisés avec logo Marinef · Téléchargement PNG · Impression officielle
            </p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-1 p-1 rounded-xl bg-[#0D2B45]/40 border border-white/5 w-fit">
        {(['preview', 'batch'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-lg font-mono text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === tab
                ? 'bg-[#C9A84C] text-[#0D2B45] shadow-sm'
                : `${isLight ? 'text-gray-600 hover:bg-gray-100' : 'text-gray-400 hover:bg-white/5'}`
            }`}
          >
            {tab === 'preview' ? <><Eye className="w-3 h-3" /> Individuel</> : <><Users className="w-3 h-3" /> Lot</>}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'preview' ? (

          /* ══════════════════════════════════════════════════════
             TAB: INDIVIDUAL QR GENERATOR
          ══════════════════════════════════════════════════════ */
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
          >
            {/* ─── Left: Configuration ─── */}
            <div className={`xl:col-span-5 ${card} p-6 space-y-5`}>
              <h4 className={`font-heading text-xs font-bold uppercase tracking-wider pb-2 border-b ${isLight ? 'text-slate-800 border-gray-100' : 'text-[#C9A84C] border-white/10'}`}>
                Configuration
              </h4>

              {/* Sélection du membre */}
              <div>
                <label className={labelCls}>Membre *</label>
                <select
                  value={selectedMemberId}
                  onChange={e => setSelectedMemberId(e.target.value)}
                  className={inputCls}
                >
                  <option value="">-- Sélectionner un membre --</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {roleLabel(m.role)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Aperçu membre sélectionné */}
              <AnimatePresence>
                {selectedMember && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`flex items-center gap-3 p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-gray-200' : 'bg-[#0D2B45]/50 border-white/10'}`}
                  >
                    <div className="w-10 h-10 rounded-full border-2 border-[#C9A84C]/40 overflow-hidden shrink-0 bg-[#C9A84C]/10 flex items-center justify-center">
                      {selectedMember.photo ? (
                        <img src={selectedMember.photo} alt={selectedMember.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <span className={`font-bold text-sm ${isLight ? 'text-slate-700' : 'text-[#C9A84C]'}`}>
                          {selectedMember.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className={`font-heading text-xs font-bold uppercase truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {selectedMember.name}
                      </p>
                      <p className={`text-[10px] font-mono truncate ${isLight ? 'text-gray-500' : 'text-gray-400'}`}>
                        {roleLabel(selectedMember.role)} · {selectedMember.organization || selectedMember.email}
                      </p>
                    </div>
                    <span className={`ml-auto shrink-0 text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${selectedMember.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                      {selectedMember.status === 'active' ? '● ACTIF' : '● INACTIF'}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Options Logo */}
              <div className="space-y-3">
                <label className={labelCls}>Logo Marinef au centre</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setWithLogo(!withLogo)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${withLogo ? 'bg-[#C9A84C]' : (isLight ? 'bg-gray-200' : 'bg-white/10')}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${withLogo ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                  <span className={`text-xs ${isLight ? 'text-gray-600' : 'text-gray-300'}`}>
                    {withLogo ? 'Logo activé' : 'Sans logo'}
                  </span>
                </div>

                {/* Taille du logo */}
                {withLogo && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-1.5">
                    <label className={labelCls}>Taille du logo — {Math.round(logoRatio * 100)}%</label>
                    <input
                      type="range" min="14" max="32" step="1"
                      value={Math.round(logoRatio * 100)}
                      onChange={e => setLogoRatio(parseInt(e.target.value) / 100)}
                      className="w-full accent-[#C9A84C] cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] font-mono text-gray-500">
                      <span>14% (discret)</span>
                      <span>32% (grand)</span>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* URL générée */}
              {selectedMember && (
                <div>
                  <label className={labelCls}>URL du profil public</label>
                  <div className={`flex items-center gap-2 p-2.5 rounded-xl border text-[10px] font-mono break-all ${isLight ? 'bg-slate-50 border-gray-200 text-slate-600' : 'bg-[#091D2F] border-white/10 text-gray-400'}`}>
                    <ExternalLink className="w-3 h-3 shrink-0 text-[#C9A84C]" />
                    <span className="flex-1 truncate">{profileUrl}</span>
                    <button
                      onClick={handleCopyUrl}
                      className="shrink-0 p-1 rounded hover:bg-white/10 transition-colors cursor-pointer text-[#C9A84C]"
                      title="Copier l'URL"
                    >
                      {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                <button
                  onClick={handleDownload}
                  disabled={!selectedMember || downloading}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Download className="w-4 h-4" />
                  {downloading ? 'Génération en cours...' : 'Télécharger PNG (600 × 600)'}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleShare}
                    disabled={!selectedMember}
                    className={`py-2.5 px-3 border rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isLight
                        ? 'bg-white border-gray-200 text-slate-700 hover:border-[#C9A84C] hover:text-[#C9A84C]'
                        : 'bg-[#0D2B45] border-white/10 text-gray-300 hover:border-[#C9A84C] hover:text-[#C9A84C]'
                    }`}
                  >
                    <Share2 className="w-3.5 h-3.5" /> Partager
                  </button>
                  <button
                    onClick={handlePrint}
                    disabled={!selectedMember || !generatedDataUrl}
                    className={`py-2.5 px-3 border rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isLight
                        ? 'bg-white border-gray-200 text-slate-700 hover:border-[#1ABB9C] hover:text-[#1ABB9C]'
                        : 'bg-[#0D2B45] border-white/10 text-gray-300 hover:border-[#1ABB9C] hover:text-[#1ABB9C]'
                    }`}
                  >
                    <Printer className="w-3.5 h-3.5" /> Imprimer
                  </button>
                </div>
              </div>
            </div>

            {/* ─── Right: QR Preview ─── */}
            <div className={`xl:col-span-7 ${card} p-6 flex flex-col items-center gap-5`}>
              <h4 className={`font-heading text-xs font-bold uppercase tracking-wider w-full pb-2 border-b ${isLight ? 'text-slate-800 border-gray-100' : 'text-[#C9A84C] border-white/10'}`}>
                Aperçu du QR Code
              </h4>

              {/* QR Preview Zone */}
              <div className={`w-full flex items-center justify-center rounded-2xl min-h-[360px] relative ${isLight ? 'bg-gray-50 border border-gray-200' : 'bg-[#091D2F] border border-white/5'}`}>
                {!selectedMember ? (
                  <div className="text-center space-y-3 py-12">
                    <div className="w-16 h-16 rounded-2xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center mx-auto">
                      <QrCode className="w-8 h-8 text-[#C9A84C]/50" />
                    </div>
                    <p className="text-gray-500 text-xs font-mono">Sélectionnez un membre pour générer son QR code</p>
                  </div>
                ) : isGenerating ? (
                  <div className="flex flex-col items-center gap-3 py-12">
                    <RefreshCw className="w-8 h-8 text-[#C9A84C] animate-spin" />
                    <p className="text-[#C9A84C] text-xs font-mono">Génération du QR code...</p>
                  </div>
                ) : generatedDataUrl ? (
                  <div className="flex flex-col items-center gap-4 p-6">
                    {/* QR Card Mockup */}
                    <div className="relative bg-white rounded-2xl shadow-xl p-5 border-2 border-[#C9A84C]/40 max-w-[300px] w-full">
                      {/* Header du mockup */}
                      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-100">
                        <img src={logoMarinef} alt="Marinef" className="w-6 h-6" />
                        <span className="text-[8px] font-mono font-bold uppercase tracking-[0.15em] text-[#0D2B45]">
                          Marine Foundation Africa
                        </span>
                      </div>
                      {/* QR avec logo */}
                      <div className="flex justify-center">
                        <img
                          src={generatedDataUrl}
                          alt={`QR Code ${selectedMember.name}`}
                          className="w-48 h-48 rounded-lg"
                        />
                      </div>
                      {/* Infos membre */}
                      <div className="mt-3 text-center space-y-0.5 pb-2 border-b border-gray-100">
                        <p className="font-heading text-[11px] font-extrabold uppercase text-[#0D2B45] tracking-wide">
                          {selectedMember.name}
                        </p>
                        <p className="text-[9px] text-gray-500 font-mono">
                          {roleLabel(selectedMember.role)}
                          {selectedMember.organization && ` · ${selectedMember.organization}`}
                        </p>
                      </div>
                      {/* Footer */}
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span className="text-[7px] font-mono uppercase font-bold text-emerald-600">Vérifié</span>
                        </div>
                        <span className="text-[7px] font-mono text-gray-400 uppercase tracking-wider">
                          <Shield className="w-2.5 h-2.5 inline mr-0.5 text-[#C9A84C]" />Official ID
                        </span>
                      </div>
                    </div>

                    {/* Notice correction d'erreur */}
                    <div className={`text-[9px] font-mono text-center space-y-0.5 ${isLight ? 'text-gray-400' : 'text-gray-500'}`}>
                      <p>Niveau de correction : <strong className="text-[#C9A84C]">H (30%)</strong> — Logo scannable garanti</p>
                      <p>Résolution export : <strong className="text-[#C9A84C]">600 × 600 px</strong></p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 py-12">
                    <p className="text-gray-500 text-xs font-mono">Erreur de génération. Réessayez.</p>
                    <button onClick={generatePreview} className="flex items-center gap-1.5 text-[#C9A84C] text-xs font-mono cursor-pointer hover:underline">
                      <RefreshCw className="w-3 h-3" /> Régénérer
                    </button>
                  </div>
                )}
              </div>

              {/* Quick actions below preview */}
              {selectedMember && generatedDataUrl && (
                <div className="w-full flex gap-2">
                  <button
                    onClick={generatePreview}
                    className={`flex-1 py-2 rounded-xl border font-mono text-[10px] uppercase font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isLight ? 'border-gray-200 text-gray-600 hover:border-[#C9A84C] hover:text-[#C9A84C]' : 'border-white/10 text-gray-400 hover:border-[#C9A84C] hover:text-[#C9A84C]'
                    }`}
                  >
                    <RefreshCw className="w-3 h-3" /> Régénérer
                  </button>
                  <button
                    onClick={handleDownload}
                    disabled={downloading}
                    className="flex-1 py-2 rounded-xl bg-[#C9A84C]/15 border border-[#C9A84C]/30 text-[#C9A84C] font-mono text-[10px] uppercase font-bold flex items-center justify-center gap-1.5 hover:bg-[#C9A84C]/25 transition-all cursor-pointer disabled:opacity-40"
                  >
                    <Download className="w-3 h-3" /> PNG HD
                  </button>
                  <button
                    onClick={handlePrint}
                    className={`flex-1 py-2 rounded-xl border font-mono text-[10px] uppercase font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isLight ? 'border-gray-200 text-gray-600 hover:border-[#1ABB9C] hover:text-[#1ABB9C]' : 'border-white/10 text-gray-400 hover:border-[#1ABB9C] hover:text-[#1ABB9C]'
                    }`}
                  >
                    <Printer className="w-3 h-3" /> Print
                  </button>
                </div>
              )}
            </div>
          </motion.div>

        ) : (

          /* ══════════════════════════════════════════════════════
             TAB: BATCH DOWNLOAD
          ══════════════════════════════════════════════════════ */
          <motion.div
            key="batch"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`${card} p-6 space-y-5`}
          >
            <div className="flex items-center justify-between">
              <h4 className={`font-heading text-xs font-bold uppercase tracking-wider ${isLight ? 'text-slate-800' : 'text-[#C9A84C]'}`}>
                Téléchargement en Lot ({batchSelected.size} / {members.length} sélectionnés)
              </h4>
              <div className="flex gap-2">
                <button
                  onClick={() => setBatchSelected(new Set(members.map(m => m.id)))}
                  className="text-[9px] font-mono text-[#C9A84C] hover:underline cursor-pointer"
                >
                  Tout sélectionner
                </button>
                <span className="text-gray-600">·</span>
                <button
                  onClick={() => setBatchSelected(new Set())}
                  className="text-[9px] font-mono text-gray-400 hover:underline cursor-pointer"
                >
                  Désélectionner
                </button>
              </div>
            </div>

            {/* Barre de progression batch */}
            {batchProgress && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono text-gray-400">
                  <span>Téléchargement en cours...</span>
                  <span>{batchProgress.done} / {batchProgress.total}</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] rounded-full transition-all duration-500"
                    style={{ width: `${(batchProgress.done / batchProgress.total) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Liste membres pour batch */}
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {members.map(member => (
                <label
                  key={member.id}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    batchSelected.has(member.id)
                      ? 'border-[#C9A84C]/50 bg-[#C9A84C]/5'
                      : isLight ? 'border-gray-200 bg-slate-50 hover:border-gray-300' : 'border-white/5 bg-[#0D2B45]/50 hover:border-white/10'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={batchSelected.has(member.id)}
                    onChange={() => toggleBatchMember(member.id)}
                    className="accent-[#C9A84C] w-4 h-4 cursor-pointer"
                  />
                  <div className="w-8 h-8 rounded-full border-2 border-[#C9A84C]/30 overflow-hidden shrink-0 bg-[#C9A84C]/10 flex items-center justify-center">
                    {member.photo ? (
                      <img src={member.photo} alt={member.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <span className={`font-bold text-xs ${isLight ? 'text-slate-700' : 'text-[#C9A84C]'}`}>
                        {member.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-heading text-xs font-bold uppercase truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {member.name}
                    </p>
                    <p className={`text-[10px] font-mono truncate ${isLight ? 'text-gray-500' : 'text-gray-400'}`}>
                      {roleLabel(member.role)} · {member.email}
                    </p>
                  </div>
                  <span className={`shrink-0 text-[8px] font-mono font-bold px-2 py-0.5 rounded-full ${member.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                    {member.status === 'active' ? '● ACTIF' : '● INACTIF'}
                  </span>
                </label>
              ))}
            </div>

            {/* Batch action */}
            <button
              onClick={handleBatchDownload}
              disabled={batchSelected.size === 0 || !!batchProgress}
              className="w-full py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Zap className="w-4 h-4" />
              Télécharger {batchSelected.size > 0 ? `${batchSelected.size} QR Code${batchSelected.size > 1 ? 's' : ''} PNG` : 'les QR Codes sélectionnés'}
            </button>

            <p className={`text-[9px] font-mono text-center ${isLight ? 'text-gray-400' : 'text-gray-500'}`}>
              Chaque QR code est généré avec le logo Marinef · Résolution 600×600 px · Correction d'erreur niveau H
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Canvas caché pour génération ─── */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
