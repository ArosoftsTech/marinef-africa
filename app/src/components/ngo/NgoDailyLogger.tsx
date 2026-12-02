import React from 'react';
import { Send } from 'lucide-react';

interface NgoDailyLoggerProps {
  dailyActType: string;
  setDailyActType: (v: string) => void;
  dailyHours: number;
  setDailyHours: (v: number) => void;
  dailyNotes: string;
  setDailyNotes: (v: string) => void;
  dailyRegion: string;
  setDailyRegion: (v: string) => void;
  capturedPhoto: string | null;
  capturedCoords: string | null;
  isCameraActive: boolean;
  handleLogDailyActivity: (e: React.FormEvent) => void;
  setCapturedPhoto: (v: string | null) => void;
  setCapturedCoords: (v: string | null) => void;
  setIsCameraActive: (v: boolean) => void;
  setIsScannerOpen: (v: boolean) => void;
  setScannerTargetField: (v: any) => void;
  triggerToast: (msg: string) => void;
  playSystemSound: () => void;
}

export default function NgoDailyLogger(props: NgoDailyLoggerProps) {
  const {
    dailyActType, setDailyActType, dailyHours, setDailyHours,
    dailyNotes, setDailyNotes, dailyRegion, setDailyRegion,
    capturedPhoto, capturedCoords, isCameraActive,
    handleLogDailyActivity,
    setCapturedPhoto, setCapturedCoords, setIsCameraActive,
    setIsScannerOpen, setScannerTargetField, triggerToast, playSystemSound,
  } = props;

  const baseCoords: Record<string, string> = {
    'Grand-Bassam': '5.2104, -3.7383',
    'Bouaké': '7.6897, -5.0315',
    'Yamoussoukro': '6.8120, -5.2743',
    'Gagnoa': '6.1319, -5.9472',
    'Bondoukou': '8.0333, -2.8000',
    'Abidjan-Riviera': '5.3400, -3.9600',
    'San Pedro': '4.7485, -6.6363',
  };

  const categoryPhotos: Record<string, string> = {
    'Sondage de population': 'https://images.unsplash.com/photo-1544027993-37dbfe43562a?auto=format&fit=crop&q=80&w=600',
    'Distribution de vélos CFAE': 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&q=80&w=600',
    'Validation de cadastre FCT': 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=600',
    'Réunion de coopérative': 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=600',
    'Maintenance Hydroliennes': 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=600',
    "Logistique d'antenne": 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600',
  };

  return (
    <div className="relative w-full max-w-[325px] bg-[#07192A] border-[8px] border-[#C9A84C]/40 rounded-[36px] shadow-2xl p-5 overflow-hidden font-sans border-solid ring-8 ring-blue-950/20" id="agent-mobile-logger">
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-3.5 bg-black rounded-full z-20 flex items-center justify-center">
        <div className="w-1 h-1 bg-gray-800 rounded-full mr-10"></div>
        <div className="w-6 h-0.5 bg-gray-900 rounded"></div>
      </div>
      <div className="pt-3 pb-2 text-center border-b border-white/5 mb-4 relative z-10">
        <div className="flex justify-between text-[8px] font-mono text-gray-400 px-1 mt-1">
          <span>Abidjan {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
          <span>🔑 SSL</span>
        </div>
        <h4 className="text-[#C9A84C] font-mono text-[9px] uppercase font-bold tracking-wider mt-2 block">Logger une intervention</h4>
      </div>

      <form onSubmit={handleLogDailyActivity} className="space-y-4 text-left relative z-10">
        <div>
          <label className="block text-[9px] font-mono text-gray-400 uppercase font-bold mb-1">Activité *</label>
          <select value={dailyActType} onChange={(e) => setDailyActType(e.target.value)}
            className="w-full bg-[#0D2338] text-white border border-white/10 rounded-lg py-1.5 px-2 text-[11px] outline-none">
            <option value="Sondage de population">🔍 Sondage de population</option>
            <option value="Distribution de vélos CFAE">🚲 Distribution de vélos CFAE</option>
            <option value="Validation de cadastre FCT">🌱 Bornage & Cadastre FCT</option>
            <option value="Réunion de coopérative">👥 Réunion paysannes FCT</option>
            <option value="Maintenance Hydroliennes">⚡ Maintenance Waterotor</option>
            <option value="Logistique d'antenne">📦 Logistique & Transit</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[9px] font-mono text-gray-400 uppercase font-bold mb-1">Temps *</label>
            <select value={dailyHours} onChange={(e) => setDailyHours(parseInt(e.target.value))}
              className="w-full bg-[#0D2338] text-white border border-white/10 rounded-lg py-1.5 px-2 text-[11px] outline-none">
              <option value="1">1h</option>
              <option value="2">2h</option>
              <option value="4">4h (1/2 journée)</option>
              <option value="6">6h</option>
              <option value="8">8h (journée)</option>
              <option value="12">12h (urgence)</option>
            </select>
          </div>
          <div>
            <label className="block text-[9px] font-mono text-gray-400 uppercase font-bold mb-1">Région *</label>
            <select value={dailyRegion} onChange={(e) => setDailyRegion(e.target.value)}
              className="w-full bg-[#0D2338] text-white border border-white/10 rounded-lg py-1.5 px-2 text-[11px] outline-none">
              {Object.keys(baseCoords).map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-[9px] font-mono text-gray-400 uppercase font-bold">Notes *</label>
            <button type="button" onClick={() => { setScannerTargetField('activity'); setIsScannerOpen(true); playSystemSound(); }}
              className="text-[#C9A84C] text-[8px] font-mono font-bold hover:underline uppercase cursor-pointer">📷 Scan QR</button>
          </div>
          <textarea required rows={3} placeholder="Compte-rendu..."
            value={dailyNotes} onChange={(e) => setDailyNotes(e.target.value)}
            className="w-full bg-[#0D2338] text-white border border-white/10 rounded-lg py-1.5 px-2.5 text-xs outline-none focus:border-[#C9A84C] resize-none" />
        </div>

        {/* Evidence capture */}
        <div className="bg-[#091D2F] p-3 rounded-xl border border-white/5 space-y-2">
          {capturedPhoto ? (
            <div className="relative rounded-lg overflow-hidden border border-[#C9A84C]/30">
              <img src={capturedPhoto} alt="Preuve" className="w-full h-24 object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex flex-col justify-end p-2 text-[8px] font-mono text-white">
                <p className="font-bold text-[#C9A84C]">🌐 GPS: {capturedCoords || '5.3129, -3.9854'}</p>
              </div>
              <button type="button" onClick={() => { setCapturedPhoto(null); setCapturedCoords(null); }}
                className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-600 rounded-full flex items-center justify-center text-white text-[8px] font-bold cursor-pointer">✕</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => {
                const coords = baseCoords[dailyRegion] || '5.3129, -3.9854';
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(
                    (pos) => setCapturedCoords(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`),
                    () => setCapturedCoords(coords),
                  );
                } else setCapturedCoords(coords);
                setCapturedPhoto(categoryPhotos[dailyActType] || categoryPhotos['Sondage de population']);
                triggerToast('📷 Cliché géolocalisé !');
                playSystemSound();
              }} className="py-1 bg-[#0D2338] hover:bg-[#1A426B] text-[#C9A84C] text-[8px] font-mono font-bold uppercase rounded border border-white/5 cursor-pointer">
                🗺️ Capturer
              </button>
              <button type="button" onClick={() => { setIsCameraActive(true); playSystemSound(); }}
                className="py-1 bg-[#1ABB9C]/10 hover:bg-[#1ABB9C]/20 text-[#1ABB9C] text-[8px] font-mono font-bold uppercase rounded border border-[#1ABB9C]/10 cursor-pointer">
                🎥 Live
              </button>
            </div>
          )}
          {isCameraActive && (
            <div className="p-2 bg-black rounded-lg text-center">
              <p className="text-[7px] font-mono text-[#1ABB9C] animate-pulse">● CAPTEUR PRÊT</p>
              <div className="aspect-video bg-neutral-900 rounded-md flex items-center justify-center">
                <span className="text-[7px] text-gray-400 font-mono">[Flux simulé]</span>
              </div>
              <button type="button" onClick={() => setIsCameraActive(false)}
                className="w-full py-0.5 bg-gray-800 text-gray-400 text-[7px] font-mono uppercase rounded cursor-pointer mt-1">Annuler</button>
            </div>
          )}
        </div>

        <button type="submit"
          className="w-full py-2 bg-[#C9A84C] hover:bg-amber-600 text-[#0D2B45] font-heading font-black text-xs uppercase tracking-wider rounded-xl shadow flex items-center justify-center gap-1.5 cursor-pointer">
          <span>Sauvegarder</span>
          <Send className="w-3 h-3 fill-current" />
        </button>
      </form>
      <div className="w-16 h-1 bg-gray-600 mx-auto rounded mt-4"></div>
    </div>
  );
}
