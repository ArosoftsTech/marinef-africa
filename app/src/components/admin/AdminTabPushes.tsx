import type { AdminState } from './useAdminState';

export default function AdminTabPushes({ s }: { s: AdminState }) {
  const t = s.themeMode;
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start animate-in duration-300" id="push-manager">
      <div className={`col-span-1 xl:col-span-4 p-6 rounded-xl border space-y-6 ${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/25 border-white/5'}`}>
        <h4 className={`font-heading text-sm uppercase font-semibold border-b pb-3 ${t === 'light' ? 'border-gray-150 text-[#1ABB9C]' : 'border-white/5 text-white'}`}>Émettre une Alerte d'Urgence en Temps-Réel</h4>
        <form onSubmit={s.handleSendPush} className="space-y-4 text-xs font-sans">
          <div><label className={`block text-[10px] font-mono uppercase mb-1.5 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>Titre de la notification *</label>
            <input type="text" required placeholder="Ex: Campagne d'éveil scolaire..." value={s.pushTitle} onChange={e => s.setPushTitle(e.target.value)} className={`w-full border rounded py-2.5 px-3 outline-none ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
          <div><label className={`block text-[10px] font-mono uppercase mb-1.5 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>Public cible</label>
            <select value={s.pushTarget} onChange={e => s.setPushTarget(e.target.value)} className={`w-full border rounded py-2.5 px-3 outline-none font-mono ${t === 'light' ? 'bg-slate-40 border-gray-300 text-slate-800' : 'bg-[#0D2B45] text-[#E8D5A3] border-white/10'}`}>
              <option value="all">Tous les utilisateurs</option><option value="donors">Donateurs</option><option value="beneficiaries">Coopératrices</option></select></div>
          <div><label className={`block text-[10px] font-mono uppercase mb-1.5 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>Message d'Alerte Push</label>
            <textarea rows={4} required placeholder="Saisissez la notification..." value={s.pushMessage} onChange={e => s.setPushMessage(e.target.value)} className={`w-full border rounded py-2.5 px-3 outline-none ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
          <button type="submit" className="w-full py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-heading text-xs font-bold uppercase tracking-widest cursor-pointer hover:shadow-xl">Diffuser l'urgence en direct ⚡</button>
        </form>
      </div>
      <div className={`col-span-1 xl:col-span-4 p-6 rounded-xl border space-y-4 ${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/25 border-white/5'}`}>
        <h4 className={`font-heading text-xs font-bold uppercase tracking-wide border-b pb-2 ${t === 'light' ? 'border-gray-150 text-indigo-950' : 'border-white/5 text-[#C9A84C]'}`}>Journal des alertes de secours</h4>
        <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
          {s.recentPushes.map(p => (
            <div key={p.id} className={`p-4 border rounded-lg text-xs space-y-1 font-mono ${t === 'light' ? 'bg-slate-50 border-gray-200' : 'bg-[#0d2134]/60 border-white/5'}`}>
              <div className="flex justify-between items-center text-[9px] font-mono mb-1"><span className="font-bold text-[#E8D5A3] uppercase">Dest : {p.target}</span><span className={t === 'light' ? 'text-slate-500' : 'text-gray-400'}>Émis : {p.date}</span></div>
              <h5 className={`font-heading font-semibold uppercase leading-tight ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>{p.title}</h5>
              <p className={`text-[11px] leading-relaxed font-sans ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>{p.msg}</p>
            </div>
          ))}
        </div>
      </div>
      <div className={`col-span-1 xl:col-span-4 p-6 rounded-xl border space-y-6 ${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/25 border-white/5'}`}>
        <h4 className={`font-heading text-sm uppercase font-semibold border-b pb-3 ${t === 'light' ? 'border-gray-150 text-indigo-950' : 'border-white/5 text-[#C9A84C]'}`}>Console de Stratégies Techniques ⚙️</h4>
        <div className="space-y-5 text-xs font-mono">
          {[
            { label: 'Stratégie 1 : HTML5 Desktop Notifications API', content: <><div className="flex justify-between text-[11px]"><span>Support API :</span><span className="font-bold text-emerald-500">{'Notification' in window ? 'Supporté ✅' : 'Non supporté ❌'}</span></div><div className="flex justify-between text-[11px]"><span>Permission :</span><span className="font-bold text-[#C9A84C]">{'Notification' in window ? Notification.permission : 'Bloqué'}</span></div><button onClick={s.requestNotificationPermission} className="w-full mt-2 py-2 bg-[#2A3F54] hover:bg-[#34495e] text-white rounded font-mono text-[9px] uppercase font-bold">Demander l'autorisation 🔔</button></> },
            { label: 'Stratégie 2 : Synthèse Audio (Oscillateur)', content: <><p className="text-[10px] text-gray-400 font-sans leading-normal">Génère un retour sonore en onde sinusoïdale pure.</p><button onClick={s.testExternalSignal} className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-white rounded font-mono text-[9px] uppercase font-bold">Tester le bip 🔊</button></> },
            { label: 'Stratégie 3 : Simulation de Signaux Externes', content: <><p className="text-[10px] text-gray-400 font-sans leading-normal">Inscrit des messages asynchrones dans l'enveloppe système.</p><button onClick={() => { s.testExternalSignal(); }} className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-500 text-white rounded font-mono text-[9px] uppercase font-bold">Simuler un Signal 🛰️</button></> },
          ].map((strat, i) => (
            <div key={i} className={`p-3 rounded-lg border space-y-2 ${t === 'light' ? 'bg-slate-50' : 'bg-[#0E2034]'}`}>
              <span className="text-[10px] font-bold text-[#1ABB9C] uppercase block">{strat.label}</span>
              {strat.content}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
