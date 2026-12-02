import { Shield, CheckCircle, Lock, Signal } from 'lucide-react';

interface NgoSyncModalProps {
  syncModal: {
    visible: boolean;
    step: number;
    type: 'activity' | 'survey' | 'report';
    title: string;
    region: string;
    date: string;
    id: string;
    description?: string;
  } | null;
  setSyncModal: (v: any) => void;
}

export default function NgoSyncModal({ syncModal, setSyncModal }: NgoSyncModalProps) {
  if (!syncModal) return null;

  const steps = [
    { label: 'Connexion au satellite', icon: Signal, color: 'text-blue-400' },
    { label: 'Signature du bloc', icon: Lock, color: 'text-[#C9A84C]' },
    { label: 'Écriture cryptographique', icon: Shield, color: 'text-[#1ABB9C]' },
    { label: 'Validation terminée ✓', icon: CheckCircle, color: 'text-emerald-400' },
  ];

  return (
    <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setSyncModal(null)}>
      <div className="bg-[#0D2B45] border border-[#C9A84C]/40 rounded-2xl shadow-2xl max-w-md w-full p-8 animate-in zoom-in-95 duration-300" onClick={(e) => e.stopPropagation()}>
        <div className="text-center mb-6">
          <div className="font-mono text-[#C9A84C] text-[10px] uppercase tracking-[0.2em] font-bold mb-1">Synchronisation</div>
          <h3 className="font-heading text-white text-sm uppercase tracking-wider font-bold">Dôme Cryptographique</h3>
        </div>

        <div className="space-y-5">
          {steps.map((step, i) => {
            const StepIcon = step.icon;
            const isActive = syncModal.step > i;
            const isCurrent = syncModal.step === i + 1;
            return (
              <div key={i} className={`flex items-center gap-4 transition-all duration-500 ${isCurrent ? 'scale-105' : 'opacity-60'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                  isActive ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' :
                  isCurrent ? 'bg-[#C9A84C]/20 border-[#C9A84C] text-[#C9A84C] animate-pulse' :
                  'bg-gray-800/50 border-gray-600 text-gray-500'
                }`}>
                  <StepIcon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <span className={`text-xs font-bold uppercase block transition-colors ${isActive ? 'text-emerald-400' : isCurrent ? 'text-[#C9A84C]' : 'text-gray-500'}`}>
                    {step.label}
                  </span>
                  {isCurrent && (
                    <span className="text-[10px] text-gray-400 font-mono mt-0.5 block">
                      {syncModal.type === 'report' ? 'Rapport d\'activité' : syncModal.type === 'survey' ? 'Enquête' : 'Activité'} — {syncModal.title.substring(0, 40)}
                    </span>
                  )}
                </div>
                {isActive && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
              </div>
            );
          })}
        </div>

        <div className="mt-8 pt-5 border-t border-white/10 text-center space-y-1">
          <div className="font-mono text-[10px] text-[#C9A84C] flex items-center justify-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="font-bold">Région : {syncModal.region}</span>
          </div>
          <p className="text-gray-500 text-[9px] font-mono">ID: {syncModal.id} · {syncModal.date}</p>
        </div>

        {syncModal.step >= 4 && (
          <button onClick={() => setSyncModal(null)}
            className="mt-6 w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[11px] font-bold uppercase tracking-wider rounded-xl cursor-pointer transition-all">
            Terminé ✓
          </button>
        )}
      </div>
    </div>
  );
}
