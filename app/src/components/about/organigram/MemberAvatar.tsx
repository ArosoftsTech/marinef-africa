import { useState } from 'react';
import type { OrganigramMember } from '../../../types';
import {
  buildArchColors,
  getInitials,
  getMemberAccent,
  getMemberSlug,
} from './organigramUtils';

interface MemberAvatarProps {
  member: OrganigramMember;
  /** Index d'affichage pour la rotation de la palette d'arches */
  index?: number;
  size?: 'card' | 'modal';
  priority?: boolean;
  className?: string;
}

/**
 * Arche colorée (demi-cercle en haut, bas droit) accueillant un PNG détouré
 * ancré en bas (`object-contain object-bottom`), avec fondu bas vers `#0B1F3A`
 * et repli sur les initiales en serif à contraste AA garanti.
 */
export default function MemberAvatar({
  member,
  index = 0,
  size = 'card',
  priority = false,
  className = '',
}: MemberAvatarProps) {
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const accent = getMemberAccent(member, index);
  const colors = buildArchColors(accent);

  const isLocalTeamPng = Boolean(member.photo && /^\/team\/.+\.png$/i.test(member.photo));
  const slug = getMemberSlug(member);
  const hasPhoto = Boolean(member.photo) && failedPhoto !== member.photo;

  const altText = `Portrait de ${member.name}, ${member.position}`;
  const initialsSize = size === 'modal' ? 'text-6xl sm:text-7xl' : 'text-5xl sm:text-[54px]';

  return (
    <div
      className={`relative overflow-hidden rounded-t-[999px] rounded-b-none ${className}`}
      style={{
        background: `linear-gradient(180deg, ${colors.top} 0%, ${colors.base} 55%, ${colors.bottom} 100%)`,
      }}
    >
      {hasPhoto ? (
        isLocalTeamPng ? (
          <picture className="block h-full w-full">
            <source
              type="image/avif"
              srcSet={`/team/${slug}-400.avif 400w, /team/${slug}-800.avif 800w`}
              sizes="(min-width: 1280px) 275px, (min-width: 1024px) 300px, (min-width: 640px) 45vw, 82vw"
            />
            <source
              type="image/webp"
              srcSet={`/team/${slug}-400.webp 400w, /team/${slug}-800.webp 800w`}
              sizes="(min-width: 1280px) 275px, (min-width: 1024px) 300px, (min-width: 640px) 45vw, 82vw"
            />
            <img
              src={member.photo}
              alt={altText}
              width={360}
              height={528}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              onError={() => setFailedPhoto(member.photo ?? null)}
              className="h-full w-full object-contain object-bottom transition-transform duration-300 ease-out motion-reduce:transition-none group-hover:scale-[1.03] motion-reduce:group-hover:scale-100 select-none"
              style={{ filter: 'drop-shadow(0 12px 22px rgba(7, 26, 47, 0.38))' }}
            />
          </picture>
        ) : (
          <img
            src={member.photo}
            alt={altText}
            width={360}
            height={528}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setFailedPhoto(member.photo ?? null)}
            className="h-full w-full object-contain object-bottom transition-transform duration-300 ease-out motion-reduce:transition-none group-hover:scale-[1.03] motion-reduce:group-hover:scale-100 select-none"
            style={{ filter: 'drop-shadow(0 12px 22px rgba(7, 26, 47, 0.38))' }}
          />
        )
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center pb-12 ${initialsSize}`}
          role="img"
          aria-label={altText}
        >
          <span
            className="notranslate font-heading font-bold tracking-[0.03em] select-none"
            style={{ color: colors.contrastText }}
          >
            {getInitials(member.name)}
          </span>
        </div>
      )}

      {/* Fondu bas vers le fond de la section (#0B1F3A) sur ~38 % de la hauteur */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%]"
        style={{
          background:
            size === 'modal'
              ? 'linear-gradient(to top, #0B2537 0%, rgba(11, 37, 55, 0.72) 45%, rgba(11, 37, 55, 0) 100%)'
              : 'linear-gradient(to top, var(--team-bg, #0B1F3A) 0%, rgba(11, 31, 58, 0.85) 38%, rgba(11, 31, 58, 0) 100%)',
        }}
      />
    </div>
  );
}
