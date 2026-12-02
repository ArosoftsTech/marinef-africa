import { useState } from 'react';
import { Palette, Gamepad2, Music, Sparkles, ChevronLeft, Users, Globe, Clock } from 'lucide-react';

interface CulturalActivity {
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
  participants: string;
  duration: string;
  origin: string;
}

const ACTIVITIES: CulturalActivity[] = [
  {
    id: 'a1',
    title: 'Awalé — Jeu de Calculs',
    description: 'Jeu de semaille traditionnel africain développant le calcul mental et la stratégie. Atelier d\'initiation et tournois intergénérationnels.',
    category: 'Jeux Traditionnels',
    image: 'https://images.unsplash.com/photo-1606503153255-59d8b2a4b0f6?auto=format&fit=crop&q=80&w=600',
    participants: '2-20',
    duration: '30-60 min',
    origin: 'Afrique de l\'Ouest',
  },
  {
    id: 'a2',
    title: 'Tambours Parleurs',
    description: 'Initiation aux rythmes traditionnels ouest-africains avec djembés, balafons et tambours d\'eau. Transmission orale des rythmes ancestraux.',
    category: 'Musique & Danse',
    image: 'https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?auto=format&fit=crop&q=80&w=600',
    participants: '5-30',
    duration: '45-90 min',
    origin: 'Mali, Guinée, Côte d\'Ivoire',
  },
  {
    id: 'a3',
    title: 'Teinture Bogolan',
    description: 'Atelier de teinture traditionnelle à l\'argile et aux pigments naturels. Création de motifs symboliques sur tissu selon les techniques ancestrales.',
    category: 'Art & Artisanat',
    image: 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&q=80&w=600',
    participants: '3-15',
    duration: '60-120 min',
    origin: 'Mali, Burkina Faso',
  },
  {
    id: 'a4',
    title: 'Chants de Marine',
    description: 'Chœur participatif reprenant les chants de travail des pêcheurs et marins ouest-africains. Histoires de la mer transmises en chansons.',
    category: 'Musique & Danse',
    image: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&q=80&w=600',
    participants: '10-50',
    duration: '30-45 min',
    origin: 'Côte d\'Ivoire, Ghana, Sénégal',
  },
  {
    id: 'a5',
    title: 'Jeu de la Pierre et du Fusil',
    description: 'Jeu de stratégie collective africain pratiqué dans les cours royales. Allie réflexion, coordination d\'équipe et agilité.',
    category: 'Jeux Traditionnels',
    image: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&q=80&w=600',
    participants: '8-16',
    duration: '20-40 min',
    origin: 'Bénin, Togo, Ghana',
  },
  {
    id: 'a6',
    title: 'Couture & Broderie',
    description: 'Apprentissage des techniques de couture traditionnelle et de broderie. Création de pièces artisanales et transmission de savoir-faire.',
    category: 'Art & Artisanat',
    image: 'https://images.unsplash.com/photo-1544776193-352d25ca8285?auto=format&fit=crop&q=80&w=600',
    participants: '3-12',
    duration: '60-90 min',
    origin: 'Afrique de l\'Ouest',
  },
  {
    id: 'a7',
    title: 'Danse des Échassiers',
    description: 'Danse traditionnelle sur échasses pratiquée lors des cérémonies. Apprentissage des pas de base et de la chorégraphie collective.',
    category: 'Musique & Danse',
    image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=600',
    participants: '4-12',
    duration: '45-60 min',
    origin: 'Burkina Faso, Mali',
  },
  {
    id: 'a8',
    title: 'Contes et Légendes',
    description: 'Veillée contée animée par un griot. Récits épiques, légendes marines et morales traditionnelles pour petits et grands.',
    category: 'Ateliers',
    image: 'https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?auto=format&fit=crop&q=80&w=600',
    participants: '5-40',
    duration: '30-45 min',
    origin: 'Toute l\'Afrique',
  },
  {
    id: 'a9',
    title: 'Vannerie & Tressage',
    description: 'Atelier de vannerie traditionnelle utilisant des fibres naturelles. Confection de paniers, nattes et objets décoratifs.',
    category: 'Art & Artisanat',
    image: 'https://images.unsplash.com/photo-1597045566677-8cfd2e598e47?auto=format&fit=crop&q=80&w=600',
    participants: '2-10',
    duration: '60-90 min',
    origin: 'Sénégal, Côte d\'Ivoire',
  },
  {
    id: 'a10',
    title: 'Concours de Pirogues',
    description: 'Course de pirogues traditionnelles. Épreuve d\'aviron collective célébrant le patrimoine maritime et l\'esprit d\'équipe.',
    category: 'Jeux Traditionnels',
    image: 'https://images.unsplash.com/photo-1579604024179-23ce8b0ccb94?auto=format&fit=crop&q=80&w=600',
    participants: '6-24',
    duration: '30-60 min',
    origin: 'Côte d\'Ivoire, Ghana',
  },
];

