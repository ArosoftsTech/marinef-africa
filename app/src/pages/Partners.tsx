import React, { useState, useEffect } from 'react';
import { Award, Briefcase, Landmark, Handshake, CheckCircle, FileCheck, PhoneCall, Mail } from 'lucide-react';
import { getPartners } from '../lib/db';
import { Partner } from '../types';
import { useToast } from '../components/ui/Toast';
import { logger } from '../lib/logger';

export default function Partners() {
  const { addToast } = useToast();
  const [partnerFilter, setPartnerFilter] = useState('all');
  
  // Partnership application state
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [partnershipType, setPartnershipType] = useState('financier');
  const [msg, setMsg] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [certCode, setCertCode] = useState('');

  const [partnersList, setPartnersList] = useState<Partner[]>(() => getPartners());

  useEffect(() => {
    const handleUpdate = () => {
      setPartnersList(getPartners());
    };
    window.addEventListener('mfg_data_changed', handleUpdate);
    return () => window.removeEventListener('mfg_data_changed', handleUpdate);
  }, []);

  const filteredPartners = partnersList.filter((p) => {
    if (partnerFilter === 'all') return true;
    return (p.type ?? '').toLowerCase() === partnerFilter.toLowerCase();
  });

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !contactName || !contactEmail) {
      addToast('error', "Champs obligatoires", "Veuillez renseigner tous les champs obligatoires (*) pour soumettre.");
      return;
    }
    
    // Save to pending queue in localStorage for the Admin to moderate
    try {
      const existingRaw = localStorage.getItem('mfg_pending_partners');
      const existing = existingRaw ? JSON.parse(existingRaw) : [
        { id: 101, company: "Société des Ciments d'Abidjan", contact: "M. Kouadio Jean", type: "Mécénat Logistique", date: "Aujourd'hui", msg: "Désir d'offrir 50 kits de réparation et pompes pneumatiques pour les vélos CFAE." },
        { id: 102, company: "Sénégal Océan Hub", contact: "Dre. Diagne Fatou", type: "Coopération Académique", date: "Hier", msg: "Proposition d'alliance sur l'érosion marine du littoral d'Abidjan." }
      ];

      const newInquiry = {
        id: Math.floor(Math.random() * 900000) + 100000,
        company: companyName,
        contact: contactName,
        type: partnershipType === 'institutionnel' ? 'Alliance Institutionnelle' : partnershipType === 'financier' ? 'Mécénat Financier' : partnershipType === 'technique' ? 'Soutien Technique' : 'Partenariat Média',
        date: "À l'instant",
        msg: msg || "Désireux d'étendre la civilisation de l'océan avec la fondation."
      };

      localStorage.setItem('mfg_pending_partners', JSON.stringify([newInquiry, ...existing]));
    } catch (err) {
      logger.error(err);
    }

    setIsSubmitted(true);
    setCertCode("MF-PARTNER-COOPERATION-" + Math.floor(10000 + Math.random() * 90000));
  };

  return (
    <div className="bg-[#FDFDFD] min-h-full" id="partners-portal">
      
      {/* Upper header */}
      <section className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] py-16 px-6 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em]">Alliance supranationale</span>
          <h2 className="font-heading text-3xl md:text-5xl uppercase tracking-wider text-white mt-2">Partenaires de Secours</h2>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
          <p className="text-gray-300 text-xs md:text-sm max-w-xl mx-auto mt-3 font-sans">
            Ils unissent leurs ressources et leur crédit politique aux côtés des équipes d'Abidjan Cocody.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-16">
        
        {/* Filters and Partner list */}
        <div className="space-y-12">
          
          <div className="text-center">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Nos Alliances Unifiées</span>
            <h3 className="font-heading text-xl md:text-2xl text-[#0D2B45] uppercase tracking-wide font-semibold mt-1">
              Institutions & Mécènes de Confiance
            </h3>

            {/* Category filter pills */}
            <div className="flex justify-center gap-2 mt-6">
              {[
                { id: 'all', title: 'Tous les Partenaires' },
                { id: 'Sponsor', title: 'Bailleurs Globaux' },
                { id: 'Mécène', title: 'Mécénat Privé' },
                { id: 'Institutionnel', title: 'Soutien Étatique' }
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => setPartnerFilter(btn.id)}
                  className={`px-3.5 py-1.5 rounded-lg font-mono text-[9px] uppercase font-bold tracking-wider border-2 transition-colors cursor-pointer ${
                    partnerFilter.toLowerCase() === btn.id.toLowerCase()
                      ? 'bg-[#0D2B45] text-[#C9A84C] border-[#0D2B45]'
                      : 'bg-transparent text-gray-500 border-gray-100 hover:border-[#C9A84C]'
                  }`}
                >
                  {btn.title}
                </button>
              ))}
            </div>
          </div>

          {/* Grid layout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {filteredPartners.map((partner) => {
              return (
                <div 
                  key={partner.id}
                  className="bg-slate-50/50 hover:bg-white rounded-xl p-6 border-2 border-transparent hover:border-[#C9A84C]/35 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center justify-between min-h-[180px]"
                >
                  <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center p-2 border border-gray-100 shadow">
                    <img 
                      src={partner.logo} 
                      alt={partner.name} 
                      className="max-h-full max-w-full object-contain filter grayscale hover:grayscale-0 transition-all duration-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  <div className="mt-4">
                    <h4 className="font-heading text-xs font-semibold uppercase tracking-wider text-[#0D2B45] mb-1">{partner.name}</h4>
                    <span className="px-2.5 py-0.5 rounded bg-[#E8D5A3]/40 text-[#0D2B45] font-mono text-[9px] uppercase font-bold tracking-wider">
                      {partner.type}
                    </span>
                  </div>

                  {partner.website && (
                    <a href={partner.website} target="_blank" rel="noopener noreferrer" className="text-[#C9A84C] hover:underline text-[10px] font-mono block mt-2">
                      {partner.website} ↗
                    </a>
                  )}
                </div>
              );
            })}
          </div>

        </div>

        {/* Interactive Application Form & Verification Badge */}
        <div className="mt-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start max-w-6xl mx-auto border-t border-gray-100 pt-16">
          
          <div className="lg:col-span-5 space-y-6">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Coopérations d’Avenir</span>
            <h3 className="font-heading text-2xl text-[#0D2B45] font-semibold uppercase tracking-wide leading-tight">
              Devenir Partenaire Officiel de la Fondation
            </h3>
            <p className="text-gray-600 text-xs leading-relaxed font-sans">
              La fondation Marine d’Afrique s'allie aux ministères, aux banques de secours et aux industries écologiques partageant notre chartre morale de souveraineté.
            </p>

            <div className="space-y-4 text-xs font-mono">
              <div className="flex items-start gap-2 text-[#0D2B45]">
                <CheckCircle className="w-4 h-4 text-[#C9A84C] shrink-0" />
                <span>Rapports d'impact trimestriels audités</span>
              </div>
              <div className="flex items-start gap-2 text-[#0D2B45]">
                <CheckCircle className="w-4 h-4 text-[#C9A84C] shrink-0" />
                <span>Accréditation de mécénat douanier fiscal</span>
              </div>
              <div className="flex items-start gap-2 text-[#0D2B45]">
                <CheckCircle className="w-4 h-4 text-[#C9A84C] shrink-0" />
                <span>Visibilité média dans les publications de l’OMI</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {isSubmitted ? (
              
              // ATTESTATION GENERATION DISPLAY
              <div className="bg-[#0b2134] text-white p-8 rounded-2xl border-2 border-[#C9A84C] shadow-2xl space-y-6 font-mono text-xs relative overflow-hidden animate-in zoom-in-95" id="partner-success-cert">
                
                {/* Visual frame borders decoration */}
                <div className="absolute top-2 left-2 right-2 bottom-2 border border-[#C9A84C]/25 pointer-events-none rounded-xl"></div>

                <div className="text-center space-y-1">
                  <div className="w-12 h-12 rounded-full border border-[#C9A84C] bg-white flex items-center justify-center mx-auto mb-2 text-[#0D2B45] shadow-lg">
                    <FileCheck className="w-7 h-7" />
                  </div>
                  <span className="text-[#C9A84C] font-bold text-sm uppercase tracking-widest pl-2">ATTESTATION D'INTENSION DE COOPÉRATION</span>
                  <p className="text-[9px] text-gray-500">Secrétariat d’Abidjan · Enregistrement officiel sous 48h</p>
                </div>

                <div className="space-y-3.5 border-y border-white/5 py-4 my-2 leading-relaxed">
                  <p><span className="text-gray-400 uppercase">Institution requérante</span> : <strong className="text-white uppercase">{companyName}</strong></p>
                  <p><span className="text-gray-400 uppercase">Mandataire référent</span> : <strong className="text-white uppercase">{contactName}</strong></p>
                  <p><span className="text-gray-400 uppercase">Type de synergie</span> : <strong className="text-[#C9A84C] uppercase">{partnershipType === 'financier' ? "Soutien Microfinance d'épargne" : partnershipType === 'logistique' ? "Donation de Matériel logistique de terrain" : "Coopération Académique & Océans"}</strong></p>
                  <p><span className="text-gray-400 uppercase">Code de Traçabilité</span> : <strong className="text-white font-bold">{certCode}</strong></p>
                </div>

                <p className="text-[10px] text-gray-400 italic leading-relaxed text-center">
                  * Un accréditeur de notre bureau de Cocody Côte d'ivoire a été notifié pour authentifier votre message et préparer la convention d'association. Merci pour votre éveil solidaire.
                </p>

                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => {
                      addToast('info', "Communication Email", `Une copie du préambule d'accord sera envoyée sur ${contactEmail}.`);
                    }}
                    className="w-full py-3 bg-[#C9A84C] text-[#0D2B45] hover:bg-[#E8D5A3] font-sans font-bold text-xs uppercase tracking-widest rounded transition-all cursor-pointer text-center"
                  >
                    Réceptionner préambule par email
                  </button>
                </div>
              </div>

            ) : (
              <div className="bg-white p-6 md:p-8 rounded-2xl border border-[#C9A84C]/25 shadow-sm">
                <div className="flex items-center gap-2 text-sm text-[#0D2B45] font-semibold uppercase font-heading border-b border-gray-100 pb-2 mb-6">
                  <Handshake className="w-5 h-5 text-[#C9A84C]" />
                  <span>Demande d'Entrée en Coopération</span>
                </div>

                <form onSubmit={handleSubmitInquiry} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-gray-500 mb-1.5 font-semibold">Nom de l’Organisation / Ministère *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Ex: Fondation Agro-Soudan"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-250 rounded py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-gray-500 mb-1.5 font-semibold">Nom complet du Représentant *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Ex: Dr. Moussa Kone"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-250 rounded py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-[#0d2b45] mb-1.5 font-semibold font-mono">Adresse de messagerie officielle *</label>
                      <input 
                        type="email" 
                        required
                        placeholder="m.kone@ministere-civ.org"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-250 rounded py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Type de synergie d'apport</label>
                      <select
                        value={partnershipType}
                        onChange={(e) => setPartnershipType(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-250 rounded py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]"
                      >
                        <option value="financier">Co-Financement / Dotations</option>
                        <option value="logistique">Apports Logistiques & Matériels</option>
                        <option value="académique">Bourses Académiques & Recherche</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Description succincte du projet de coopération</label>
                    <textarea 
                      rows={4}
                      placeholder="Indiquez comment votre organisme désire s’intégrer pour FEFA, CFAE, SCU-Technologie..."
                      value={msg}
                      onChange={(e) => setMsg(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-250 rounded py-3 px-3 text-xs outline-none focus:border-[#C9A84C]"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-[#0D2B45] hover:bg-[#1A4A6B] text-white rounded-lg font-heading text-xs font-bold uppercase tracking-widest cursor-pointer transition-colors"
                  >
                    Soumettre mon Intention de Coopération
                  </button>
                </form>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
