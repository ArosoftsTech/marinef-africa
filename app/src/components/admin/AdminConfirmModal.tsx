import { ShieldAlert } from 'lucide-react';
import type { ConfirmModalState, AdminTheme } from '../../pages/admin/AdminShared';

interface AdminConfirmModalProps {
  confirmModal: ConfirmModalState | null;
  setConfirmModal: (v: ConfirmModalState | null) => void;
  themeMode: AdminTheme;
}

export default function AdminConfirmModal({ confirmModal, setConfirmModal, themeMode }: AdminConfirmModalProps) {
  if (!confirmModal || !confirmModal.isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#07131f]/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className={`w-full max-w-md p-6 rounded-2xl border ${themeMode === 'light' ? 'bg-white border-slate-200 text-slate-850 shadow-xl' : 'bg-[#152737] border-white/10 text-white shadow-2xl'}`} id="custom-confirm-modal">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-rose-500/10 text-rose-500 rounded-full"><ShieldAlert className="w-6 h-6 animate-pulse" /></div>
          <h3 className={`font-heading text-base font-bold uppercase tracking-wide ${themeMode === 'light' ? 'text-indigo-900' : 'text-white'}`}>{confirmModal.title}</h3>
        </div>
        <p className={`text-xs leading-relaxed mb-6 ${themeMode === 'light' ? 'text-slate-600' : 'text-gray-300'}`}>{confirmModal.message}</p>
        <div className="flex gap-3 justify-end font-mono text-[10px]">
          <button onClick={() => setConfirmModal(null)}
            className={`px-4 py-2 rounded-lg border font-bold uppercase cursor-pointer ${themeMode === 'light' ? 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'}`}>Annuler</button>
          <button onClick={() => { confirmModal.onConfirm(); setConfirmModal(null); }}
            className="px-5 py-2 bg-rose-500 text-white font-bold uppercase rounded-lg hover:bg-rose-600 shadow-md cursor-pointer">Confirmer ⚡</button>
        </div>
      </div>
    </div>
  );
}
