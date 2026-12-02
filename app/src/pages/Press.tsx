import { FileText, Download, Quote, Image, ExternalLink, Calendar, Users } from 'lucide-react';
import { useToast } from '../components/ui/Toast';

export default function Press() {
  const { addToast } = useToast();
  const pressReleases = [
    {
      id: 1,
      title: "Signature historique d'accord bilatéral de secours entre la Marine Bank of Development et l'OIF",
      date: "14 Mai 2026",
      source: "Bureau d'Abidjan Cocody",
      summary: "Allocation consolidée de 450 000€ pour l'axe 'La Francophonie d'Elles' visant l'octroi d'outils maraîchers et d'épargne solidaire pour 1000 mamans de l'intérieur de la Côte d'Ivoire."
    },
    {
      id: 2,
      title: "Inauguration officielle du dôme technologique hydro-cinétique Waterotor par la présidente d'Afrique",
      date: "28 Mars 2026",
      source: "Abidjan - Lagune Comoé",
      summary: "Mme Koura Niele Ouattara pose la première turbine rurale autonome alimentant en électricité continue le pôle d'HDA soins et bourses scolaires de la moyenne Comoé."
    },
    {
      id: 3,
      title: "Lancement officiel du programme d'éveil académique CFAE par l'UNICEF et la Sea Campus Universal",
      date: "10 Janvier 2026",
      source: "Dôme central d'Abidjan",
      summary: "La distribution de 500 bicyclettes équipées d'un kit photométriques solaires pour sécuriser l’orientation de retour de cours des boursières."
    }
  ];

  const mediaMentions = [
    {
      outlet: "Jeune Afrique",
      quote: "Dans l'écosystème d’Afrique de l'Ouest, Marine Foundation trace une voie singulière en unissant finance éthique autonome et ingénierie de pointe.",
      date: "Avril 2026"
    },
    {
      outlet: "Fraternité Matin (Abidjan)",
      quote: "Une révolution du microcrédit à taux zéro conduite à Cocody. Les attestations foncières féminines sécurisent la souveraineté alimentaire d'Abidjan.",
      date: "Mai 2026"
    },
    {
      outlet: "OMI Eco-Marine News",
      quote: "Adossé à l'expertise océanographique, le concept supranational d'éveil d'outils maritimes de la Sea Campus Universal s'érige en modèle pour le golfe de Guinée.",
      date: "Février 2026"
    }
  ];

  const handleDownloadKit = (kitType: string) => {
    addToast('info', "Téléchargement Simulé", `Kit : ${kitType}\nPréparation des images HD et envoi sous format .ZIP.`);
  };

  return (
    <div className="bg-[#FDFDFD] min-h-full" id="press-kit-panel">
      
      {/* Banner */}
      <section className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] py-16 px-6 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em]">Espace Médias & Transparence</span>
          <h2 className="font-heading text-3xl md:text-5xl uppercase tracking-wider text-white mt-2">Communiqués & Kit Médias</h2>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
          <p className="text-gray-300 text-xs md:text-sm max-w-xl mx-auto mt-3 font-sans">
            Accédez à la documentation institutionnelle vérifiée et certifiée conforme d'Abidjan Cocody.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-16">
        
        {/* Kit Downloads Section */}
        <div className="bg-slate-50 border border-gray-150 p-6 md:p-8 rounded-2xl max-w-4xl mx-auto mb-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="text-[#C9A84C] font-mono text-[10px] uppercase font-bold tracking-widest block">Ressources pour journalistes</span>
            <h3 className="font-heading text-lg font-semibold text-[#0D2B45] uppercase tracking-wide mt-1.5 mb-3">Télécharger les Dossiers de Presse</h3>
            <p className="text-gray-600 text-xs leading-relaxed font-sans mb-4">
              Téléchargez nos communiqués officiels, logos en formats vectoriels et portraits HD autorisés de la direction rattachée à Abidjan Cocody (Mme Koura Niele Ouattara).
            </p>
            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-mono">
              <Users className="w-4 h-4 text-[#C9A84C]" />
              <span>Sous agrément inter-ministériel CIV N° 0493</span>
            </div>
          </div>

          <div className="space-y-3.5">
            <button
              onClick={() => handleDownloadKit('Kit_Presse_Complet_2026.zip')}
              className="w-full bg-[#0D2B45] text-white hover:bg-[#1A4A6B] p-4 rounded-xl border border-[#C9A84C]/25 flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#C9A84C]" />
                <span>Kit de Presse complet 2026</span>
              </div>
              <Download className="w-4 h-4 text-[#C9A84C]" />
            </button>

            <button
              onClick={() => handleDownloadKit('Logos_Chartes_Marine_Global.zip')}
              className="w-full bg-white hover:bg-slate-50 text-gray-700 p-4 rounded-xl border border-gray-250 flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Image className="w-5 h-5 text-[#C9A84C]" />
                <span>Logotextes et Charte Marine</span>
              </div>
              <Download className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Press Releases index */}
        <div className="max-w-5xl mx-auto space-y-12">
          
          <div>
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block text-center">Fils de presse</span>
            <h3 className="font-heading text-xl md:text-2xl text-[#0D2B45] uppercase font-semibold tracking-wide text-center mt-1">
              Dépêches Officielles Récentes
            </h3>
            <div className="w-12 h-0.5 bg-[#C9A84C] mx-auto mt-3"></div>
          </div>

          <div className="space-y-6">
            {pressReleases.map((release) => {
              return (
                <div 
                  key={release.id} 
                  className="bg-white rounded-xl p-6 border border-gray-150 hover:border-[#C9A84C]/35 hover:shadow-xl transition-all duration-300"
                >
                  <div className="flex flex-wrap justify-between items-center text-[10px] font-mono text-gray-400 uppercase mb-3">
                    <span className="flex items-center gap-1 text-[#C9A84C] font-bold"><Calendar className="w-3.5 h-3.5" /> Date d’édition : {release.date}</span>
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-gray-600 font-semibold">{release.source}</span>
                  </div>

                  <h4 className="font-heading text-sm font-semibold uppercase text-[#0D2B45] tracking-wide mb-3 leading-tight">
                    {release.title}
                  </h4>

                  <p className="text-gray-500 text-xs leading-relaxed font-sans mb-4">
                    {release.summary}
                  </p>

                  <div className="flex justify-end pt-3 border-t border-gray-50 text-[10px] font-mono text-gray-400">
                    <span>Authenticité signée · Archives PDF d’Abidjan</span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Editorial reviews carousel (Static premium layout) */}
        <div className="max-w-5xl mx-auto mt-24">
          
          <div className="text-center mb-12">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Regards extérieurs</span>
            <h3 className="font-heading text-xl md:text-2xl text-[#0D2B45] uppercase font-semibold tracking-wide mt-1">
              On En Parle Dans Les Médias
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {mediaMentions.map((mention, idx) => {
              return (
                <div key={idx} className="bg-white p-6 rounded-xl border border-gray-150 relative flex flex-col justify-between">
                  <Quote className="w-8 h-8 text-[#C9A84C]/35 absolute top-4 right-4" />
                  
                  <div>
                    <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#0D2B45] mb-4 border-b border-gray-100 pb-2">{mention.outlet}</h4>
                    <p className="font-serif italic text-xs leading-relaxed text-gray-600">
                      « {mention.quote} »
                    </p>
                  </div>

                  <span className="block text-[9px] font-mono text-gray-400 uppercase tracking-wider mt-5 text-right">{mention.date}</span>
                </div>
              );
            })}
          </div>

        </div>

      </div>

    </div>
  );
}
