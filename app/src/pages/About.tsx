import { useState, useEffect, useRef } from 'react';
import { Award, Landmark, GraduationCap, Heart, HelpCircle, FileText, ChevronRight, UserCheck, ShieldCheck, ArrowDown, ExternalLink, ChevronDown, ChevronLeft, Eye } from 'lucide-react';
import { getTimelineEvents, getReports, getGovernanceCouncilMembers } from '../lib/db';
import OrganigramSection from '../components/about/organigram/OrganigramSection';
import { ImpactVisualizer } from '../components/ImpactVisualizer';
import { usePagesLibres } from '../hooks/usePagesLibres';
import { useHeroBanner } from '../hooks/useHeroBanner';
import { HeroBackground } from '../components/layout/HeroBackground';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { useToast } from '../components/ui/Toast';
import PdfViewerModal from '../components/PdfViewerModal';
import type { Report, GovernanceCouncilMember } from '../types';
import type { AppLanguageUpper } from '../lib/i18n';

import presidentPortrait from '../assets/images/president_portrait_1780883351286.jpeg';
import founderImage from '../assets/images/diplomat-tomeo1_pp.jpg';
import slide2Bg from '../assets/images/Slide 2.jpeg';

interface AboutProps {
  language?: AppLanguageUpper;
  setActiveView?: (view: string) => void;
}

