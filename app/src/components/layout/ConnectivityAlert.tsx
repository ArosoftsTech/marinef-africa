import { Wifi, WifiOff } from 'lucide-react';

export default function ConnectivityAlert({
  isOnline,
  showConnectionToast,
}: {
  isOnline: boolean;
  showConnectionToast: boolean;
}) {
  return (
    <>
      {!isOnline && (
        <div className="fixed top-24 right-6 z-[99999] bg-[#0D2B45] text-white border-2 border-red-500/60 shadow-2xl rounded-xl p-4 max-w-sm animate-in slide-in-from-top-3 duration-350 text-left">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-500/10 rounded-lg text-red-500 shrink-0">
              <WifiOff className="w-5 h-5 text-red-500 animate-pulse" />
            </div>
            <div>
              <span className="text-red-400 font-mono text-[9px] font-bold uppercase tracking-widest block">Mode Hors-ligne Actif</span>
              <h5 className="text-xs font-bold text-white uppercase mt-0.5">Connexion Interrompue</h5>
              <p className="text-[10px] text-gray-300 font-sans leading-relaxed mt-1">
                Le portail fonctionne localement. Les données saisies seront synchronisées dès rétablissement du service.
              </p>
            </div>
          </div>
        </div>
      )}

      {showConnectionToast && isOnline && (
        <div className="fixed top-24 right-6 z-[99999] bg-[#0D2B45] text-white border-2 border-emerald-500/60 shadow-2xl rounded-xl p-4 max-w-sm animate-in slide-in-from-top-3 duration-350 text-left">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500 shrink-0">
              <Wifi className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <span className="text-emerald-400 font-mono text-[9px] font-bold uppercase tracking-widest block">Statut Réseau</span>
              <h5 className="text-xs font-bold text-white uppercase mt-0.5">Connexion Rétablie</h5>
              <p className="text-[10px] text-gray-300 font-sans leading-relaxed mt-1">
                La connexion Internet a été rétablie. Vos services d'impact sont entièrement synchronisés.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
