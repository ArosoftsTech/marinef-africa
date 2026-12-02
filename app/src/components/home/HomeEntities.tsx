import { ArrowRight } from 'lucide-react';
import { ENTITY_PROFILES } from '../../data/mockData';

export default function HomeEntities({ setActiveView }: { setActiveView: (v: string) => void }) {
  return (
    <section
      className="bg-gradient-to-b from-[#0b2134] to-[#07192A] py-14 px-6 border-b border-[#C9A84C]/20 text-white"
      id="entities-overview"
    >
      <div className="max-w-4xl mx-auto text-center">
        <span className="text-[#E8D5A3] font-sans text-xs md:text-sm font-semibold uppercase tracking-[0.035em] block">
          Souveraineté opérationnelle
        </span>
        <h3 className="font-heading text-2xl md:text-3xl text-white font-bold tracking-normal mt-2">
          8 organes autonomes de prospérité
        </h3>
        <p className="text-slate-300 text-sm md:text-base max-w-xl mx-auto mt-3 font-sans leading-relaxed">
          Agences gouvernementales, éducatives et industrielles déployées en Afrique de l'Ouest pour asseoir la souveraineté maritime.
        </p>

        <div className="flex flex-wrap justify-center gap-2.5 mt-6">
          {ENTITY_PROFILES.slice(0, 8).map((entity) => (
            <span
              key={entity.id}
              className="px-3.5 py-1.5 rounded-lg border border-white/20 bg-[#0D2B45]/90 font-sans text-xs md:text-sm font-bold tracking-wide text-slate-200 hover:text-white hover:border-[#C9A84C]/50 transition-colors"
            >
              {entity.acronym}
            </span>
          ))}
        </div>

        <button
          onClick={() => { setActiveView('entities'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="mt-8 inline-flex items-center gap-2 px-8 py-3.5 min-h-[46px] bg-transparent border border-[#C9A84C] hover:bg-[#C9A84C]/15 text-[#E8D5A3] hover:text-white font-sans font-bold text-sm rounded-xl transition-all active:scale-[0.98] cursor-pointer shadow-sm"
        >
          <span>Découvrir les 8 agences</span>
          <ArrowRight className="w-4 h-4 text-[#C9A84C]" />
        </button>
      </div>
    </section>
  );
}
