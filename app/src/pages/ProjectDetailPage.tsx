import { useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft,
  Heart,
  Building,
  DollarSign,
  Users,
  MapPin,
  CheckCircle2,
  ArrowUpRight,
  Share2,
} from 'lucide-react';
import { getProjectBySlugSync, PROJECTS, ProjectData } from '../data/projects';

interface ProjectDetailPageProps {
  slug: string | null;
  setActiveView: (view: string) => void;
}

export default function ProjectDetailPage({ slug, setActiveView }: ProjectDetailPageProps) {
  // Récupérer le projet correspondant au slug
  const project: ProjectData | undefined = useMemo(() => {
    return slug ? getProjectBySlugSync(slug) : undefined;
  }, [slug]);

  // Scroll to top immédiat à chaque changement de slug
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  // 3 autres projets à afficher en bas de page
  const otherProjects = useMemo(() => {
    if (!project) return PROJECTS.slice(0, 3);
    return PROJECTS.filter((p) => p.slug !== project.slug).slice(0, 3);
  }, [project]);

  // Retour vers la section actions phares de la page d'accueil
  const handleReturnToProjects = () => {
    window.location.hash = 'home';
    setActiveView('home');
    setTimeout(() => {
      const el = document.getElementById('featured-projects-home');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 80);
  };

  // Redirection vers le don pré-ciblé
  const handleDonate = () => {
    window.location.hash = 'donate';
    setActiveView('donate');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Partager le projet (Web Share API ou copie dans le presse-papier)
  const handleShare = async () => {
    if (!project) return;
    const shareData = {
      title: `${project.title} — Marine Foundation Africa`,
      text: project.excerpt,
      url: window.location.href,
    };
    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch {
        // Annulé par l'utilisateur
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Lien du projet copié dans le presse-papier !');
    }
  };

  // Navigation vers un autre projet
  const handleSelectOtherProject = (otherSlug: string) => {
    window.location.hash = `projet/${otherSlug}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ─── ÉTAT 404 : PROJET NON TROUVÉ ───
  if (!project) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center bg-[#FDFDFD] dark:bg-[#07192A] px-6 py-24">
        <Helmet>
          <title>Projet introuvable — Marine Foundation Africa</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <div className="max-w-md w-full text-center">
          <span className="text-[#C9A84C] font-bold text-sm uppercase tracking-wider block mb-3">
            Erreur 404
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#0B2545] dark:text-white mb-4">
            Projet introuvable
          </h1>
          <p className="font-sans text-slate-600 dark:text-slate-300 text-base leading-relaxed mb-8">
            Le projet que vous recherchez n'existe pas ou son adresse a été modifiée.
          </p>
          <button
            onClick={handleReturnToProjects}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C9A84C] hover:bg-[#DBBF6C] text-[#0B2545] font-sans font-bold text-base rounded-xl shadow-md transition-all duration-200 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Retour aux projets</span>
          </button>
        </div>
      </main>
    );
  }

  // ─── PAGE DÉDIÉE DE PROJET ───
  return (
    <article className="min-h-screen bg-[#FDFDFD] dark:bg-[#07192A] text-slate-800 dark:text-slate-100">
      {/* BALISES SEO DYNAMIQUES & OPEN GRAPH */}
      <Helmet>
        <title>{`${project.title} — Marine Foundation Africa`}</title>
        <meta name="description" content={project.excerpt} />
        <meta property="og:title" content={`${project.title} — Marine Foundation Africa`} />
        <meta property="og:description" content={project.excerpt} />
        <meta property="og:image" content={project.imageUrl} />
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${project.title} — Marine Foundation Africa`} />
        <meta name="twitter:description" content={project.excerpt} />
        <meta name="twitter:image" content={project.imageUrl} />
      </Helmet>

      {/* 1. Fil d'Ariane & Bouton retour */}
      <div className="bg-slate-100/70 dark:bg-[#0B2545]/40 border-b border-slate-200 dark:border-white/5">
        <div className="max-w-[1200px] mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <button
            onClick={handleReturnToProjects}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B2545] dark:text-[#E8D5A3] hover:text-[#C9A84C] transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Retour aux projets</span>
          </button>

          <button
            onClick={handleShare}
            aria-label="Partager ce projet"
            className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 hover:text-[#0B2545] dark:hover:text-[#C9A84C] transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Partager</span>
          </button>
        </div>
      </div>

      {/* 2. Hero Banner Cinématographique */}
      <header className="relative w-full overflow-hidden bg-[#071524] text-white min-h-[420px] md:min-h-[500px] flex items-center">
        {/* Image plein cadre */}
        <div className="absolute inset-0 z-0">
          <img
            src={project.imageUrl}
            alt={project.alt}
            className="w-full h-full object-cover select-none"
            loading="eager"
            fetchPriority="high"
          />
        </div>

        {/* Voile dégradé marine pour contraste élevé WCAG AA (≥ 7:1) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-r from-[#071524]/95 via-[#071524]/85 to-[#071524]/50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-t from-[#071524] via-transparent to-transparent opacity-80"
        />

        {/* Contenu textuel du hero */}
        <div className="relative z-10 max-w-[1200px] mx-auto px-6 py-14 sm:py-20 w-full">
          <div className="max-w-3xl">
            {project.category && (
              <span className="inline-block px-3.5 py-1.5 bg-[#C9A84C] text-[#0B2545] text-xs font-sans font-bold uppercase tracking-wider rounded-full mb-4 shadow">
                {project.category}
              </span>
            )}

            {/* Titre principal H1 en Playfair Display */}
            <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-[1.18] tracking-tight mb-5 drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]">
              {project.title}
            </h1>

            {/* Extrait d'introduction */}
            <p className="font-sans text-lg sm:text-xl text-[#E3E9F2] leading-relaxed max-w-2xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
              {project.excerpt}
            </p>
          </div>
        </div>
      </header>

      {/* 3. Corps de l'article en 2 colonnes */}
      <main className="max-w-[1200px] mx-auto px-6 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Colonne gauche (7-8 cols) : Texte de l'article et sections détaillées */}
          <div className="lg:col-span-7 xl:col-span-8">
            <section aria-labelledby="project-article-heading">
              <h2
                id="project-article-heading"
                className="font-heading text-2xl sm:text-3xl font-bold text-[#0B2545] dark:text-white mb-6"
              >
                Vision opérationnelle &amp; Contexte d'intervention
              </h2>

              {/* Paragraphes principaux */}
              <div className="space-y-6 text-[#334155] dark:text-slate-300 font-sans text-lg leading-[1.75]">
                {project.content.map((paragraph, idx) => (
                  <p key={idx} className="max-w-[65ch]">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Sous-sections avec titres en Playfair Display */}
              {project.sections && project.sections.length > 0 && (
                <div className="mt-12 pt-10 border-t border-slate-200 dark:border-white/10 space-y-8">
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0B2545] dark:text-white mb-6">
                    Axes d'impact et méthodologie
                  </h3>

                  <div className="grid grid-cols-1 gap-6">
                    {project.sections.map((section, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 dark:bg-[#0B2545]/30 p-6 rounded-2xl border border-slate-200/80 dark:border-white/5"
                      >
                        {section.title && (
                          <h4 className="font-heading text-lg font-bold text-[#0B2545] dark:text-[#E8D5A3] mb-2 flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-[#C9A84C] shrink-0" />
                            <span>{section.title}</span>
                          </h4>
                        )}
                        <p className="font-sans text-base text-[#475569] dark:text-slate-300 leading-relaxed">
                          {section.paragraph}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Colonne droite (4-5 cols) : Encadré sticky "Informations clés" + CTA Don */}
          <aside
            aria-labelledby="key-info-heading"
            className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24"
          >
            <div className="bg-[#F8F6F0] dark:bg-[#0D2B45] border border-[#E5E0D5] dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-sm">
              <h2
                id="key-info-heading"
                className="font-heading text-xl font-bold text-[#0B2545] dark:text-white pb-4 mb-6 border-b border-[#E5E0D5] dark:border-white/10"
              >
                Fiche synthétique
              </h2>

              <dl className="space-y-4 text-sm font-sans">
                {/* Partenaire / Bailleur */}
                {project.sponsor && (
                  <div className="flex items-start gap-3">
                    <Building className="w-5 h-5 text-[#7A5F10] dark:text-[#C9A84C] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400 font-medium">Bailleur / Partenaire</dt>
                      <dd className="font-semibold text-[#0B2545] dark:text-white text-base mt-0.5">{project.sponsor}</dd>
                    </div>
                  </div>
                )}

                {/* Budget */}
                {project.budget && (
                  <div className="flex items-start gap-3 pt-3 border-t border-[#E5E0D5]/70 dark:border-white/5">
                    <DollarSign className="w-5 h-5 text-[#7A5F10] dark:text-[#C9A84C] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400 font-medium">Budget alloué</dt>
                      <dd className="font-bold text-[#0B2545] dark:text-[#E8D5A3] text-lg mt-0.5">{project.budget}</dd>
                    </div>
                  </div>
                )}

                {/* Bénéficiaires */}
                {project.beneficiaries && (
                  <div className="flex items-start gap-3 pt-3 border-t border-[#E5E0D5]/70 dark:border-white/5">
                    <Users className="w-5 h-5 text-[#7A5F10] dark:text-[#C9A84C] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400 font-medium">Bénéficiaires directs</dt>
                      <dd className="font-semibold text-[#0B2545] dark:text-white text-base mt-0.5">{project.beneficiaries}</dd>
                    </div>
                  </div>
                )}

                {/* Localisation */}
                {project.location && (
                  <div className="flex items-start gap-3 pt-3 border-t border-[#E5E0D5]/70 dark:border-white/5">
                    <MapPin className="w-5 h-5 text-[#7A5F10] dark:text-[#C9A84C] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400 font-medium">Zone d'intervention</dt>
                      <dd className="font-semibold text-[#0B2545] dark:text-white text-base mt-0.5">{project.location}</dd>
                    </div>
                  </div>
                )}

                {/* Progression opérationnelle */}
                {typeof project.progress === 'number' && (
                  <div className="pt-4 border-t border-[#E5E0D5]/70 dark:border-white/5">
                    <div className="flex justify-between items-center text-sm font-semibold mb-2">
                      <dt className="text-slate-600 dark:text-slate-300">Réalisation sur le terrain</dt>
                      <dd className="text-[#0B2545] dark:text-[#E8D5A3] font-bold">{project.progress}%</dd>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={project.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="w-full bg-[#E5E0D5] dark:bg-white/10 h-3 rounded-full overflow-hidden"
                    >
                      <div
                        className="bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] h-full rounded-full transition-all duration-700"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </dl>

              {/* Bouton de soutien et don */}
              <div className="mt-8 pt-6 border-t border-[#E5E0D5] dark:border-white/10 flex flex-col gap-3">
                <button
                  onClick={handleDonate}
                  className="w-full min-h-[48px] flex items-center justify-center gap-2 bg-[#C9A84C] hover:bg-[#DBBF6C] text-[#0B2545] font-sans font-bold text-base px-6 py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
                >
                  <Heart className="w-5 h-5 fill-current/30 text-[#0B2545]" aria-hidden="true" />
                  <span>Soutenir ce projet</span>
                </button>

                <button
                  onClick={handleReturnToProjects}
                  className="w-full min-h-[48px] flex items-center justify-center gap-2 border-2 border-[#0B2545]/70 dark:border-white/20 hover:border-[#0B2545] dark:hover:border-white hover:bg-[#0B2545]/5 text-[#0B2545] dark:text-white font-sans font-semibold text-base px-6 py-3 rounded-xl transition-all duration-200 active:scale-[0.98] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Retour aux actions</span>
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* 4. Section « Autres projets » en bas */}
        <section aria-labelledby="other-projects-heading" className="mt-20 pt-16 border-t border-slate-200 dark:border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[#7A5F10] dark:text-[#C9A84C] font-sans text-xs sm:text-sm font-bold tracking-wider uppercase block mb-1">
                Continuer la découverte
              </span>
              <h2 id="other-projects-heading" className="font-heading text-2xl sm:text-3xl font-bold text-[#0B2545] dark:text-white">
                Autres projets phares
              </h2>
            </div>
            <button
              onClick={handleReturnToProjects}
              className="text-[#0B2545] dark:text-[#E8D5A3] hover:text-[#C9A84C] font-sans text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <span>Voir tous les projets</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {otherProjects.map((item) => (
              <a
                key={item.id}
                href={`#projet/${item.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelectOtherProject(item.slug);
                }}
                className="group relative block aspect-[3/4] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 bg-[#071524] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
              >
                <img
                  src={item.imageUrl}
                  alt={item.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B2545]/95 via-[#0B2545]/60 to-transparent pointer-events-none"
                />

                <div className="absolute inset-x-0 bottom-0 p-6 z-10">
                  {item.category && (
                    <span className="text-[#C9A84C] text-xs font-bold uppercase tracking-wider block mb-1">
                      {item.category}
                    </span>
                  )}
                  <h3 className="font-heading font-bold text-lg text-white leading-snug mb-2">
                    {item.title}
                  </h3>
                  <p className="font-sans text-xs sm:text-sm text-[#E3E9F2] line-clamp-2 leading-relaxed mb-4">
                    {item.excerpt}
                  </p>
                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#C9A84C]">
                    <span>Découvrir</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="absolute bottom-4 right-4 z-20 w-10 h-10 rounded-full bg-[#C9A84C] text-[#0B2545] flex items-center justify-center shadow-md transition-all duration-300 group-hover:scale-110"
                >
                  <ArrowUpRight className="w-5 h-5 stroke-[2.25]" />
                </div>
              </a>
            ))}
          </div>
        </section>
      </main>
    </article>
  );
}

function ArrowRight(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
