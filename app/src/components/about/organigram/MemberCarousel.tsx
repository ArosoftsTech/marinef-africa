import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import type { OrganigramMember } from '../../../types';
import MemberCard from './MemberCard';

interface MemberCarouselProps {
  members: OrganigramMember[];
  /** Change de valeur à chaque filtre : remet le carrousel au début. */
  resetKey: string;
  onOpen: (member: OrganigramMember) => void;
}

const FALLBACK_GAP = 28;
const MAX_DOTS = 5;
const DRAG_THRESHOLD_PX = 8;

function getVisibleCount(width: number): number {
  if (width >= 1280) return 4;
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
}

function safeScrollTo(el: HTMLElement | null, left: number, behavior: ScrollBehavior) {
  if (!el) return;
  if (typeof el.scrollTo === 'function') {
    el.scrollTo({ left, behavior });
  } else {
    el.scrollLeft = left;
  }
}

export default function MemberCarousel({ members, resetKey, onOpen }: MemberCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();

  // État drag souris / swipe pour empêcher l'ouverture accidentelle au relâchement (> 8 px)
  const dragState = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });
  const suppressClickUntilRef = useRef(0);

  const [visibleCount, setVisibleCount] = useState(() =>
    typeof window === 'undefined' ? 4 : getVisibleCount(window.innerWidth),
  );
  const [page, setPage] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const isCentered = members.length <= visibleCount;
  const pageCount = Math.max(1, Math.ceil(members.length / visibleCount));
  const maxPage = pageCount - 1;

  const getStep = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return 0;
    const firstCard = scroller.firstElementChild as HTMLElement | null;
    if (!firstCard) return 0;
    const gap = Number.parseFloat(getComputedStyle(scroller).columnGap || '');
    return firstCard.getBoundingClientRect().width + (Number.isFinite(gap) ? gap : FALLBACK_GAP);
  }, []);

  const syncFromScroll = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    setCanPrev(scroller.scrollLeft > 4);
    setCanNext(scroller.scrollLeft < maxScroll - 4);

    const step = getStep();
    if (step <= 0 || maxScroll <= 0) {
      setPage(0);
      return;
    }
    const computed = Math.round(scroller.scrollLeft / (step * visibleCount));
    const clamped = scroller.scrollLeft >= maxScroll - 4 ? maxPage : computed;
    setPage(Math.min(Math.max(clamped, 0), maxPage));
  }, [getStep, maxPage, visibleCount]);

  const scrollByCard = useCallback(
    (direction: 1 | -1) => {
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const step = getStep();
      if (step <= 0) return;
      const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
      const target = Math.min(Math.max(scroller.scrollLeft + direction * step, 0), maxScroll);
      safeScrollTo(scroller, target, reduceMotion ? 'auto' : 'smooth');
    },
    [getStep, reduceMotion],
  );

  const goToPage = useCallback(
    (target: number) => {
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const step = getStep();
      const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
      const left = Math.min(Math.max(target, 0) * visibleCount * step, maxScroll);
      safeScrollTo(scroller, left, reduceMotion ? 'auto' : 'smooth');
    },
    [getStep, reduceMotion, visibleCount],
  );

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        syncFromScroll();
      });
    };

    scroller.addEventListener('scroll', onScroll, { passive: true });
    syncFromScroll();
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [syncFromScroll, resetKey, members.length]);

  useEffect(() => {
    const onResize = () => {
      const next = getVisibleCount(window.innerWidth);
      setVisibleCount((prev) => (prev === next ? prev : next));
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setPage(0);
    safeScrollTo(scrollerRef.current, 0, 'auto');
    const frame = window.requestAnimationFrame(() => syncFromScroll());
    return () => window.cancelAnimationFrame(frame);
  }, [visibleCount, syncFromScroll]);

  useEffect(() => {
    setIsSwitching(true);
    safeScrollTo(scrollerRef.current, 0, 'auto');
    setPage(0);
    const frame = window.requestAnimationFrame(() => syncFromScroll());
    const timer = window.setTimeout(() => setIsSwitching(false), 40);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [resetKey, syncFromScroll]);

  useEffect(() => {
    if (page > maxPage) setPage(maxPage);
  }, [maxPage, page]);

  // Glisser à la souris (desktop) + seuil 8 px sur tactile/souris
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: scroller.scrollLeft,
      moved: false,
    };
    if (e.pointerType === 'mouse') {
      setIsDragging(true);
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const deltaX = e.clientX - dragState.current.startX;
    if (Math.abs(deltaX) > DRAG_THRESHOLD_PX) {
      dragState.current.moved = true;
    }
    if (e.pointerType === 'mouse' && dragState.current.moved && scrollerRef.current) {
      scrollerRef.current.scrollLeft = dragState.current.startScrollLeft - deltaX;
    }
  };

  const handlePointerEnd = () => {
    if (dragState.current.moved) {
      suppressClickUntilRef.current = Date.now() + 250;
    }
    dragState.current.active = false;
    dragState.current.moved = false;
    setIsDragging(false);
  };

  const shouldSuppressClick = useCallback(
    () => Date.now() < suppressClickUntilRef.current,
    [],
  );

  // Molette horizontale (trackpad / Shift + molette)
  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 0) {
      return; // Défilement horizontal natif fluide
    }
    if (e.shiftKey && Math.abs(e.deltaY) > 0) {
      e.preventDefault();
      scroller.scrollLeft += e.deltaY;
    }
  };

  const dots = useMemo(() => {
    if (pageCount <= MAX_DOTS) {
      return Array.from({ length: pageCount }, (_, index) => index);
    }
    const start = Math.min(Math.max(page - Math.floor(MAX_DOTS / 2), 0), pageCount - MAX_DOTS);
    return Array.from({ length: MAX_DOTS }, (_, index) => start + index);
  }, [page, pageCount]);

  const cardStyle: CSSProperties = {
    width: 'var(--team-card-width)',
    flex: '0 0 var(--team-card-width)',
  };

  const arrowBtnClass =
    'hidden md:inline-flex absolute top-[36%] z-20 h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full text-white shadow-[0_10px_28px_-6px_rgba(232,50,30,0.55)] transition-all duration-250 motion-reduce:transition-none hover:scale-105 hover:shadow-[0_14px_34px_-4px_rgba(255,122,26,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1F3A] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:scale-100';

  const arrowBgStyle: CSSProperties = {
    background: 'linear-gradient(135deg, var(--team-arrow-from, #FF7A1A) 0%, var(--team-arrow-to, #E8321E) 100%)',
  };

  return (
    <div
      role="region"
      aria-roledescription="carrousel"
      aria-label="Membres du bureau et de l'équipe"
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          scrollByCard(1);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          scrollByCard(-1);
        }
      }}
      className="relative"
    >
      {/* Gouttière extérieure md:px-14 pour que les flèches ne chevauchent jamais les arches */}
      <div className="relative md:px-14">
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          disabled={!canPrev}
          aria-label="Membre précédent"
          style={arrowBgStyle}
          className={`${arrowBtnClass} left-0`}
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <div
          ref={scrollerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onWheel={handleWheel}
          className={`member-carousel-scroller flex snap-x snap-mandatory gap-[var(--team-gap,28px)] overflow-x-auto pb-4 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isCentered ? 'md:justify-center' : ''
          } ${isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'} ${
            reduceMotion ? '' : 'transition-[opacity,transform] duration-300'
          } ${isSwitching ? 'translate-y-1 opacity-0' : 'translate-y-0 opacity-100'} ${
            reduceMotion || isDragging ? '' : 'scroll-smooth'
          }`}
        >
          {members.map((member, index) => (
            <div
              key={member.id}
              role="group"
              aria-roledescription="carte"
              aria-label={`${index + 1} sur ${members.length} : ${member.name}`}
              className="shrink-0 snap-start"
              style={cardStyle}
            >
              <MemberCard
                member={member}
                index={index}
                priority={index < visibleCount}
                onOpen={onOpen}
                shouldSuppressClick={shouldSuppressClick}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByCard(1)}
          disabled={!canNext}
          aria-label="Membre suivant"
          style={arrowBgStyle}
          className={`${arrowBtnClass} right-0`}
        >
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {pageCount > 1 && (
        <div className="mt-6 flex items-center justify-center">
          <div role="tablist" aria-label="Pagination des membres" className="flex items-center">
            {dots.map((pageIndex) => {
              const isActive = pageIndex === page;
              return (
                <button
                  key={pageIndex}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Aller à la page ${pageIndex + 1} sur ${pageCount}`}
                  onClick={() => goToPage(pageIndex)}
                  className="group flex h-11 w-11 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1F3A]"
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-7 bg-[#C9A84C]'
                        : 'w-2 bg-white/25 group-hover:bg-[#C9A84C]/60'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        Page {page + 1} sur {pageCount} · {members.length} membre{members.length > 1 ? 's' : ''}
      </p>
    </div>
  );
}
