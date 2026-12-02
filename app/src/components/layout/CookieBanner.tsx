import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';

export default function CookieBanner() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-6 md:right-auto md:max-w-md z-50 bg-[#0d2134] text-white p-5 rounded-xl border border-[#C9A84C] shadow-2xl flex flex-col gap-4 animate-in slide-in-from-bottom-8 duration-500" id="cookie-banner">
      <div>
        <div className="flex items-center gap-2 text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-wider mb-1.5">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Conformité RGPD & cookies</span>
        </div>
        <p className="text-gray-300 text-xs leading-relaxed">
          Pour assurer un suivi transparent des donations et une sécurité maximale lors des transferts cryptés, nous exploitons des cookies et traceurs certifiés en accord avec le RGPD.
        </p>
      </div>
      <div className="flex justify-end gap-2.5">
        <button
          onClick={() => setVisible(false)}
          className="px-3.5 py-1.5 text-[10px] font-mono font-bold border border-gray-500 hover:border-[#C9A84C] text-gray-400 hover:text-white rounded uppercase transition-colors cursor-pointer"
        >
          Plus d&rsquo;infos
        </button>
        <button
          onClick={() => setVisible(false)}
          className="px-4 py-1.5 bg-[#C9A84C] text-[#0D2B45] hover:bg-[#E8D5A3] text-[10px] font-mono font-bold rounded uppercase transition-all shadow cursor-pointer"
        >
          Accepter &amp; Continuer
        </button>
      </div>
    </div>
  );
}
