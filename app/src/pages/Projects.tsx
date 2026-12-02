import { useState, useEffect } from 'react';
import { Sparkles, Calendar, Heart, ShieldAlert, Check, Filter, ArrowLeft, BarChart, ChevronRight, MapPin, Users, Award, Clock, Languages, Loader2, Share2, Printer } from 'lucide-react';
import { getProjects } from '../lib/db';
import { Project } from '../types';
import { PROJECT_TRANSLATIONS, translateDynamically } from '../lib/translator';
import { useSEO } from '../hooks/useSEO';

interface ProjectsProps {
  activeView: string;
  setActiveView: (view: string) => void;
  selectedProject: Project | null;
  setSelectedProject: (proj: Project | null) => void;
}

export default function Projects({ activeView, setActiveView, selectedProject: originalSelectedProject, setSelectedProject }: ProjectsProps) {
  useSEO({
    title: 'Programmes d\'Excellence',
    description: 'Découvrez nos projets d\'impact : FEFA, CFAE, FCT et nos actions sur le terrain en Côte d\'Ivoire.'
  });
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sponsorFilter, setSponsorFilter] = useState<string>('all');

  const [projectsList, setProjectsList] = useState<Project[]>(() => getProjects());

  useEffect(() => {
    const handleUpdate = () => {
      setProjectsList(getProjects());
    };
    window.addEventListener('mfg_data_changed', handleUpdate);
    return () => window.removeEventListener('mfg_data_changed', handleUpdate);
  }, []);

  const selectedProject = originalSelectedProject 
    ? (projectsList.find(p => p.id === originalSelectedProject.id) || originalSelectedProject)
    : null;

  const [langMode, setLangMode] = useState<'FR' | 'EN' | 'PT'>('FR');
  const [isTranslating, setIsTranslating] = useState(false);

  // Auto reset lang when active project changes
  useEffect(() => {
    setLangMode('FR');
  }, [originalSelectedProject]);

  const handleTranslate = (lang: 'FR' | 'EN' | 'PT') => {
    setIsTranslating(true);
    setTimeout(() => {
      setLangMode(lang);
      setIsTranslating(false);
    }, 450); // simulated Translation API latency
  };

  const getTranslatedText = (originalText: string, fieldType: 'title' | 'category' | 'generalOverview' | 'custom_location' | 'custom_sponsor' | 'custom_beneficiaries') => {
    if (!selectedProject) return '';
    if (langMode === 'FR') return originalText;

    const translationSet = PROJECT_TRANSLATIONS[selectedProject.id]?.[langMode];
    if (translationSet) {
      if (fieldType === 'title' && translationSet.title) return translationSet.title;
      if (fieldType === 'category' && translationSet.category) return translationSet.category;
      if (fieldType === 'generalOverview' && translationSet.generalOverview) return translationSet.generalOverview;
      if (fieldType === 'custom_location' && translationSet.location) return translationSet.location;
      if (fieldType === 'custom_sponsor' && translationSet.sponsor) return translationSet.sponsor;
      if (fieldType === 'custom_beneficiaries' && translationSet.beneficiaries) return translationSet.beneficiaries;
    }

    return translateDynamically(originalText, langMode);
  };

  const getTranslatedComponents = () => {
    if (!selectedProject) return [];
    if (langMode === 'FR') return selectedProject.components;
    
    const translationSet = PROJECT_TRANSLATIONS[selectedProject.id]?.[langMode];
    if (translationSet && translationSet.components) return translationSet.components;
    
    return selectedProject.components.map(c => translateDynamically(c, langMode));
  };

  const filteredProjects = projectsList.filter(p => {
    // Sector filter
    if (sectorFilter !== 'all') {
      const cat = p.category.toLowerCase();
      if (sectorFilter === 'axe1' && cat !== 'hébergement') return false;
      if (sectorFilter === 'axe2' && cat !== 'soigner') return false;
      if (sectorFilter === 'axe3' && cat !== 'éducation') return false;
      if (sectorFilter === 'axe4' && cat !== 'entreprenariat' && cat !== 'finance éthique') return false;
      if (sectorFilter === 'axe5' && cat !== 'environnement & foncier') return false;
    }
    
    // Sponsor filter
    if (sponsorFilter !== 'all') {
      if (sponsorFilter === 'oif' && !p.sponsor.toLowerCase().includes('oif')) return false;
      if (sponsorFilter === 'bm' && !p.sponsor.toLowerCase().includes('banque mondiale')) return false;
      if (sponsorFilter === 'unicef' && !p.sponsor.toLowerCase().includes('unicef')) return false;
    }

    // Status filter
    if (statusFilter !== 'all') {
      if (statusFilter === 'active' && p.progress < 30) return false;
      if (statusFilter === 'highly' && p.progress < 80) return false;
    }

    return true;
  });

  const handleSupportProject = (projName: string) => {
    // Store in localStorage or state to preselect on Checkout
    localStorage.setItem('preselectedDonorProject', projName);
    setActiveView('donate');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#FDFDFD] min-h-full" id="projects-page">
      
      {/* Detailed Project View (Modal / Segment display) */}
      {selectedProject ? (
        <div className="max-w-6xl mx-auto px-4 py-12" id="project-details-expanded">
          
          {/* Custom Print Styles sheet designed specifically for pristine physical outputs */}
          <style>{`
            @media print {
              body, html {
                background: #ffffff !important;
                color: #000000 !important;
                font-size: 11pt !important;
              }
              header, footer, nav, #header, #footer, .no-print, button, a[href^="tel:"], .shrink-0, .no-print * {
                display: none !important;
              }
              #projects-page, #project-details-expanded {
                padding: 0 !important;
                margin: 0 !important;
                width: 100% !important;
                max-width: 100% !important;
                box-shadow: none !important;
                border: none !important;
                background: transparent !important;
              }
              .print-color-preserve {
                background-color: #0D2B45 !important;
                color: #ffffff !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                border: 2px solid #C9A84C !important;
                border-radius: 12px !important;
                padding: 24px !important;
              }
              .print-color-accent {
                color: #C9A84C !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              .print-color-muted {
                color: #e2e8f0 !important;
              }
              .grid {
                display: block !important;
              }
              .grid-cols-2 {
                display: grid !important;
                grid-template-cols: repeat(2, minmax(0, 1fr)) !important;
              }
              .grid-cols-4 {
                display: grid !important;
                grid-template-cols: repeat(4, minmax(0, 1fr)) !important;
              }
              .bg-white, .bg-slate-50, .border, .financial-allocation-card {
                page-break-inside: avoid !important;
                break-inside: avoid !important;
                margin-bottom: 20px !important;
              }
              .support-cta-container, .share-triggers-container {
                display: none !important;
              }
            }
          `}</style>

          {/* Back button and Translation bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 no-print">
            <div className="flex flex-wrap items-center gap-3">
              <button 
                onClick={() => setSelectedProject(null)}
                className="flex items-center gap-2 text-[#0D2B45] hover:text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-wider cursor-pointer focus:outline-none"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>
                  {langMode === 'EN' ? 'Back to program catalog' : langMode === 'PT' ? 'Voltar para o catálogo de programas' : 'Retour à la liste des programmes'}
                </span>
              </button>

              <button 
                onClick={() => window.print()}
                className="flex items-center gap-1.5 text-gray-500 hover:text-[#0D2B45] hover:bg-[#C9A84C]/5 border border-gray-200 hover:border-[#C9A84C]/30 bg-white px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer focus:outline-none transition-all duration-200"
                title="Imprimer le rapport de projet"
              >
                <Printer className="w-3.5 h-3.5 text-[#C9A84C]" />
                <span>
                  {langMode === 'EN' ? 'Print Report' : langMode === 'PT' ? 'Imprimir Relatório' : 'Imprimer le Rapport'}
                </span>
              </button>
            </div>

            {/* Simulated Live Translation API Widget */}
            <div className="flex items-center gap-3 bg-slate-100 p-2 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden shrink-0">
              {isTranslating && (
                <div className="absolute inset-0 bg-white/95 flex items-center justify-center gap-1.5 z-10">
                  <Loader2 className="w-3.5 h-3.5 text-[#C9A84C] animate-spin" />
                  <span className="text-[10px] font-mono font-bold text-[#0D2B45] uppercase tracking-wide">Traduction API...</span>
                </div>
              )}
              <div className="flex items-center gap-1 text-gray-500 font-mono text-[10px]">
                <Languages className="w-3.5 h-3.5 text-[#C9A84C]" />
                <span className="font-bold uppercase hidden md:inline">API Traducteur :</span>
              </div>
              <div className="flex gap-1">
                {(['FR', 'EN', 'PT'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleTranslate(lang)}
                    className={`px-2 py-1 text-[9px] font-mono font-bold rounded-md uppercase cursor-pointer transition-all ${
                      langMode === lang 
                        ? 'bg-[#0D2B45] text-[#E8D5A3] shadow-sm' 
                        : 'text-gray-600 hover:bg-white'
                    }`}
                  >
                    {lang === 'FR' ? '🇫🇷 FR' : lang === 'EN' ? '🇬🇧 EN' : '🇵🇹 PT'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Detailed View Title banner */}
          <div className="bg-[#0D2B45] text-white p-8 rounded-2xl border border-[#C9A84C]/35 shadow-2xl relative overflow-hidden mb-10 print-color-preserve">
            <div className="absolute top-0 right-0 p-3 bg-gradient-to-br from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-[10px] font-bold uppercase tracking-widest rounded-bl-xl shadow-lg">
              {getTranslatedText(selectedProject.category, 'category')}
            </div>

            <span className="text-[#C9A84C] font-mono text-[11px] font-bold tracking-[0.2em] uppercase">
              {langMode === 'EN' ? 'Program of Excellence' : langMode === 'PT' ? 'Programa de Excelência' : 'Programme d’Excellence'}
            </span>
            <h2 className="font-heading text-2xl md:text-3xl text-white tracking-wide uppercase mt-1.5 mb-4 leading-tight">
              PROJET {selectedProject.name} — <span className="text-[#E8D5A3]">{getTranslatedText(selectedProject.title, 'title')}</span>
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-white/10 text-xs font-mono text-left">
              <div>
                <span className="text-gray-400 block uppercase text-[10px] tracking-wider mb-0.5">
                  {langMode === 'EN' ? 'Sponsor & Trustee' : langMode === 'PT' ? 'Doador de Tutela' : 'Bailleur de tutelle'}
                </span>
                <span className="text-[#C9A84C] font-serif hover:underline">{getTranslatedText(selectedProject.sponsor, 'custom_sponsor')}</span>
              </div>
              <div>
                <span className="text-gray-400 block uppercase text-[10px] tracking-wider mb-0.5">
                  {langMode === 'EN' ? 'Total Budget Volume' : langMode === 'PT' ? 'Volume do Orçamento' : 'Volume Budget'}
                </span>
                <span className="text-white font-bold text-sm">{selectedProject.budget}</span>
              </div>
              <div>
                <span className="text-gray-400 block uppercase text-[10px] tracking-wider mb-0.5">
                  {langMode === 'EN' ? 'Contract Duration' : langMode === 'PT' ? 'Duração do Contrato' : 'Durée de contrat'}
                </span>
                <span className="text-white font-bold">{selectedProject.duration}</span>
              </div>
              <div>
                <span className="text-gray-400 block uppercase text-[10px] tracking-wider mb-0.5">
                  {langMode === 'EN' ? 'Target Beneficiaries' : langMode === 'PT' ? 'Metas de Beneficiários' : 'Cibles bénéficiaires'}
                </span>
                <span className="text-white font-bold text-[#E8D5A3]">{getTranslatedText(selectedProject.beneficiaries, 'custom_beneficiaries')}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-10">
            
            {/* Left large description */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* Résumé exécutif */}
              <div className="bg-white p-6 md:p-8 rounded-xl border border-[#C9A84C]/20 shadow-sm text-left">
                <h3 className="font-heading text-[#0D2B45] text-lg uppercase tracking-wide font-semibold mb-4 border-b border-[#C9A84C]/25 pb-3">
                  {langMode === 'EN' ? 'Executive Summary' : langMode === 'PT' ? 'Resumo Executivo' : 'Résumé Exécutif'}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed mb-6 font-sans">
                  {getTranslatedText(selectedProject.generalOverview, 'generalOverview')}
                </p>

                {/* Progress status */}
                <div>
                  <div className="flex justify-between font-mono text-xs text-[#0D2B45] font-bold uppercase mb-2">
                    <span>
                      {langMode === 'EN' ? 'Validated Field Progress' : langMode === 'PT' ? 'Progresso de Campo Validado' : 'Actions validées de terrain'}
                    </span>
                    <span className="text-[#C9A84C]">{selectedProject.progress}%</span>
                  </div>
                  <div className="w-full bg-[#1A4A6B]/15 h-3 rounded-full overflow-hidden border border-[#C9A84C]/10">
                    <div 
                      className="bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] h-full rounded-full transition-all duration-1000" 
                      style={{ width: `${selectedProject.progress}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Composantes logistiques */}
              <div className="bg-white p-6 md:p-8 rounded-xl border border-gray-100 shadow-sm text-left">
                <h3 className="font-heading text-[#0D2B45] text-base uppercase tracking-wide font-semibold mb-4 border-b border-[#C9A84C]/20 pb-3">
                  {langMode === 'EN' ? 'Key Operational Components' : langMode === 'PT' ? 'Componentes Operacionais Chave' : 'Composantes Opérationnelles Clés'}
                </h3>
                <div className="space-y-3.5 text-xs font-sans text-gray-600">
                  {getTranslatedComponents().map((c, i) => (
                    <div key={i} className="flex gap-3 items-start bg-slate-50/55 p-3 rounded border border-gray-100">
                      <span className="text-[#C9A84C] text-sm leading-none shrink-0 mt-0.5">★</span>
                      <p className="font-medium text-[#0D2B45]/90">{c}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Simplifie Gantt Chart Map */}
              <div className="bg-[#0D2B45] text-white p-6 md:p-8 rounded-xl border border-[#C9A84C]/20 shadow-2xl">
                <div className="flex items-center gap-2 text-xs font-mono text-[#C9A84C] font-bold uppercase mb-2">
                  <BarChart className="w-4 h-4 shrink-0 animate-pulse" />
                  <span>Jalons Chronogramme — Gantt Simplifié</span>
                </div>
                <h4 className="font-heading text-sm text-white uppercase tracking-wider mb-6">Planification trimestrielle glissante</h4>

                <div className="space-y-4 overflow-x-auto">
                  <div className="min-w-[450px]">
                    
                    {/* Header months */}
                    <div className="grid grid-cols-12 gap-1 text-[10px] font-mono text-gray-500 uppercase pb-2 border-b border-white/5 mb-3">
                      <div className="col-span-4 font-bold text-gray-400">Tâche / Jalon</div>
                      <div className="col-span-2 text-center">Mo. 1-12</div>
                      <div className="col-span-2 text-center">Mo. 13-24</div>
                      <div className="col-span-2 text-center">Mo. 25-36</div>
                      <div className="col-span-2 text-center">Mo. 37-48</div>
                    </div>

                    {/* Task rows */}
                    {selectedProject.gantt.map((task) => {
                      return (
                        <div key={task.id} className="grid grid-cols-12 gap-1 items-center text-xs py-2 border-b border-white/5 last:border-0 hover:bg-[#1A4A6B]/20 rounded px-1">
                          <div className="col-span-4 text-white font-medium trunc">
                            {task.task}
                          </div>
                          
                          {/* Visualization bar offset based on offsets */}
                          <div className="col-span-8 relative h-4 bg-[#1A4A6B]/30 rounded overflow-hidden flex items-center pr-2">
                            <div 
                              className="bg-[#C9A84C] h-full rounded text-[8px] font-mono font-bold text-[#0D2B45] flex items-center px-1.5 min-w-[30px]"
                              style={{ 
                                marginLeft: `${(task.start / 48) * 100}%`,
                                width: `${(task.duration / 48) * 100}%`
                              }}
                            >
                              <span>{task.progress}%</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                  </div>
                </div>

                <div className="text-[10px] font-mono text-gray-400 mt-4 leading-normal flex items-start gap-1">
                  <span>★</span>
                  <span>Calculateur d'avancée opérationnelle actualisé de façon décentralisée par le comité d'Abidjan Cocody.</span>
                </div>
              </div>

            </div>

            {/* Right Side: financial structure pie charts & support triggers */}
            <div className="lg:col-span-5 space-y-8">
              
              {/* Financial Allocation Panel using mandated Colors */}
              <div className="bg-white p-6 rounded-xl border border-[#C9A84C]/25 shadow shadow-[#0D2B45]/5">
                <h3 className="font-heading text-sm uppercase text-[#0D2B45] font-semibold tracking-wide mb-4 border-b border-gray-100 pb-3">
                  Répartition Budgétaire Certifiée
                </h3>
                
                {/* Simulated bar chart layout */}
                <div className="space-y-4">
                  {selectedProject.financials.map((cf) => {
                    const totalProjectBudgetSum = selectedProject.financials.reduce((acc, current) => acc + current.value, 0);
                    const percentage = Math.round((cf.value / totalProjectBudgetSum) * 100);
                    return (
                      <div key={cf.name} className="text-xs">
                        <div className="flex justify-between font-medium text-gray-700 mb-1">
                          <span>{cf.name}</span>
                          <span className="font-mono font-bold text-[#0d2b45]">{cf.value.toLocaleString()} EUR ({percentage}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full" 
                            style={{ 
                              width: `${percentage}%`,
                              backgroundColor: cf.color 
                            }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-[#E8D5A3]/40 p-4 rounded mt-6 border border-[#C9A84C]/10 text-[10px] font-sans leading-relaxed text-[#0d2b45]">
                  <span className="font-bold uppercase font-mono block mb-1">✓ Traçabilité de secours</span>
                  Tous les apports de fonds sont audités mensuellement et font l'objet d'un rapport de co-investissement transparent accessible aux bailleurs partenaires.
                </div>
              </div>

              {/* Photo field gallery */}
              <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="font-heading text-sm uppercase text-[#0D2B45] font-semibold tracking-wide mb-4 border-b border-gray-100 pb-3">
                  Galerie Terrain Côte d'Ivoire
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {selectedProject.gallery.map((imgUrl, idx) => (
                    <div key={idx} className="h-16 rounded overflow-hidden border border-gray-200">
                      <img 
                        src={imgUrl} 
                        alt="Terrain illustration" 
                        className="w-full h-full object-cover hover:scale-110 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Soutenir ce projet right column cta */}
              <div className="bg-[#0b2134] text-white p-6 rounded-xl border border-[#C9A84C]/30 text-center shadow-xl no-print">
                <h4 className="font-heading text-base font-semibold text-[#E8D5A3] uppercase tracking-wide mb-2">Soutenir ce Programme</h4>
                <p className="text-xs text-gray-400 leading-normal mb-5">
                  Associez votre contribution ou fondation directement aux activités du projet FEFA, CFAE ou FCT. Droit à un reçu fiscal automatique.
                </p>

                <button
                  onClick={() => handleSupportProject(selectedProject.name)}
                  className="w-full py-3.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] hover:from-[#E8D5A3] hover:to-[#C9A84C] rounded-lg font-heading text-xs font-bold uppercase tracking-widest leading-none shadow transition-all active:scale-95 cursor-pointer"
                >
                  Soutenir le Projet {selectedProject.name}
                </button>

                <div className="mt-6 pt-5 border-t border-white/10 text-left">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-2">
                    <Share2 className="w-3.5 h-3.5 text-[#C9A84C]" />
                    <span>Partager ce Projet :</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {['Facebook', 'WhatsApp', 'LinkedIn', 'Twitter'].map((platform) => {
                      const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/?view=projects&id=${selectedProject.id}` : 'https://marinefoundationglobal.org';
                      const shareText = `Projet Marine Foundation Global - ${selectedProject.name} : ${getTranslatedText(selectedProject.title, 'title')}`;
                      let shareHref = '#';
                      if (platform === 'Facebook') {
                        shareHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
                      } else if (platform === 'WhatsApp') {
                        shareHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' : ' + shareUrl)}`;
                      } else if (platform === 'LinkedIn') {
                        shareHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
                      } else if (platform === 'Twitter') {
                        shareHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
                      }
                      return (
                        <a
                          key={platform}
                          href={shareHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 text-center text-[10px] rounded bg-white/10 hover:bg-[#C9A84C] hover:text-[#0D2B45] text-gray-200 transition-colors uppercase font-mono font-bold border border-white/5 block shadow-sm"
                        >
                          {platform}
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : (
        
        // Projects List Layout
        <div className="max-w-7xl mx-auto px-4 py-16" id="projects-list-overview">
          
          <div className="text-center mb-16">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Savoir-Élever Afrique</span>
            <h2 className="font-heading text-3xl md:text-5xl text-[#0D2B45] font-medium tracking-wide uppercase mt-2">Défis & Programmes</h2>
            <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
            <p className="text-gray-600 text-xs md:text-sm max-w-2xl mx-auto mt-4 leading-normal">
              Aperçu des initiatives d'autonomisation et d'éducation conduites sous l’aval de la présidente Afrique Koura Niele Ouattara à l'intérieur du pays.
            </p>
          </div>

          {/* Advanced Multi-Criteria Filter Bar */}
          <div className="bg-[#0D2B45] p-6 rounded-2xl border border-[#C9A84C]/20 mb-12 shadow-2xl relative overflow-hidden" id="advanced-filters">
            <div className="absolute top-0 right-0 p-1 px-2.5 bg-[#C9A84C] text-[#0D2B45] font-mono text-[9px] font-bold uppercase rounded-bl">
              Filtre Avancé
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-[#C9A84C] uppercase font-bold mb-4">
              <Filter className="w-4 h-4 text-[#C9A84C]" />
              <span>Multi-critères (Bailleurs, Secteurs & Statuts)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Criteria 1: Secteur */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Thématique principale</label>
                <select
                  value={sectorFilter}
                  onChange={(e) => setSectorFilter(e.target.value)}
                  className="w-full bg-[#1A4A6B] text-[#E8D5A3] border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none focus:border-[#C9A84C]"
                >
                  <option value="all">Secteurs : Tous les axes (5)</option>
                  <option value="axe1">Axe 1 : Hébergement & Dômes d'Abri</option>
                  <option value="axe2">Axe 2 : Caravanes de Santé Mobile</option>
                  <option value="axe3">Axe 3 : Éducation & Bourses</option>
                  <option value="axe4">Axe 4 : Autonomie Financière & FEFA</option>
                  <option value="axe5">Axe 5 : Éco-système & Énergies</option>
                </select>
              </div>

              {/* Criteria 2: Statut de progression */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Progression et statut</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-[#1A4A6B] text-[#E8D5A3] border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none focus:border-[#C9A84C]"
                >
                  <option value="all">Tous statuts actifs</option>
                  <option value="active">Activité &gt; 30% d'avancée</option>
                  <option value="highly">Haute finalisation &gt; 80%</option>
                </select>
              </div>

              {/* Criteria 3: Bailleurs co-financeurs */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-gray-400 mb-1.5 font-semibold">Organisme de co-financement</label>
                <select
                  value={sponsorFilter}
                  onChange={(e) => setSponsorFilter(e.target.value)}
                  className="w-full bg-[#1A4A6B] text-[#E8D5A3] border border-[#C9A84C]/25 rounded py-2 px-3 text-xs outline-none focus:border-[#C9A84C]"
                >
                  <option value="all">Filtre par co-financeur</option>
                  <option value="oif">OIF – Francophonie avec Elles</option>
                  <option value="bm">Banque Mondiale / IDA</option>
                  <option value="unicef">UNICEF / France - AFD</option>
                </select>
              </div>

            </div>

            {/* Filter Reset */}
            <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/5 text-[10px] text-gray-400 font-mono">
              <span>{filteredProjects.length} programme(s) correspondent à vos choix</span>
              <button 
                onClick={() => { setSectorFilter('all'); setStatusFilter('all'); setSponsorFilter('all'); }}
                className="text-[#C9A84C] hover:underline uppercase font-bold"
              >
                Réinitialiser les tris
              </button>
            </div>
          </div>

          {/* Project List grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {filteredProjects.map((p) => {
              return (
                <div 
                  key={p.id} 
                  className="bg-white rounded-xl overflow-hidden border border-[#C9A84C]/15 hover:border-[#C9A84C]/50 hover:shadow-2xl transition-all duration-300 flex flex-col justify-between"
                  id={`project-card-${p.id}`}
                >
                  <div className="relative h-56 overflow-hidden">
                    <img 
                      src={p.image} 
                      alt={p.title} 
                      className="w-full h-full object-cover hover:scale-103 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 right-3 bg-[#0D2B45] text-[#C9A84C] text-[10px] font-mono font-bold px-2.5 py-1 rounded border border-[#C9A84C]/25 shadow-md">
                      {p.category}
                    </div>
                  </div>

                  <div className="p-6 flex-grow flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-mono font-bold text-[#C9A84C] tracking-[0.15em] uppercase block">{p.name}</span>
                      <h3 className="font-heading text-lg font-semibold text-[#0D2B45] tracking-wide uppercase mt-1 mb-3">
                        {p.title}
                      </h3>
                      <p className="text-gray-600 text-xs leading-relaxed mb-6 line-clamp-3">
                        {p.generalOverview}
                      </p>
                    </div>

                    <div className="space-y-2.5 text-xs pt-4 border-t border-gray-100">
                      <div className="flex justify-between font-mono text-gray-500 text-[11px]">
                        <span>Co-financeur :</span>
                        <span className="text-[#0D2B45] font-serif font-semibold">{p.sponsor}</span>
                      </div>
                      <div className="flex justify-between font-mono text-gray-500 text-[11px]">
                        <span>Budget engagé :</span>
                        <span className="text-[#C9A84C] font-semibold">{p.budget}</span>
                      </div>
                      <div className="flex justify-between font-mono text-gray-500 text-[11px]">
                        <span>Statut cible :</span>
                        <span className="text-gray-800 font-bold">{p.beneficiaries}</span>
                      </div>

                      {/* Progress slider mini */}
                      <div className="pt-2">
                        <div className="flex justify-between font-mono text-[10px] uppercase text-gray-400 mb-1">
                          <span>État d'avancement</span>
                          <span className="text-[#C9A84C] font-bold">{p.progress}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                          <div className="bg-[#C9A84C] h-full rounded-full" style={{ width: `${p.progress}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 flex flex-col gap-2">
                    <button
                      onClick={() => {
                        setSelectedProject(p);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full text-center bg-[#0D2B45] hover:bg-[#1A4A6B] text-[#E8D5A3] py-3.5 rounded-lg text-xs font-mono font-bold tracking-widest uppercase transition-all shadow"
                    >
                      Détails du Programme & Rapports
                    </button>
                    <button
                      onClick={() => handleSupportProject(p.name)}
                      className="w-full text-center bg-transparent hover:bg-slate-50 text-gray-500 hover:text-[#C9A84C] text-[10px] font-mono font-semibold tracking-wider py-1 uppercase rounded transition-colors"
                    >
                      Soutenir financièrement ce projet ›
                    </button>
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      )}

    </div>
  );
}
