import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Heart, ChevronDown, Users, Globe, Target, BookOpen, Image as ImageIcon,
  Newspaper, Shield, HandHeart, Building2, Eye, Award, Trees, BarChart3, Megaphone,
  Camera, Calendar, BookMarked, MessageCircleQuestion, UserPlus, Briefcase, ArrowRight,
  Palette,
} from 'lucide-react';
import { SocialLinks } from '../SocialLinks';

// ───────────────────────────────────────────────────
// 1. Types & Data
// ───────────────────────────────────────────────────

export interface MegaSubItem {
  id: string;
  icon: React.ReactNode;
  label: string;
  description: string;
  badge?: string;
}

export interface MegaMenuItem {
  id: string;
  label: string;
  isMega: boolean;
  viewId?: string;
  subItems?: MegaSubItem[];
  imageSrc?: string;
  imageGradient?: string;
  imageLabel?: string;
  imageSubLabel?: string;
}

export const MEGA_MENU_ITEMS: MegaMenuItem[] = [
  {
    id: 'home', label: 'Accueil', isMega: false, viewId: 'home',
  },
  {
    id: 'foundation', label: 'La Fondation', isMega: true,
    subItems: [
      { id: 'about', icon: <Building2 className="w-4 h-4" />, label: 'À Propos', description: 'Découvrez l\'histoire, la mission et les valeurs de la Marine Foundation' },
      { id: 'vision-mission', icon: <Eye className="w-4 h-4" />, label: 'Vision & Mission', description: 'Notre vision pour l\'Afrique et nos objectifs stratégiques', badge: 'Notre cap' },
      { id: 'governance', icon: <Award className="w-4 h-4" />, label: 'Gouvernance', description: 'Notre modèle de gouvernance transparent et participatif' },
      { id: 'leadership', icon: <Users className="w-4 h-4" />, label: 'Équipe Dirigeante', description: 'Rencontrez les leaders qui portent notre vision' },
      { id: 'partners', icon: <HandHeart className="w-4 h-4" />, label: 'Partenaires', description: 'Nos partenaires stratégiques et institutionnels' },
      { id: 'culture', icon: <Palette className="w-4 h-4" />, label: 'Jeux & Activités Culturelles', description: 'Jeux traditionnels, musique, art et ateliers culturels' },
    ],
    imageSrc: '/images/mega-menu/foundation.jpg',
    imageGradient: 'from-[#0D2B45]/90 via-[#0D2B45]/60 to-transparent',
    imageLabel: 'Bâtir ensemble',
    imageSubLabel: 'Une Afrique unie et prospère',
  },
  {
    id: 'actions', label: 'Nos Actions', isMega: true,
    subItems: [
      { id: 'projects', icon: <Trees className="w-4 h-4" />, label: 'Projets', description: 'Explorez nos projets de développement durable en Afrique' },
      { id: 'dashboard', icon: <BarChart3 className="w-4 h-4" />, label: 'Impact', description: 'Mesurez l\'impact de nos actions et programmes' },
      { id: 'campaigns', icon: <Megaphone className="w-4 h-4" />, label: 'Campagnes', description: 'Nos campagnes de sensibilisation et de mobilisation', badge: 'En cours' },
    ],
    imageSrc: '/images/mega-menu/actions.jpg',
    imageGradient: 'from-[#0D2B45]/85 via-[#C9A84C]/20 to-transparent',
    imageLabel: 'Agir concrètement',
    imageSubLabel: 'Des projets qui changent des vies',
  },
  {
    id: 'news', label: 'Actualités', isMega: true,
    subItems: [
      { id: 'blog', icon: <Newspaper className="w-4 h-4" />, label: 'Actualités', description: 'Suivez toute l\'actualité de la fondation et du réseau' },
      { id: 'press', icon: <Camera className="w-4 h-4" />, label: 'Presse', description: 'Espace presse et relations médias' },
      { id: 'events', icon: <Calendar className="w-4 h-4" />, label: 'Événements', description: 'Calendrier des événements et conférences à venir', badge: 'Bientôt' },
    ],
    imageSrc: '/images/mega-menu/news.jpg',
    imageGradient: 'from-[#0D2B45]/80 via-blue-900/30 to-transparent',
    imageLabel: 'Restez informé',
    imageSubLabel: 'L\'actualité de notre mouvement',
  },
  {
    id: 'resources', label: 'Ressources', isMega: true,
    subItems: [
      { id: 'publications', icon: <BookMarked className="w-4 h-4" />, label: 'Publications', description: 'Rapports, études et documents officiels' },
      { id: 'gallery', icon: <ImageIcon className="w-4 h-4" />, label: 'Galerie Média', description: 'Photos et vidéos de nos actions sur le terrain' },
      { id: 'help-center', icon: <MessageCircleQuestion className="w-4 h-4" />, label: 'FAQ', description: 'Questions fréquentes et centre d\'aide' },
    ],
    imageSrc: '/images/mega-menu/resources.jpg',
    imageGradient: 'from-[#0D2B45]/85 via-emerald-900/20 to-transparent',
    imageLabel: 'Documentation',
    imageSubLabel: 'Ressources et informations utiles',
  },
  {
    id: 'portal', label: 'Portail', isMega: true,
    subItems: [
      { id: 'auth', icon: <UserPlus className="w-4 h-4" />, label: 'Espace Membres', description: 'Accédez à votre espace membre dédié' },
      { id: 'portal', icon: <Shield className="w-4 h-4" />, label: 'Espace Partenaires', description: 'Portail réservé à nos partenaires' },
      { id: 'volunteer', icon: <Briefcase className="w-4 h-4" />, label: 'Espace Bénévoles', description: 'Rejoignez notre réseau de bénévoles actifs', badge: 'Nouveau' },
    ],
    imageSrc: '/images/mega-menu/portal.jpg',
    imageGradient: 'from-[#0D2B45]/85 via-violet-900/20 to-transparent',
    imageLabel: 'Accès réservé',
    imageSubLabel: 'Portails connectés',
  },
  {
    id: 'contact', label: 'Contact', isMega: false, viewId: 'contact',
  },
];

