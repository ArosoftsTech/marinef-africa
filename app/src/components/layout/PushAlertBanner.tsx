interface LivePush {
  id: number;
  title: string;
  msg: string;
  target: string;
}

export default function PushAlertBanner({
  livePush,
  onDismiss,
}: {
  livePush: LivePush | null;
  onDismiss: () => void;
}) {
  if (!livePush) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] w-full max-w-sm bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] text-white border-2 border-[#C9A84C] rounded-xl shadow-2xl p-4 animate-in slide-in-from-bottom-5 duration-300">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
          <span className="text-[9px] font-mono tracking-widest text-[#C9A84C] font-bold uppercase">ALERTE EN DIRECT D'ABIDJAN</span>
        </div>
        <button
          onClick={onDismiss}
          className="text-gray-400 hover:text-white transition-colors cursor-pointer"
          aria-label="Fermer"
        >
          <span className="text-sm font-bold font-mono">✕</span>
        </button>
      </div>

      <div className="mt-2.5 space-y-1">
        <h4 className="font-sans text-xs font-bold uppercase text-white tracking-wide">
          {livePush.title}
        </h4>
        <p className="text-[11px] text-gray-200 leading-relaxed font-sans mt-1">
          {livePush.msg}
        </p>
      </div>

      <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[9px] font-mono">
        <span className="text-gray-300">Audience: <strong className="text-[#C9A84C]">{livePush.target}</strong></span>
        <span className="text-gray-400">Canal: Satellite 📡</span>
      </div>
    </div>
  );
}
