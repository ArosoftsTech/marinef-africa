import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { PROJECTS, ProjectData } from '../../data/projects';

/* ───────────────────────────────────────────────────────────────
   COMPOSANT PROJECTS CAROUSEL — Marine Foundation Africa
   Carrousel infini 3-2-1, accessible, tactile, avec extrait au survol
   ─────────────────────────────────────────────────────────────── */

export interface ProjectsCarouselProps {
  projects?: ProjectData[];
  autoplayDelay?: number;
  setActiveView?: (view: string) => void;
}

export default function ProjectsCarousel({
  projects = PROJECTS,
  autoplayDelay = 4000,
  setActiveView,
}: ProjectsCarouselProps) {
  const N = projects.length;

  // Tripler la liste pour une boucle infinie continue et sans saut visuel
  const extendedProjects = useMemo(() => {
    return [...projects, ...projects, ...projects];
  }, [projects]);

  // Index de départ centré sur le jeu du milieu (index N)
  const [currentIndex, setCurrentIndex] = useState(N);
  const [isTransitioning, setIsTransitioning] = useState(true);

  // Détection du nombre de cartes visibles par breakpoint
  // 3 sur desktop (>= 1024px), 2 sur tablette (640px-1023px), 1 sur mobile (< 640px)
  const [visibleCount, setVisibleCount] = useState(3);

  useEffect(() => {
    const updateVisibleCount = () => {
      const width = window.innerWidth;
      if (width >= 1024) {
        setVisibleCount(3);
      } else if (width >= 640) {
        setVisibleCount(2);
      } else {
        setVisibleCount(1);
      }
    };

    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  // Détection de prefers-reduced-motion
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // États pour la mise en pause de l'autoplay
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [isDocHidden, setIsDocHidden] = useState(false);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsDocHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Navigation Suivant (défilement de droite à gauche)
  const goNext = useCallback(() => {
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev + 1);
  }, []);

  // Navigation Précédent
  const goPrev = useCallback(() => {
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev - 1);
  }, []);

  // Normalisation invisible en fin de transition pour la boucle infinie
  const handleTransitionEnd = useCallback(() => {
    if (currentIndex >= 2 * N) {
      // Dépassement vers la droite : retour instantané et silencieux au jeu central
      setIsTransitioning(false);
      setCurrentIndex((prev) => prev - N);
    } else if (currentIndex < N) {
      // Dépassement vers la gauche : recalage instantané sur le jeu central
      setIsTransitioning(false);
      setCurrentIndex((prev) => prev + N);
    }
  }, [currentIndex, N]);

  // Réactiver la transition fluide au prochain cycle après un recalage silencieux
  useEffect(() => {
    if (!isTransitioning) {
      const raf1 = requestAnimationFrame(() => {
        const raf2 = requestAnimationFrame(() => {
          setIsTransitioning(true);
        });
        return () => cancelAnimationFrame(raf2);
      });
      return () => cancelAnimationFrame(raf1);
    }
  }, [isTransitioning]);

  // Autoplay : défilement automatique toutes les ~4 secondes de droite à gauche
  useEffect(() => {
    if (reducedMotion || isHovered || isFocused || isTouching || isDocHidden || N === 0) {
      return;
    }

    const timer = setInterval(() => {
      goNext();
    }, autoplayDelay);

    return () => clearInterval(timer);
  }, [reducedMotion, isHovered, isFocused, isTouching, isDocHidden, autoplayDelay, goNext, N]);

  // Index actif normalisé (0 à N-1) pour les indicateurs (points) dorés
  const activeProjectIndex = ((currentIndex % N) + N) % N;

  // Clic sur un indicateur (point)
  const handleDotClick = (targetIndex: number) => {
    const diff = targetIndex - activeProjectIndex;
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev + diff);
  };

  // Support du Swipe tactile et détection de glisser pour éviter le clic intempestif (> 8px)
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const touchDeltaX = useRef(0);
  const hasMovedBeyondThreshold = useRef(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    touchDeltaX.current = 0;
    hasMovedBeyondThreshold.current = false;
    setIsTouching(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const deltaX = e.touches[0].clientX - touchStartX.current;
    const deltaY = e.touches[0].clientY - touchStartY.current;
    touchDeltaX.current = deltaX;

    if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) {
      hasMovedBeyondThreshold.current = true;
    }
  };

  const handleTouchEnd = () => {
    if (touchDeltaX.current < -45) {
      goNext();
    } else if (touchDeltaX.current > 45) {
      goPrev();
    }
    setIsTouching(false);
  };

  // Ouverture de la page du projet par clic
  const handleCardClick = (slug: string, e: React.MouseEvent) => {
    if (hasMovedBeyondThreshold.current) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    window.location.hash = `projet/${slug}`;
    if (setActiveView) {
      setActiveView('project-detail');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      role="region"
      aria-roledescription="carrousel"
      aria-label="Nos actions phares en Afrique"
      aria-live={isHovered || isFocused || isTouching ? 'polite' : 'off'}
      className="bg-[#F8FAFC] dark:bg-[#07192A] py-16 sm:py-20 lg:py-24 border-y border-slate-200/80 dark:border-white/5 select-none"
      id="featured-projects-home"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* En-tête de section centré avec titres conformes au design demandé */}
        <div className="relative mb-10 lg:mb-14">
          {/* Titre centré dans tout le conteneur, indépendamment des boutons */}
          <div className="text-center">
            <span className="text-[#7A5F10] dark:text-[#C9A84C] font-sans text-xs sm:text-sm font-bold tracking-[0.06em] uppercase block mb-2">
              Savoir-faire &amp; impact
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-[#0B2545] dark:text-white font-bold tracking-tight">
              Nos actions phares en Afrique
            </h2>
          </div>

          {/* Boutons de navigation discrets précédent / suivant — positionnés en absolu à droite, sans affecter le centrage du titre */}
          <div className="hidden sm:flex items-center gap-3 absolute right-0 top-1/2 -translate-y-1/2">
            <button
              onClick={goPrev}
              aria-label="Projet précédent"
              className="w-10 h-10 rounded-full bg-white dark:bg-[#0D2B45] text-[#0B2545] dark:text-[#E8D5A3] border border-slate-200 dark:border-white/10 shadow-sm flex items-center justify-center hover:bg-[#0B2545] hover:text-white dark:hover:bg-[#C9A84C] dark:hover:text-[#0B2545] hover:border-transparent active:scale-95 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={goNext}
              aria-label="Projet suivant"
              className="w-10 h-10 rounded-full bg-white dark:bg-[#0D2B45] text-[#0B2545] dark:text-[#E8D5A3] border border-slate-200 dark:border-white/10 shadow-sm flex items-center justify-center hover:bg-[#0B2545] hover:text-white dark:hover:bg-[#C9A84C] dark:hover:text-[#0B2545] hover:border-transparent active:scale-95 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Fenêtre de découpe du carrousel (overflow: hidden) */}
        <div className="relative overflow-hidden">
          {/* Piste de défilement (track) */}
          <div
            className="flex"
            style={{
              transform: `translate3d(-${currentIndex * (100 / visibleCount)}%, 0, 0)`,
              transition:
                isTransitioning && !reducedMotion
                  ? 'transform 600ms cubic-bezier(0.4, 0, 0.2, 1)'
                  : 'none',
              margin: '0 -10px', // Espacement de 20px entre cartes (10px padding chaque côté)
            }}
            onTransitionEnd={handleTransitionEnd}
          >
            {extendedProjects.map((project, idx) => {
              const isFirstSet = idx < N;
              const isSecondSet = idx >= N && idx < 2 * N;
              const setLabel = isFirstSet ? 'prev-clone' : isSecondSet ? 'main' : 'next-clone';

              return (
                <div
                  key={`${project.id}-${setLabel}-${idx}`}
                  className="shrink-0 px-[10px]"
                  style={{ width: `${100 / visibleCount}%` }}
                >
                  <a
                    href={`#projet/${project.slug}`}
                    onClick={(e) => handleCardClick(project.slug, e)}
                    aria-label={`Ouvrir le projet : ${project.title}`}
                    className="group relative block w-full aspect-[3/4] rounded-[16px] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 bg-[#071524] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2"
                  >
                    {/* Image plein cadre avec léger zoom (scale 1.04) au survol */}
                    <img
                      src={project.imageUrl}
                      alt={project.alt}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] select-none"
                    />

                    {/* Voile dégradé constant pour garantir le contraste en bas */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none"
                    />

                    {/* Panneau de superposition avec extrait au survol / focus et visible en continu sur écran tactile */}
                    <div
                      className="project-card-overlay absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6 bg-gradient-to-t from-[#0B2545]/95 via-[#0B2545]/85 to-transparent flex flex-col justify-end translate-y-4 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 pointer-events-none"
                    >
                      <div className="pr-12 sm:pr-14">
                        {project.category && (
                          <span className="text-[#C9A84C] text-xs font-bold uppercase tracking-wider block mb-1">
                            {project.category}
                          </span>
                        )}
                        <h3 className="font-heading font-bold text-base sm:text-lg lg:text-xl text-white leading-snug mb-2">
                          {project.title}
                        </h3>
                        <p className="font-sans text-xs sm:text-sm text-[#E3E9F2] line-clamp-3 leading-relaxed mb-3">
                          {project.excerpt}
                        </p>
                        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#C9A84C]">
                          <span>Découvrir le projet</span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </div>
                      </div>
                    </div>

                    {/* Bouton rond doré #C9A84C en bas à droite de chaque carte, avec la flèche ↗ en foncé */}
                    <div
                      aria-hidden="true"
                      className="absolute bottom-4 right-4 z-20 w-11 h-11 rounded-full bg-[#C9A84C] text-[#0B2545] flex items-center justify-center shadow-md transition-all duration-300 group-hover:scale-110 group-hover:bg-[#E8D5A3] group-hover:shadow-lg"
                    >
                      <ArrowUpRight className="w-5 h-5 stroke-[2.25]" />
                    </div>
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* Indicateurs dorés (points) & Contrôles mobiles */}
        <div className="flex items-center justify-center gap-2 mt-8 sm:mt-10">
          <button
            onClick={goPrev}
            aria-label="Projet précédent"
            className="sm:hidden w-9 h-9 mr-2 rounded-full bg-white dark:bg-[#0D2B45] text-[#0B2545] dark:text-[#E8D5A3] border border-slate-200 shadow-sm flex items-center justify-center active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            role="tablist"
            aria-label="Position des projets"
            className="flex items-center gap-2"
          >
            {projects.map((project, idx) => {
              const isActive = activeProjectIndex === idx;
              return (
                <button
                  key={project.id}
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Aller au projet ${idx + 1} : ${project.title}`}
                  onClick={() => handleDotClick(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] ${isActive
                      ? 'w-8 bg-[#C9A84C]'
                      : 'w-2.5 bg-[#0B2545]/20 hover:bg-[#0B2545]/40 dark:bg-white/30 dark:hover:bg-white/50'
                    }`}
                />
              );
            })}
          </div>

          <button
            onClick={goNext}
            aria-label="Projet suivant"
            className="sm:hidden w-9 h-9 ml-2 rounded-full bg-white dark:bg-[#0D2B45] text-[#0B2545] dark:text-[#E8D5A3] border border-slate-200 shadow-sm flex items-center justify-center active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
