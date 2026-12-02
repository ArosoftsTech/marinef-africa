import React from 'react';
import { FileText } from 'lucide-react';

interface NgoReportFormProps {
  reportTitle: string;
  setReportTitle: (v: string) => void;
  reportRegion: string;
  setReportRegion: (v: string) => void;
  reportContent: string;
  setReportContent: (v: string) => void;
  isDraftRestored: boolean;
  setIsDraftRestored: (v: boolean) => void;
  currentUser: any;
  handleSubmitReport: (e: React.FormEvent) => void;
}

export default function NgoReportForm(props: NgoReportFormProps) {
  const {
    reportTitle, setReportTitle,
    reportRegion, setReportRegion,
    reportContent, setReportContent,
    isDraftRestored, setIsDraftRestored,
    currentUser, handleSubmitReport,
  } = props;

  return (
    <div className="max-w-2xl mx-auto bg-[#102D45] p-6 rounded-2xl border border-[#C9A84C]/20 shadow-xl text-left animate-in fade-in duration-300" id="member-report-workspace">
      <div className="border-b border-white/5 pb-4 mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#C9A84C]/15 rounded-lg text-[#C9A84C]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">Saisie de Rapport d'Activité</h4>
            <p className="text-[10px] text-gray-400 font-sans leading-none mt-1">Résultats de vos démarches d'excellence locales</p>
          </div>
        </div>
        <div className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[8px] font-bold uppercase tracking-wider animate-pulse">Auto-Save</div>
      </div>

      {isDraftRestored && (
        <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-sans flex items-center justify-between">
          <span className="flex items-center gap-2">💾 <strong>Brouillon Restauré</strong></span>
          <button type="button" onClick={() => setIsDraftRestored(false)} className="text-gray-400 hover:text-white font-bold px-1 text-sm">✕</button>
        </div>
      )}

      <form onSubmit={handleSubmitReport} className="space-y-4">
        <div>
          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Titre *</label>
          <input type="text" required placeholder="Ex: Restructuration foncière"
            value={reportTitle} onChange={(e) => setReportTitle(e.target.value)}
            className="w-full bg-[#0D243A] text-white border-2 border-white/5 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Région *</label>
            <input type="text" required placeholder="Ex: Gagnoa"
              value={reportRegion} onChange={(e) => setReportRegion(e.target.value)}
              className="w-full bg-[#0D243A] text-white border-2 border-white/5 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#C9A84C]" />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">ID Membre</label>
            <input type="text" disabled value={currentUser?.id || ''}
              className="w-full bg-[#0D243A]/60 text-gray-500 border border-white/10 rounded-lg py-2 px-3 text-xs font-mono" />
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Détails *</label>
          <textarea required rows={6} placeholder="Actions de terrain, capitaux sécurisés..."
            value={reportContent} onChange={(e) => setReportContent(e.target.value)}
            className="w-full bg-[#0D243A] text-white border-2 border-white/5 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C] font-sans resize-y" />
        </div>
        <div className="flex justify-between items-center text-[9px] font-mono text-gray-500 pb-1">
          <span>🔒 Certificat local</span>
          <span className="text-[#1ABB9C] animate-pulse flex items-center gap-1 font-bold">● Auto-sauvegardé</span>
        </div>
        <button type="submit"
          className="w-full py-3 bg-[#1ABB9C] hover:bg-emerald-400 text-[#0D2B45] rounded-xl font-heading text-xs font-bold uppercase tracking-widest cursor-pointer transition-colors shadow-lg">
          Déposer le Rapport
        </button>
      </form>
    </div>
  );
}
