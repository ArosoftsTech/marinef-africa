import type { OrganigramFilterSet } from './organigramUtils';
import { FILTER_DEPARTMENTS, FILTER_DEPARTMENT_PREFIX } from './organigramUtils';

interface OrganigramFiltersProps {
  filters: OrganigramFilterSet;
  activeFilter: string;
  onChange: (filterId: string) => void;
}

const chipBase =
  'inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.04em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071D2F] cursor-pointer';
const chipActive = 'border-[#C9A84C] bg-gradient-to-r from-[#E8D5A3] to-[#C9A84C] text-[#071D2F] shadow-[0_10px_30px_-14px_rgba(201,168,76,0.8)]';
const chipIdle = 'border-white/12 bg-white/[0.04] text-[#D7E1EC] hover:-translate-y-0.5 hover:border-[#C9A84C]/60 hover:text-[#E8D5A3]';

export default function OrganigramFilters({
  filters,
  activeFilter,
  onChange,
}: OrganigramFiltersProps) {
  const departmentsActive =
    activeFilter === FILTER_DEPARTMENTS || activeFilter.startsWith(FILTER_DEPARTMENT_PREFIX);

  return (
    <div className="space-y-3">
      <div role="group" aria-label="Filtrer les membres de l'organigramme" className="flex flex-wrap items-center justify-center gap-2">
        {filters.primary.map((filter) => {
          const isActive = activeFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(filter.id)}
              className={`${chipBase} ${isActive ? chipActive : chipIdle}`}
            >
              <span>{filter.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  isActive ? 'bg-[#071D2F]/15 text-[#071D2F]' : 'bg-white/10 text-[#E8D5A3]'
                }`}
                aria-hidden="true"
              >
                {filter.count}
              </span>
            </button>
          );
        })}
      </div>

      {departmentsActive && filters.departments.length > 0 && (
        <div
          role="group"
          aria-label="Filtrer par département"
          className="flex flex-wrap items-center justify-center gap-2 pt-1 animate-in fade-in slide-in-from-top-1 duration-300 motion-reduce:animate-none"
        >
          <button
            type="button"
            aria-pressed={activeFilter === FILTER_DEPARTMENTS}
            onClick={() => onChange(FILTER_DEPARTMENTS)}
            className={`${chipBase} !min-h-9 px-3 !text-xs ${
              activeFilter === FILTER_DEPARTMENTS ? chipActive : chipIdle
            }`}
          >
            Tous les départements
          </button>
          {filters.departments.map((department) => {
            const isActive = activeFilter === department.id;
            return (
              <button
                key={department.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange(department.id)}
                title={department.label}
                className={`${chipBase} !min-h-9 max-w-[260px] px-3 !text-xs ${
                  isActive ? chipActive : chipIdle
                }`}
              >
                <span className="truncate">{department.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
