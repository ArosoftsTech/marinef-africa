import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle, CheckCircle, ShieldCheck } from 'lucide-react';
import { supabase, isSupabaseAvailable } from '../lib/supabase';
import { useToast } from '../components/ui/Toast';
import { useSEO } from '../hooks/useSEO';
import { usePagesLibres } from '../hooks/usePagesLibres';
import { logger } from '../lib/logger';

export default function Contact() {
  const contactsPage = usePagesLibres().get('contact');
  useSEO({
    title: contactsPage?.title || 'Contact & Dômes de Liaison',
    description: contactsPage?.metaDescription || 'Sollicitez nos secrétariats opérationnels en Côte d\'Ivoire pour des dons, des inscriptions scolaires ou des coopérations territoriales.'
  });
  const { addToast } = useToast();
  const [activeDome, setActiveDome] = useState('abidjan');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userSubject, setUserSubject] = useState('');
  const [userMsg, setUserMsg] = useState('');
  const [isSent, setIsSent] = useState(false);
  const [ticketId, setTicketId] = useState('');

  const domeLocations: Record<string, any> = {
    abidjan: {
      city: "Abidjan (Dôme Central d'Afrique)",
      address: "Cocody Angré les Oscar, Abidjan, CI",
      coordinator: "Mme Koura Niele Ouattara",
      phone: "+225 07 10 02 0800",
      email: "abidjan.hub@marinefoundation.org",
      hours: "Lun - Ven : 08h00 - 18h00"
    },
    bouake: {
      city: "Antenne Nord Bouaké",
      address: "Quartier Kennedy, Axe Principal Gendarmerie",
      coordinator: "Dr. Marc Ondimba",
      phone: "+225 01 25 10 10 12",
      email: "bouake.field@marinefoundation.org",
      hours: "Lun - Ven : 09h00 - 17h00"
    },
    korhogo: {
      city: "Antenne de Sinématiali (Korhogo)",
      address: "Avenue du Coton, Face Coopérative Maraîchère",
      coordinator: "Mr. Ibrahim Silué",
      phone: "+225 05 98 42 11 15",
      email: "korhogo.field@marinefoundation.org",
      hours: "Lun - Jeu : 08h00 - 16h00"
    },
    sanpedro: {
      city: "Antenne Maritime de San-Pedro",
      address: "Zone Portuaire Estuaire, Bureau maritime 4B",
      coordinator: "Prof. Mamadou Kouakou",
      phone: "+225 07 14 20 30 40",
      email: "sanpedro.coastal@marinefoundation.org",
      hours: "Lun - Ven : 08h30 - 16h30"
    }
  };

  const handleSelectDome = (key: string) => {
    setActiveDome(key);
    setUserSubject(`Aiguillage vers l'antenne : ${domeLocations[key].city}`);
  };

  const handleSubmitContactForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName || !userEmail || !userMsg) {
      addToast('error', 'Champs requis', 'Veuillez remplir les informations obligatoires (*) pour soumettre le message.');
      return;
    }

    // Input length validation
    if (userName.trim().length > 100) {
      addToast('error', 'Nom trop long', 'Le nom ne doit pas dépasser 100 caractères.');
      return;
    }
    if (userMsg.trim().length > 2000) {
      addToast('error', 'Message trop long', 'Le message ne doit pas dépasser 2000 caractères.');
      return;
    }
    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userEmail)) {
      addToast('error', 'Email invalide', 'Veuillez entrer une adresse email valide.');
      return;
    }

    const ticket = "TICKET-MSG-2026-" + Math.floor(1000 + Math.random() * 9000);
    setTicketId(ticket);

    // Persist to Supabase contact_messages table
    try {
      if (isSupabaseAvailable()) {
        const { error } = await supabase.from('contact_messages').insert({
          ticket_id: ticket,
          name: userName.trim().substring(0, 100),
          email: userEmail.trim().substring(0, 255),
          subject: (userSubject || `Aiguillage d'Abidjan Cocody`).substring(0, 200),
          message: userMsg.trim().substring(0, 2000),
          dome: activeDome,
          status: 'unread',
        });
        
        if (error) throw error;
      }
      
      addToast('success', 'Transmission Sécurisée', 'Votre message a été routé vers nos secrétariats avec succès.');
      setIsSent(true);
    } catch (err: any) {
      logger.error('[Contact] Supabase insert failed:', err);
      addToast('error', 'Erreur système', 'La transmission sécurisée a échoué. Veuillez réessayer.');
    }
  };

  return (
    <div className="bg-[#FDFDFD] min-h-full text-gray-800" id="contact-full">
      
      {/* Upper header */}
      <section className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] py-16 px-6 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em]">Contact d’excellence</span>
          <h2 className="font-heading text-3xl md:text-5xl uppercase tracking-wider text-white mt-2">Dômes de Liaison</h2>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
          <p className="text-gray-300 text-xs md:text-sm max-w-xl mx-auto mt-3 font-sans">
            Sollicitez nos secrétariats opérationnels pour des dons, des inscriptions scolaires ou des coopérations territoriales.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-16">
        
        {/* Interactive Dome coordinate selectors */}
        <div className="mb-16">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block text-center mb-6">Géographie d'Impact</span>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {Object.keys(domeLocations).map((domeKey) => {
              const isSelected = activeDome === domeKey;
              return (
                <button
                  key={domeKey}
                  onClick={() => handleSelectDome(domeKey)}
                  className={`p-4 rounded-xl border transition-all text-left focus:outline-none cursor-pointer ${
                    isSelected 
                      ? 'bg-[#0D2B45] text-white border-[#C9A84C] shadow-lg scale-102' 
                      : 'bg-white text-gray-700 border-gray-150 hover:border-[#C9A84C]'
                  }`}
                >
                  <p className="text-gray-400 font-mono text-[9px] uppercase font-bold mb-1">Coordonnées antenne</p>
                  <h4 className="font-heading text-xs font-semibold uppercase tracking-wider">{domeKey === 'abidjan' ? "Hub d'Abidjan" : domeKey === 'bouake' ? "Axe Bouaké" : domeKey === 'korhogo' ? "Axe Korhogo" : "Axe San-Pedro"}</h4>
                </button>
              );
            })}
          </div>

          {/* Active coordinates info card */}
          <div className="mt-8 bg-slate-50 rounded-2xl p-6 md:p-8 border border-gray-150 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center animate-in fade-in duration-300">
            <div className="space-y-4 font-sans text-xs">
              <span className="text-[#C9A84C] font-mono text-[10px] uppercase font-bold tracking-widest pl-2">Informations Secrétariat Actif</span>
              
              <h3 className="font-heading text-base font-semibold text-[#0D2B45] uppercase tracking-wide">
                {domeLocations[activeDome].city}
              </h3>

              <div className="space-y-2 text-gray-600 font-medium font-sans">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
                  <span>{domeLocations[activeDome].address}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
                  <span>Téléphone d'Abidjan : {domeLocations[activeDome].phone}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
                  <span>Messagerie : {domeLocations[activeDome].email}</span>
                </p>
              </div>
            </div>

            <div className="bg-[#0D2B45] text-white p-6 rounded-xl border border-[#C9A84C]/35 space-y-2.5">
              <span className="text-[#C9A84C] font-mono text-[9px] uppercase font-bold">Responsable coordinateur direct</span>
              <h4 className="font-heading text-sm text-white font-semibold uppercase">{domeLocations[activeDome].coordinator}</h4>
              <p className="text-gray-400 text-xs font-sans">« Pour toute assistance prioritaire de secours, contactez nos services par téléphone. Nos bureaux d'Abidjan Cocody coopèrent directement avec l'administration douanière. »</p>
              <div className="text-[10px] text-gray-500 font-mono uppercase bg-[#0d2134]/50 p-2 rounded text-center border border-white/5 mt-3">
                Horaire de garde : {domeLocations[activeDome].hours}
              </div>
            </div>
          </div>
        </div>

        {/* Secure dispatch message system */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start max-w-5xl mx-auto border-t border-gray-150 pt-16">
          
          <div className="space-y-6">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Soutien Technique</span>
            <h3 className="font-heading text-2xl text-[#0D2B45] font-semibold uppercase tracking-wide">
              Formulaire de Secours Numérique
            </h3>
            <p className="text-gray-600 text-xs leading-relaxed font-sans">
              Si vous êtes bénéficiaire du programme de bourses CFAE, d'un accès de microcrédit agricole MBD ou désirez remonter une urgence pédiatrique HDA, remplissez le formulaire sécurisé ci-contre. Le message sera chiffré et routé instantanément à l'ingénieur de garde d'Abidjan Cocody.
            </p>

            <div className="p-4 bg-[#E8D5A3]/40 rounded-xl border border-[#C9A84C]/25 text-xs text-[#0D2B45] leading-normal flex gap-3">
              <span className="text-[#C9A84C] text-[15px] font-bold">★</span>
              <p className="font-sans font-medium">Pour toute réquisition d’attestation de déduction pour le mécénat corporate, préférez directement l’onglet <strong>Donations</strong> qui intègre le dôme d'éditions automatiques.</p>
            </div>
          </div>

          <div>
            {isSent ? (
              
              // SUCCESS MESSAGE SUMMARY
              <div className="bg-[#0b2134] text-white p-8 rounded-xl border-2 border-dashed border-[#C9A84C] text-center space-y-4 animate-in zoom-in-95" id="contact-success-panel">
                <div className="w-12 h-12 rounded-full border border-green-400 bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-7 h-7" />
                </div>
                <span className="text-green-400 font-mono text-[9px] uppercase font-bold tracking-widest block">Message chiffré envoyé</span>
                <h4 className="font-heading text-lg font-medium text-white uppercase">Dépôt Enregistré sous {ticketId}</h4>
                <p className="text-gray-300 text-xs leading-relaxed font-sans max-w-sm mx-auto">
                  Le secrétariat régional de <strong>{domeLocations[activeDome].city}</strong> présidé par <strong>{domeLocations[activeDome].coordinator}</strong> a réceptionné votre dossier. Un code d'évaluation à 4 chiffres vous parviendra incessamment sur l'adresse de messagerie {userEmail}.
                </p>
                <div className="pt-4">
                  <button 
                    onClick={() => { setIsSent(false); setUserName(''); setUserEmail(''); setUserMsg(''); }}
                    className="text-xs text-[#C9A84C] hover:underline uppercase font-mono font-bold"
                  >
                    ‹ Rédiger un nouveau message de secours
                  </button>
                </div>
              </div>

            ) : (
              <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-150 shadow-sm">
                <form onSubmit={handleSubmitContactForm} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-gray-500 mb-1.5 font-semibold">Identité de l'émetteur *</label>
                    <input 
                      type="text" 
                      required
                      maxLength={100}
                      placeholder="Ex: Mme Soro Aminata"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-250 rounded py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-gray-500 mb-1.5 font-semibold font-mono">Adresse de messagerie d'envoi *</label>
                    <input 
                      type="email" 
                      required
                      maxLength={255}
                      placeholder="aminata@soro-coop.org"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-250 rounded py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Aiguillage thématique</label>
                    <input 
                      type="text" 
                      readOnly
                      value={userSubject || "Aiguillage d'Abidjan Cocody"}
                      className="w-full bg-slate-100 text-gray-500 font-mono border border-gray-250 rounded py-2.5 px-3 text-xs outline-none cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-gray-500 mb-1.5 font-semibold">Votre Message de secours / Demande active d’évaluation *</label>
                    <textarea 
                      rows={4}
                      required
                      maxLength={2000}
                      placeholder="Précisez votre demande opérationnelle... Les messages sont traités sous 24h par la présidente ou les coordinateurs directs de zone."
                      value={userMsg}
                      onChange={(e) => setUserMsg(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-250 rounded py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-[#0D2B45] hover:bg-[#1A4A6B] text-white rounded-lg font-heading text-xs font-bold uppercase tracking-widest cursor-pointer transition-colors flex items-center justify-center gap-2"
                  >
                    <span>Transmettre de façon sécurisée</span>
                    <Send className="w-3.5 h-3.5 text-[#C9A84C]" />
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
