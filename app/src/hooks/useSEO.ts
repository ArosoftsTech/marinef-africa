import { useEffect } from 'react';
import { useSiteSettings } from './useSiteSettings';

interface SEOProps {
  title: string;
  description?: string;
}

export function useSEO({ title, description }: SEOProps) {
  const settings = useSiteSettings();

  useEffect(() => {
    // Nom du site paramétrable depuis la console admin (settings.nom_fr) ;
    // fallback : « Marine Foundation Africa » (comportement historique).
    const siteName = settings?.nom || 'Marine Foundation Africa';
    document.title = `${title} | ${siteName}`;

    // Description : celle de la page, sinon la description SEO par défaut
    // des réglages du site (fallback : aucun changement de meta).
    const effectiveDescription = description || settings?.seoDescription;
    if (effectiveDescription) {
      let metaDescription = document.querySelector('meta[name="description"]');
      if (!metaDescription) {
        metaDescription = document.createElement('meta');
        metaDescription.setAttribute('name', 'description');
        document.head.appendChild(metaDescription);
      }
      metaDescription.setAttribute('content', effectiveDescription);
    }
  }, [title, description, settings]);
}