/** Maps a sub-item id to the activeView that should be set */
export function getViewForSubItem(subItemId: string): string {
  const viewMap: Record<string, string> = {
    'about': 'about', 'vision-mission': 'about', 'governance': 'about',
    'leadership': 'about', 'partners': 'partners', 'projects': 'projects',
    'dashboard': 'dashboard', 'campaigns': 'projects',
    'blog': 'blog', 'press': 'press', 'events': 'blog',
    'publications': 'gallery', 'gallery': 'gallery', 'help-center': 'help-center',
    'auth': 'auth', 'portal': 'portal', 'volunteer': 'auth',
  };
  return viewMap[subItemId] || subItemId;
}

export const MEGA_PARENT_ACTIVE_VIEWS: Record<string, string[]> = {
  foundation: ['about', 'partners'],
  actions: ['projects', 'dashboard'],
  news: ['blog', 'press'],
  resources: ['gallery', 'help-center', 'resources'],
  portal: ['portal', 'auth', 'profile'],
};

// ───────────────────────────────────────────────────
// 2. Animated Counter
// ───────────────────────────────────────────────────

interface StatItem {
  value: number;
  suffix: string;
  label: string;
  icon: React.ReactNode;
}

/** Stats data per mega menu category */
const CATEGORY_STATS: Record<string, StatItem[]> = {
  foundation: [
    { value: 8, suffix: '', label: 'Entités', icon: <Building2 className="w-3 h-3" /> },
    { value: 15, suffix: '+', label: 'Partenaires', icon: <HandHeart className="w-3 h-3" /> },
    { value: 200, suffix: '+', label: 'Membres', icon: <Users className="w-3 h-3" /> },
  ],
  actions: [
    { value: 12, suffix: '', label: 'Projets actifs', icon: <Trees className="w-3 h-3" /> },
    { value: 54, suffix: '', label: 'Pays couverts', icon: <Globe className="w-3 h-3" /> },
    { value: 50000, suffix: '+', label: 'Bénéficiaires', icon: <Users className="w-3 h-3" /> },
  ],
  news: [
    { value: 120, suffix: '+', label: 'Articles', icon: <Newspaper className="w-3 h-3" /> },
    { value: 48, suffix: '', label: 'Événements', icon: <Calendar className="w-3 h-3" /> },
    { value: 6, suffix: '', label: 'Langues', icon: <Globe className="w-3 h-3" /> },
  ],
  resources: [
    { value: 45, suffix: '+', label: 'Publications', icon: <BookMarked className="w-3 h-3" /> },
    { value: 1200, suffix: '+', label: 'Photos', icon: <ImageIcon className="w-3 h-3" /> },
    { value: 24, suffix: '/7', label: 'Support', icon: <MessageCircleQuestion className="w-3 h-3" /> },
  ],
  portal: [
    { value: 350, suffix: '+', label: 'Membres', icon: <UserPlus className="w-3 h-3" /> },
    { value: 28, suffix: '', label: 'Partenaires', icon: <Shield className="w-3 h-3" /> },
    { value: 150, suffix: '+', label: 'Bénévoles', icon: <Briefcase className="w-3 h-3" /> },
  ],
};

