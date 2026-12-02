import React, { useState, useEffect } from 'react';
import MaterialIcon from '../icons/MaterialIcon';
import { useToast } from '../components/ui/Toast';
import JoinMovementForm from '../components/JoinMovementForm';
import NgoOperationsPortal from '../components/NgoOperationsPortal';
import VolunteerDirectory from '../components/VolunteerDirectory';
import VolunteerSummaryWidget from '../components/VolunteerSummaryWidget';

export default function Portal() {
  const [portalSec, setPortalSec] = useState<'beneficiaries' | 'ngo_ops' | 'volunteers'>('beneficiaries');
  const [role, setRole] = useState<'student' | 'coop' | 'sponsor'>('student');
  const [authCode, setAuthCode] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('mfg_portal_sec');
      if (saved === 'volunteers' || saved === 'ngo_ops' || saved === 'beneficiaries') {
        setPortalSec(saved);
        localStorage.removeItem('mfg_portal_sec');
      }
    } catch (_) {}
  }, []);
  
  // Custom logged-in entity references
  const [studentProfile, setStudentProfile] = useState({
    name: "Awa Silué",
    id: "CFAE-STUDENT-2026",
    city: "Bouaké",
    bikeStatus: "Bicyclette assemblée & livrée (Porte-bagage LED Solaire OK)",
    scholarshipAmt: "120 € / trim",
    presenceRate: "96.5 %",
    mentorName: "Mme Fanta Ouattara"
  });

  const [coopProfile, setCoopProfile] = useState({
    coopName: "Coopérative Maraîchère de Logouata (Gagnoa)",
    id: "COOP-GAGNOA-55",
    leaderName: "Koffi Marie-Laure",
    womenCount: 84,
    cadastreStatus: "Attestation Provisoire de Delimitation Foncière validée (3.5 Hectares)",
    mbdRepayProgress: "Échéance 12/26 réglée (MBD Autonome)",
    microLoanGranted: "750 €"
  });

  const { addToast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authCode) {
      addToast('error', 'Code requis', "Veuillez renseigner votre code d'accès personnel d'Afrique.");
      return;
    }
    setIsLoggedIn(true);
    addToast('success', 'Connexion réussie', 'Bienvenue sur votre espace privé !');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setAuthCode('');
  };

  return (
    <div className="bg-[#FDFDFD] min-h-full" id="beneficiary-portal">
      
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] py-16 px-6 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em]">
            {portalSec === 'beneficiaries' ? "Souveraineté Individuelle" : portalSec === 'volunteers' ? "Réseau d'Élite Panafricain" : "Suivi Interne & Enquêtes"}
          </span>
          <h2 className="font-heading text-3xl md:text-5xl uppercase tracking-wider text-white mt-2">
            {portalSec === 'beneficiaries' ? "Dôme Bénéficiaires & Bailleurs" : portalSec === 'volunteers' ? "Annuaire complet des Bénévoles" : "Dôme Opérationnel de l'ONG"}
          </h2>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
        </div>
      </section>

      {/* Portal Section Switcher Selector */}
      <div className="max-w-4xl mx-auto px-4 mt-8 flex justify-center">
        <div className="bg-slate-100 p-1.5 rounded-2xl border border-gray-200 flex flex-wrap gap-2 w-full max-w-2xl shadow-inner">
          <button
            onClick={() => setPortalSec('beneficiaries')}
            className={`flex-1 min-w-[125px] py-3 px-4 rounded-xl font-heading text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
              portalSec === 'beneficiaries'
                ? 'bg-[#0D2B45] text-white shadow'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <MaterialIcon icon="group" />
            <span className="truncate">Bénéficiaires & Bailleurs</span>
          </button>
          
          <button
            onClick={() => setPortalSec('volunteers')}
            className={`flex-1 min-w-[125px] py-3 px-4 rounded-xl font-heading text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
              portalSec === 'volunteers'
                ? 'bg-[#0D2B45] text-white shadow'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <MaterialIcon icon="award_star" className="text-[#C9A84C]" />
            <span className="truncate">Annuaire Bénévoles 👥</span>
          </button>

          <button
            onClick={() => setPortalSec('ngo_ops')}
            className={`flex-1 min-w-[125px] py-3 px-4 rounded-xl font-heading text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
              portalSec === 'ngo_ops'
                ? 'bg-[#0D2B45] text-white shadow'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <MaterialIcon icon="monitoring" className="text-[#1ABB9C]" />
            <span className="truncate">Membres & Enquêtes</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        
        {portalSec === 'volunteers' ? (
          <>
            <VolunteerSummaryWidget />
            <VolunteerDirectory />
          </>
        ) : portalSec === 'ngo_ops' ? (
          <NgoOperationsPortal />
        ) : isLoggedIn ? (
          
          // PORTAL USER PRIVATE DASHBOARDS
          <div className="space-y-8" id="portal-dashboard">
            
            {/* Header profile info */}
            <div className="bg-[#0D2B45] text-white p-6 rounded-2xl border border-[#C9A84C]/30 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center shadow-xl">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-mono text-[9px] uppercase font-bold border border-emerald-500/30">✓ Session Sécurisée</span>
                  <span className="text-gray-400 font-mono text-[9px] uppercase">Raccords : Abidjan Central</span>
                </div>
                
                {role === 'student' && (
                  <>
                    <span className="text-xs text-[#C9A84C] font-mono uppercase tracking-widest font-bold block">Espace Boursière - Projet CFAE</span>
                    <h3 className="font-heading text-xl text-white uppercase mt-1">Bienvenue, {studentProfile.name} !</h3>
                  </>
                )}

                {role === 'coop' && (
                  <>
                    <span className="text-xs text-[#C9A84C] font-mono uppercase tracking-widest font-bold block">Espace Paysanne rurale - Projet FCT</span>
                    <h3 className="font-heading text-xl text-white uppercase mt-1">Bienvenue, {coopProfile.leaderName} !</h3>
                  </>
                )}

                {role === 'sponsor' && (
                  <>
                    <span className="text-xs text-[#C9A84C] font-mono uppercase tracking-widest font-bold block">Audit de Co-Investissement - Bailleurs</span>
                    <h3 className="font-heading text-xl text-white uppercase mt-1">Espace Fiduciaire d'Impact National</h3>
                  </>
                )}
              </div>

              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-transparent hover:bg-white/10 text-gray-300 font-mono text-[10px] uppercase font-bold tracking-wider rounded border border-white/10 transition-colors cursor-pointer"
              >
                Déconnexion Sécurisée 🔒
              </button>
            </div>

            {/* DASHBOARD 1: STUDENT BENEFICIARY CFAE PORTAL */}
            {role === 'student' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="student-portal-widgets">
                
                {/* Logistics status */}
                <div className="bg-white p-6 rounded-xl border border-gray-150 shadow-sm space-y-4">
                  <div className="w-10 h-10 rounded-full bg-[#0D2B45] text-[#C9A84C] flex items-center justify-center">
                    <MaterialIcon icon="directions_bike" />
                  </div>
                  <div>
                    <h4 className="font-heading text-xs font-semibold uppercase tracking-wider text-gray-400">Dotation de Vélo</h4>
                    <p className="text-gray-800 text-xs font-medium font-sans mt-2">{studentProfile.bikeStatus}</p>
                  </div>
                  <span className="text-[10px] font-mono text-gray-400 block pt-1.5 border-t border-gray-100">Délivré par le Secrétariat de {studentProfile.city}</span>
                </div>

                {/* Academic results */}
                <div className="bg-white p-6 rounded-xl border border-gray-150 shadow-sm space-y-4">
                  <div className="w-10 h-10 rounded-full bg-[#0D2B45] text-[#C9A84C] flex items-center justify-center">
                    <MaterialIcon icon="menu_book" />
                  </div>
                  <div>
                    <h4 className="font-heading text-xs font-semibold uppercase tracking-wider text-gray-400">Taux de présence au cours</h4>
                    <p className="text-emerald-500 font-mono text-lg font-bold mt-2">{studentProfile.presenceRate}</p>
                    <p className="text-gray-500 text-[10px] mt-1">Évaluation requise pour le maintien de bourses</p>
                  </div>
                </div>

                {/* Mentorship feedback details */}
                <div className="bg-white p-6 rounded-xl border border-gray-150 shadow-sm space-y-4">
                  <div className="w-10 h-10 rounded-full bg-[#0D2B45] text-[#C9A84C] flex items-center justify-center">
                    <MaterialIcon icon="person" />
                  </div>
                  <div>
                    <h4 className="font-heading text-xs font-semibold uppercase tracking-wider text-gray-400">Mentorat Académique</h4>
                    <p className="text-gray-800 text-xs font-bold font-sans mt-1">Marraine : {studentProfile.mentorName}</p>
                    <p className="text-gray-500 text-[10px] mt-1 leading-normal">« Prochain atelier de mentorat d'Abidjan : Samedi 13 Juin 2026 à la Riviera. »</p>
                  </div>
                </div>

              </div>
            )}

            {/* DASHBOARD 2: COOP LEADER FCT PORTAL */}
            {role === 'coop' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="coop-portal-widgets">
                
                {/* Cadastre clearance */}
                <div className="bg-white p-6 rounded-xl border border-gray-150 shadow-sm space-y-4 md:col-span-2">
                  <div className="w-10 h-10 rounded-full bg-[#0D2B45] text-[#C9A84C] flex items-center justify-center">
                    <MaterialIcon icon="layers" />
                  </div>
                  <div>
                    <h4 className="font-heading text-xs font-semibold uppercase tracking-wider text-gray-400">Statut de Délimitation Foncière Côtier</h4>
                    <p className="text-gray-800 text-xs font-bold font-sans mt-2">{coopProfile.cadastreStatus}</p>
                    <p className="text-gray-500 text-[10px] mt-1.5 leading-normal">
                      Les levés topographiques rattachés de l’IDA Banque Mondiale ont été dressés. Signature inter-ministérielle de sécurité programmée pour validation définitive du cadastre rural d'Abidjan.
                    </p>
                  </div>
                </div>

                {/* MBD Micro Loan finance widget */}
                <div className="bg-white p-6 rounded-xl border border-gray-150 shadow-sm space-y-4">
                  <div className="w-10 h-10 rounded-full bg-[#0D2B45] text-[#C9A84C] flex items-center justify-center">
                    <MaterialIcon icon="account_balance" />
                  </div>
                  <div>
                    <h4 className="font-heading text-xs font-semibold uppercase tracking-wider text-gray-400">Microcrédit MBD Actif</h4>
                    <p className="text-[#0D2B45] font-mono text-xl font-extrabold mt-1">{coopProfile.microLoanGranted}</p>
                    <p className="text-emerald-500 font-mono text-[10px] uppercase font-bold mt-1">✓ {coopProfile.mbdRepayProgress}</p>
                    <p className="text-gray-400 text-[9px] mt-2 font-mono">Nombre de productrices créditées : {coopProfile.womenCount} mères rattachées.</p>
                  </div>
                </div>

              </div>
            )}

            {/* DASHBOARD 3: INSTITUTIONAL SPONSORS AUDIT PORTAL */}
            {role === 'sponsor' && (
              <div className="space-y-6" id="sponsor-portal-widgets">
                <div className="bg-white p-6 rounded-xl border border-gray-150 shadow-sm">
                  <div className="flex justify-between items-center border-b border-gray-150 pb-3 mb-6">
                    <h4 className="font-heading text-sm uppercase text-[#0D2B45] font-semibold tracking-wider">Livre d’Audit et Conformité Budgétaire d'Afrique</h4>
                    <span className="px-3 py-1 rounded bg-violet-500/10 text-[#0D2B45] font-mono text-[10px] font-bold">Consolidation Trimestrielle - Q2 2026</span>
                  </div>

                  {/* Flow line ledger list simulation */}
                  <div className="space-y-4">
                    {[
                      { item: "Dotations Bicyclettes CFAE - Secteur Bouaké", sum: "12 500 €", count: "115 BICYCLETTES", date: "08 Mai 2026", status: "Certifié par Omi audit" },
                      { item: "Subventions d'ingénierie Waterotor - Fleuve Comoé", sum: "34 000 €", count: "3 TURBINES WT", date: "24 Avril 2026", status: "Raccordé dispensaire" },
                      { item: "Frais de bornages et de sécurité cadastre - Projet FCT Daloa", sum: "8 200 €", count: "48 CONTRATS FONCIERS", date: "12 Avril 2026", status: "Légalisation validée" }
                    ].map((entry, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 border border-gray-100 rounded-lg flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center text-xs">
                        <div>
                          <p className="font-bold text-[#0D2B45]/90 uppercase leading-snug">{entry.item}</p>
                          <div className="flex gap-4 text-[10px] text-gray-500 font-mono mt-1">
                            <span>Bilan : {entry.count}</span>
                            <span>Date : {entry.date}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[#C9A84C] font-mono font-bold text-sm block">{entry.sum}</span>
                          <span className="text-emerald-500 font-mono text-[9px] uppercase font-bold">✔ {entry.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Support disclaimer notice */}
            <div className="p-4 bg-[#E8D5A3]/40 rounded-xl border border-[#C9A84C]/25 text-xs text-[#0D2B45] leading-normal flex items-start gap-1 max-w-xl mx-auto">
              <span>★</span>
              <span>Sièges et dômes rattachés certifiés par clé de transaction multilatérale. Pour tout grief ou demande de bourses supplémentaires, adressez un message via l'onglet de contact.</span>
            </div>

          </div>

        ) : (
          
          // SECURE LOGIN INTERFACE FORM
          <div className="max-w-md mx-auto bg-white p-6 md:p-8 rounded-2xl border border-gray-150 shadow-xl" id="portal-login-form">
            
            <div className="text-center mb-8">
              <div className="w-12 h-12 rounded-full bg-[#0D2B45] text-[#C9A84C] flex items-center justify-center mx-auto mb-3 shadow">
                <MaterialIcon icon="person" />
              </div>
              <span className="text-[#C9A84C] font-mono text-[9px] uppercase font-bold tracking-widest block">Portail Échafaudé de terrain</span>
              <h3 className="font-heading text-lg text-[#0D2B45] uppercase tracking-wide font-semibold mt-1">S'identifier sur le Dôme</h3>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-500 mb-1.5 font-semibold">Profil utilisateur</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`py-2 text-center rounded text-[9px] font-mono uppercase font-bold border transition-colors cursor-pointer ${
                      role === 'student' ? 'bg-[#0D2B45] border-[#C9A84C] text-[#C9A84C]' : 'bg-slate-50 text-gray-500 border-gray-200'
                    }`}
                  >
                    Boursière
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('coop')}
                    className={`py-2 text-center rounded text-[9px] font-mono uppercase font-bold border transition-colors cursor-pointer ${
                      role === 'coop' ? 'bg-[#0D2B45] border-[#C9A84C] text-[#C9A84C]' : 'bg-slate-50 text-gray-500 border-gray-200'
                    }`}
                  >
                    Coopérative
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('sponsor')}
                    className={`py-2 text-center rounded text-[9px] font-mono uppercase font-bold border transition-colors cursor-pointer ${
                      role === 'sponsor' ? 'bg-[#0D2B45] border-[#C9A84C] text-[#C9A84C]' : 'bg-slate-50 text-gray-500 border-gray-200'
                    }`}
                  >
                    Bailleur
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold text-[#0d2b45]">
                  {role === 'student' ? "Code d'Immatriculation CFAE *" : role === 'coop' ? "Identifiant de la Coopérative FCT *" : "Code Fiduciaire Partenaire *"}
                </label>
                <input 
                  type="text" 
                  required
                  placeholder={role === 'student' ? 'Ex: CFAE-STUDENT-2026' : role === 'coop' ? 'Ex: COOP-GAGNOA-55' : 'Ex: OIF-COOP-94'}
                  value={authCode}
                  onChange={(e) => setAuthCode(e.target.value)}
                  className="w-full bg-slate-50 text-gray-800 border-2 border-gray-150 rounded py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C] font-mono"
                />
              </div>

              <div className="bg-[#E8D5A3]/30 p-3 rounded text-[10px] text-gray-500 font-sans leading-relaxed text-center">
                <span>💡 Saisie libre d'évaluation : Vous pouvez entrer n'importe quel code factuel pour tester les dashboards simulés de la fondation d'Abidjan.</span>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#0D2B45] hover:bg-[#1A4A6B] text-white rounded font-heading text-xs font-bold uppercase tracking-widest cursor-pointer transition-transform shadow flex items-center justify-center gap-1.5"
              >
                <span>Accéder à mon Espace Privé d'impact</span>
                <MaterialIcon icon="verified" className="text-[#C9A84C]" />
              </button>

            </form>

            <div className="mt-4 pt-4 border-t border-gray-100 text-center text-[9px] font-mono text-gray-400 uppercase">
              <span>Chiffrement résistant AES-GCM · Omi Standard</span>
            </div>

          </div>
        )}

        {/* Join the Movement Volunteer section (Publicly accessible) */}
        {!isLoggedIn && portalSec === 'beneficiaries' && <JoinMovementForm />}

      </div>

    </div>
  );
}
