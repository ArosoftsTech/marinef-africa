import { CheckCircle } from 'lucide-react';

interface AdminToastProps {
  toastMessage: string | null;
  toastType: 'success' | 'info' | 'error';
  setToastMessage: (v: string | null) => void;
}

export default function AdminToast({ toastMessage, toastType, setToastMessage }: AdminToastProps) {
  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className={`p-4 rounded-xl shadow-lg flex items-center gap-3 border ${toastType === 'success' ? 'bg-emerald-500 text-[#0d2b45] border-emerald-400 font-bold' : toastType === 'error' ? 'bg-rose-500 text-white border-rose-400 font-bold' : 'bg-[#C9A84C] text-[#0d2b45] border-[#b59540] font-bold'}`}>
        <CheckCircle className="w-5 h-5 shrink-0" />
        <span className="text-xs font-sans">{toastMessage}</span>
        <button onClick={() => setToastMessage(null)} className="ml-2 font-mono text-[10px] uppercase font-semibold opacity-70 hover:opacity-100 cursor-pointer">✕</button>
      </div>
    </div>
  );
}
