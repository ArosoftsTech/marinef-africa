import { useCallback } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useHomeState } from '../components/home/useHomeState';
import HomeHero from '../components/home/HomeHero';
import HomeStatsBanner from '../components/home/HomeStatsBanner';
import HomeMissionAxes from '../components/home/HomeMissionAxes';
import HomeFeaturedProjects from '../components/home/HomeFeaturedProjects';
import HomeGovernance from '../components/home/HomeGovernance';
import HomeTestimonials from '../components/home/HomeTestimonials';
import HomePartners from '../components/home/HomePartners';
import HomeQuickActions from '../components/home/HomeQuickActions';
import { useSEO } from '../hooks/useSEO';
import type { AppLanguageUpper } from '../lib/i18n';

interface HomeProps {
  setActiveView: (view: string) => void;
  setSelectedProject: (proj: any) => void;
  setSelectedArticle: (post: any) => void;
  language?: AppLanguageUpper;
}

export default function Home({ setActiveView, setSelectedProject, setSelectedArticle, language = 'FR' }: HomeProps) {
  useSEO({
    title: 'Marine Foundation Africa',
    description: "Une alliance d'impact oeuvrant pour la souveraineté africaine via cinq axes : santé, éducation, entrepreneuriat féminin et écologie côtière."
  });

  const s = useHomeState(language);

  const handleExplore = useCallback(() => {
    setActiveView('about');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [setActiveView]);

  return (
    <div className="flex flex-col min-h-full" id="home-view-container">
      <HomeHero s={s.hero} setActiveView={setActiveView} />
      <HomeStatsBanner />
      <HomeMissionAxes s={s} />

      <motion.section
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-5xl mx-auto px-6 py-10 w-full"
      >
        <div className="bg-gradient-to-r from-[#0D2B45] via-[#123654] to-[#0D2B45] text-white p-8 md:p-10 rounded-3xl border border-[#C9A84C]/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#C9A84C]/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 max-w-xl">
            <span className="text-[#C9A84C] font-mono text-[10px] uppercase font-bold tracking-[0.25em] block mb-2">Héritage & Gouvernance</span>
            <h4 className="font-heading text-xl md:text-2xl font-medium tracking-wide uppercase text-white">Une alliance d'impact panafricaine</h4>
            <p className="text-gray-300 text-xs mt-2 leading-relaxed font-sans">Depuis notre siège régional à Cocody, Abidjan, nous unissons finance éthique, technologies marines et élévation sociale.</p>
          </div>
          <button onClick={handleExplore}
            className="relative z-10 shrink-0 px-6 py-3.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] hover:from-[#E8D5A3] hover:to-[#C9A84C] text-[#0D2B45] font-heading font-semibold text-xs tracking-wider uppercase rounded-xl transition-all duration-200 shadow-md active:scale-[0.98] cursor-pointer inline-flex items-center gap-2">
            <span>{s.language === 'EN' ? "Discover Our Headquarters History" : s.language === 'PT' ? "Descobrir Nossa História do Siège" : "Découvrir l'Histoire de notre Siège"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.section>

      <HomeFeaturedProjects s={s} setActiveView={setActiveView} setSelectedProject={setSelectedProject} />
      <HomeGovernance setActiveView={setActiveView} />
      <HomeTestimonials s={s} />
      <HomePartners setActiveView={setActiveView} />
      {/* HomeQuickActions FAB (lightning bolt) disabled per Spec C to prevent masking content; actions exist in main navigation */}
    </div>
  );
}