/** Animated counter that counts from 0 to target */
function AnimatedCounter({ value, visible }: { value: number; visible: boolean }) {
  const [count, setCount] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!visible) { setCount(0); return; }
    const duration = 800;
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * value));
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, visible]);

  return <>{count.toLocaleString()}</>;
}


// ───────────────────────────────────────────────────
// 3. Sub-component: Mega Panel
// ───────────────────────────────────────────────────

interface MegaPanelProps {
  item: MegaMenuItem;
  activeView: string;
  onNavigate: (viewId: string) => void;
  isOpen: boolean;
  onClose: () => void;
  panelRef: React.RefObject<HTMLDivElement | null>;
  topPosition: string;
}

function MegaPanel({ item, activeView, onNavigate, isOpen, onClose, panelRef, topPosition }: MegaPanelProps) {
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [visible, setVisible] = useState(false);
  const imagePanelRef = useRef<HTMLDivElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const fgLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [isOpen]);

  const handleMouseLeave = useCallback(() => {
    hideTimeoutRef.current = setTimeout(() => onClose(), 150);
  }, [onClose]);

  const handleMouseEnter = useCallback(() => {
    if (hideTimeoutRef.current) { clearTimeout(hideTimeoutRef.current); hideTimeoutRef.current = null; }
  }, []);

  useEffect(() => {
    return () => { if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current); };
  }, []);

  if (!item.subItems || !item.isMega) return null;

  return (
    <div
      ref={panelRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        top: topPosition,
        zIndex: 60,
        perspective: '1200px',
      }}
      className={`
        transition-all duration-300 ease-out pointer-events-auto px-4
        ${visible && isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'}
      `}
    >
      <div className="max-w-7xl mx-auto">
        <div className={`
          bg-[#0D2B45]/70 border border-[#C9A84C]/30 rounded-xl shadow-2xl
          overflow-hidden transform transition-all duration-500 ease-out relative
          ${visible && isOpen ? 'scale-100 backdrop-blur-xl' : 'scale-95 backdrop-blur-none'}
        `}>
          {/* Luminous top edge — simulates light hitting the glass */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A84C]/60 to-transparent opacity-70" />
          <div className="absolute top-0 left-[15%] right-[15%] h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent blur-[0.5px]" />

          <div className="flex flex-col md:flex-row">
            {/* Left: Image Panel with Parallax */}
            <div
              ref={imagePanelRef}
              onMouseMove={(e) => {
                if (!visible || !isOpen) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                const bg = bgLayerRef.current;
                const fg = fgLayerRef.current;
                if (bg) {
                  bg.style.transition = 'none';
                  bg.style.transform = `translate(${x * -8}px, ${y * -6}px) scale(1.05)`;
                }
                if (fg) {
                  fg.style.transition = 'none';
                  fg.style.transform = `translate(${x * 4}px, ${y * 3}px)`;
                }
              }}
              onMouseLeave={(e) => {
                const bg = bgLayerRef.current;
                const fg = fgLayerRef.current;
                if (bg) {
                  bg.style.transition = 'transform 500ms ease-out';
                  bg.style.transform = '';
                }
                if (fg) {
                  fg.style.transition = 'transform 400ms ease-out';
                  fg.style.transform = '';
                }
              }}
              className="relative w-full md:w-[320px] lg:w-[380px] min-h-[280px] md:min-h-full overflow-hidden group/img"
            >
              {/* Entrance animation wrapper — scale + brightness */}
              <div className={`
                absolute inset-0
                transition-all duration-700 ease-out
                ${visible && isOpen ? 'scale-100 brightness-100' : 'scale-110 brightness-90'}
              `}>
                {/* Parallax background layer — moves opposite to cursor */}
                <div
                  ref={bgLayerRef}
                  className="absolute inset-0"
                  style={{ willChange: 'transform' }}
                >
                  <picture>
                    <source
                      srcSet={`${item.imageSrc?.replace('.jpg', '.webp')} 380w, ${item.imageSrc?.replace('.jpg', '@2x.webp')} 760w`}
                      type="image/webp"
                      sizes="(max-width: 768px) 100vw, 380px"
                    />
                    <source
                      srcSet={`${item.imageSrc} 1200w`}
                      type="image/jpeg"
                      sizes="(max-width: 768px) 100vw, 380px"
                    />
                    <img
                      src={item.imageSrc}
                      alt=""
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/img:scale-105"
                      loading="lazy"
                    />
                  </picture>
                  {/* Gradient overlay (moves with image) */}
                  <div className={`
                    absolute inset-0 bg-gradient-to-br ${item.imageGradient || 'from-[#0D2B45] to-[#1A4A6B]'}
                    mix-blend-multiply
                  `} />
                  {/* Decorative fading pattern */}
                  <div className="absolute inset-0 opacity-[0.08] group-hover/img:opacity-[0.12] transition-opacity duration-500">
                    <div className="absolute top-10 -left-10 w-40 h-40 rounded-full bg-[#C9A84C]/30 blur-3xl" />
                    <div className="absolute bottom-10 -right-10 w-60 h-60 rounded-full bg-white/10 blur-3xl" />
                  </div>
                </div>
              </div>

              {/* Parallax foreground layer — content moves with cursor */}
              <div
                ref={fgLayerRef}
                className="relative z-10 flex flex-col justify-end h-full p-6 md:p-8"
                style={{ willChange: 'transform' }}
              >
                <div className="transition-all duration-500" style={{ transform: visible && isOpen ? 'translateY(0)' : 'translateY(10px)', opacity: visible && isOpen ? 1 : 0 }}>
                  <div className="w-12 h-12 rounded-xl bg-[#C9A84C]/20 border border-[#C9A84C]/30 flex items-center justify-center mb-4 backdrop-blur-sm">
                    {item.id === 'foundation' && <Building2 className="w-6 h-6 text-[#C9A84C]" />}
                    {item.id === 'actions' && <Target className="w-6 h-6 text-[#C9A84C]" />}
                    {item.id === 'news' && <Newspaper className="w-6 h-6 text-[#C9A84C]" />}
                    {item.id === 'resources' && <BookOpen className="w-6 h-6 text-[#C9A84C]" />}
                    {item.id === 'portal' && <Shield className="w-6 h-6 text-[#C9A84C]" />}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">{item.imageLabel || item.label}</h3>
                  <p className="text-sm text-gray-300 mb-4">{item.imageSubLabel || ''}</p>
                  <button
                    onClick={() => {
                      if (item.subItems?.[0]) { onNavigate(getViewForSubItem(item.subItems[0].id)); onClose(); }
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs font-medium uppercase tracking-wider hover:bg-[#C9A84C] hover:text-[#0D2B45] hover:border-[#C9A84C] transition-all duration-300 cursor-pointer group"
                  >
                    <span>Découvrir</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Links Panel */}
            <div className="flex-1 p-6 md:p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {item.subItems.map((sub) => {
                  const subViewId = getViewForSubItem(sub.id);
                  const isSubActive = activeView === subViewId;
                  return (
                    <button
                      key={sub.id}
                      onClick={() => { onNavigate(subViewId); onClose(); }}
                      className={`
                        group relative flex items-start gap-4 p-4 rounded-xl text-left transition-all duration-300 cursor-pointer
                        pl-6
                        ${isSubActive ? 'bg-[#C9A84C]/10 border border-[#C9A84C]/30' : 'hover:bg-white/5 border border-transparent hover:border-[#C9A84C]/20'}
                      `}
                    >
                      {/* Side active indicator */}
                      <span className={`
                        absolute left-1 top-1 bottom-1 w-[3px] rounded-r-full
                        bg-gradient-to-b from-[#C9A84C] to-[#E8D5A3]
                        transition-all duration-300 ease-out
                        shadow-[0_0_6px_rgba(201,168,76,0.5)]
                        ${isSubActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-1'}
                      `} />

                      {/* Animated underline bar */}
                      <span className="
                        absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] bg-gradient-to-r from-[#C9A84C]/80 to-[#E8D5A3]
                        transition-all duration-300 ease-out rounded-full
                        ${isSubActive ? 'w-3/4' : 'w-0 group-hover:w-3/4'}
                        shadow-[0_0_6px_rgba(201,168,76,0.4)]
                      " />
                      <div className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${isSubActive ? 'bg-[#C9A84C]/20 text-[#C9A84C]' : 'bg-[#1A4A6B]/50 text-gray-300 group-hover:bg-[#C9A84C]/10 group-hover:text-[#C9A84C]'}`}>
                        {sub.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`text-sm font-semibold transition-colors duration-300 truncate ${isSubActive ? 'text-[#C9A84C]' : 'text-white group-hover:text-[#C9A84C]'}`}>
                            {sub.label}
                          </span>
                          {sub.badge && (
                            <span className="shrink-0 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#C9A84C]/20 text-[#C9A84C] border border-[#C9A84C]/30">
                              {sub.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-400 leading-relaxed line-clamp-1">{sub.description}</p>
                      </div>
                      <ArrowRight className={`w-4 h-4 shrink-0 mt-1 transition-all duration-300 ${isSubActive ? 'text-[#C9A84C] opacity-100 translate-x-0' : 'text-gray-500 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-[#C9A84C]'}`} />

                      {/* Tooltip */}
                      <div className="
                        absolute -top-12 left-1/2 -translate-x-1/2 z-50
                        px-3 py-1.5 rounded-lg
                        bg-[#0D2B45] border border-[#C9A84C]/40 shadow-xl
                        text-white text-[10px] leading-tight font-medium whitespace-nowrap
                        pointer-events-none
                        transition-all duration-200 ease-out
                        group-hover:opacity-100 group-hover:translate-y-0
                        opacity-0 translate-y-1
                      ">
                        <span>{sub.label}</span>
                        <span className="mx-1.5 text-[#C9A84C]">·</span>
                        <span className="text-gray-300">{sub.description}</span>
                        {/* Arrow */}
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#0D2B45] border-r border-b border-[#C9A84C]/40 rotate-45" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ─── Stats Footer Bar ─── */}
          <div className={`
            border-t border-[#C9A84C]/20 px-6 md:px-8 py-3
            transition-all duration-500 ease-out
            ${visible && isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
          `}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              {CATEGORY_STATS[item.id]?.map((stat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-[11px]">
                  <span className="text-[#C9A84C]/70 shrink-0">{stat.icon}</span>
                  <span className="font-bold text-white font-mono tabular-nums">
                    <AnimatedCounter value={stat.value} visible={visible && isOpen} />
                    <span className="text-[#C9A84C]">{stat.suffix}</span>
                  </span>
                  <span className="text-gray-400 hidden sm:inline">{stat.label}</span>
                </div>
              ))}
              <div className="text-[10px] text-gray-500 font-mono tracking-wider uppercase ml-auto">
                <span className="text-[#C9A84C]">●</span> En direct
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────────
// 4. Sub-component: Mobile Accordion
// ───────────────────────────────────────────────────

interface MobileNavProps {
  isOpen: boolean;
  activeView: string;
  onNavigate: (viewId: string) => void;
  onClose: () => void;
  children?: React.ReactNode;
}

function MobileNav({ isOpen, activeView, onNavigate, onClose, children }: MobileNavProps) {
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  const toggleSection = (id: string) => {
    setExpandedSections(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div
      className={`
        lg:hidden bg-[#0D2B45]/70 border-t border-[#C9A84C]/30 shadow-2xl
        transition-all duration-300 ease-out
        ${isOpen ? 'backdrop-blur-xl' : ''}
      `}
      id="mobile-menu-drawer"
      style={{
        display: isOpen ? 'block' : 'none',
      }}
    >
      {/* Luminous top edge — simulates light hitting the glass */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A84C]/60 to-transparent opacity-70" />
      <div className="absolute top-0 left-[15%] right-[15%] h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent blur-[0.5px]" />

      <div className="px-4 pt-4 pb-6 space-y-1">
        {MEGA_MENU_ITEMS.map((item) => {
          if (!item.isMega) {
            const isActive = activeView === item.viewId;
            return (
              <button key={item.id} onClick={() => { if (item.viewId) onNavigate(item.viewId); onClose(); }}
                className={`block w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${isActive ? 'bg-[#1A4A6B] text-[#C9A84C] border-l-4 border-[#C9A84C] font-bold' : 'text-gray-100 hover:bg-[#1A4A6B]/50 hover:text-[#C9A84C]'}`}>
                {item.label}
              </button>
            );
          }
          const isExpanded = expandedSections.includes(item.id);
          const hasActiveChild = item.subItems?.some(sub => activeView === getViewForSubItem(sub.id));
          return (
            <div key={item.id} className="space-y-1">
              <button onClick={() => toggleSection(item.id)}
                className={`flex items-center justify-between w-full px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${hasActiveChild ? 'bg-[#1A4A6B]/60 text-[#C9A84C]' : 'text-gray-100 hover:bg-[#1A4A6B]/50 hover:text-[#C9A84C]'}`}>
                <span>{item.label}</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''} ${hasActiveChild ? 'text-[#C9A84C]' : 'text-gray-400'}`} />
              </button>
              <div className={`overflow-hidden transition-all duration-300 ease-out ${isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="pl-4 space-y-1 py-1 border-l-2 border-[#C9A84C]/20 ml-4">
                  {item.subItems?.map((sub) => {
                    const subViewId = getViewForSubItem(sub.id);
                    const isSubActive = activeView === subViewId;
                    return (
                      <button key={sub.id} onClick={() => { onNavigate(subViewId); onClose(); }}
                        className={`group relative flex items-center gap-3 w-full text-left px-4 py-2.5 rounded-lg text-xs transition-all duration-200 cursor-pointer overflow-hidden pl-6 ${isSubActive ? 'bg-[#C9A84C]/10 text-[#C9A84C] font-semibold' : 'text-gray-300 hover:bg-white/5 hover:text-[#C9A84C]'}`}>
                        {/* Side active indicator */}
                        <span className={`
                          absolute left-1 top-1 bottom-1 w-[3px] rounded-r-full
                          bg-gradient-to-b from-[#C9A84C] to-[#E8D5A3]
                          transition-all duration-200 ease-out
                          shadow-[0_0_6px_rgba(201,168,76,0.5)]
                          ${isSubActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-1'}
                        `} />
                        <span className="text-[#C9A84C]/70">{sub.icon}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate">{sub.label}</span>
                            {sub.badge && <span className="shrink-0 text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-[#C9A84C]/20 text-[#C9A84C]">{sub.badge}</span>}
                          </div>
                          <p className="text-[10px] text-gray-500 truncate">{sub.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* Bottom actions */}
        <div className="pt-4 border-t border-[#C9A84C]/10 flex flex-col gap-3">
          {children}
          <div className="flex flex-col items-center gap-2 pt-2">
            <span className="text-[10px] uppercase font-mono text-gray-400 tracking-wider">Suivez-nous :</span>
            <SocialLinks variant="header" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────────
// 4. Main MegaMenu Component
// ───────────────────────────────────────────────────

interface MegaMenuProps {
  activeView: string;
  onNavigate: (viewId: string) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  donateButton: React.ReactNode;
  authSection: React.ReactNode;
  searchElement?: React.ReactNode;
}

export default function MegaMenu({
  activeView, onNavigate, mobileMenuOpen, setMobileMenuOpen,
  donateButton, authSection, searchElement,
}: MegaMenuProps) {
  const [openMegaId, setOpenMegaId] = useState<string | null>(null);
  const [panelTopPosition, setPanelTopPosition] = useState('0px');
  const headerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const enterTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Calculate panel position based on current header bottom */
  const calcPanelPosition = useCallback(() => {
    if (headerRef.current) {
      const rect = headerRef.current.getBoundingClientRect();
      setPanelTopPosition(`${rect.bottom + 4}px`);
    }
  }, []);

  // Close mega panel when clicking outside nav AND panel
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!openMegaId) return;
      const target = event.target as Node;
      const isOutsideNav = headerRef.current && !headerRef.current.contains(target);
      const isOutsidePanel = panelRef.current && !panelRef.current.contains(target);
      if (isOutsideNav && isOutsidePanel) {
        setOpenMegaId(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMegaId]);

  // Instant switch on hover — no delay when moving between items
  const handleMegaEnter = useCallback((id: string) => {
    if (leaveTimeoutRef.current) { clearTimeout(leaveTimeoutRef.current); leaveTimeoutRef.current = null; }
    // Calculate position on hover (header is sticky, so position is stable)
    calcPanelPosition();
    setOpenMegaId(id);
  }, [calcPanelPosition]);

  // Small delay before closing to prevent accidental closure
  const handleMegaLeave = useCallback(() => {
    if (enterTimeoutRef.current) { clearTimeout(enterTimeoutRef.current); enterTimeoutRef.current = null; }
    leaveTimeoutRef.current = setTimeout(() => { setOpenMegaId(null); }, 150);
  }, []);

  const handleNavClick = useCallback((viewId: string) => {
    onNavigate(viewId);
    setOpenMegaId(null);
  }, [onNavigate]);

  useEffect(() => {
    return () => {
      if (enterTimeoutRef.current) clearTimeout(enterTimeoutRef.current);
      if (leaveTimeoutRef.current) clearTimeout(leaveTimeoutRef.current);
    };
  }, []);

  // Recalculate position on resize when a panel is open
  useEffect(() => {
    if (!openMegaId) return;
    const handleResize = () => calcPanelPosition();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [openMegaId, calcPanelPosition]);

  return (
    <nav ref={headerRef} className="flex-1" id="main-mega-nav">
      {/* Desktop Navigation */}
      <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
        {MEGA_MENU_ITEMS.map((item) => {
          if (!item.isMega) {
            const isActive = activeView === item.viewId;
            return (
              <button key={item.id} onClick={() => handleNavClick(item.viewId || item.id)}
                className={`
                  relative px-2.5 xl:px-3 py-1.5 rounded-md text-[12px] leading-tight font-sans uppercase font-medium tracking-wider
                  transition-all duration-300 cursor-pointer whitespace-nowrap
                  ${isActive ? 'text-[#C9A84C] bg-[#1A4A6B]/50 font-semibold shadow-inner' : 'text-gray-100 hover:text-[#C9A84C] hover:bg-[#1A4A6B]/30'}
                `}>
                {item.label === 'Accueil' && (
                  <svg className="w-3.5 h-3.5 inline-block mr-1 -mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                )}
                {item.label}
                {isActive && <span className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] rounded-full transition-all duration-300 shadow-[0_0_4px_rgba(201,168,76,0.3)]" />}
              </button>
            );
          }
          const parentViews = MEGA_PARENT_ACTIVE_VIEWS[item.id] || [];
          const isParentActive = parentViews.some(v => activeView === v);
          const isOpen = openMegaId === item.id;

          return (
            <div key={item.id} className="relative" onMouseEnter={() => handleMegaEnter(item.id)} onMouseLeave={handleMegaLeave}>
              <button type="button"
                className={`
                  flex items-center gap-1 px-2.5 xl:px-3 py-1.5 rounded-md text-[12px] leading-tight font-sans uppercase font-medium tracking-wider
                  transition-all duration-300 cursor-pointer whitespace-nowrap
                  ${isParentActive || isOpen ? 'text-[#C9A84C] bg-[#1A4A6B]/50 font-semibold shadow-inner' : 'text-gray-100 hover:text-[#C9A84C] hover:bg-[#1A4A6B]/30'}
                `}
                aria-expanded={isOpen} aria-haspopup="true">
                <span>{item.label}</span>
                <ChevronDown className={`w-3 h-3 shrink-0 transition-all duration-300 ${isParentActive || isOpen ? 'text-[#C9A84C]' : 'text-[#C9A84C]/60'} ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              <MegaPanel
                item={item} activeView={activeView} isOpen={isOpen}
                onNavigate={(viewId) => { handleNavClick(viewId); setOpenMegaId(null); }}
                onClose={() => setOpenMegaId(null)}
                panelRef={panelRef} topPosition={panelTopPosition}
              />
            </div>
          );
        })}
      </div>

      {/* Mobile Navigation */}
      <MobileNav
        isOpen={mobileMenuOpen} activeView={activeView}
        onNavigate={(viewId) => { handleNavClick(viewId); setMobileMenuOpen(false); }}
        onClose={() => setMobileMenuOpen(false)}
      >
        {searchElement && <div className="mb-2">{searchElement}</div>}
        {authSection}
        {donateButton}
      </MobileNav>
    </nav>
  );
}