const CATEGORIES = ['Toutes', 'Jeux Traditionnels', 'Musique & Danse', 'Art & Artisanat', 'Ateliers'];

const CATEGORY_ICONS: Record<string, typeof Gamepad2> = {
  'Jeux Traditionnels': Gamepad2,
  'Musique & Danse': Music,
  'Art & Artisanat': Palette,
  'Ateliers': Sparkles,
};

interface CultureProps {
  setActiveView?: (view: string) => void;
}

export default function Culture({ setActiveView }: CultureProps) {
  const [filter, setFilter] = useState('Toutes');

  const filtered = filter === 'Toutes'
    ? ACTIVITIES
    : ACTIVITIES.filter(a => a.category === filter);

  return (
    <div className="bg-[#FDFDFD] min-h-full">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] py-16 px-6 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          {setActiveView && (
            <button
              onClick={() => setActiveView('about')}
              className="inline-flex items-center gap-1 text-[#C9A84C] hover:text-[#E8D5A3] font-mono text-xs uppercase tracking-wider transition-colors mb-4 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Retour</span>
            </button>
          )}
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Patrimoine & Créativité</span>
          <h2 className="font-heading text-3xl md:text-5xl uppercase tracking-wider text-white mt-2">Jeux & Activités Culturelles</h2>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
          <p className="text-gray-300 text-xs md:text-sm max-w-xl mx-auto mt-3 font-sans">
            Découvrez et participez aux jeux traditionnels, ateliers d'art, musiques et danses qui célèbrent la richesse du patrimoine africain.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-[linear-gradient(to_bottom,transparent,#FDFDFD)]"></div>
      </section>

      {/* Filter */}
      <section className="py-6 px-6 border-b border-gray-100 sticky top-0 bg-white/90 backdrop-blur-md z-10">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(cat => {
            const Icon = CATEGORY_ICONS[cat];
            return (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  filter === cat
                    ? 'bg-[#0D2B45] text-[#C9A84C] shadow'
                    : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Activities Grid */}
      <section className="py-12 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(activity => {
            const Icon = CATEGORY_ICONS[activity.category] || Gamepad2;
            return (
              <div
                key={activity.id}
                className="bg-white rounded-2xl border border-gray-100 hover:border-[#C9A84C]/45 hover:shadow-xl transition-all shadow-sm overflow-hidden group"
              >
                {/* Image */}
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={activity.image}
                    alt={activity.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-[9px] font-mono font-bold uppercase tracking-wider border border-white/20">
                      {activity.category}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-heading text-sm font-semibold uppercase tracking-wide text-[#0D2B45] mb-2 leading-snug">
                    {activity.title}
                  </h3>
                  <p className="text-gray-500 text-xs leading-relaxed font-sans mb-4 line-clamp-2">
                    {activity.description}
                  </p>

                  {/* Meta */}
                  <div className="flex flex-wrap gap-3 text-[10px] text-gray-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {activity.participants} pers.
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {activity.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      {activity.origin}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <Palette className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-400 font-mono text-sm">Aucune activité trouvée dans cette catégorie</p>
          </div>
        )}
      </section>
    </div>
  );
}
