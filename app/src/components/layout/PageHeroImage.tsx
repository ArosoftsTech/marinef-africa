import React, { useState } from 'react';

interface PageHeroImageProps {
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
  focalPoint?: string;
  priority?: boolean;
  className?: string;
}

/**
 * PageHeroImage — image de bandeau d'introduction pour les pages de contenu.
 *
 * ⚠️ CONSENTEMENT : si l'image montre des personnes (enfants, femmes, bénéficiaires),
 * vérifier que les autorisations de diffusion ont été obtenues avant mise en ligne.
 */
export function PageHeroImage({
  src,
  alt,
  caption,
  credit,
  focalPoint = 'center',
  priority = true,
  className,
}: PageHeroImageProps) {
  const [error, setError] = useState(false);

  return (
    <figure
      ref={null as unknown as React.Ref<HTMLDivElement>}
      className={`relative overflow-hidden rounded-[24px] border border-[#C9A84C]/30 shadow-sm bg-[#071A2F]/20 ${className ?? ''}`}
      style={{ aspectRatio: '4/3' }}
      translate="no"
    >
      {src && !error ? (
        <img
          src={src}
          alt={alt}
          width={1600}
          height={1200}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className="w-full h-full object-cover group-hover:opacity-95 transition-opacity duration-300"
          style={{ objectPosition: focalPoint }}
          onError={() => setError(true)}
        />
      ) : null}

      {/* Dégradé en bas si légende */}
      {caption && !error && (
        <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#071A2F]/80 to-transparent rounded-b-[24px] pointer-events-none" />
      )}

      {caption && (
        <figcaption className="absolute bottom-4 left-4 right-4 z-10 text-white text-xs font-mono leading-tight">
          {caption}
          {credit && (
            <span className="block mt-1 text-[10px] text-[#071A2F]/60 translate-no">
              {credit}
            </span>
          )}
        </figcaption>
      )}

      {/* Pastille flottante en bas à gauche */}
      <div className="absolute bottom-4 left-4 z-10 bg-white text-[#071A2F] text-[10px] font-bold font-heading px-3 py-1.5 rounded-full shadow-sm">
        Chaque don est tracé et confirmé
      </div>
    </figure>
  );
}
