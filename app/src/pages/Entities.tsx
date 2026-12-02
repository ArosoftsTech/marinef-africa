import { useState, useEffect } from 'react';
import { Landmark, HeartPulse, Waves, GraduationCap, Sparkles, Film, Smile, Zap, ChevronRight, Play, Edit3, Calculator, FileCheck } from 'lucide-react';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { useDiplomaticEdit } from '../hooks/useDiplomaticEdit';
import type { DiplomaticEntity } from '../types';
import EntityEditor from '../components/diplomat/EntityEditor';

export default function Entities() {
  const { addToast } = useToast();
  const { isAuthenticated, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('mbd');
  const {
    entities, editingSlug, editForm, startEditing, cancelEditing,
    handleFieldChange, saveEntity, addActivity, deleteActivity,
    addAchievement, deleteAchievement,
  } = useDiplomaticEdit(profile?.name || 'Administration Centrale');
  const isDiplomat = isAuthenticated && profile?.isVIP;

  useEffect(() => {
    const handleSelectEntity = (e: CustomEvent) => {
      if (e.detail && typeof e.detail === 'string') {
        setActiveTab(e.detail);
      }
    };
    window.addEventListener('mfg_select_entity' as any, handleSelectEntity);
    return () => window.removeEventListener('mfg_select_entity' as any, handleSelectEntity);
  }, []);

  // Simulator State Controllers
  const [mbdCrop, setMbdCrop] = useState('maraichage');
  const [mbdAmount, setMbdAmount] = useState(250);
  const [mbdCoop, setMbdCoop] = useState('');
  const [mbdResult, setMbdResult] = useState<any>(null);

  const [hdaPrefecture, setHdaPrefecture] = useState('bouake');
  const [hdaResult, setHdaResult] = useState<any>(null);

  const [scuCourse, setScuCourse] = useState('hydrolienne');
  const [scuName, setScuName] = useState('');
  const [scuResult, setScuResult] = useState<any>(null);

  const [guDegrees, setGuDegrees] = useState('master-projects');
  const [guEligible, setGuEligible] = useState<any>(null);

  const [mccName, setMccName] = useState('');
  const [mccAge, setMccAge] = useState(9);
  const [mccCard, setMccCard] = useState<any>(null);

  const [cpcVideo, setCpcVideo] = useState('awa');

  const [sodIsIsolated, setSodIsIsolated] = useState('yes');
  const [sodAreaLocal, setSodAreaLocal] = useState('cocody');
  const [sodResult, setSodResult] = useState<any>(null);

  const [wtTurbines, setWtTurbines] = useState(3);
  const [wtSpeed, setWtSpeed] = useState(1.4);

  // MBD Calculator compute
  const handleCalculateMBD = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mbdCoop) {
      addToast('error', "Champ requis", "Veuillez saisir le nom de votre coopérative d'affiliation.");
      return;
    }
    const ratePercentage = 0; // 0% interest rate as requested
    const weeklyDuration = 26; // 6 months repays
    const installment = mbdAmount / weeklyDuration;
    setMbdResult({
      amount: mbdAmount,
      coop: mbdCoop,
      crop: mbdCrop,
      defermentWeeks: 4, // 1 month defer before first pay
      installment: installment.toFixed(2),
      totalRepay: mbdAmount,
      approved: true
    });
  };

  // HDA caravane compute
  const handleSearchHDA = () => {
    const database: Record<string, any> = {
      bouake: { date: "Jeudi 18 Juin 2026", doctors: "Dr. Marc Ondimba (Pédiatre), Mme Sery (Sage-femme)", vaccines: "Immunisation Polio / BCG, Tétanos", target: "Quartier Dar-Es-Salam, Bouaké Nord" },
      gagnoa: { date: "Lundi 22 Juin 2026", doctors: "Dre. Aminata Touré, Dr. Diallo", vaccines: "Paludisme pédiatrique (RTS,S), BCG", target: "Village rural de Logouata, Gagnoa Sud" },
      korhogo: { date: "Mardi 30 Juin 2026", doctors: "Dr. Silué Kone (Généraliste), Infirmière Touré", vaccines: "Sensibilisation et compléments Nutritionnels", target: "Coopérative cotonnière de Sinématiali" },
      daloa: { date: "Vendredi 10 Juillet 2026", doctors: "Dre. Aminata Touré, Dr. Brou Kouamé", vaccines: "Soins obstétriques de base et immunisation", target: "Gbébouo, Axe Daloa-Issia" }
    };
    setHdaResult(database[hdaPrefecture]);
  };

  // SCU Register
  const handleRegisterSCU = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scuName) {
      addToast('error', "Champ requis", "Veuillez renseigner votre nom complet.");
      return;
    }
    const admissionCode = "SCU-2026-" + Math.floor(1000 + Math.random() * 9000);
    setScuResult({
      name: scuName,
      course: scuCourse,
      code: admissionCode,
      academicDate: "Lundi 7 Septembre 2026",
      status: "Pré-Inscription Validée - Convocation émise"
    });
  };

  // GU Eligibility check
  const handleCheckGUEligibility = (e: React.FormEvent) => {
    e.preventDefault();
    const isEligible = true;
    setGuEligible({
      major: guDegrees === 'master-projects' ? "Master II en Management des Projets ODD" : "Master Professionnel en Microfinance d'Impact",
      scholarship: "Bourse partielle d'études de secours (50% de prise en charge)",
      interviewDate: "Mardi 15 Juillet 2026 à Abidjan Cocody",
      code: "GU-ADMIN-942"
    });
  };

  // MCC Card compute
  const handleGenerateMCC = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mccName) {
      addToast('error', "Champ requis", "Veuillez spécifier le nom complet de l'enfant.");
      return;
    }
    const memberId = "MCC-" + Math.floor(10000 + Math.random() * 90000);
    setMccCard({
      name: mccName,
      age: mccAge,
      id: memberId,
      branch: "Abidjan Estuaire",
      kitStatus: "Kit scolaire et T-shirt d’Ocean Explorer en attente de retrait"
    });
  };

  // SOD Screening wizard
  const handleSODSubmit = () => {
    setSodResult({
      advice: sodIsIsolated === 'yes' ? "Priorité accordée au dôme d'hébergement temporaire." : "Orientation vers nos ateliers d'alphabétisation fonctionnelle de jour.",
      center: sodAreaLocal === 'cocody' ? "Centre d'Écoute d'Abidjan Cocody (Face Université)" : "Antenne mobile de Yopougon - Zone Industrielle",
      contactPhone: "+225 07 48 48 48 (Gratuit)"
    });
  };

  // WT hydrolienne simulation metrics
  const wtPower = (wtTurbines * 12.5 * wtSpeed).toFixed(1); // 12.5 kW nominal dynamic
  const wtHouses = Math.round(Number(wtPower) / 0.15); // average rural house energy index

  return (
    <div className="bg-[#FDFDFD] min-h-full text-gray-800" id="entities-full-layout">
      
      {/* Upper header */}
      <section className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] py-16 px-6 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em]">Organes de Souveraineté</span>
          <h2 className="font-heading text-3xl md:text-5xl uppercase tracking-wider text-white mt-2">Détail des 8 Entités</h2>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
          <p className="text-gray-300 text-xs md:text-sm max-w-xl mx-auto mt-3 font-sans">
            Explorez les huit piliers à vocation internationale de la fondation et testez en direct nos simulateurs opérationnels.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left navigation column (the 8 entity tabs) */}
          <div className="lg:col-span-4 space-y-2">
            <span className="text-gray-400 font-mono text-[10px] uppercase block tracking-widest pl-2 mb-2 font-bold">Sélectionner l’Organe</span>
            {entities.sort((a, b) => a.sortOrder - b.sortOrder).map((entity) => {
              const isActive = activeTab === entity.slug;
              const isEditMode = editingSlug === entity.slug;
              return (
                <button
                  key={entity.id}
                  onClick={() => {
                    setActiveTab(entity.slug);
                    // reset sub-simulator triggers
                    setMbdResult(null);
                    setHdaResult(null);
                    setScuResult(null);
                    setGuEligible(null);
                    setMccCard(null);
                    setSodResult(null);
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-300 flex items-center justify-between focus:outline-none cursor-pointer group ${
                    isActive 
                      ? 'bg-[#0D2B45] text-white border-[#C9A84C] shadow-lg scale-[1.01]' 
                      : 'bg-white text-[#0D2B45] border-gray-100 hover:border-[#C9A84C]/45 hover:bg-slate-50'
                  }`}
                  id={`tab-trigger-entity-${entity.slug}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded flex items-center justify-center font-heading font-bold text-xs uppercase tracking-wider ${
                      isActive ? 'bg-[#C9A84C] text-[#0D2B45]' : 'bg-[#0D2B45] text-[#C9A84C]'
                    }`}>
                      {entity.acronym}
                    </div>
                    <div>
                      <h4 className="font-heading text-xs font-semibold uppercase tracking-wider leading-tight group-hover:text-[#C9A84C] transition-colors">{entity.name}</h4>
                      {isEditMode && <span className="text-[#C9A84C] font-mono text-[8px] uppercase tracking-wider">EN ÉDITION</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {isEditMode && <span className="w-2 h-2 rounded-full bg-[#C9A84C] animate-pulse" />}
                    <ChevronRight className={`w-4 h-4 transition-transform ${isActive ? 'text-[#C9A84C]' : 'text-gray-300 group-hover:translate-x-1'}`} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right details column + Simulator panels */}
          <div className="lg:col-span-8 space-y-8">
            {entities.sort((a, b) => a.sortOrder - b.sortOrder).map((entity) => {
              if (entity.slug !== activeTab) return null;
              return (
                <div key={entity.id} className="space-y-8 animate-in fade-in duration-300" id={`entity-profile-${entity.slug}`}>
                   
                  {/* Agency profile basic block */}
                  <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
                    <div className="flex items-center gap-4 border-b border-gray-100 pb-5 mb-5">
                      <div className="w-14 h-14 bg-[#0D2B45] text-[#C9A84C] rounded-xl flex items-center justify-center p-3.5 shadow-md">
                        <span className="text-2xl font-bold font-heading">{entity.acronym}</span>
                      </div>
                      <div className="flex-1">
                        <span className="text-[#C9A84C] font-mono text-[10px] uppercase font-bold tracking-widest">{entity.acronym} — Siège Régional d’Abidjan</span>
                        <h3 className="font-heading text-xl md:text-2xl text-[#0D2B45] uppercase tracking-wide font-semibold">{entity.name}</h3>
                      </div>
                      {isDiplomat && editingSlug !== entity.slug && (
                        <button
                          onClick={() => startEditing(entity.slug)}
                          className="px-4 py-2 bg-[#0D2B45] text-[#C9A84C] rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#1A4A6B] transition-all cursor-pointer shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Modifier</span>
                        </button>
                      )}
                    </div>

                    {editingSlug === entity.slug ? (
                      /* INLINE EDIT FORM */
                      <EntityEditor
                        entity={editForm as DiplomaticEntity}
                        onSave={(updates) => {
                          Object.keys(updates).forEach(key => {
                            handleFieldChange(key as keyof DiplomaticEntity, updates[key as keyof DiplomaticEntity]);
                          });
                          saveEntity(entity.slug, profile?.name || 'Administration Centrale');
                        }}
                        onCancel={() => { cancelEditing(); }}
                        onAddActivity={(act) => addActivity(entity.slug, act)}
                        onDeleteActivity={(idx) => deleteActivity(entity.slug, idx)}
                        onAddAchievement={(ach) => addAchievement(entity.slug, ach)}
                        onDeleteAchievement={(idx) => deleteAchievement(entity.slug, idx)}
                      />
                    ) : (
                      <>
                        <p className="text-gray-600 text-sm leading-relaxed mb-6 font-sans">
                          {entity.details}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-gray-100 text-xs">
                          <div>
                            <span className="block font-heading text-[#0D2B45] text-xs font-semibold uppercase tracking-wide mb-3">Activités de Souveraineté</span>
                            <ul className="space-y-2.5 font-sans text-gray-500">
                              {entity.activities.map((act, i) => (
                                <li key={i} className="flex gap-2 items-start">
                                  <span className="text-[#C9A84C] text-[10px] mt-0.5">★</span>
                                  <span>{act}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <span className="block font-heading text-[#0D2B45] text-xs font-semibold uppercase tracking-wide mb-3">Réalisations Clés Récentes</span>
                            <ul className="space-y-2.5 font-sans text-gray-500">
                              {entity.achievements.map((ach, i) => (
                                <li key={i} className="flex gap-2 items-start bg-slate-50 p-2 rounded">
                                  <span className="text-emerald-500 text-xs font-bold font-mono">✔</span>
                                  <span className="font-medium text-[#0D2B45]/90">{ach}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* SUB-SIMULATORS BLOCK */}
                  {editingSlug !== entity.slug && (
                   <>
                  {/* MBD AGRICULTURAL CREDIT SIMULATOR */}
                  {entity.id === 'mbd' && (
                    <div className="bg-[#0D2B45] text-white p-6 md:p-8 rounded-2xl border border-[#C9A84C]/30 shadow-2xl">
                      <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#C9A84C] font-bold uppercase">
                        <Calculator className="w-4 h-4 text-[#C9A84C]" />
                        <span>Marine Bank of Development (MBD) — Guichet Crédit Agricole</span>
                      </div>
                      <h4 className="font-heading text-lg text-white uppercase tracking-wider mb-5">Simulateur de Microcrédit Solidaire</h4>

                      <form onSubmit={handleCalculateMBD} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end mb-6">
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Culture agricole</label>
                          <select 
                            value={mbdCrop}
                            onChange={(e) => setMbdCrop(e.target.value)}
                            className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none"
                          >
                            <option value="maraichage">Élevage maraîcher (Tomate, Piment)</option>
                            <option value="manioc">Transformation de manioc</option>
                            <option value="noix-cajou">Noix de cajou de brousse</option>
                            <option value="cacao">Agro-écologie Cacao éthique</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Montant requis ({mbdAmount} EUR)</label>
                          <input 
                            type="range" 
                            min="100" 
                            max="1000" 
                            step="50"
                            value={mbdAmount}
                            onChange={(e) => setMbdAmount(Number(e.target.value))}
                            className="w-full h-1 bg-[#1A4A6B] rounded-lg appearance-none cursor-pointer accent-[#C9A84C]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-[#E8D5A3] mb-1.5 font-semibold">Coopérative affiliée (Ex: Bouaké Maraîchères)</label>
                          <input 
                            type="text" 
                            placeholder="Entrez le groupement"
                            value={mbdCoop}
                            onChange={(e) => setMbdCoop(e.target.value)}
                            className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none placeholder-gray-400"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <button
                            type="submit"
                            className="w-full py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] rounded font-heading text-xs uppercase font-bold tracking-widest cursor-pointer hover:shadow-lg transition-transform"
                          >
                            Calculer l’Échéance de Remboursement MBD (Taux 0%)
                          </button>
                        </div>
                      </form>

                      {mbdResult && (
                        <div className="bg-[#1A4A6B]/50 p-5 rounded-xl border border-[#C9A84C]/35 text-xs space-y-3.5">
                          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                            <span className="font-heading font-medium text-white uppercase">Crédit Élastique MBD Pré-approuvé</span>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[10px] uppercase font-bold">Taux d'intérêt de 0%</span>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 font-mono">
                            <div>
                              <span className="block text-[10px] text-gray-400 uppercase">Capital prêté</span>
                              <span className="text-white font-bold">{mbdResult.amount} EUR</span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-gray-400 uppercase">Différé de grâce</span>
                              <span className="text-[#C9A84C] font-bold">{mbdResult.defermentWeeks} semaines (1 mois)</span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-gray-400 uppercase">Rapprochement hebdomadaire</span>
                              <span className="text-white font-bold">{mbdResult.installment} EUR / sem</span>
                            </div>
                          </div>

                          <p className="text-[10px] text-gray-300 leading-relaxed pt-2 border-t border-white/5">
                            * Ce crédit de secours n'exige aucune garantie immobilière. Le cautionnement se fait sur l'honneur et par signature solidaire de l'équipe active de la coopérative <strong>{mbdResult.coop}</strong>.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* HDA CLINIC caravane scheduler */}
                  {entity.id === 'hda' && (
                    <div className="bg-[#0D2B45] text-white p-6 md:p-8 rounded-2xl border border-[#C9A84C]/30 shadow-2xl">
                      <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#C9A84C] font-bold uppercase">
                        <HeartPulse className="w-4 h-4 text-[#C9A84C]" />
                        <span>Health Development Agency (HDA) — Gestion Sanitaire mobile</span>
                      </div>
                      <h4 className="font-heading text-lg text-white uppercase tracking-wider mb-5">Planification des caravanes mobiles gratuites</h4>

                      <div className="flex flex-col sm:flex-row gap-3 items-end mb-6">
                        <div className="flex-grow">
                          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold font-mono">Sélectionner votre Sous-Préfecture d'Afrique</label>
                          <select 
                            value={hdaPrefecture}
                            onChange={(e) => setHdaPrefecture(e.target.value)}
                            className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded py-2.5 px-3 text-xs outline-none"
                          >
                            <option value="douake">Bouaké (Axe Nord / Dar-Es-Salam)</option>
                            <option value="gagnoa">Gagnoa (Axe Logouata / Maraîchères)</option>
                            <option value="korhogo">Korhogo (Axe Sinématiali / Coton)</option>
                            <option value="daloa">Daloa (Axe Gbébouo / Cacao)</option>
                          </select>
                        </div>
                        <button
                          onClick={handleSearchHDA}
                          className="px-6 py-2.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-heading font-bold text-xs uppercase tracking-widest rounded h-10 transition-transform active:scale-95 cursor-pointer"
                        >
                          Rechercher Caravane
                        </button>
                      </div>

                      {hdaResult && (
                        <div className="bg-[#1A4A6B]/50 p-5 rounded-xl border border-[#C9A84C]/35 text-xs space-y-3.5">
                          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                            <span className="font-heading font-medium text-white uppercase">Rapport de passage médical programmé</span>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[10px] uppercase font-bold">100% Gratuit</span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono">
                            <div>
                              <span className="block text-[10px] text-gray-400 uppercase">Prochaine Date de Passage</span>
                              <span className="text-white font-bold">{hdaResult.date}</span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-gray-400 uppercase">Localité Cible Principale</span>
                              <span className="text-[#C9A84C] font-bold">{hdaResult.target}</span>
                            </div>
                            <div className="md:col-span-2">
                              <span className="block text-[10px] text-gray-400 uppercase">Équipe Médicale en Charge</span>
                              <span className="text-white">{hdaResult.doctors}</span>
                            </div>
                            <div className="md:col-span-2">
                              <span className="block text-[10px] text-gray-400 uppercase">Prestations de secours et vaccins assurés</span>
                              <span className="text-[#E8D5A3] font-bold">{hdaResult.vaccines}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SCU COURSES ADMISSION FORM */}
                  {entity.id === 'seacampus' && (
                    <div className="bg-[#0D2B45] text-white p-6 md:p-8 rounded-2xl border border-[#C9A84C]/30 shadow-2xl">
                      <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#C9A84C] font-bold uppercase">
                        <Waves className="w-4 h-4 text-[#C9A84C]" />
                        <span>Sea Campus Universal (SCU) — Inscription aux certificats techniques</span>
                      </div>
                      <h4 className="font-heading text-lg text-white uppercase tracking-wider mb-5">Demande d'Admission en Cursus Océanique</h4>

                      <form onSubmit={handleRegisterSCU} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end mb-6">
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Certificat Spécialisé désiré</label>
                          <select 
                            value={scuCourse}
                            onChange={(e) => setScuCourse(e.target.value)}
                            className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none"
                          >
                            <option value="hydrolienne">Technicien Hydrolienne (Waterotor WT)</option>
                            <option value="marine-ecology">Gestion de l'Érosion Cotière</option>
                            <option value="pisciculture">Aquaculture Intégrée et Pêche Durable</option>
                          </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-[10px] font-mono uppercase text-[#E8D5A3] mb-1.5 font-semibold">Nom complet du candidat / de l'étudiant</label>
                          <div className="flex gap-2">
                            <input 
                              type="text" 
                              placeholder="Entrez vos prénoms et nom"
                              required
                              value={scuName}
                              onChange={(e) => setScuName(e.target.value)}
                              className="flex-grow bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none placeholder-gray-400"
                            />
                            <button
                              type="submit"
                              className="px-6 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded font-heading text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                            >
                              Postuler
                            </button>
                          </div>
                        </div>
                      </form>

                      {scuResult && (
                        <div className="bg-[#1A4A6B]/50 p-5 rounded-xl border border-emerald-500/30 text-xs space-y-3.5">
                          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                            <span className="font-heading font-medium text-emerald-400 uppercase">Saisie d’inscription acceptée à Abidjan</span>
                            <span className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[10px] uppercase font-bold">{scuResult.code}</span>
                          </div>
                          
                          <div className="font-mono space-y-2">
                            <p><strong className="text-white">Candidat officiel</strong> : {scuResult.name}</p>
                            <p><strong className="text-white">Cursus d'excellence</strong> : Certificat de {scuResult.course === 'hydrolienne' ? "Maintenance des Hydroliennes et Énergies Portuaires" : scuResult.course === 'marine-ecology' ? "Gouvernance contre l'Érosion Marine du Littoral" : "Halieutique & Aquaculture durable d'Abidjan"}</p>
                            <p><strong className="text-white">Rentrée des Cursus</strong> : {scuResult.academicDate}</p>
                            <p className="text-gray-400 text-[10px] italic pt-2 border-t border-white/5">
                              * Une convocation d'entretien a été émise et archivée. Plus de détails seront délivrés sous 48 heures ouvrables par la direction à Abidjan Cocody.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* GLOBAL UNIVERSITY SCHOLARSHIP CHECKER */}
                  {entity.id === 'globaluniversity' && (
                    <div className="bg-[#0D2B45] text-white p-6 md:p-8 rounded-2xl border border-[#C9A84C]/30 shadow-2xl">
                      <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#C9A84C] font-bold uppercase">
                        <GraduationCap className="w-4 h-4 text-[#C9A84C]" />
                        <span>Global University Abidjan — Bourses d'études de secours</span>
                      </div>
                      <h4 className="font-heading text-lg text-white uppercase tracking-wider mb-5">Admissibilité et Appui Financier Académique</h4>

                      <form onSubmit={handleCheckGUEligibility} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Filière d'excellence Master II</label>
                            <select 
                              value={guDegrees}
                              onChange={(e) => setGuDegrees(e.target.value)}
                              className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none"
                            >
                              <option value="master-projects">Master II en Management de Projets ODD d’Afrique</option>
                              <option value="master-microfinance">Master Professionnel en Microfinance et Finance Solidaire</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Dossier universitaire (Moyenne visée)</label>
                            <select className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none">
                              <option>Mention Bien ou Très Bien (&gt;14/20)</option>
                              <option>Mention Assez Bien (&gt;12/20)</option>
                            </select>
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded font-heading text-xs font-bold uppercase tracking-widest cursor-pointer transition-transform"
                        >
                          Vérifier mon Éligibilité de Secours Financement
                        </button>
                      </form>

                      {guEligible && (
                        <div className="bg-[#1A4A6B]/50 p-5 rounded-xl border border-[#C9A84C]/35 text-xs space-y-3 mt-4">
                          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                            <span className="font-heading font-medium text-white uppercase">Dossier Pré-Approuvé d’excellence académique</span>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[10px] uppercase font-bold">{guEligible.code}</span>
                          </div>
                          
                          <div className="font-mono space-y-1.5">
                            <p><strong className="text-white">Matière affectée</strong> : {guEligible.major}</p>
                            <p><strong className="text-[#C9A84C]">Bourse allouée</strong> : {guEligible.scholarship}</p>
                            <p><strong className="text-white">Audience d’évaluation</strong> : {guEligible.interviewDate}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* MCC ACTIVITY MEMBER CARD GENERATOR */}
                  {entity.id === 'mcc' && (
                    <div className="bg-[#0D2B45] text-white p-6 md:p-8 rounded-2xl border border-[#C9A84C]/30 shadow-2xl">
                      <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#C9A84C] font-bold uppercase">
                        <Sparkles className="w-4 h-4 text-[#C9A84C]" />
                        <span>Marine Children Club (MCC) — Carte Jeunes Ocean Explorers</span>
                      </div>
                      <h4 className="font-heading text-lg text-white uppercase tracking-wider mb-5">Générateur de Carte Membre Enfant</h4>

                      <form onSubmit={handleGenerateMCC} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end mb-6">
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Âge de l'enfant (Prévu 6-12 ans)</label>
                          <input 
                            type="number" 
                            min="5" 
                            max="14"
                            value={mccAge}
                            onChange={(e) => setMccAge(Number(e.target.value))}
                            className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-[10px] font-mono uppercase text-[#E8D5A3] mb-1.5 font-semibold">Nom complet de l'enfant</label>
                          <div className="flex gap-2">
                            <input 
                              type="text" 
                              placeholder="Entrez son prénom et nom"
                              required
                              value={mccName}
                              onChange={(e) => setMccName(e.target.value)}
                              className="flex-grow bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none placeholder-gray-400"
                            />
                            <button
                              type="submit"
                              className="px-6 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded font-heading text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                            >
                              Générer Carte
                            </button>
                          </div>
                        </div>
                      </form>

                      {mccCard && (
                        <div className="bg-gradient-to-tr from-[#1A4A6B] to-[#0D2B45] p-6 rounded-2xl border-2 border-dashed border-[#C9A84C] text-xs relative max-w-sm mx-auto overflow-hidden">
                          {/* Logo badge Cachet Officiel */}
                          <div className="absolute top-2 right-2 flex flex-col items-center">
                            <div className="w-12 h-12 rounded-full border border-dashed border-[#C9A84C] bg-[#0D2B45] flex items-center justify-center p-1 shadow-inner relative group animate-in fade-in" title="Cachet Officiel Marinef">
                              <img 
                                src="/logo-title-white%20Afrca.png" 
                                alt="Cachet d'Authentification Marinef — Marine Foundation Africa" 
                                className="w-full h-full object-contain" 
                                referrerPolicy="no-referrer" 
                                onError={(e) => {
                                  const img = e.target as HTMLImageElement;
                                  if (img.src.includes('/logo-title-white%20Afrca.png')) {
                                    img.src = "/logo-title-white Afrca.png";
                                  } else if (img.src.includes('/logo-title-white Afrca.png')) {
                                    img.src = "/input_file_5.png";
                                  } else if (img.src.includes('/input_file_5.png')) {
                                    img.src = "/input_file_4.png";
                                  }
                                }}
                              />
                              <div className="absolute inset-0 rounded-full border border-[#C9A84C]/45 animate-ping opacity-15"></div>
                            </div>
                            <span className="text-[6px] font-mono text-[#C9A84C] font-bold uppercase tracking-wider mt-0.5">CACHET MARINEF</span>
                          </div>

                          <div className="flex items-center gap-2 text-[9px] font-mono text-[#C9A84C] uppercase font-bold tracking-widest border-b border-white/10 pb-2 mb-3">
                            <span>Ocean Explorer Kid Card</span>
                          </div>

                          <div className="space-y-1.5 font-mono">
                            <p><span className="text-gray-400 block text-[9px] uppercase">ID Membre de confiance</span> <strong className="text-[#C9A84C] text-base font-bold">{mccCard.id}</strong></p>
                            <p><span className="text-gray-400 block text-[9px] uppercase">Nom complet</span> <strong className="text-white uppercase">{mccCard.name}</strong></p>
                            <p><span className="text-gray-400 block text-[9px] uppercase">Âge d’éveil</span> <strong className="text-white">{mccCard.age} ans</strong></p>
                            <p><span className="text-gray-400 block text-[9px] uppercase">Rattachement</span> <strong className="text-white">{mccCard.branch}</strong></p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-white/10 bg-[#0d2134]/30 p-2 text-center rounded text-[8px] text-emerald-400 uppercase font-mono font-bold">
                            ✔ {mccCard.kitStatus}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* CPC AUDIO REEL INTAKE PLAYER */}
                  {entity.id === 'cpc' && (
                    <div className="bg-[#0D2B45] text-white p-6 md:p-8 rounded-2xl border border-[#C9A84C]/30 shadow-2xl">
                      <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#C9A84C] font-bold uppercase">
                        <Film className="w-4 h-4 text-[#C9A84C]" />
                        <span>Centre de Production Cinématographique (CPC) — Documentaires d’Impact</span>
                      </div>
                      <h4 className="font-heading text-lg text-white uppercase tracking-wider mb-5">Portfolio Vidéo & Récits de Pêcheurs</h4>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <button 
                          onClick={() => setCpcVideo('awa')}
                          className={`p-3 text-left rounded-lg border text-xs font-mono font-bold transition-all ${
                            cpcVideo === 'awa' ? 'bg-[#1A4A6B] border-[#C9A84C] text-white' : 'bg-[#0d2134]/40 border-white/5 text-gray-400'
                          }`}
                        >
                          🎬 "Awa : Souveraine de l’Or Vert" <br />
                          <span className="text-[10px] font-normal text-gray-500 font-sans">Souveraineté Foncière (Daloa) — 8 min</span>
                        </button>
                        <button 
                          onClick={() => setCpcVideo('sel')}
                          className={`p-3 text-left rounded-lg border text-xs font-mono font-bold transition-all ${
                            cpcVideo === 'sel' ? 'bg-[#1A4A6B] border-[#C9A84C] text-white' : 'bg-[#0d2134]/40 border-white/5 text-gray-400'
                          }`}
                        >
                          🎬 "Le Sel d’Abidjan" <br />
                          <span className="text-[10px] font-normal text-gray-500 font-sans">Protection Cotière (SCU) — 12 min</span>
                        </button>
                        <button 
                          onClick={() => setCpcVideo('como')}
                          className={`p-3 text-left rounded-lg border text-xs font-mono font-bold transition-all ${
                            cpcVideo === 'como' ? 'bg-[#1A4A6B] border-[#C9A84C] text-white' : 'bg-[#0d2134]/40 border-white/5 text-gray-400'
                          }`}
                        >
                          🎬 "L’Eau Vive de la Comoé" <br />
                          <span className="text-[10px] font-normal text-gray-500 font-sans">Hydroliennes villageoises (WT) — 15 min</span>
                        </button>
                      </div>

                      <div className="bg-[#0b1d2e] p-6 rounded-xl border border-white/10 flex flex-col justify-between min-h-[180px]">
                        <div>
                          <div className="flex gap-2 items-center text-[#C9A84C] text-[10px] font-mono uppercase font-bold mb-3 border-b border-white/5 pb-2">
                            <span>Transcription & Synopsis de Récit de reportage</span>
                          </div>

                          {cpcVideo === 'awa' && (
                            <p className="font-serif italic text-xs leading-relaxed text-gray-300">
                              « Au nord de Korhogo, Awa mène un groupe de cinquante productrices de manioc. Ce documentaire retrace comment l'intervention des conseillers juridiques de la fondation a permis l’obtention de l’attestation de délimitation foncière rurale légale, mettant fin aux tracasseries coutumières. C'est une histoire de souveraineté et d'amour pour le terroir africain. »
                            </p>
                          )}

                          {cpcVideo === 'sel' && (
                            <p className="font-serif italic text-xs leading-relaxed text-gray-300">
                              « Face à l'érosion du sable côtier sur l’axe Grand-Bassam Abidjan, les étudiants ingénieurs de la Sea Campus Universal posent des enrochements de protection et reboisent la mangrove de Cocody. Retrouvez les images des travaux conduits par les étudiants sous mandat de l’OMI. »
                            </p>
                          )}

                          {cpcVideo === 'como' && (
                            <p className="font-serif italic text-xs leading-relaxed text-gray-300">
                              « Documentaire exclusif montrant le raccordement électrique propre d'un premier dispensaire rattaché à la Comoé. Les turbines hydro-cinétiques Waterotor tirent l'énergie verte du flux lent de l'eau, illuminant les naissances la nuit et assurant la chaîne du froid médicale de la HDA. »
                            </p>
                          )}
                        </div>

                        <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center text-xs">
                          <span className="text-gray-500 font-mono">Format Haute Définition (HD 1080p)</span>
                          <button 
                            onClick={() => addToast('info', "Lecteur Multimédia", "La capsule vidéo HD sécurisée est chargée sur le dôme de diffusion d'Abidjan.")}
                            className="px-4 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] text-[10px] font-mono font-bold rounded uppercase flex items-center gap-1 cursor-pointer"
                          >
                            <span>Lancer extrait</span>
                            <Play className="w-3.5 h-3.5 fill-current" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SOD SUPPORT SCREENING WIZARD */}
                  {entity.id === 'sod' && (
                    <div className="bg-[#0D2B45] text-white p-6 md:p-8 rounded-2xl border border-[#C9A84C]/30 shadow-2xl">
                      <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#C9A84C] font-bold uppercase">
                        <Smile className="w-4 h-4 text-[#C9A84C]" />
                        <span>Sea of Dreams (SOD) — Plateforme d'écoute mères et familles</span>
                      </div>
                      <h4 className="font-heading text-lg text-white uppercase tracking-wider mb-5">Formulaire d’évaluation et d'orientation d’urgence</h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-xs font-sans">
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Êtes-vous une mère isolée avec enfant à charge ?</label>
                          <select 
                            value={sodIsIsolated}
                            onChange={(e) => setSodIsIsolated(e.target.value)}
                            className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none"
                          >
                            <option value="yes">Oui, mère seule avec enfant(s)</option>
                            <option value="no">Non, famille ou tuteur légal</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Zone d'habitation (Abidjan)</label>
                          <select 
                            value={sodAreaLocal}
                            onChange={(e) => setSodAreaLocal(e.target.value)}
                            className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none"
                          >
                            <option value="cocody">Cocody / Riviera / Anono</option>
                            <option value="yopougon">Yopougon / Abobo / Adjamé</option>
                            <option value="bassam">Grand-Bassam / Littoral Sud</option>
                          </select>
                        </div>
                      </div>

                      <button
                        onClick={handleSODSubmit}
                        className="w-full py-2.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] rounded font-heading text-xs font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Soumettre mon Évaluation Confidentielle
                      </button>

                      {sodResult && (
                        <div className="bg-[#1A4A6B]/50 p-5 rounded-xl border border-[#C9A84C]/35 text-xs space-y-3 mt-4">
                          <div className="flex gap-2 items-center text-sm border-b border-white/5 pb-2 text-[#E8D5A3] font-heading uppercase">
                            <FileCheck className="w-4 h-4 text-[#C9A84C]" />
                            <span>Conseil d’orientation immédiat</span>
                          </div>
                          
                          <p className="font-sans leading-relaxed text-gray-300">
                            <strong>Préconisation d'aide</strong> : {sodResult.advice}
                          </p>
                          <p className="font-sans leading-relaxed text-gray-300">
                            <strong>Adresse de ralliement</strong> : <span className="text-white font-semibold">{sodResult.center}</span>
                          </p>
                          <p className="font-mono text-[10px] text-[#C9A84C]">
                            ☎ Téléphone du standard social : {sodResult.contactPhone}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* WATEROTOR HIGHLIGHT TURBINE CALCULATOR */}
                  {entity.id === 'waterotor' && (
                    <div className="bg-[#0D2B45] text-white p-6 md:p-8 rounded-2xl border border-[#C9A84C]/30 shadow-2xl">
                      <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#C9A84C] font-bold uppercase">
                        <Zap className="w-4 h-4 text-[#C9A84C]" />
                        <span>Technologie Waterotor (WT) — Économie Renouvelable de Fluviaux</span>
                      </div>
                      <h4 className="font-heading text-lg text-white uppercase tracking-wider mb-5">Simulateur d'Énergie Cinétique de Fleuve</h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Nombre de Turbines installées (Actuel {wtTurbines})</label>
                          <input 
                            type="range" 
                            min="1" 
                            max="10" 
                            step="1"
                            value={wtTurbines}
                            onChange={(e) => setWtTurbines(Number(e.target.value))}
                            className="w-full h-1 bg-[#1A4A6B] rounded-lg appearance-none cursor-pointer accent-[#C9A84C]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Vitesse minimale du courant fluvial ({wtSpeed} m/s)</label>
                          <input 
                            type="range" 
                            min="0.5" 
                            max="2.5" 
                            step="0.1"
                            value={wtSpeed}
                            onChange={(e) => setWtSpeed(Number(e.target.value))}
                            className="w-full h-1 bg-[#1A4A6B] rounded-lg appearance-none cursor-pointer accent-[#C9A84C]"
                          />
                        </div>
                      </div>

                      <div className="bg-[#1A4A6B]/50 p-6 rounded-2xl border border-[#C9A84C]/25 text-xs text-center space-y-4">
                        <span className="text-gray-400 font-mono text-[10px] uppercase tracking-wider block">Indicateurs de production cinétique cumulés</span>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-[#0d2134]/60 p-4 rounded-xl border border-white/5">
                            <span className="text-4xl font-bold font-mono text-[#C9A84C] block">{wtPower} <span className="text-lg">kW</span></span>
                            <span className="text-gray-400 font-mono text-[9px] uppercase tracking-wider mt-1 block">Puissance constante continue</span>
                          </div>
                          <div className="bg-[#0d2134]/60 p-4 rounded-xl border border-white/5">
                            <span className="text-4xl font-bold font-mono text-white block">~ {wtHouses}</span>
                            <span className="text-gray-400 font-mono text-[9px] uppercase tracking-wider mt-1 block">Foyers ruraux alimentés d’Afrique</span>
                          </div>
                        </div>

                        <p className="text-[10px] text-gray-400 italic text-left pt-2 border-t border-white/5 leading-normal">
                          * Contrairement aux barrages industriels lourds, les hydroliennes à basse vitesse Waterotor exploitent la force cinétique constante du Comoé ou Bandama 24h/24 sans nécessiter de chutes d’eau, protégeant ainsi l'écosystème halieutique ancestral.
                        </p>
                      </div>
                    </div>
                  )}
                </>)}
                </div>
              );
            })}
          </div>

        </div>
      </div>

    </div>
  );
}
