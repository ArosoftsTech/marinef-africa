import { useState, useEffect, useCallback } from 'react';
import { Project, BlogPost } from '../types';

/**
 * Extrait la vue et les paramètres d'URL depuis le hash (#profil/..., #projet/...)
 */
function extractRouteParams(hash: string): { view: string; cardId: string | null; projectSlug: string | null } {
  const clean = hash.replace(/^#/, '');
  const path = clean.split('?')[0].replace(/\/+$/, '');

  // 0. Retour de paiement (#don/merci?..., #don/annule?...)
  if (path === 'don/merci') {
    return { view: 'donate-thank-you', cardId: null, projectSlug: null };
  }
  if (path === 'don/annule') {
    return { view: 'donate-cancelled', cardId: null, projectSlug: null };
  }
  if (path === 'don' || path === 'donate') {
    return { view: 'donate', cardId: null, projectSlug: null };
  }

  // 1. Profil public (#profil/XXXXX)
  const profileMatch = clean.match(/^profil\/([a-zA-Z0-9_-]+)/);
  if (profileMatch) {
    return { view: 'public-profile', cardId: profileMatch[1], projectSlug: null };
  }

  // 2. Page de détail de projet (#projet/fefa ou #projets/fefa)
  const projectMatch = clean.match(/^(?:projet|projets)\/([a-zA-Z0-9_-]+)/);
  if (projectMatch) {
    return { view: 'project-detail', cardId: null, projectSlug: projectMatch[1] };
  }

  return { view: clean || 'home', cardId: null, projectSlug: null };
}

/**
 * Gère la navigation par hash URL (activeView), le listener hashchange,
 * et les sous-états selectedProject / selectedPost / publicProfileCardId / projectSlug.
 */
export function useHashNavigation() {
  const parseInitialHash = () => {
    if (typeof window !== 'undefined' && window.location.hash) {
      return extractRouteParams(window.location.hash);
    }
    return { view: 'home', cardId: null, projectSlug: null };
  };

  const initial = parseInitialHash();

  const [activeView, setActiveView] = useState<string>(initial.view);
  const [publicProfileCardId, setPublicProfileCardId] = useState<string | null>(initial.cardId);
  const [projectSlug, setProjectSlug] = useState<string | null>(initial.projectSlug);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  // Sync activeView with browser back/forward buttons
  useEffect(() => {
    const handleHashChange = () => {
      const { view, cardId, projectSlug: slug } = extractRouteParams(window.location.hash);
      setActiveView(view);
      setPublicProfileCardId(cardId);
      setProjectSlug(slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Quick navigation handler that updates hash and clears sub-states
  const navigateToView = useCallback((view: string) => {
    window.location.hash = view;
    setActiveView(view);
    setPublicProfileCardId(null);
    setProjectSlug(null);
    if (view !== 'projects') {
      setSelectedProject(null);
    }
    if (view !== 'blog') {
      setSelectedPost(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Navigation vers un projet dédié (#projet/slug)
  const navigateToProject = useCallback((slug: string) => {
    window.location.hash = `projet/${slug}`;
    setActiveView('project-detail');
    setProjectSlug(slug);
    setPublicProfileCardId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Navigation vers un profil public (utilisé par le QR code)
  const navigateToPublicProfile = useCallback((cardId: string) => {
    window.location.hash = `profil/${cardId}`;
    setActiveView('public-profile');
    setPublicProfileCardId(cardId);
    setProjectSlug(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return {
    activeView,
    navigateToView,
    navigateToProject,
    navigateToPublicProfile,
    publicProfileCardId,
    projectSlug,
    selectedProject,
    setSelectedProject,
    selectedPost,
    setSelectedPost,
  };
}
