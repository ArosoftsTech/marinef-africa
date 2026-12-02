import React, { useState, useMemo } from 'react';
import { HelpCircle, Search, ChevronDown, ChevronUp, BookOpen, Cpu, ShieldCheck, Mail, ArrowRight, MessageSquare, Compass, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from '../components/ui/Toast';

interface FAQItem {
  id: string;
  category: 'education' | 'energy' | 'portal' | 'general';
  question: {
    FR: string;
    EN: string;
    PT: string;
  };
  answer: {
    FR: string;
    EN: string;
    PT: string;
  };
}

const FAQ_DATA: FAQItem[] = [
  {
    id: 'faq1',
    category: 'education',
    question: {
      FR: "Comment soumettre ma candidature pour le programme de Bourse d'Éducation d'Excellence ?",
      EN: "How do I submit my application for the Excellence Education Scholarship?",
      PT: "Como submeto a minha candidatura para o programa de Bolsas de Educação de Excelência?"
    },
    answer: {
      FR: "Les bourses d'excellence s'adressent aux élèves d'écoles côtières méritants. Vous pouvez postuler en accédant à l'onglet 'Portail' / 'Espace Bénéficiaires', puis en créant un profil de bénéficiaire. Vous devrez téléverser le bulletin scolaire de l'année écoulée et une pièce justificative de scolarité.",
      EN: "Our excellence scholarships are designed for deserving students in coastal communities. You can apply by navigating to the 'Portal' tab, registering a beneficiary account, and uploading your latest report card along with active proof of enrollment.",
      PT: "As nossas bolsas de excelência destinam-se a alunos meritórios de escolas costeiras. Pode candidatar-se acedendo ao separador 'Portal', criando um perfil de beneficiário e carregando o boletim escolar do último ano e um comprovativo de matrícula."
    }
  },
  {
    id: 'faq2',
    category: 'education',
    question: {
      FR: "Quels types de fournitures scolaires ou de bourses de subsistance sont prévus ?",
      EN: "What types of school supplies or living stipends are provided?",
      PT: "Que tipos de material escolar ou bolsas de subsistência são fornecidos?"
    },
    answer: {
      FR: "Le programme national de bourses CFAE dote les élèves d'un kit de fournitures scolaires complètes (manuels officiels, cahiers, trousses, uniformes d'école) et, pour ceux résidant à plus de 3 km de leur établissement, d'une bicyclette d'impact utilitaire pour contrer le décrochage lié à l'isolement géographique.",
      EN: "The national CFAE scholarship package supplies students with complete school kits (official textbooks, notebook packs, uniforms, pouches) and, for those living over 3 km from school, an impact bicycle to overcome geographical barriers to education.",
      PT: "O pacote de bolsas nacionais CFAE fornece aos alunos kits escolares completos (manuais oficiais, cadernos, uniformes, estojos) e, para os que residem a mais de 3 km da escola, uma bicicleta de impacto para superar barreiras geográficas na educação."
    }
  },
  {
    id: 'faq3',
    category: 'energy',
    question: {
      FR: "Qu'est-ce qu'une hydrolienne Waterotor et comment fonctionne-t-elle sur les littoraux ?",
      EN: "What is a Waterotor hydro-turbine and how does it operate on shorelines?",
      PT: "O que é uma hidroturbina Waterotor e como opera nas zonas costeiras?"
    },
    answer: {
      FR: "Les hydroliennes Waterotor de 20kW exploitent l'énergie cinétique douce et constante des fleuves côtiers et lagunes, sans nécessiter de chutes d'eau ni de barrages volumineux. C'est une technologie marine respectueuse des poissons et des écosystèmes côtiers sensibles, fournissant une énergie décentralisée de base constante.",
      EN: "The 20kW Waterotor units extract energy from gentle, slow-moving coastal and lagoon water currents, without requiring high-speed flows or building dams. It is a fish-friendly, marine-safe renewable device that delivers reliable, constant base-load decentralized power to rural areas.",
      PT: "As turbinas de fluxo livre Waterotor de 20kW extraem eletricidade a partir de correntes suaves e lentas em rios e lagoas costeiras, sem necessidade de barragens. Trata-se de uma tecnologia amiga dos ecossistemas aquáticos e segura para os peixes, gerando energia constante."
    }
  },
  {
    id: 'faq4',
    category: 'energy',
    question: {
      FR: "Qui bénéficie directement de l'énergie hydrolienne installée ?",
      EN: "Who directly benefits from the installed hydro-generator power?",
      PT: "Quem é diretamente beneficiado pela energia da hidroturbina instalada?"
    },
    answer: {
      FR: "En priorité, l'électricité produite est câblée pour alimenter nos Cliniques Mobiles de Secours Côtier HDA (pour la conservation frigorifique des sérums et des vaccins) ainsi que les infrastructures d'alimentation autonome en eau potable dans les villages de pêcheurs isolés.",
      EN: "First and foremost, the generated power feeds our HDA Coastal Mobile Rescue Clinics (securing the cold chain for temperature-sensitive drugs and vaccines) and autonomous solar-coupled desalination units to supply isolated fishing communities with clean drinking water.",
      PT: "Primeiramente, a eletricidade gerada alimenta as nossas Clínicas Móveis de Resgate Costeiro HDA (garantindo a cadeia de frio para armazenamento de vacinas) e as unidades de dessalinização para fornecer água potável a comunidades isoladas de pescadores."
    }
  },
  {
    id: 'faq5',
    category: 'portal',
    question: {
      FR: "Comment fonctionne la transparence financière en temps réel du portail ?",
      EN: "How does the real-time financial transparency on the portal work?",
      PT: "Como funciona a transparência financeira em tempo real do portal?"
    },
    answer: {
      FR: "Toutes les contributions et allocations financières sont enregistrées dans un registre partagé et décentralisé au sein de notre 'Espace Opérations'. Chaque donateur ou partenaire étatique peut consulter l'impact mesurable, les reçus de dépenses vérifiés par des tiers et l'allocation exacte dollar par dollar des projets parrainés.",
      EN: "All financial contributions and project payouts are registered directly within our Operations Ledger. Each donor or institutional partner can transparently audit cost breakdowns, view audited receipts, and track exact dollar-for-dollar funding velocity of active programs on the ground.",
      PT: "Todas as contribuições financeiras e desembolsos de projetos são registados no nosso painel de operações. Cada doador ou parceiro governamental pode consultar relatórios auditados, faturas verificadas e acompanhar a alocação exata de cada dólar."
    }
  },
  {
    id: 'faq6',
    category: 'portal',
    question: {
      FR: "Je suis bénévole ou membre de l'ONG, comment puis-je enregistrer mes heures d'impact ?",
      EN: "I am a volunteer or NGO member, how do I log my contributed hours?",
      PT: "Sou voluntário ou membro da ONG, como posso registar as minhas horas de apoio?"
    },
    answer: {
      FR: "Il vous suffit d'accéder à l'onglet 'Portail d'Impact', de vous connecter avec votre identifiant de bénévole agréé et d'ouvrir le volet 'Saisie de Mission'. Saisissez la date, le projet correspondant et le résumé validé par le responsable local d'Abidjan ou de votre région de compétence.",
      EN: "Simply access the 'Impact Portal', log in using your registered volunteer credentials, and open the 'Log Mission' panel. Enter the date, select the matching project, and submit your hours alongside a summary, which will be validated by the local base commander.",
      PT: "Basta aceder ao 'Portal de Impacto', iniciar sessão com as suas credenciais de voluntário certificado e abrir o painel 'Registo de Missão'. Insira a data, selecione o projeto correspondente e registe as suas horas para validação do supervisor local."
    }
  },
  {
    id: 'faq7',
    category: 'general',
    question: {
      FR: "Où se situe le siège physique de la Marine Foundation Global en Afrique ?",
      EN: "Where is the physical headquarters of Marine Foundation Global in Africa?",
      PT: "Onde fica a sede física da Marine Foundation Global em África?"
    },
    answer: {
      FR: "La fondation dispose d'un bureau de coordination générale pour l'Afrique de l'Ouest situé à Cocody Angré les Oscar, Abidjan, CI. Nous opérons en parfaite synergie avec les représentations étatiques partenaires de la CEDEAO.",
      EN: "The foundation's primary coordinating hub for West Africa is situated in Cocody Angré les Oscar, Abidjan, CI. We operate in active liaison with matching partner ministries across ECOWAS member countries.",
      PT: "O principal gabinete de coordenação da fundação para a África Ocidental situa-se em Cocody Angré les Oscar, Abidjan, CI. Operamos em cooperação com os ministérios nacionais parceiros da CEDEAO."
    }
  }
];

interface HelpCenterProps {
  language: 'FR' | 'EN' | 'PT';
}

export default function HelpCenter({ language }: HelpCenterProps) {
  const { addToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'education' | 'energy' | 'portal' | 'general'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  const t = {
    title: { FR: "Centre d'Aide & FAQ", EN: "FAQ & Help Center", PT: "Centro de Ajuda & FAQ" },
    subtitle: { FR: "Trouvez des réponses claires sur nos programmes d'impact et infrastructures marines en Afrique.", EN: "Find clear answers regarding our impact programs and marine infrastructures across Africa.", PT: "Encontre respostas claras para os nossos programas de impacto e infraestruturas em África." },
    searchPlaceholder: { FR: "Rechercher une question ou un mot-clé...", EN: "Search for a question or keyword...", PT: "Buscar uma pergunta ou palavra-chave..." },
    catAll: { FR: "Tous", EN: "All", PT: "Todos" },
    catEducation: { FR: "Éducation & Écoles", EN: "Education & Schools", PT: "Educação & Escolas" },
    catEnergy: { FR: "Moteurs & Hydroliennes", EN: "Wave Energy & Power", PT: "Energia & Motores" },
    catPortal: { FR: "Portail & Opérations", EN: "Portal & Ops", PT: "Portal & Operações" },
    catGeneral: { FR: "Général & Siège", EN: "General & Office", PT: "Geral & Sede" },
    contactTitle: { FR: "Une question spécifique ?", EN: "Have a specific question?", PT: "Dúvida específica?" },
    contactSubtitle: { FR: "Envoyez un message direct à nos équipes d'Abidjan.", EN: "Send a direct inquiry to our team stationed in Abidjan.", PT: "Envie uma mensagem direta à equipa em Abidjan." },
    formName: { FR: "Votre nom complet", EN: "Your full name", PT: "Seu nome completo" },
    formEmail: { FR: "Adresse email de contact", EN: "Contact email address", PT: "Endereço de email" },
    formMsg: { FR: "Détail de votre question", EN: "Inquiry details", PT: "Detalhe da sua questão" },
    formSubmit: { FR: "Transmettre la question", EN: "Send Message", PT: "Enviar Mensagem" },
    formSuccess: { FR: "Merci ! Votre question a bien été transmise à notre bureau de liaison d'Abidjan. Nous y répondrons sous 24-48h.", EN: "Enquiry submitted successfully! Our Abidjan liaison desk will contact you within 24 to 48 hours.", PT: "Mensagem submetida! O nosso secretariado em Abidjan irá responder num período de 24 a 48 horas." }
  };

  const filteredFAQs = useMemo(() => {
    return FAQ_DATA.filter(item => {
      // Category filter
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }
      // Search filter
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const questionText = (item.question[language] || '').toLowerCase();
        const answerText = (item.answer[language] || '').toLowerCase();
        return questionText.includes(query) || answerText.includes(query);
      }
      return true;
    });
  }, [activeCategory, searchQuery, language]);

  const toggleAccordion = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;

    // Simulate sending email/notifying
    setFormSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
    setTimeout(() => setFormSubmitted(false), 9000);
  };

  return (
    <div className="bg-[#FAFBFD] min-h-[85vh] py-12 px-4 sm:px-6 lg:px-8 text-left" id="help-center-viewport">
      <div className="max-w-4xl mx-auto">
        
        {/* Header section with brand feel */}
        <div className="text-center mb-12">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.25em] block mb-2">MFG Support hub</span>
          <h2 className="font-heading text-2xl md:text-4xl text-[#0D2B45] font-bold uppercase tracking-wide">
            {t.title[language] || t.title.FR}
          </h2>
          <p className="text-sm text-gray-500 max-w-2xl mx-auto mt-3 font-sans leading-relaxed">
            {t.subtitle[language] || t.subtitle.FR}
          </p>
        </div>

        {/* Dynamic Search bar with background shine */}
        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-sm mb-10 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-[#C9A84C] pointer-events-none"></div>
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400 group-hover:text-[#C9A84C] transition-colors" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder[language] || t.searchPlaceholder.FR}
              className="w-full bg-slate-50 text-[#0D2B45] pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-[#C9A84C] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C9A84C] text-sm transition-all"
            />
          </div>
        </div>

        {/* Category Filters row - Horizontal Scrollable */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-thin scrollbar-thumb-gray-200" id="faq-categories-row">
          {[
            { id: 'all', label: t.catAll[language] || t.catAll.FR, icon: <Compass className="w-3.5 h-3.5" /> },
            { id: 'education', label: t.catEducation[language] || t.catEducation.FR, icon: <BookOpen className="w-3.5 h-3.5" /> },
            { id: 'energy', label: t.catEnergy[language] || t.catEnergy.FR, icon: <Cpu className="w-3.5 h-3.5" /> },
            { id: 'portal', label: t.catPortal[language] || t.catPortal.FR, icon: <ShieldCheck className="w-3.5 h-3.5" /> },
            { id: 'general', label: t.catGeneral[language] || t.catGeneral.FR, icon: <HelpCircle className="w-3.5 h-3.5" /> }
          ].map(cat => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id as any);
                  setExpandedId(null);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-sans text-xs uppercase tracking-wider font-bold shrink-0 border cursor-pointer focus:outline-none transition-all duration-200 ${
                  isSelected 
                    ? 'bg-[#0D2B45] text-white border-[#0D2B45] shadow-md' 
                    : 'bg-white text-gray-600 border-gray-150 hover:border-[#C9A84C]/40 hover:text-[#0D2B45]'
                }`}
              >
                <span className={isSelected ? 'text-[#C9A84C]' : 'text-gray-400'}>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* FAQ Accordion container */}
        <div className="bg-white rounded-2xl border border-gray-150 shadow-sm overflow-hidden mb-12">
          {filteredFAQs.length === 0 ? (
            <div className="p-12 text-center text-gray-500 font-mono text-xs">
              Aucune question ne correspond à votre recherche "{searchQuery}"
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredFAQs.map((item, idx) => {
                const isOpen = expandedId === item.id;
                return (
                  <div key={item.id} className="relative transition-all duration-200 hover:bg-slate-50/40">
                    
                    {/* Accordion Trigger header */}
                    <button
                      onClick={() => toggleAccordion(item.id)}
                      className="w-full text-left p-5 flex items-start justify-between gap-4 cursor-pointer focus:outline-none focus:bg-slate-50"
                      aria-expanded={isOpen}
                    >
                      <div className="flex items-start gap-4">
                        <span className="text-sm font-mono text-[#C9A84C] font-semibold block pt-0.5 select-none">
                          {(idx + 1).toString().padStart(2, '0')}.
                        </span>
                        <h3 className="text-sm md:text-base font-semibold text-[#0D2B45] tracking-tight leading-snug">
                          {item.question[language] || item.question.FR}
                        </h3>
                      </div>
                      <div className={`p-1.5 rounded-lg bg-slate-100 text-gray-500 transition-transform duration-300 shrink-0 ${
                        isOpen ? 'bg-[#C9A84C]/10 text-[#C9A84C] rotate-180' : ''
                      }`}>
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </button>

                    {/* Expandable Accordion Body */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeInOut" }}
                          className="overflow-hidden bg-[#FAFBFD]/65"
                        >
                          <div className="px-5 pb-6 pt-1 text-left sm:pl-16 border-t border-gray-50/50">
                            <p className="text-xs md:text-sm text-gray-600 font-sans leading-relaxed whitespace-pre-line max-w-3xl">
                              {item.answer[language] || item.answer.FR}
                            </p>
                            
                            <div className="flex items-center gap-3 mt-4">
                              <span className="text-[10px] font-mono uppercase bg-[#1A4A6B]/5 text-[#1A4A6B] font-bold px-2.5 py-0.5 rounded border border-[#1A4A6B]/15">
                                Catégorie: {item.category}
                              </span>
                              <span className="text-[10px] font-mono text-gray-400 select-none">|</span>
                              <button 
                                onClick={() => {
                                  // Prompt copy feedback
                                  navigator.clipboard.writeText(item.answer[language]);
                                  addToast('success', language === 'EN' ? "Copied!" : "Copié !", language === 'EN' ? "Answer copied to clipboard." : "Réponse copiée dans le presse-papiers.");
                                }}
                                className="text-[10px] font-mono text-sky-600 hover:text-[#0D2B45] font-semibold uppercase hover:underline flex items-center gap-1 focus:outline-none"
                              >
                                {language === 'EN' ? 'Share answer text' : language === 'PT' ? 'Copiar texto' : 'Partager ou copier'}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Fallback Contact form with gorgeous styling */}
        <div className="bg-[#0D2B45] text-white rounded-3xl border-2 border-[#C9A84C]/30 p-8 shadow-2xl relative overflow-hidden flex flex-col md:flex-row gap-8 items-center justify-between">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="max-w-md text-left flex-grow">
            <div className="flex items-center gap-2 mb-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[#C9A84C] font-mono text-[9px] font-extrabold uppercase tracking-widest block">Desk d'impact d'Abidjan</span>
            </div>
            <h3 className="font-heading text-lg md:text-xl font-bold uppercase tracking-wide text-[#E8D5A3]">
              {t.contactTitle[language] || t.contactTitle.FR}
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed mt-2 font-sans">
              {t.contactSubtitle[language] || t.contactSubtitle.FR}
            </p>
            
            <div className="mt-6 flex flex-col gap-3 text-xs text-gray-300">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[#C9A84C] shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <span>support@marinefoundationglobal.org</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[#C9A84C] shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <span>+225 07 10 02 0800 · Bureau d'Afrique de l'Ouest</span>
              </div>
            </div>
          </div>

          <div className="w-full md:max-w-xs bg-slate-900/40 p-5 rounded-2xl border border-white/10 relative z-10 shrink-0">
            {formSubmitted ? (
              <div className="py-8 text-center animate-in fade-in zoom-in-95 duration-200">
                <span className="text-2xl block mb-2">📩</span>
                <p className="text-[11px] font-sans leading-relaxed text-[#E1D3AF]">
                  {t.formSuccess[language] || t.formSuccess.FR}
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-3.5 text-left">
                <div>
                  <label className="block text-[9px] font-mono uppercase tracking-wider text-gray-400 mb-1">
                    {t.formName[language] || t.formName.FR}
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full bg-[#102233] text-white text-xs px-3 py-2 rounded-lg border border-white/15 focus:border-[#C9A84C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-mono uppercase tracking-wider text-gray-400 mb-1">
                    {t.formEmail[language] || t.formEmail.FR}
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full bg-[#102233] text-white text-xs px-3 py-2 rounded-lg border border-white/15 focus:border-[#C9A84C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-mono uppercase tracking-wider text-gray-400 mb-1">
                    {t.formMsg[language] || t.formMsg.FR}
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    className="w-full bg-[#102233] text-white text-xs px-3 py-2 rounded-lg border border-white/15 focus:border-[#C9A84C] focus:outline-none resize-none"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 bg-[#C9A84C] text-[#0D2B45] hover:bg-[#E8D5A3] py-2 rounded-lg font-heading text-[10px] font-bold uppercase tracking-wider transition-colors duration-200 focus:outline-none cursor-pointer"
                >
                  <span>{t.formSubmit[language] || t.formSubmit.FR}</span>
                  <Send className="w-3 h-3" />
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
