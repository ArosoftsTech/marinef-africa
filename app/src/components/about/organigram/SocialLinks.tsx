import type { ComponentType } from 'react';
import { Mail, Phone } from 'lucide-react';
import type { OrganigramMember } from '../../../types';
import { buildSocialLinks, type SocialNetwork } from './organigramUtils';
import { FacebookIcon, InstagramIcon, LinkedInIcon, XIcon } from './BrandIcons';

interface SocialLinksProps {
  member: OrganigramMember;
  /** Surface d'affichage : 'arch' (icônes monochromes blanches) ou 'modal' (boutons ronds) */
  surface?: 'card' | 'arch' | 'modal';
  className?: string;
}

const ICONS: Record<SocialNetwork, ComponentType<{ className?: string }>> = {
  phone: (props) => <Phone {...props} aria-hidden="true" />,
  email: (props) => <Mail {...props} aria-hidden="true" />,
  linkedin: (props) => <LinkedInIcon {...props} />,
  facebook: (props) => <FacebookIcon {...props} />,
  x: (props) => <XIcon {...props} />,
  instagram: (props) => <InstagramIcon {...props} />,
};

export function SocialIcon({
  network,
  className,
}: {
  network: SocialNetwork;
  className?: string;
}) {
  const Icon = ICONS[network];
  return <Icon className={className} />;
}

export default function SocialLinks({ member, surface = 'arch', className = '' }: SocialLinksProps) {
  const links = buildSocialLinks(member);
  if (links.length === 0) return null;

  const isMinimalArch = surface === 'arch' || surface === 'card';
  const focusOffset = surface === 'modal' ? 'focus-visible:ring-offset-[#0B2537]' : 'focus-visible:ring-offset-[#0B1F3A]';

  return (
    <ul
      className={`notranslate flex flex-wrap items-center justify-center ${
        isMinimalArch ? 'gap-[14px]' : 'gap-2'
      } ${className}`}
      aria-label={`Réseaux sociaux de ${member.name}`}
      onClick={(event) => event.stopPropagation()}
    >
      {links.map((link) => {
        const Icon = ICONS[link.network];
        return (
          <li key={link.network}>
            <a
              href={link.href}
              aria-label={link.label}
              title={link.label}
              {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className={
                isMinimalArch
                  ? `inline-flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition-all duration-200 motion-reduce:transition-none hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2 ${focusOffset}`
                  : `inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-[#D7E1EC] transition-all duration-200 motion-reduce:transition-none hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 hover:border-[#C9A84C]/70 hover:bg-[#C9A84C]/12 hover:text-[#E8D5A3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2 ${focusOffset}`
              }
            >
              <Icon className={isMinimalArch ? 'h-4 w-4' : 'h-[18px] w-[18px]'} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