export default function About({ language = 'FR', setActiveView }: AboutProps) {
  const pagesLibres = usePagesLibres();
  const aboutPage = pagesLibres?.get('about');
  const { banner: aboutBanner } = useHeroBanner('about');
  const { addToast } = useToast();
  const [timelineEvents, setTimelineEvents] = useState(getTimelineEvents());
  const [selectedTimelineIndex, setSelectedTimelineIndex] = useState<number>(() => getTimelineEvents().length - 1);
  const [selectedOrgNode, setSelectedOrgNode] = useState<string>('pres');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [reports, setReports] = useState(getReports());
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [governanceCouncil, setGovernanceCouncil] = useState<GovernanceCouncilMember[]>(() => getGovernanceCouncilMembers());
  const [previewReport, setPreviewReport] = useState<Report | null>(null);
  const timelineSectionRef = useRef<HTMLDivElement>(null);
  const timelineBgRef = useRef<HTMLDivElement>(null);
  const { ref: timelineContentRef, isVisible: timelineVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.15 });

  useEffect(() => {
    const handleDataChange = () => {
      setTimelineEvents(getTimelineEvents());
      setReports(getReports());
      setGovernanceCouncil(getGovernanceCouncilMembers());
    };
    if (typeof setGovernanceCouncil === 'function') setGovernanceCouncil(getGovernanceCouncilMembers());
    window.addEventListener('mfg_data_changed', handleDataChange);
    return () => {
      window.removeEventListener('mfg_data_changed', handleDataChange);
    };
  }, []);

  // iOS parallax fallback — bg-fixed is unsupported on Safari iOS
  useEffect(() => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    if (!isIOS) return;

    const bgEl = timelineBgRef.current;
    const sectionEl = timelineSectionRef.current;
    if (!bgEl || !sectionEl) return;

    // Remove bg-fixed (unsupported on iOS) — use JS transform instead
    bgEl.classList.remove('bg-fixed');

    const handleScroll = () => {
      const rect = sectionEl.getBoundingClientRect();
      const scrolled = window.innerHeight - rect.top;
      // Only apply parallax while section is in view
      if (scrolled < 0 || rect.bottom < 0) return;
      const offset = scrolled * 0.12;
      bgEl.style.transform = `translate3d(0, ${offset}px, 0)`;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const certifications = [
    { name: "Conformité ODD (ONU)", code: "SDG 4, 5, 14", desc: "Scolarisation, Égalité des sexes et Conservation des ressources maritimes éco-coordonnées." },
    { name: "Conseil Économique d’Abidjan", code: "N° 0493/MIS/DGAT", desc: "Organisation Non Gouvernementale agréée de utilité publique en Côte d'Ivoire." },
    { name: "Charte de Finance Éthique", code: "MBD-Compliance-2026", desc: "Garantie solidaire à 100% rattachée à l'autonomie des femmes de l'OIF." }
  ];

  const hdaCliniques = reports.filter(r => r.category === 'technical').sort((a, b) => a.sortOrder - b.sortOrder);
  const annualReports = reports.filter(r => r.category === 'annual').sort((a, b) => parseInt(b.year) - parseInt(a.year));
  const carouselCount = Math.ceil(Math.min(5, annualReports.length) / 3);

  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCarouselIndex(prev => (prev + 1) % carouselCount);
    }, 5000);
    return () => clearInterval(intervalRef.current);
  }, [carouselCount]);

  const handleDownload = (report: Report) => {
    if (report.fileUrl) {
      const link = document.createElement('a');
      link.href = report.fileUrl;
      link.download = report.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast('success', "Téléchargement", `${report.fileName}`);
    } else {
      addToast('info', "Téléchargement Simulé", `Fichier : ${report.fileName}\nLe document officiel signé a été préparé pour votre email.`);
    }
  };

  const handleView = (report: Report) => {
    if (report.fileUrl) {
      setPreviewReport(report);
    } else {
      addToast('info', "Aperçu non disponible", "Ce rapport n'a pas de fichier PDF joint.");
    }
  };


  return (
    <div className="bg-[#FDFDFD]" id="about-page">
      
      {/* Hero Header banner — Phase 5b : about via pages_libres + HeroBackground */}
      <section
        className="relative py-20 px-6 text-white text-center overflow-hidden"
        style={{
          minHeight: 'clamp(320px, 50vh, 520px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <HeroBackground banner={aboutBanner} />
        <div className="relative z-10 w-full max-w-4xl mx-auto px-4">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block mb-2">{aboutPage?.metaDescription || 'Enseignements & Valeurs'}</span>
          <h2 className="font-heading text-3xl md:text-5xl uppercase tracking-wider text-white mt-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">{aboutPage?.title || 'À Propos de la Fondation'}</h2>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
          <p className="text-gray-200 text-sm md:text-base max-w-xl mx-auto mt-4 font-sans drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
            {aboutPage?.contenuHtml ? (
              <span dangerouslySetInnerHTML={{ __html: String(aboutPage.contenuHtml).slice(0, 240) + (String(aboutPage.contenuHtml).length > 240 ? '…' : '') }} />
            ) : (
              'Une architecture institutionnelle décentralisée en Afrique de l\'Ouest combinant excellence managériale supranationale et impacts réels.'
            )}
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-[linear-gradient(to_bottom,transparent,#FDFDFD)]" />
      </section>

      {/* Phase 5b — About body from pages_libres (1b) */}
      {aboutPage?.contenuHtml && (
        <section className="py-12 px-6 max-w-4xl mx-auto" id="about-body-db">
          <article className="prose prose-slate max-w-none font-sans text-sm md:text-base text-[#0D2B45] leading-relaxed" dangerouslySetInnerHTML={{ __html: aboutPage.contenuHtml }} />
        </section>
      )}

      {/* Presidential Word panel incorporating the uploaded portrait image (input_file_1.png) */}
      <section className="py-20 px-6 max-w-7xl mx-auto scroll-mt-20" id="presidential-message">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="relative">
              {/* Outer beautiful golden border frames */}
              <div className="absolute -inset-2 rounded-2xl bg-gradient-to-tr from-[#C9A84C] to-[#E8D5A3] opacity-30"></div>
              <div className="relative w-full max-w-[280px] bg-white rounded-2xl overflow-hidden border border-[#C9A84C]/50 shadow-2xl p-2 group">
                <img 
                  src={presidentPortrait} 
                  alt="Portrait Koura Niele Ouattara, Présidente Marine Foundation Africa" 
                  className="w-full h-auto object-cover rounded-xl transition-transform duration-500 group-hover:scale-102"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    // Fallback to stock image if the generated image is not loaded
                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300";
                  }}
                />
              </div>
            </div>
            <div className="text-center mt-4">
              <h4 className="font-heading text-base font-semibold text-[#0D2B45] uppercase tracking-wide">Koura Niele Ouattara</h4>
              <span className="text-[#C9A84C] font-mono text-[10px] uppercase tracking-widest font-bold">Présidente Déléguée Afrique</span>
            </div>
          </div>

          <div className="lg:col-span-8">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Sagesse Et Cap</span>
            <h3 className="font-heading text-2xl md:text-3xl text-[#0D2B45] font-semibold uppercase tracking-wide mt-1 mb-5">
              Le Mot de la Présidente Afrique
            </h3>
            
            <div className="font-serif italic text-gray-700 leading-relaxed text-sm space-y-4">
              <p>
                « Bâtir la "Pacific Era For Ocean Civilizations", c’est avant tout reconnaître que le berceau du développement réside dans la souveraineté intellectuelle, alimentaire et foncière de nos populations côtières. L'Afrique a besoin de solutions d'excellence adaptées à son potentiel géologique et humain immense. »
              </p>
              <p>
                « Notre implantation à Abidjan, Cocody n'est pas fortuite. Elle représente le dôme de pilotage de nos actions qui d'ici rayonnent sur l'Afrique de l'Ouest. En unissant la rigueur de la finance d'inclusion portée par la Marine Bank of Development (MBD) et la pureté des soins promulgués bénévolement par la Health Development Agency (HDA), nous évitons l'écueil de l'assistance stérile. Nous rendons les femmes souveraines de leurs terres et les jeunes filles maîtres de leur destin académique. »
              </p>
              <p>
                « Les projets clés comme FEFA, CFAE, et FCT changent durablement la destinée de milliers de familles. Derrière chaque chiffre de notre tableau de bord d'impact, il y a une jeune fille fière sur son vélo, une paysanne enregistrée sur son titre foncier, et une entrepreneure qui de ses mains propulse l'économie éthique de demain. »
              </p>
            </div>

            <div className="mt-6 flex flex-col md:flex-row gap-4 items-start md:items-center">
              <div className="flex gap-1 text-[#C9A84C]">
                <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
              </div>
              <span className="text-xs text-gray-500 font-mono">
                Récépissé inter-ministériel d'approbation d’Abidjan · Enregistrement N° 0493
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* Founder section — Fondateur à gauche, photo à droite */}
      <section className="py-20 px-6 border-y border-[#C9A84C]/40 bg-gradient-to-br from-[#C9A84C] to-[#E8D5A3]" id="founder-message">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <span className="text-[#0D2B45]/60 font-mono text-xs font-bold uppercase tracking-[0.2em] block">Vision & Fondation</span>
              <h3 className="font-heading text-2xl md:text-3xl text-[#0D2B45] font-bold uppercase tracking-wide mt-1 mb-5">
                Le Mot du Fondateur
              </h3>
              <div className="font-serif italic text-[#0D2B45]/85 leading-relaxed text-sm space-y-4">
                <p>
                  « La Marine Foundation Global est née d'une conviction profonde : l'Afrique ne manque pas de ressources, elle manque de ponts entre ses intelligences et ses opportunités. Mon parcours m'a conduit des couloirs feutrés de la diplomatie internationale aux marchés animés d'Abidjan, et j'ai compris que la véritable souveraineté se construit dans le coude-à-coude avec les communautés. »
                </p>
                <p>
                  « En fondant cette organisation, j'ai voulu créer un écosystème où l'excellence maritime, l'inclusion financière et la dignité sanitaire ne sont pas des privilèges mais des droits accessibles. Chaque programme — des bourses CFAE aux microcrédits FEFA — est une brique posée sur le chantier d'une Afrique fière, capable et prospère. »
                </p>
                <p>
                  « Je remercie chaque partenaire, chaque bénévole et chaque bénéficiaire qui fait de cette vision une réalité tangible. Le chemin est long, mais la mer qui borde nos côtes nous rappelle chaque jour que l'horizon est infini pour ceux qui osent voguer. »
                </p>
              </div>
              <div className="mt-6">
                <p className="font-heading text-sm font-bold text-[#0D2B45] uppercase tracking-wide">S.E. Tomeo</p>
                <p className="text-xs text-[#0D2B45]/70 font-mono">Fondateur & Président du Conseil Stratégique</p>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative">
                <div className="w-64 h-64 md:w-80 md:h-80 rounded-2xl overflow-hidden shadow-2xl border-4 border-white/40">
                  <img
                    src={founderImage}
                    alt="S.E. Tomeo — Fondateur"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-[#0D2B45]/10 rounded-full blur-2xl pointer-events-none"></div>
                <div className="absolute -top-4 -left-4 w-16 h-16 bg-white/20 rounded-full blur-xl pointer-events-none"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive horizontal/vertical timeline with parallax background */}
      <section ref={timelineSectionRef} className="relative text-white py-20 px-6 border-y border-[#C9A84C]/25 overflow-hidden" id="timeline-exploration">
        {/* Parallax background image — Slide 2 */}
        <div
          ref={timelineBgRef}
          className="absolute inset-0 bg-fixed bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${slide2Bg})` }}
        ></div>
        {/* Subtle gradient overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D2B45]/20 via-[#0D2B45]/50 to-[#0D2B45]/70"></div>

        <div ref={timelineContentRef} className={`max-w-7xl mx-auto relative z-10 transition-all duration-700 ease-out ${timelineVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          
          <div className="text-center mb-12">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Genèse d'Ampleur</span>
            <h3 className="font-heading text-2xl md:text-3xl text-white font-medium uppercase tracking-wider mt-2">La Ligne de Vie de la Fondation</h3>
            <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
          </div>

          {/* Interactive timeline slider nodes */}
          <div className="flex justify-between items-center max-w-3xl mx-auto relative mb-12">
            <div className="absolute left-0 right-0 h-0.5 bg-[#1A4A6B] z-0"></div>
            {timelineEvents.map((event, idx) => {
              const isSelected = selectedTimelineIndex === idx;
              return (
                <button
                  key={event.year}
                  onClick={() => setSelectedTimelineIndex(idx)}
                  className={`relative z-10 w-11 h-11 rounded-full flex items-center justify-center font-heading text-xs font-bold transition-all focus:outline-none border-2 ${
                    isSelected 
                      ? 'bg-[#C9A84C] text-[#0D2B45] border-[#E8D5A3] scale-110 shadow-2xl' 
                      : 'bg-[#0D2B45] text-[#E8D5A3] border-[#1A4A6B] hover:border-[#C9A84C]'
                  }`}
                >
                  {event.year}
                </button>
              );
            })}
          </div>

          <div className="max-w-xl mx-auto p-6 md:p-8 bg-[#0d2134]/90 rounded-2xl border border-[#C9A84C]/20 shadow-2xl animate-in fade-in duration-300 backdrop-blur-sm">
            <span className="text-[#C9A84C] font-mono text-2xl font-bold tracking-widest">{timelineEvents[selectedTimelineIndex].year}</span>
            <h4 className="font-heading text-base font-semibold uppercase text-white mt-1 mb-3">
              {timelineEvents[selectedTimelineIndex].title}
            </h4>
            <p className="text-gray-300 text-xs leading-relaxed font-sans">
              {timelineEvents[selectedTimelineIndex].description}
            </p>
          </div>

        </div>
      </section>

      {/* Vision, Mission, and Values Grid */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Souveraineté Éthique</span>
          <h3 className="font-heading text-2xl md:text-3xl text-[#0D2B45] font-semibold uppercase tracking-wider mt-2">Vision, Mission & Valeurs</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          
          <div className="bg-slate-50 p-6 rounded-xl border border-gray-100 hover:border-[#C9A84C]/40 transition-all flex flex-col justify-between">
            <div>
              <Landmark className="w-8 h-8 text-[#C9A84C] mb-4" />
              <h4 className="font-heading text-base font-semibold uppercase tracking-wide text-[#0D2B45] mb-2">Inclusion Financière</h4>
              <p className="text-gray-600 text-xs leading-relaxed">
                Rejeter les barrières du nantissement bancaire traditionnel pour offrir à chaque femme les clés fondamentales de l'autonomie matérielle.
              </p>
            </div>
            <span className="text-[#C9A84C] font-mono text-[9px] uppercase tracking-widest font-bold mt-4">Pôle finance</span>
          </div>

          <div className="bg-slate-50 p-6 rounded-xl border border-gray-100 hover:border-[#C9A84C]/40 transition-all flex flex-col justify-between">
            <div>
              <GraduationCap className="w-8 h-8 text-[#C9A84C] mb-4" />
              <h4 className="font-heading text-base font-semibold uppercase tracking-wide text-[#0D2B45] mb-2">Excellence Académique</h4>
              <p className="text-gray-600 text-xs leading-relaxed">
                Donner accès aux meilleurs savants océaniques de l'OMI et à des carrières d’avenir durables pour ancrer le leadership de demain.
              </p>
            </div>
            <span className="text-[#C9A84C] font-mono text-[9px] uppercase tracking-widest font-bold mt-4">Pôle académique</span>
          </div>

          <div className="bg-slate-50 p-6 rounded-xl border border-gray-100 hover:border-[#C9A84C]/40 transition-all flex flex-col justify-between">
            <div>
              <Heart className="w-8 h-8 text-[#C9A84C] mb-4" />
              <h4 className="font-heading text-base font-semibold uppercase tracking-wide text-[#0D2B45] mb-2">Secours Communautaire</h4>
              <p className="text-gray-600 text-xs leading-relaxed">
                Apporter gratuitement aux nourrissons, mères et vieillards isolés des soins primaires universellement dignes.
              </p>
            </div>
            <span className="text-[#C9A84C] font-mono text-[9px] uppercase tracking-widest font-bold mt-4">Pôle sanitaire</span>
          </div>

          <div className="bg-[#0D2B45] text-white p-6 rounded-xl border border-[#C9A84C] flex flex-col justify-between">
            <div>
              <ShieldCheck className="w-8 h-8 text-[#C9A84C] mb-4" />
              <h4 className="font-heading text-base font-semibold uppercase tracking-wide text-[#C9A84C] mb-2">Supranationalité</h4>
              <p className="text-gray-300 text-xs leading-relaxed">
                Fédérer sous un seul pavillon global le savoir, l'esprit d'entreprise et les technologies de l'environnement des cinq océans.
              </p>
            </div>
            <span className="text-[#E8D5A3] font-mono text-[9px] uppercase tracking-widest font-bold mt-4 font-semibold">Pavillon dôme</span>
          </div>

        </div>
      </section>

      {/* Organigramme interactif de la fondation */}
      <section className="bg-[#E8D5A3]/40 py-20 px-6 border-y border-[#C9A84C]/20" id="governance-framework">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center mb-12">
            <span className="text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Dôme Hiérarchique</span>
            <h3 className="font-heading text-2xl md:text-3xl text-[#0D2B45] font-semibold uppercase tracking-wide mt-2">
              Organigramme Interactif
            </h3>
            <div className="w-12 h-1 bg-[#C9A84C] mx-auto mt-3"></div>
            <p className="text-gray-600 text-xs max-w-md mx-auto mt-3">
              Cliquez sur les sphères hiérarchiques de la fondation pour inspecter leurs rattachés directs et les préretraits comptables.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            
            {/* Interactive Hierarchy Flow Diagram */}
            <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#C9A84C]/25 flex flex-col gap-4 justify-center">
              
              {/* Node 1: Board of trustees */}
              <div className="text-center relative">
                <button
                  onClick={() => setSelectedOrgNode('bot')}
                  className={`px-6 py-2.5 rounded-lg font-heading text-xs uppercase font-bold tracking-widest border transition-all ${
                    selectedOrgNode === 'bot' 
                      ? 'bg-[#0D2B45] text-white border-[#C9A84C] scale-102 shadow-lg' 
                      : 'bg-slate-50 text-[#0D2B45] border-gray-200 hover:border-[#C9A84C]'
                  }`}
                >
                  Conseil de Tutelle International <br /> (Marine Foundation Ltd.)
                </button>
                <div className="w-0.5 h-6 bg-[#C9A84C] mx-auto"></div>
              </div>

              {/* Node 2: President africa (Koura) */}
              <div className="text-center relative">
                <button
                  onClick={() => setSelectedOrgNode('pres')}
                  className={`px-8 py-3.5 rounded-lg font-heading text-xs uppercase font-bold tracking-widest border transition-all relative z-10 ${
                    selectedOrgNode === 'pres' 
                      ? 'bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] border-[#0D2B45] scale-105 shadow-xl' 
                      : 'bg-slate-50 text-[#0D2B45] border-gray-200 hover:border-[#C9A84C]'
                  }`}
                >
                  Présidente Déléguée Afrique <br /> Mme Koura Niele Ouattara
                </button>
                <div className="w-0.5 h-6 bg-[#C9A84C] mx-auto"></div>
              </div>

              {/* Node 3: Regional Committee branches */}
              <div className="grid grid-cols-3 gap-2 relative">
                <div className="absolute left-[16.6%] right-[16.6%] top-0 h-0.5 bg-[#C9A84C]"></div>
                
                <div className="text-center pt-2">
                  <div className="w-0.5 h-4 bg-[#C9A84C] mx-auto mb-2"></div>
                  <button
                    onClick={() => setSelectedOrgNode('finance')}
                    className={`w-full py-2 px-1 text-center font-mono text-[9px] uppercase font-bold rounded border transition-all ${
                      selectedOrgNode === 'finance'
                        ? 'bg-[#0D2B45] text-[#C9A84C] border-[#C9A84C] shadow'
                        : 'bg-slate-50 text-gray-500 border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    MBD Finance
                  </button>
                </div>

                <div className="text-center pt-2">
                  <div className="w-0.5 h-4 bg-[#C9A84C] mx-auto mb-2"></div>
                  <button
                    onClick={() => setSelectedOrgNode('education')}
                    className={`w-full py-2 px-1 text-center font-mono text-[9px] uppercase font-bold rounded border transition-all ${
                      selectedOrgNode === 'education'
                        ? 'bg-[#0D2B45] text-[#C9A84C] border-[#C9A84C] shadow'
                        : 'bg-slate-50 text-gray-500 border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    Secteur Académique
                  </button>
                </div>

                <div className="text-center pt-2">
                  <div className="w-0.5 h-4 bg-[#C9A84C] mx-auto mb-2"></div>
                  <button
                    onClick={() => setSelectedOrgNode('health')}
                    className={`w-full py-2 px-1 text-center font-mono text-[9px] uppercase font-bold rounded border transition-all ${
                      selectedOrgNode === 'health'
                        ? 'bg-[#0D2B45] text-[#C9A84C] border-[#C9A84C] shadow'
                        : 'bg-slate-50 text-gray-500 border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    HDA Santé & Urgence
                  </button>
                </div>

              </div>

            </div>

            {/* Org details panel */}
            <div className="lg:col-span-5 bg-[#0D2B45] text-white p-6 rounded-2xl border border-[#C9A84C]/30 flex flex-col justify-between">
              <div>
                <span className="text-[#C9A84C] font-mono text-[10px] uppercase font-bold tracking-wider block">Fiche d’attribution Node</span>
                
                {selectedOrgNode === 'bot' && (
                  <div className="mt-3">
                    <h4 className="font-heading text-lg font-medium text-white uppercase tracking-wide">Conseil de Tutelle International</h4>
                    <p className="text-gray-300 text-xs leading-relaxed mt-2">
                      Organe législatif suprême composé de directeurs et conseillers héraldiques internationaux de Suisse, du Royaume-Uni et du Cambodge. Valide l'allocation globale des budgets aux antennes régionales et certifie la stricte conformité comptable.
                    </p>
                    <ul className="text-xs text-[#E8D5A3] space-y-2.5 mt-4 font-mono font-medium">
                      <li>✓ Audit semestriel</li>
                      <li>✓ Accord multilatéral de secours</li>
                    </ul>
                  </div>
                )}

                {selectedOrgNode === 'pres' && (
                  <div className="mt-3">
                    <h4 className="font-heading text-lg font-medium text-white uppercase tracking-wide">Mme Koura Niele Ouattara</h4>
                    <p className="text-gray-300 text-xs leading-relaxed mt-2">
                      Directrice et Présidente Afrique, mandataire de la fondation pour de l’Afrique de l’Ouest. Elle détient le pouvoir de signature officiel pour l'ensemble des coopérations et la direction opérationnelle des 8 agences d'excellence d'Abidjan Cocody.
                    </p>
                    <ul className="text-xs text-[#E8D5A3] space-y-2.5 mt-4 font-mono font-medium">
                      <li>✓ Mandat supranational Afrique de l’Ouest</li>
                      <li>✓ Siège officiel basé à Abidjan Cocody</li>
                    </ul>
                  </div>
                )}

                {selectedOrgNode === 'finance' && (
                  <div className="mt-3">
                    <h4 className="font-heading text-lg font-medium text-white uppercase tracking-wide">Marine Bank of Development (MBD)</h4>
                    <p className="text-gray-300 text-xs leading-relaxed mt-2">
                      Piloté par le conseil d'administration de la microfinance éthique, ce bras financier suit l’épargne, l’aide logistique et les microcrédits du projet FEFA et FCT.
                    </p>
                    <ul className="text-xs text-[#E8D5A3] space-y-2.5 mt-4 font-mono font-medium">
                      <li>✓ Octroi de 450 000€ d’aide de l'OIF</li>
                    </ul>
                  </div>
                )}

                {selectedOrgNode === 'education' && (
                  <div className="mt-3">
                    <h4 className="font-heading text-lg font-medium text-white uppercase tracking-wide">Pôle Océans & Écoles</h4>
                    <p className="text-gray-300 text-xs leading-relaxed mt-2">
                      Regroupe la *Global University*, le *Sea Campus Universal* et l’encadrement éducatif des jeunes filles via le *Marine Children Club* et le projet *CFAE*.
                    </p>
                    <ul className="text-xs text-[#E8D5A3] space-y-2.5 mt-4 font-mono font-medium">
                      <li>✓ Supervision de 2 000 boursières</li>
                      <li>✓ Convention scientifique d'excellence</li>
                    </ul>
                  </div>
                )}

                {selectedOrgNode === 'health' && (
                  <div className="mt-3">
                    <h4 className="font-heading text-lg font-medium text-white uppercase tracking-wide">HDA & Sea of Dreams</h4>
                    <p className="text-gray-300 text-xs leading-relaxed mt-2">
                      Gère les urgences sanitaires mobiles et le dôme d'écoute psychomoteur rattaché à l’autonomisation des mères isolées.
                    </p>
                    <ul className="text-xs text-[#E8D5A3] space-y-2.5 mt-4 font-mono font-medium">
                      <li>✓ 8 000+ consultations gratuites</li>
                      <li>✓ Halte-garderie solidaire à Cocody</li>
                    </ul>
                  </div>
                )}

              </div>

              <div className="mt-6 pt-4 border-t border-white/5 flex justify-between items-center text-[10px] font-mono text-gray-500 uppercase">
                <span>Régularité certifiée</span>
                <span className="text-[#C9A84C] font-bold">✓ RGPD Secure</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Governance & Council */}
      <section className="py-20 px-6 max-w-7xl mx-auto" id="governance-council">
        <div className="text-center mb-12">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Conseil d’Administration</span>
          <h3 className="font-heading text-2xl md:text-3xl text-[#0D2B45] font-semibold uppercase tracking-wider mt-2">
            Instances de Gouvernance
          </h3>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {governanceCouncil.sort((a, b) => a.sortOrder - b.sortOrder).map((member) => {
            return (
              <div key={member.id} className="bg-slate-50 rounded-xl p-5 border border-gray-100 flex flex-col items-center text-center hover:shadow-xl transition-all">
                <div className="relative w-20 h-20 rounded-full overflow-hidden border border-[#C9A84C] bg-white p-1 mb-4">
                  {member.photo ? (
                    <img 
                      src={member.photo} 
                      alt={member.name} 
                      className="w-full h-full object-cover rounded-full"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#0D2B45] text-[#C9A84C] text-lg font-bold rounded-full">
                      {member.name.charAt(0)}
                    </div>
                  )}
                </div>
                <h4 className="font-heading text-sm font-semibold text-[#0D2B45] uppercase tracking-wide leading-tight mb-1">{member.name}</h4>
                <p className="text-[10px] text-[#C9A84C] font-mono uppercase font-bold tracking-wide mb-3">{member.title}</p>
                <p className="text-gray-500 text-xs leading-relaxed font-sans">{member.bio}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dynamic Organizational Chart — carrousel de cartes membres */}
      <OrganigramSection />

      {/* Annual Reports Carousel — 5 most recent */}
      <section className="py-20 px-6 max-w-7xl mx-auto scroll-mt-20 border-t border-gray-100" id="annual-reports">
        <div className="text-center mb-12">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Audits & Résultats Annuels</span>
          <h3 className="font-heading text-2xl md:text-3xl text-[#0D2B45] font-semibold uppercase tracking-wider mt-2">
            Rapports d'Impact Annuels Consolidés
          </h3>
          <div className="w-12 h-1 bg-[#C9A84C] mx-auto mt-3"></div>
          <p className="text-gray-500 text-xs max-w-md mx-auto mt-3">
            Accédez aux bilans officiels signés par le secrétariat d'Abidjan Cocody représentant la traçabilité de nos interventions et nos états d'impact par pays.
          </p>
        </div>

        {/* Carousel — 3 at a time */}
        <div className="relative">
          <div className="overflow-hidden rounded-2xl">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${carouselIndex * (100 / 3)}%)` }}
            >
              {annualReports.slice(0, 5).map((report) => (
                <div key={report.fileName} className="w-1/3 shrink-0 px-2">
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-[#C9A84C]/45 hover:shadow-xl transition-all shadow-sm flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xl font-black font-mono text-[#0D2B45]/20 tracking-wider">
                          {report.year}
                        </span>
                        <span className={`text-[8px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${report.color}`}>
                          {report.badge}
                        </span>
                      </div>
                      <h4 className="font-heading text-xs font-semibold uppercase tracking-wide text-[#0D2B45] mb-1.5 leading-snug">
                        {report.title}
                      </h4>
                      <p className="text-gray-500 text-[10px] leading-relaxed font-sans mb-4 line-clamp-3">
                        {report.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-gray-50 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-gray-400 font-mono text-[9px]">
                        <span>📁 PDF</span>
                        <span className="opacity-40">·</span>
                        <span>{report.fileSize}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {report.fileUrl && (
                          <button
                            onClick={() => handleView(report)}
                            className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-[#0D2B45] font-mono text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1"
                          >
                            <Eye className="w-2.5 h-2.5" />
                            <span>Voir</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleDownload(report)}
                          className="px-3 py-1.5 rounded-lg bg-[#0D2B45] text-[#E8D5A3] hover:bg-[#C9A84C] hover:text-[#0D2B45] font-mono text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 shadow"
                        >
                          <span>Télécharger</span>
                          <ArrowDown className="w-2.5 h-2.5 text-[#C9A84C]" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Carousel controls */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              onClick={() => setCarouselIndex(Math.max(0, carouselIndex - 1))}
              disabled={carouselIndex === 0}
              className="p-2 rounded-full border border-gray-200 text-gray-500 hover:bg-[#0D2B45] hover:text-[#C9A84C] hover:border-[#C9A84C] transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Dots — one per group of 3 */}
            <div className="flex gap-2">
              {Array.from({ length: carouselCount }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCarouselIndex(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === carouselIndex ? 'bg-[#C9A84C] scale-125' : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={() => setCarouselIndex(Math.min(carouselCount - 1, carouselIndex + 1))}
              disabled={carouselIndex >= carouselCount - 1}
              className="p-2 rounded-full border border-gray-200 text-gray-500 hover:bg-[#0D2B45] hover:text-[#C9A84C] hover:border-[#C9A84C] transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 rotate-180" />
            </button>
          </div>

          {/* Voir plus */}
          {setActiveView && (
            <div className="text-center mt-6">
              <button
                onClick={() => setActiveView('reports')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0D2B45] text-[#E8D5A3] hover:bg-[#C9A84C] hover:text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md"
              >
                <span>Voir tous les rapports</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Audit reports & PDF resources */}
      <section className="bg-[#0b2134] text-white py-20 px-6 border-t border-[#C9A84C]/25" id="reports-pdf-downloads">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Transparence Absolue</span>
            <h3 className="font-heading text-2xl md:text-3xl font-medium uppercase tracking-wider text-white mt-1 mb-4">
              Rapports Annuels et Techniques
            </h3>
            <p className="text-gray-400 text-xs leading-relaxed mb-6 font-sans">
              La fondation applique les plus hauts standards fiduciaires multilatéraux. Vous pouvez générer et télécharger nos derniers audits budgétaires conformes aux accords OIF / Banque Mondiale en cliquant ci-contre.
            </p>

            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-1.5 text-xs text-[#E8D5A3]">
                <ShieldCheck className="w-4 h-4 text-[#C9A84C]" />
                <span className="font-mono">Audit KPMG/Accords consolidés</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#E8D5A3]">
                <UserCheck className="w-4 h-4 text-[#C9A84C]" />
                <span className="font-mono">Secrétariat Abidjan approuvé</span>
              </div>
            </div>

            {setActiveView && (
              <button
                onClick={() => setActiveView('reports')}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C9A84C]/10 text-[#C9A84C] hover:bg-[#C9A84C] hover:text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border border-[#C9A84C]/30"
              >
                <span>Voir tous les rapports</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="lg:col-span-6 space-y-4">
            {hdaCliniques.map((report) => {
              return (
                <div 
              key={report.title} 
              className="bg-[#0D2B45] p-4 rounded-xl border border-[#C9A84C]/20 hover:border-[#C9A84C] transition-all flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 sm:p-3 bg-[#1A4A6B] text-[#C9A84C] rounded-lg">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-heading text-sm text-white font-medium uppercase tracking-wide leading-tight">{report.title}</h4>
                      <div className="flex gap-3 text-[10px] text-gray-500 font-mono mt-1">
                        <span>Date : {report.date}</span>
                        <span>Taille : {report.fileSize}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {report.fileUrl && (
                      <button
                        onClick={() => handleView(report)}
                        className="p-2.5 rounded bg-transparent text-[#C9A84C]/60 hover:bg-[#C9A84C]/10 hover:text-[#C9A84C] transition-all border border-[#C9A84C]/10 hover:border-[#C9A84C]/30 cursor-pointer"
                        title="Visualiser"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDownload(report)}
                      className="p-2.5 rounded bg-[#C9A84C]/10 text-[#C9A84C] hover:bg-[#C9A84C] hover:text-[#0D2B45] transition-all border border-[#C9A84C]/20 cursor-pointer text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1"
                    >
                      <span>PDF</span>
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Dynamic Data Visualization (Requirement 2) */}
      <section className="py-20 px-6 max-w-7xl mx-auto scroll-mt-20" id="impact-data-visualization">
        <ImpactVisualizer language={language} />
      </section>

      {/* FAQ Accordion Section (Requirement 2) */}
      <section className="bg-[#fcf8ee] bg-[radial-gradient(#C9A84C_10%,transparent_100%)] bg-opacity-5 py-20 px-6 border-t border-[#C9A84C]/20" id="faq-accordion-section">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Support & Éclairages</span>
            <h3 className="font-heading text-2xl md:text-3xl text-[#0D2B45] font-semibold uppercase tracking-wider mt-2">
              {language === 'EN' ? 'Frequently Asked Questions' : language === 'PT' ? 'Perguntas Frequentes' : 'Questions Fréquentes'}
            </h3>
            <div className="w-12 h-1 bg-[#C9A84C] mx-auto mt-3"></div>
            <p className="text-gray-600 text-xs max-w-md mx-auto mt-3 leading-relaxed font-sans">
              {language === 'EN' 
                ? "Addressing critical inquiries about our programs, governance, and ground actions in Africa." 
                : language === 'PT'
                  ? "Esclarecendo as principais dúvidas sobre os nossos programas, governação e ações no terreno em África."
                  : "Retrouvez les réponses fondamentales concernant nos programmes, notre gouvernance et nos actions d'inclusion en Afrique."}
            </p>
          </div>

          <div className="space-y-4">
            {(language === 'EN' 
              ? [
                  {
                    q: "What is the primary mission of Marine Foundation Global in Africa?",
                    a: "Our fundamental objective is to build the 'Pacific Era For Ocean Civilizations' through the financial inclusion of women (FEFA project), academic excellence support for girls (CFAE project), and land tenure security (FCT project) in coastal Africa."
                  },
                  {
                    q: "How does the FEFA agricultural microcredit program work?",
                    a: "Supported by the Marine Bank of Development (MBD), the FEFA project provides micro-grants and pragmatic equipment such as farming tools and bicycles, guaranteeing 100% financial sovereignty for women engaged in local market gardening."
                  },
                  {
                    q: "What is the CFAE academic pillar?",
                    a: "The CFAE (Couture, Family, Art, Ecology) academic sponsorship program awards scholarships and emergency relief grants to prevent early dropouts of girls, paving the way for careers in oceanography and maritime studies."
                  },
                  {
                    q: "Is Marine Foundation Global a legally recognized institution?",
                    a: "Yes, the foundation is officially registered in Côte d'Ivoire as a public utility NGO under ministerial decree registration N° 0493/MIS/DGAT, with its West African headquarters located in Cocody, Abidjan."
                  },
                  {
                    q: "How are field survey contributions and data protected?",
                    a: "In strict compliance with global GDPR standards, all geolocated survey entries and opinions registered by our field investigators are fully encrypted and stored securely using IndexedDB local storage, synchronizing with the Abidjan main hub upon connection."
                  }
                ]
              : language === 'PT'
                ? [
                    {
                      q: "Qual é a principal missão da Marine Foundation Global em África?",
                      a: "O nosso objetivo fundamental é erguer a 'Era Pacífica para as Civilizações Oceânicas' através da inclusão financeira das mulheres (projeto FEFA), do apoio à excelência académica de raparigas (projeto CFAE) e da segurança da posse da terra (projeto FCT) na África costeira."
                    },
                    {
                      q: "Como funciona o programa de microcrédit agrícola FEFA?",
                      a: "Apoiado pelo Marine Bank of Development (MBD), o projeto FEFA concede micro-subsídios e assistência prática, como ferramentas agrícolas e bicicletas, garantindo 100% de soberania financeira para mulheres na horticultura local."
                    },
                    {
                      q: "O que é o pilar académico CFAE?",
                      a: "O programa de patrocínio escolar CFAE (Costura, Família, Arte, Ecologia) concede bolsas de estudo e de emergência para combater a evasão escolar precoce de raparigas, facilitando o acesso a carreiras na oceanografia e ciências marítimas."
                    },
                    {
                      q: "A Marine Foundation Global é uma instituição legalmente reconhecida?",
                      a: "Sim, a fundação está oficialmente registada na Costa do Marfim como uma ONG de utilidade pública sob o decreto ministerial N° 0493/MIS/DGAT, com a sua sede na África Ocidental em Cocody, Abidjan."
                    },
                    {
                      q: "Como são protegidos os dados das pesquisas e opiniões colhidas no terreno?",
                      a: "Em estrita conformidade com as normas RGPD globais, todos os relatórios e questionários georreferenciados pelos nossos investigadores são encriptados e armazenados localmente com segurança (IndexedDB), sincronizando com o centro em Abidjan ao detectar internet."
                    }
                  ]
                : [
                    {
                      q: "Quelle est la mission principale de Marine Foundation Global en Afrique ?",
                      a: "Notre objectif fondamental est d'ériger la 'Pacific Era For Ocean Civilizations' par l'inclusion financière des femmes (projet FEFA), le soutien académique d'excellence aux jeunes filles (projet CFAE) et la sécurisation foncière (projet FCT) en Afrique côtière."
                    },
                    {
                      q: "Comment fonctionne le programme de microcrédit agricole FEFA ?",
                      a: "Porté par la Marine Bank of Development (MBD), le projet FEFA octroie des subventions de micro-projets et des aides pragmatiques sous forme de matériel aratoire et de bicyclettes de transit, garantissant 100% de souveraineté financière pour le maraîchage local."
                    },
                    {
                      q: "Qu'est-ce que le dôme académique CFAE ?",
                      a: "Le programme d'insertion scolaire CFAE (Couture, Famille, Art, Écologie) octroie des bourses d'études et de secours pour lutter contre la déscolarisation précoce des jeunes filles, favorisant l'accès aux carrières scientifiques, universitaires et maritimes."
                    },
                    {
                      q: "Marine Foundation Global est-elle une institution légalement reconnue ?",
                      a: "Oui, la fondation est enregistrée en Côte d'Ivoire en tant qu'ONG d'excellence d'utilité publique sous le récépissé interministériel de tutelle administrative N° 0493/MIS/DGAT, avec son dôme Afrique établi à Abidjan, Cocody."
                    },
                    {
                      q: "Comment les données d'opinions de terrain sont-elles protégées ?",
                      a: "Conformément au RGPD universel, toutes les fiches de terrain et sondages géoréférencés enregistrés par nos enquêteurs font l'objet d'un chiffrement robuste et d'une persistance locale sécurisée (IndexedDB) permettant une synchronisation autonome vers le dôme central."
                    }
                  ]
            ).map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div 
                  key={idx} 
                  className={`bg-white rounded-xl border transition-all duration-300 ${
                    isOpen 
                      ? 'border-[#C9A84C] shadow-lg ring-1 ring-[#C9A84C]/50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  id={`faq-accordion-item-${idx}`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 focus:outline-none cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-3">
                      <HelpCircle className={`w-4.5 h-4.5 shrink-0 transition-colors ${isOpen ? 'text-[#C9A84C]' : 'text-gray-400'}`} />
                      <span className="font-heading text-xs sm:text-sm font-semibold text-[#0D2B45] tracking-wide uppercase leading-snug">
                        {faq.q}
                      </span>
                    </div>
                    <div className={`p-1.5 rounded-full transition-all shrink-0 ${isOpen ? 'bg-[#C9A84C]/15 text-[#C9A84C]' : 'bg-slate-50 text-gray-400'}`}>
                      <ChevronDown className={`w-4 h-4 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  <div 
                    className={`overflow-hidden transition-all duration-300 ${
                      isOpen ? 'max-h-56 opacity-100 border-t border-gray-100' : 'max-h-0 opacity-0 pointer-events-none'
                    }`}
                  >
                    <p className="px-5 py-4 text-xs text-gray-600 leading-relaxed font-sans bg-slate-50/50">
                      {faq.a}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Certifications and acknowledgements badges */}
      <section className="bg-white py-14 px-6 border-b border-[#C9A84C]/25" id="certifications-acknowledgements">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Plaquettes Officielles</span>
            <h3 className="font-heading text-lg md:text-xl text-[#0D2B45] font-semibold uppercase tracking-wider mt-1">Certifications & Agréments</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {certifications.map((cert) => {
              return (
                <div key={cert.name} className="p-5 bg-slate-50/50 rounded-xl border border-[#C9A84C]/10 text-center flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-[#0D2B45] text-[#C9A84C] flex items-center justify-center p-2 mb-3 shadow">
                    <span className="text-sm">★</span>
                  </div>
                  <span className="text-gray-400 font-mono text-[9px] uppercase block tracking-wider">{cert.code}</span>
                  <h4 className="font-heading text-[#0D2B45] text-sm font-semibold uppercase tracking-wide mt-1.5 mb-1">{cert.name}</h4>
                  <p className="text-gray-500 text-xs leading-relaxed font-sans">{cert.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PdfViewerModal report={previewReport} onClose={() => setPreviewReport(null)} />
    </div>
  );
}
