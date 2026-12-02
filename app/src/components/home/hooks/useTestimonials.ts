import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseAvailable } from '../../../lib/supabase';
import { mapDbTestimonialToSiteTestimonial } from '../../../lib/db';
import { logger } from '../../../lib/logger';

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  image: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote: "Grâce à l'appui financier de la Marine Bank of Development (MBD) et des conseils fonciers de la fondation, notre coopérative maraîchère de Bouaké produit désormais trois fois plus. Les femmes ont enfin une voix reconnue au village.",
    name: "Awa Sangaré", role: "Présidente Co-op Maraîchère d'Anono, Bénéficiaire FCT",
    image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=300"
  },
  {
    quote: "Ma fille cadette Amélie a reçu une bourse scolaire d'excellence de la fondation qui couvre l'entièreté de ses manuels scolaires et frais d'inscription au collège de Daloa. Elle rentre à la maison fière avec sa bicyclette d'élève.",
    name: "Koffi François-Xavier", role: "Planteur de cacao, Père de 4 filles, Bénéficiaire CFAE",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300"
  },
  {
    quote: "Nous devions marcher plus de six kilomètres pour accéder au premier dispensation médical. La caravane mobile de la Health Development Agency vient désormais vacciner et dépister nos nourrissons au centre du village toutes les deux semaines.",
    name: "Mariam Diallo", role: "Jeune mère de famille à Gagnoa, Bénéficiaire HDA",
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=300"
  },
  {
    quote: "Le projet FEFA (Femmes Entrepreneuses Francophones d'Afrique) m'a permis d'acquérir de nouvelles machines de transformation agro-alimentaire à Yamoussoukro, créant 14 emplois directs pour les femmes de notre terroir.",
    name: "Fatoumata Koné", role: "CEO de Savane Bio & Trésorière FEFA, Yamoussoukro",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300"
  },
  {
    quote: "Le Sea Campus Universal d'Abidjan m'a formé en droit des mers et océanographie opérationnelle. Aujourd'hui, je contribue à l'analyse de notre souveraineté littorale et la préservation de notre littoral.",
    name: "Dr. Salimata Touré", role: "Diplômée Sea Campus, Chercheuse & Consultante d'État",
    image: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&q=80&w=300"
  },
];

/** Témoignages publiés depuis la base (RLS : publiés uniquement). Liste vide si la base est vide ou injoignable. */
async function fetchPublishedTestimonials(): Promise<Testimonial[]> {
  if (!isSupabaseAvailable()) return [];
  try {
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .eq('status', 'published')
      .order('sort_order', { ascending: true });
    if (error) throw error;
    if (!data || data.length === 0) return [];
    return data.map(mapDbTestimonialToSiteTestimonial);
  } catch (err) {
    logger.error('[useTestimonials] Supabase fetch failed:', err);
    return [];
  }
}

export interface UseTestimonialsReturn {
  testimonialIndex: number;
  setTestimonialIndex: (v: number) => void;
  testimonials: Testimonial[];
  handleNextTestimonial: () => void;
  handlePrevTestimonial: () => void;
}

export function useTestimonials(): UseTestimonialsReturn {
  // Fallback immédiat : les témoignages codés en dur, puis la base si elle répond.
  const [testimonials, setTestimonials] = useState<Testimonial[]>(TESTIMONIALS);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  // Chargement initial + rafraîchissement live quand l'admin sauvegarde
  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      const dbTestimonials = await fetchPublishedTestimonials();
      if (!cancelled && dbTestimonials.length > 0) setTestimonials(dbTestimonials);
    };
    refresh();
    window.addEventListener('mfg_data_changed', refresh);
    return () => {
      cancelled = true;
      window.removeEventListener('mfg_data_changed', refresh);
    };
  }, []);

  // Sécurité : l'index reste dans les bornes si la liste rétrécit
  useEffect(() => {
    if (testimonialIndex >= testimonials.length) setTestimonialIndex(0);
  }, [testimonials.length, testimonialIndex]);

  // Auto-advance — protégé contre les listes vides (modulo par zéro)
  useEffect(() => {
    if (testimonials.length === 0) return;
    const interval = setInterval(() => setTestimonialIndex(prev => (prev + 1) % testimonials.length), 7000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  const handleNextTestimonial = useCallback(
    () => setTestimonialIndex(prev => (testimonials.length ? (prev + 1) % testimonials.length : 0)),
    [testimonials.length],
  );

  const handlePrevTestimonial = useCallback(
    () => setTestimonialIndex(prev => (testimonials.length ? (prev - 1 + testimonials.length) % testimonials.length : 0)),
    [testimonials.length],
  );

  return {
    testimonialIndex, setTestimonialIndex,
    testimonials,
    handleNextTestimonial, handlePrevTestimonial,
  };
}
