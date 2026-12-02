import type { CSSProperties } from 'react';
import type { OrganigramMember } from '../../../types';
import MemberAvatar from './MemberAvatar';
import SocialLinks from './SocialLinks';
import {
  buildArchColors,
  buildSocialLinks,
  getCardDescription,
  getMemberAccent,
  getMemberBadge,
} from './organigramUtils';

interface MemberCardProps {
  member: OrganigramMember;
  index?: number;
  priority?: boolean;
  onOpen: (member: OrganigramMember) => void;
  /** Permet au carrousel d'annuler le clic après un glissement (>= 8 px) */
  shouldSuppressClick?: () => boolean;
}

export default function MemberCard({
  member,
  index = 0,
  priority = false,
  onOpen,
  shouldSuppressClick,
}: MemberCardProps) {
  const badge = getMemberBadge(member);
  const description = getCardDescription(member);
  const socialLinks = buildSocialLinks(member);
  const accent = getMemberAccent(member, index);
  const colors = buildArchColors(accent);

  const handleActivate = () => {
    if (shouldSuppressClick?.()) return;
    onOpen(member);
  };

  return (
    <article
      aria-labelledby={`organigram-name-${member.id}`}
      onClick={handleActivate}
      className="team-arch-card group relative flex h-full cursor-pointer flex-col items-center text-center transition-transform duration-300 ease-out motion-reduce:transition-none hover:-translate-y-1.5 motion-reduce:hover:translate-y-0"
      style={{ '--arch-glow': colors.glow } as CSSProperties}
    >
      {/* Zone cliquable principale : l'arche + portrait + identité */}
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          handleActivate();
        }}
        aria-label={`Ouvrir la fiche de ${member.name}, ${member.position}`}
        className="relative w-full text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0B1F3A] rounded-t-[999px]"
      >
        {/* Arche colorée sans bordure ni fond de carte */}
        <div
          className="relative w-full overflow-hidden rounded-t-[999px] rounded-b-none transition-shadow duration-300 ease-out motion-reduce:transition-none group-hover:shadow-[0_18px_42px_-12px_var(--arch-glow)]"
          style={{ aspectRatio: '3 / 4.4' }}
        >
          {badge && (
            <span
              className={`absolute left-1/2 top-4 z-20 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] shadow-sm ${
                badge.tone === 'solid'
                  ? 'bg-[#071A2F]/85 text-[#E8D5A3] backdrop-blur-sm'
                  : 'bg-[#071A2F]/75 text-white/95 backdrop-blur-sm'
              }`}
            >
              {badge.label}
            </span>
          )}

          <MemberAvatar
            member={member}
            index={index}
            size="card"
            priority={priority}
            className="h-full w-full"
          />
        </div>
      </button>

      {/* Textes centrés superposés au fondu bas de l'arche */}
      <div className="relative z-20 -mt-12 flex w-full flex-1 flex-col items-center px-2">
        <h3
          id={`organigram-name-${member.id}`}
          className="notranslate font-heading font-semibold leading-tight text-white"
          style={{ fontSize: 'var(--team-name-size, clamp(1.375rem, 1.25rem + 0.3vw, 1.5rem))' }}
          title={member.name}
        >
          {member.name}
        </h3>

        <p
          className="mt-1.5 w-full truncate font-sans font-semibold uppercase text-[#E8D5A3]"
          style={{
            fontSize: 'var(--team-role-size, 0.72rem)',
            letterSpacing: '0.2em',
          }}
          title={member.position}
        >
          {member.position}
        </p>

        {description && (
          <p
            className="mt-2.5 line-clamp-3 leading-relaxed text-[#B8C4D4]"
            style={{ fontSize: 'var(--team-desc-size, 0.8125rem)' }}
          >
            {description}
          </p>
        )}

        {socialLinks.length > 0 && (
          <div className="mt-auto pt-4">
            <SocialLinks member={member} surface="arch" />
          </div>
        )}
      </div>
    </article>
  );
}
