import React from 'react';
import { ShieldCheck, UserPlus, Check } from 'lucide-react';

interface NgoAuthPanelProps {
  // Login
  authEmail: string;
  setAuthEmail: (v: string) => void;
  authId: string;
  setAuthId: (v: string) => void;
  handleMemberLogin: (e: React.FormEvent) => void;
  // Registration
  regName: string;
  setRegName: (v: string) => void;
  regEmail: string;
  setRegEmail: (v: string) => void;
  regPhone: string;
  setRegPhone: (v: string) => void;
  regOrg: string;
  setRegOrg: (v: string) => void;
  regRole: 'investigator' | 'agent' | 'leadership';
  setRegRole: (r: any) => void;
  showRegistrationSuccess: string | null;
  setShowRegistrationSuccess: (v: string | null) => void;
  handleSelfRegistration: (e: React.FormEvent) => void;
}

export default function NgoAuthPanel(props: NgoAuthPanelProps) {
  const {
    authEmail, setAuthEmail, authId, setAuthId, handleMemberLogin,
    regName, setRegName, regEmail, setRegEmail, regPhone, setRegPhone,
    regOrg, setRegOrg, regRole, setRegRole,
    showRegistrationSuccess, setShowRegistrationSuccess,
    handleSelfRegistration,
  } = props;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      {/* Box 1: Login Form */}
      <div className="bg-[#102D45] p-6 rounded-2xl border border-[#C9A84C]/20 shadow-xl space-y-6">
        <div className="flex items-center gap-3 border-b border-white/5 pb-3">
          <div className="p-2 bg-[#C9A84C]/15 rounded-lg text-[#C9A84C]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">S'authentifier comme Membre / Enquêteur</h4>
            <p className="text-[10px] text-gray-400 font-sans leading-none mt-1">Réservé au personnel et enquêteurs d'Afrique de l'Ouest</p>
          </div>
        </div>

        <form onSubmit={handleMemberLogin} className="space-y-4 text-left">
          <div>
            <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Adresse E-mail Professionnelle *</label>
            <input type="email" required placeholder="Ex: awa.diallo@marinefoundation.org"
              value={authEmail} onChange={(e) => setAuthEmail(e.target.value)}
              className="w-full bg-[#0D243A] text-white border-2 border-white/5 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C] font-mono" />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Identifiant Unique Membre *</label>
            <div className="relative">
              <input type="password" required placeholder="Ex: member2"
                value={authId} onChange={(e) => setAuthId(e.target.value)}
                className="w-full bg-[#0D243A] text-white border-2 border-white/5 rounded-lg py-2.5 px-3 pr-8 text-xs outline-none focus:border-[#C9A84C] font-mono" />
              <div className="absolute right-3 top-2.5 text-gray-500 font-mono text-[9px]">ID</div>
            </div>
          </div>
          <div className="bg-[#C9A84C]/10 p-3.5 rounded-lg border border-[#C9A84C]/20 text-[10px] text-gray-300 font-sans leading-relaxed">
            <span className="text-[#C9A84C] font-bold">💡 Code d'accès rapide :</span>
            <p className="mt-1">- <strong>Agent</strong>: awa.diallo@marinefoundation.org / <code className="bg-[#0D243A] px-1 text-white">member2</code></p>
            <p className="mt-0.5">- <strong>Admin</strong>: adama.traore@marinefoundation.org / <code className="bg-[#0D243A] px-1 text-white">member1</code></p>
          </div>
          <button type="submit"
            className="w-full py-3 bg-[#1ABB9C] hover:bg-emerald-400 text-[#0D2B45] rounded-xl font-heading text-xs font-bold uppercase tracking-widest cursor-pointer transition-colors shadow-lg">
            Accéder au Panel Opérationnel
          </button>
        </form>
      </div>

      {/* Box 2: Self Registration */}
      <div className="bg-[#102D45] p-6 rounded-2xl border border-[#C9A84C]/15 shadow-xl space-y-6">
        <div className="flex items-center gap-3 border-b border-white/5 pb-3">
          <div className="p-2 bg-[#1ABB9C]/15 rounded-lg text-[#1ABB9C]">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">S'enregistrer comme Membre Officiel</h4>
            <p className="text-[10px] text-gray-400 font-sans leading-none mt-1">Créez votre profil pour logger des rapports et opinions</p>
          </div>
        </div>

        {showRegistrationSuccess ? (
          <div className="bg-emerald-500/10 border border-emerald-500/35 p-5 rounded-xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-heading uppercase text-xs font-bold text-white mt-2">Dossier créé avec succès !</h5>
              <p className="text-[11px] text-gray-300 mt-1 font-sans">Votre identifiant unique :</p>
              <span className="font-mono text-lg font-bold block bg-[#0D243A] py-1 px-3 border border-[#C9A84C]/30 text-[#C9A84C] my-2 select-all rounded tracking-widest">
                {showRegistrationSuccess}
              </span>
            </div>
            <button onClick={() => setShowRegistrationSuccess(null)}
              className="px-4 py-2 bg-[#1ABB9C] text-[#0D2B45] font-mono text-[9px] uppercase font-bold rounded transition-colors">
              D'Accord, me connecter
            </button>
          </div>
        ) : (
          <form onSubmit={handleSelfRegistration} className="space-y-4 text-left">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Nom Complet *</label>
                <input type="text" required placeholder="Ex: Kouame Affoué"
                  value={regName} onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-[#0D243A] text-white border-2 border-white/5 rounded-lg py-2 px-2.5 text-xs outline-none focus:border-[#C9A84C]" />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Email *</label>
                <input type="email" required placeholder="Ex: kouame.affoue@gmail.com"
                  value={regEmail} onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-[#0D243A] text-white border-2 border-white/5 rounded-lg py-2 px-2.5 text-xs outline-none focus:border-[#C9A84C] font-mono" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Téléphone</label>
                <input type="text" placeholder="Ex: +225 07 49 11 22 33"
                  value={regPhone} onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full bg-[#0D243A] text-white border-2 border-white/5 rounded-lg py-2 px-2.5 text-xs outline-none focus:border-[#C9A84C] font-mono" />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Rôle *</label>
                <select value={regRole} onChange={(e) => setRegRole(e.target.value)}
                  className="w-full bg-[#0D243A] text-white border-2 border-white/5 rounded-lg py-2 px-2.5 text-xs outline-none focus:border-[#C9A84C] font-mono cursor-pointer">
                  <option value="investigator">🔍 Enquêteur</option>
                  <option value="agent">🛰️ Agent de Terrain</option>
                  <option value="leadership">🛡️ Membre de Direction</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Antenne Locale</label>
              <input type="text" placeholder="Ex: Antenne Bouaké-Nord"
                value={regOrg} onChange={(e) => setRegOrg(e.target.value)}
                className="w-full bg-[#0D243A] text-white border-2 border-white/5 rounded-lg py-2 px-2.5 text-xs outline-none focus:border-[#C9A84C]" />
            </div>
            <button type="submit"
              className="w-full py-3 bg-[#E8D5A3] hover:bg-[#C9A84C] text-[#0D2B45] rounded-xl font-heading text-xs font-bold uppercase tracking-widest cursor-pointer transition-all shadow">
              Soumettre l'Adhésion
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
