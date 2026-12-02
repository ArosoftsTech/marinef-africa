import { useState, useEffect } from 'react';
import { CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import { supabase, isSupabaseAvailable } from '../../lib/supabase';
import { mapDbCharteImpactToSiteCharteImpact, mapDbImpactProgressToSiteImpactProgress } from '../../lib/db';
import { logger } from '../../lib/logger';

/* ─── CHARTE D'IMPACT (SECONDS) ────────────────────────────────
   Valeurs de secours : utilisées telles quelles si la base est vide
   ou injoignable. Sinon, les entrées actives de la table
   `charte_impact` (console admin) remplacent ce tableau.
   ────────────────────────────────────────────────────────────── */
interface CharteItem {
  title: string;
  desc: string;
}

const CHARTE_FALLBACK: CharteItem[] = [
  { title: "Équité certifiée", desc: "Chaque programme implique la parité de gestion. 100% des fonds MBD de coopératives sont rattachés directement à des femmes." },
  { title: "Zéro déchet & zéro épargne stérile", desc: "Les excédents de change sont investis à 100% dans des bourses d'études scientifiques urgentes." },
  { title: "Audit décentralisé", desc: "Publication biannuelle des registres et de la feuille de route opérationnelle visée par le secrétariat général d'Abidjan." },
];

const FUNDING_FALLBACK = '742 000 EUR requis pour 2026';

/* Barres de progression "Suivi des financements" — valeurs de secours
   identiques au rendu actuel ; remplacées par la table `impact_progress`
   (console admin) lorsque celle-ci contient des entrées actives. */
interface ProgressBar {
  label: string;
  pct: number;
  dark?: boolean;
}

const PROGRESS_FALLBACK: ProgressBar[] = [
  { label: "Scolarisation des filles (bourses, équipements, manuels)", pct: 85 },
  { label: "Microcrédits de démarrage MBD", pct: 72 },
  { label: "Sécurisation de la souveraineté foncière rurale (FCT)", pct: 45, dark: true },
];

export default function HomeCharter({ setActiveView }: { setActiveView: (v: string) => void }) {
  // Charte publiée depuis la base (console admin) ; fallback : constantes locales.
  const [charteItems, setCharteItems] = useState<CharteItem[]>(CHARTE_FALLBACK);
  const [fundingText, setFundingText] = useState(FUNDING_FALLBACK);
  const [progressBars, setProgressBars] = useState<ProgressBar[]>(PROGRESS_FALLBACK);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      if (!isSupabaseAvailable()) return;
      try {
        const { data, error } = await supabase
          .from('charte_impact')
          .select('*')
          .eq('actif', true)
          .order('sort_order', { ascending: true });
        if (error) throw error;
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          const mapped = data.map(mapDbCharteImpactToSiteCharteImpact);
          setCharteItems(mapped.map(item => ({ title: item.title, desc: item.description })));
          // Besoin de financement : première entrée renseignée, sinon valeur par défaut
          const funding = mapped.find(item => item.besoinFinancement)?.besoinFinancement;
          if (funding) setFundingText(funding);
        }
      } catch (err) {
        logger.error('[HomeCharter] Supabase fetch failed:', err);
      }
      try {
        const { data: progressData, error: progressError } = await supabase
          .from('impact_progress')
          .select('*')
          .eq('actif', true)
          .order('sort_order', { ascending: true });
        if (progressError) throw progressError;
        if (!cancelled && Array.isArray(progressData) && progressData.length > 0) {
          setProgressBars(progressData.map(mapDbImpactProgressToSiteImpactProgress)
            .map(bar => ({ label: bar.label, pct: bar.pct, dark: bar.dark })));
        }
      } catch (err) {
        logger.error('[HomeCharter] Supabase progress fetch failed:', err);
      }
    };
    refresh();
    window.addEventListener('mfg_data_changed', refresh);
    return () => {
      cancelled = true;
      window.removeEventListener('mfg_data_changed', refresh);
    };
  }, []);

  return (
    <section className="bg-white dark:bg-[#07192A] py-20 px-6" id="impact-and-metrics-section">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          <span className="text-[#0B2545] dark:text-[#E8D5A3] font-sans text-xs md:text-sm font-semibold tracking-[0.035em] uppercase block text-left">
            Suivi des financements
          </span>
          <h3 className="font-heading text-2xl md:text-3xl lg:text-4xl text-[#0B2545] dark:text-white font-bold tracking-normal mt-2 mb-4">
            Gouvernance transparente &amp; impacts vérifiés
          </h3>
          <div className="w-16 h-0.5 bg-[#C9A84C] mb-6" />
          <p className="text-slate-700 dark:text-slate-200 text-base leading-relaxed mb-6 font-sans">
            Nos donateurs et partenaires suivent en temps réel le déploiement opérationnel et financier. En accord absolu avec les processus de transparence et la conformité légale, chaque centime injecté est rattaché à un indicateur d'action précis approuvé par nos auditeurs.
          </p>
          <div className="space-y-6">
            {progressBars.map((bar, i) => (
              <div key={i}>
                <div className="flex justify-between items-center text-sm font-sans font-semibold text-[#0B2545] dark:text-gray-200 mb-2">
                  <span>{bar.label}</span>
                  <span className="text-[#0B2545] dark:text-[#E8D5A3] font-bold">{bar.pct}% d'objectifs atteints</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-white/10 h-2.5 rounded-full overflow-hidden border border-slate-200 dark:border-white/5">
                  <div className={`h-full rounded-full transition-all duration-700 ${bar.dark ? 'bg-[#1A4A6B]' : 'bg-[#C9A84C]'}`} style={{ width: `${bar.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0D2B45] p-8 md:p-10 rounded-3xl border border-[#C9A84C]/30 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 px-3.5 py-1 bg-[#C9A84C] text-[#0D2B45] font-sans text-xs font-bold uppercase tracking-[0.035em] rounded-bl-xl shadow-sm">
            Plaquette officielle
          </div>
          <div className="flex items-center gap-2.5 mb-4 pb-4 border-b border-[#C9A84C]/20">
            <ShieldCheck className="w-6 h-6 text-[#C9A84C]" />
            <h4 className="font-heading text-xl font-bold text-[#E8D5A3]">Notre charte d'impact en Afrique</h4>
          </div>
          <div className="space-y-4 text-sm leading-relaxed font-sans text-slate-200">
            {charteItems.map((item, i) => (
              <div key={i} className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#C9A84C] shrink-0 mt-0.5" />
                <p><strong className="text-white font-semibold">{item.title}</strong> : {item.desc}</p>
              </div>
            ))}
          </div>
          <div className="bg-gradient-to-br from-[#1A4A6B]/50 to-[#0A1F33] p-6 rounded-2xl border border-[#C9A84C]/25 mt-6 text-center">
            <span className="text-slate-300 font-sans text-xs md:text-sm font-semibold uppercase tracking-[0.035em] block">Besoins de financement d'urgence</span>
            <span className="text-[#E8D5A3] font-heading font-bold text-2xl mt-1.5 block">{fundingText}</span>
            <button onClick={() => setActiveView('donate')}
              className="mt-4 px-7 py-3.5 min-h-[46px] bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] hover:from-[#E8D5A3] hover:to-[#C9A84C] text-[#0D2B45] font-sans font-bold text-sm rounded-xl transition-all active:scale-[0.98] cursor-pointer shadow-md inline-flex items-center gap-2">
              <span>Parcourir les formulaires de don</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
