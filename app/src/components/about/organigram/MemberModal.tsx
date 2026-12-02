import { useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import type { OrganigramMember } from '../../../types';
import MemberAvatar from './MemberAvatar';
import { SocialIcon } from './SocialLinks';
import { buildSocialLinks, getMemberBadge, getMemberDepartment, type SocialNetwork } from './organigramUtils';

interface MemberModalProps {
  member: OrganigramMember | null;
  onClose: () => void;
}

const NETWORK_LABELS: Record<SocialNetwork, string> = {
  phone: 'Téléphone',
  email: 'E-mail',
  linkedin: 'LinkedIn',
  facebook: 'Facebook',
  x: 'X',
  instagram: 'Instagram',
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function MemberModal({ member, onClose }: MemberModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusables = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null,
      );
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (!member) return undefined;

    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 30);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreFocusRef.current?.focus();
    };
  }, [member, handleKeyDown]);

  const socials = member ? buildSocialLinks(member) : [];
  const badge = member ? getMemberBadge(member) : null;
  const department = member ? getMemberDepartment(member) : '';
  const bio = member?.fullBio?.trim() || member?.shortBio?.trim() || '';

  return (
    <AnimatePresence>
      {member && (
        <motion.div
          key="organigram-member-modal"
          className="fixed inset-0 z-[130] flex items-end justify-center bg-[#04121E]/80 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="organigram-modal-title"
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[28px] border border-[#C9A84C]/25 bg-[#0B2537] text-white shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] sm:rounded-[28px]"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 32, scale: reduceMotion ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Fermer la fiche du membre"
              className="absolute right-4 top-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#071D2F]/85 text-[#D7E1EC] transition-colors hover:border-[#C9A84C]/70 hover:text-[#E8D5A3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="grid gap-6 p-6 sm:grid-cols-[minmax(0,270px)_1fr] sm:p-8">
              <div className="pt-8 sm:pt-0">
                {badge && (
                  <span
                    className={`mb-3 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.05em] ${
                      badge.tone === 'solid'
                        ? 'bg-gradient-to-r from-[#E8D5A3] to-[#C9A84C] text-[#071D2F]'
                        : 'border border-[#C9A84C]/50 bg-[#C9A84C]/5 text-[#E8D5A3]'
                    }`}
                  >
                    {badge.label}
                  </span>
                )}
                <MemberAvatar
                  member={member}
                  size="modal"
                  priority
                  className="aspect-[3/4] w-full max-w-[260px]"
                />
              </div>

              <div className="min-w-0">
                <h3
                  id="organigram-modal-title"
                  className="font-heading text-2xl font-semibold leading-tight text-white sm:text-3xl"
                >
                  {member.name}
                </h3>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.05em] text-[#C9A84C]">
                  {member.position}
                </p>
                {department && (
                  <p className="mt-1 text-xs uppercase tracking-[0.04em] text-[#E8D5A3]/75">
                    {department}
                  </p>
                )}

                <div aria-hidden="true" className="my-5 h-px w-full bg-gradient-to-r from-[#C9A84C]/40 to-transparent" />

                {bio ? (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.05em] text-[#E8D5A3]/80">
                      Parcours
                    </h4>
                    <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-[#C6D2DF]">
                      {bio}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm leading-relaxed text-[#8FA3B8]">
                    Biographie à venir. Pour toute prise de contact, utilisez les coordonnées
                    ci-dessous.
                  </p>
                )}

                {socials.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.05em] text-[#E8D5A3]/80">
                      Contacts
                    </h4>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {socials.map((link) => {
                        const displayValue =
                          link.network === 'phone'
                            ? member.phone
                            : link.network === 'email'
                              ? member.email
                              : NETWORK_LABELS[link.network];
                        return (
                          <li key={link.network}>
                            <a
                              href={link.href}
                              aria-label={link.label}
                              {...(link.external
                                ? { target: '_blank', rel: 'noopener noreferrer' }
                                : {})}
                              className="flex min-h-11 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-[#D7E1EC] transition-colors hover:border-[#C9A84C]/60 hover:text-[#E8D5A3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
                            >
                              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#071D2F] text-[#C9A84C]">
                                <SocialIcon network={link.network} className="h-4 w-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-xs uppercase tracking-[0.04em] text-[#8FA3B8]">
                                  {NETWORK_LABELS[link.network]}
                                </span>
                                <span className="block truncate">{displayValue}</span>
                              </span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {socials.length === 0 && (
                  <p className="mt-6 text-sm text-[#8FA3B8]">
                    Aucune coordonnée publique n'est renseignée pour ce membre.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
