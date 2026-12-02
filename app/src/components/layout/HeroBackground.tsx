import React from 'react';
import type { HeroBanner } from '@/src/types';

interface HeroBackgroundProps {
  banner: HeroBanner | null;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Couche de fond d'une section Hero.
 *
 * Doit être placé dans un parent `relative` avec une hauteur définie
 * (min-height ou height). Le composant utilise `absolute inset-0` pour
 * remplir complètement son parent, que ce soit un dégradé bleu ou une
 * image de fond avec overlay.
 *
 * - Aucun texte ne doit être enfanti direct de HeroBackground : le texte
 *   doit être dans un frère div avec `relative z-10` pour rester au-dessus.
 * - Si l'image ne charge pas, le dégradé bleu de secours reste visible.
 */
export function HeroBackground({ banner, className, children }: HeroBackgroundProps) {
  const hasBanner = banner?.isActive && banner?.imageUrl;

  const bgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    zIndex: 0,
    ...(hasBanner
      ? {
          backgroundImage: `url('${banner.imageUrl}')`,
          backgroundSize: 'cover',
          backgroundPosition: `${banner.positionX} ${banner.positionY}`,
          backgroundRepeat: 'no-repeat',
        }
      : {
          background: 'linear-gradient(135deg, #0D2B45 0%, #1A4A6B 50%, #071524 100%)',
        }),
  };

  const overlayStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    zIndex: 1,
    backgroundColor: hasBanner
      ? `rgba(7, 26, 47, ${Math.max(0, Math.min(1, banner.overlayOpacity ?? 0.55))})`
      : 'rgba(7, 26, 47, 0.5)',
  };

  return (
    <div
      className={`absolute inset-0 overflow-hidden pointer-events-none ${className || ''}`}
      aria-hidden="true"
    >
      <div style={bgStyle} />
      <div style={overlayStyle} />
      {children && (
        <div className="relative z-10 h-full w-full pointer-events-auto">
          {children}
        </div>
      )}
    </div>
  );
}