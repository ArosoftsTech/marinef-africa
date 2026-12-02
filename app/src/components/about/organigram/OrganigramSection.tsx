import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, RotateCw, Users } from 'lucide-react';
import type { OrganigramMember } from '../../../types';
import MemberCarousel from './MemberCarousel';
import MemberModal from './MemberModal';
import OrganigramFilters from './OrganigramFilters';
import { useOrganigramMembers } from './useOrganigramMembers';
import {
  FILTER_ALL,
  buildFilterSet,
  filterMembers,
  getVisibleMembers,
  isFilterAvailable,
} from './organigramUtils';

function SkeletonCard() {
  return (
    <div className="flex flex-col items-center">
      <div
        className="w-full rounded-t-[999px] bg-white/[0.08] motion-reduce:animate-none animate-pulse"
        style={{ aspectRatio: '3 / 4.4' }}
      />
      <div className="-mt-8 h-5 w-3/4 rounded bg-white/15 motion-reduce:animate-none animate-pulse" />
      <div className="mt-2 h-3 w-1/2 rounded bg-white/[0.08] motion-reduce:animate-none animate-pulse" />
      <div className="mt-3 flex gap-3.5">
        <div className="h-4 w-4 rounded-full bg-white/10 motion-reduce:animate-none animate-pulse" />
        <div className="h-4 w-4 rounded-full bg-white/10 motion-reduce:animate-none animate-pulse" />
        <div className="h-4 w-4 rounded-full bg-white/10 motion-reduce:animate-none animate-pulse" />
      </div>
    </div>
  );
}

export default function OrganigramSection() {
  const { members, status, retry } = useOrganigramMembers();
  const [activeFilter, setActiveFilter] = useState(FILTER_ALL);
  const [selectedMember, setSelectedMember] = useState<OrganigramMember | null>(null);

  const visibleMembers = useMemo(() => getVisibleMembers(members), [members]);
  const filters = useMemo(() => buildFilterSet(visibleMembers), [visibleMembers]);

  useEffect(() => {
    if (!isFilterAvailable(filters, activeFilter)) setActiveFilter(FILTER_ALL);
  }, [filters, activeFilter]);

  const filteredMembers = useMemo(
    () => filterMembers(visibleMembers, activeFilter),
    [visibleMembers, activeFilter],
  );

  const handleOpen = useCallback((member: OrganigramMember) => setSelectedMember(member), []);
  const handleClose = useCallback(() => setSelectedMember(null), []);

  return (
    <section
      id="dynamic-organizational-chart"
      className="relative overflow-hidden border-y border-[#C9A84C]/20 bg-[#0B1F3A] px-6 py-20 text-white"
      style={{
        background:
          'radial-gradient(85% 65% at 50% 0%, #102B4E 0%, #0B1F3A 55%, #071A2F 100%)',
      }}
    >
      {/* Ambiance : halos sobres, même base bleu royal foncé */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-80 w-[52rem] -translate-x-1/2 rounded-full bg-[#1D5B80]/15 blur-3xl" />
        <div className="absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-[#C9A84C]/10 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A84C]/40 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-[1240px] space-y-10">
        <div className="text-center">
          <span className="block font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#C9A84C]">
            Souveraineté Institutionnelle
          </span>
          <h3 className="mt-2 font-heading text-2xl font-semibold uppercase tracking-wider text-white md:text-3xl">
            Organigramme Dynamique de l'ONG
          </h3>
          <div className="mx-auto mt-4 h-0.5 w-16 bg-[#C9A84C]" />
          <p className="mx-auto mt-3 max-w-xl text-xs text-gray-400">
            Les femmes et les hommes qui portent la vision de la Marine Foundation. Découvrez
            leurs fonctions, leurs départements et leurs coordonnées publiques.
          </p>
        </div>

        {status === 'loading' && (
          <div role="status" aria-live="polite">
            <span className="sr-only">Chargement de l'organigramme…</span>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          </div>
        )}

        {status === 'error' && (
          <div
            role="alert"
            className="mx-auto max-w-xl rounded-2xl border border-[#C9A84C]/25 bg-[#0C2941] p-8 text-center"
          >
            <AlertCircle className="mx-auto h-8 w-8 text-[#C9A84C]" aria-hidden="true" />
            <h4 className="mt-3 font-heading text-lg font-semibold text-white">
              Impossible de charger l'organigramme
            </h4>
            <p className="mt-2 text-sm text-gray-300">
              Une erreur est survenue lors de la récupération des membres. Vérifiez votre connexion
              puis réessayez.
            </p>
            <button
              type="button"
              onClick={() => void retry()}
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E8D5A3] to-[#C9A84C] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.04em] text-[#071D2F] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071D2F]"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              Réessayer
            </button>
          </div>
        )}

        {status === 'empty' && (
          <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#0C2941] p-8 text-center">
            <Users className="mx-auto h-8 w-8 text-[#C9A84C]" aria-hidden="true" />
            <h4 className="mt-3 font-heading text-lg font-semibold text-white">
              L'organigramme est en cours de mise à jour
            </h4>
            <p className="mt-2 text-sm text-gray-300">
              Aucun membre n'est publié pour le moment. Revenez bientôt pour découvrir la
              gouvernance de la fondation.
            </p>
          </div>
        )}

        {status === 'ready' && filteredMembers.length > 0 && (
          <>
            <OrganigramFilters
              filters={filters}
              activeFilter={activeFilter}
              onChange={setActiveFilter}
            />
            <MemberCarousel
              members={filteredMembers}
              resetKey={activeFilter}
              onOpen={handleOpen}
            />
          </>
        )}

        {status === 'ready' && filteredMembers.length === 0 && (
          <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#0C2941] p-8 text-center">
            <Users className="mx-auto h-8 w-8 text-[#C9A84C]" aria-hidden="true" />
            <p className="mt-3 text-sm text-gray-300">
              Aucun membre ne correspond à ce filtre.
            </p>
          </div>
        )}
      </div>

      <MemberModal member={selectedMember} onClose={handleClose} />
    </section>
  );
}
