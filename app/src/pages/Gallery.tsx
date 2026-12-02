import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, ChevronLeft, ChevronRight, Image, Film, ExternalLink } from 'lucide-react';

const GALLERY_ITEMS = [
  {
    id: 'g1', type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=800',
    title: 'Coopérative FCT — Bouaké',
    desc: 'Formation en agro-écologie pour 50 productrices de la région de Bouaké.',
    category: 'Formation',
  },
  {
    id: 'g2', type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=800',
    title: 'Remise de bourses CFAE',
    desc: 'Distribution de kits scolaires et bicyclettes aux jeunes filles de Man.',
    category: 'Éducation',
  },
  {
    id: 'g3', type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800',
    title: 'Caravane médicale HDA',
    desc: 'Clinique mobile déployée à Gagnoa pour des consultations gratuites.',
    category: 'Santé',
  },
  {
    id: 'g4', type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800',
    title: 'Microcrédit MBD',
    desc: 'Signature de prêts solidaires avec des coopératives de femmes maraîchères.',
    category: 'Finance',
  },
  {
    id: 'g5', type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=800',
    title: 'Sécurisation foncière FCT',
    desc: 'Délimitation parcellaire et certification foncière des terres agricoles.',
    category: 'Environnement',
  },
  {
    id: 'g6', type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800',
    title: 'Dôme SOD — Grand-Bassam',
    desc: 'Hébergement d\'urgence pour mères isolées avec enfants.',
    category: 'Hébergement',
  },
  {
    id: 'g7', type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=800',
    title: 'Hydrolienne Waterotor',
    desc: 'Installation de turbine cinétique sur le fleuve Comoé.',
    category: 'Énergie',
  },
  {
    id: 'g8', type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800',
    title: 'Sensibilisation côtière',
    desc: 'Atelier de nettoyage des plages avec les enfants du MCC.',
    category: 'Environnement',
  },
  {
    id: 'v1', type: 'video' as const,
    src: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&q=80&w=800',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    title: 'Documentaire : La Souveraineté Marine',
    desc: 'Film institutionnel présentant la vision de la Marine Foundation Africa.',
    category: 'Documentaire',
  },
];

const CATEGORIES = ['Toutes', 'Formation', 'Éducation', 'Santé', 'Finance', 'Environnement', 'Hébergement', 'Énergie', 'Documentaire'];

export default function Gallery() {
  const [filter, setFilter] = useState('Toutes');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'photos' | 'videos'>('photos');

  const filteredItems = GALLERY_ITEMS.filter(item => {
    if (activeTab === 'videos' && item.type !== 'video') return false;
    if (activeTab === 'photos' && item.type !== 'image') return false;
    if (filter !== 'Toutes' && item.category !== filter) return false;
    return true;
  });

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const goNext = () => {
    if (lightboxIndex !== null && lightboxIndex < filteredItems.length - 1) {
      setLightboxIndex(lightboxIndex + 1);
    }
  };

  const goPrev = () => {
    if (lightboxIndex !== null && lightboxIndex > 0) {
      setLightboxIndex(lightboxIndex - 1);
    }
  };

  return (
    <div className="min-h-full bg-[#FAF9F5] dark:bg-[#0b1d2e] transition-colors duration-300">
      {/* Header */}
      <section className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] py-16 px-6 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]" />
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em]">Médias & Archives</span>
          <h2 className="font-heading text-3xl md:text-5xl uppercase tracking-wider text-white mt-2">
            Galerie <span className="text-[#C9A84C]">d'Impact</span>
          </h2>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4" />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-10">
        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          <button
            onClick={() => setActiveTab('photos')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'photos'
                ? 'bg-[#0D2B45] text-[#C9A84C]'
                : 'bg-white dark:bg-[#1A4A6B]/30 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1A4A6B]/50'
            }`}
          >
            <Image className="w-4 h-4" /> Photos
          </button>
          <button
            onClick={() => setActiveTab('videos')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'videos'
                ? 'bg-[#0D2B45] text-[#C9A84C]'
                : 'bg-white dark:bg-[#1A4A6B]/30 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1A4A6B]/50'
            }`}
          >
            <Film className="w-4 h-4" /> Vidéos
          </button>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                filter === cat
                  ? 'bg-[#C9A84C] text-[#0D2B45]'
                  : 'bg-white dark:bg-[#1A4A6B]/30 text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-[#1A4A6B]/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              onClick={() => item.type === 'image' ? openLightbox(index) : window.open(item.videoUrl, '_blank')}
              className="relative group cursor-pointer rounded-2xl overflow-hidden bg-gray-100 dark:bg-[#1A4A6B]/30 border border-gray-100 dark:border-white/5 aspect-[4/3]"
            >
              <img
                src={item.src}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-[#C9A84C] block">{item.category}</span>
                  <h4 className="text-sm font-bold font-heading uppercase leading-tight">{item.title}</h4>
                  <p className="text-[10px] text-gray-300 mt-1 line-clamp-2">{item.desc}</p>
                </div>
                {item.type === 'video' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-[#C9A84C]/90 rounded-full flex items-center justify-center">
                      <Play className="w-8 h-8 text-[#0D2B45] fill-current ml-1" />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Lightbox */}
        <AnimatePresence>
          {lightboxIndex !== null && filteredItems[lightboxIndex]?.type === 'image' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-4"
              onClick={closeLightbox}
            >
              <button
                onClick={closeLightbox}
                className="absolute top-4 right-4 p-2 text-white hover:text-[#C9A84C] transition-colors cursor-pointer bg-transparent border-none"
              >
                <X className="w-8 h-8" />
              </button>

              {lightboxIndex > 0 && (
                <button
                  onClick={(e) => { e.stopPropagation(); goPrev(); }}
                  className="absolute left-4 p-2 text-white/70 hover:text-[#C9A84C] transition-colors cursor-pointer bg-transparent border-none"
                >
                  <ChevronLeft className="w-10 h-10" />
                </button>
              )}

              {lightboxIndex < filteredItems.length - 1 && (
                <button
                  onClick={(e) => { e.stopPropagation(); goNext(); }}
                  className="absolute right-4 p-2 text-white/70 hover:text-[#C9A84C] transition-colors cursor-pointer bg-transparent border-none"
                >
                  <ChevronRight className="w-10 h-10" />
                </button>
              )}

              <motion.div
                key={lightboxIndex}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="max-w-4xl max-h-[85vh]"
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={filteredItems[lightboxIndex].src}
                  alt={filteredItems[lightboxIndex].title}
                  className="w-full h-full object-contain rounded-2xl"
                />
                <div className="text-white text-center mt-4">
                  <h3 className="font-heading text-lg uppercase tracking-wider">{filteredItems[lightboxIndex].title}</h3>
                  <p className="text-sm text-gray-400 mt-1">{filteredItems[lightboxIndex].desc}</p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
