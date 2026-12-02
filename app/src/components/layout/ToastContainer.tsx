interface ToastData {
  message: string;
  type: 'success' | 'error';
}

export default function ToastContainer({
  toast,
  onDismiss,
}: {
  toast: ToastData | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;

  return (
    <div
      className={`fixed bottom-6 right-6 z-[9999] flex items-start gap-3 p-4 rounded-xl border shadow-2xl max-w-sm animate-in slide-in-from-bottom-5 duration-300 ${
        toast.type === 'success'
          ? 'bg-[#0d2134] text-[#E8D5A3] border-emerald-500/55'
          : 'bg-red-950 text-red-100 border-red-500/55 shadow-red-900/10'
      }`}
      role="alert"
    >
      <div className="flex-shrink-0 text-base mt-0.5">
        {toast.type === 'success' ? '✅' : '⚠️'}
      </div>
      <div className="flex-grow">
        <span className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold mb-0.5">
          {toast.type === 'success' ? 'Notification Système' : 'Alerte Système'}
        </span>
        <p className="text-xs font-sans font-medium text-white/95 leading-normal">{toast.message}</p>
      </div>
      <button
        onClick={onDismiss}
        className="text-gray-400 hover:text-white text-xs shrink-0 p-1 font-bold bg-transparent border-none cursor-pointer transition-colors"
      >
        ✕
      </button>
    </div>
  );
}
