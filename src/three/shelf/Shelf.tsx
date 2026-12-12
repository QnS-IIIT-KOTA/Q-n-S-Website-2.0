import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { ButtonA, buttonClass, IconArrowLeft, IconArrowRight, IconExternal } from '../../components/ui';
import { matchesFilter, shelfItems, shelfYears, type ShelfFilter } from '../../content/shelf';
import { gsap } from '../../design/gsap';
import { dur, gsapEase } from '../../design/motion';
import { detectTier, type Tier } from '../../lib/gpu';
import { useLenis } from '../../lib/lenis';
import type { ShelfState } from './ShelfScene';

const ShelfScene = lazy(() => import('./ShelfScene'));

const filters: { id: ShelfFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'magazine', label: 'Magazines' },
  { id: 'series', label: 'Series' },
  ...shelfYears.map((y) => ({ id: y as ShelfFilter, label: String(y) })),
];

/**
 * Archival spine shelf (spec §5.3). Rendered only on GPU tier ≥ 1; the accessible cover grid
 * below it on the Editions page is always present.
 */
export function Shelf() {
  const [tier, setTier] = useState<Tier | null>(null);
  useEffect(() => {
    detectTier().then(setTier);
  }, []);
  if (tier === null || tier === 0) return null;
  return <ShelfInner tier={tier} />;
}

function ShelfInner({ tier }: { tier: Tier }) {
  const location = useLocation();
  const lenis = useLenis();
  const [filter, setFilter] = useState<ShelfFilter>('all');
  const visible = useMemo(() => shelfItems.map((it) => matchesFilter(it, filter)), [filter]);
  const list = useMemo(() => shelfItems.filter((_, i) => visible[i]), [visible]);
  const [selected, setSelected] = useState(0);
  const state = useRef<ShelfState>({ scroll: 0, selected: 0 });
  const dragging = useRef(false);
  const drag = useRef<{ x: number; s: number; moved: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const readRef = useRef<HTMLAnchorElement>(null);

  const go = useCallback(
    (i: number) => {
      const n = list.length;
      if (!n) return;
      const target = Math.max(0, Math.min(n - 1, i));
      state.current.selected = target;
      setSelected(target);
      gsap.to(state.current, { scroll: target, duration: dur[4], ease: gsapEase.cine, overwrite: true });
    },
    [list.length],
  );

  // filter change → reset to the first matching item
  useEffect(() => {
    state.current.scroll = 0;
    go(0);
  }, [filter, go]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* drag scrubbing (pointer) with snap on release */
  const onDown = (e: RPointerEvent) => {
    drag.current = { x: e.clientX, s: state.current.scroll, moved: 0 };
    gsap.killTweensOf(state.current);
  };
  const onMove = (e: RPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    d.moved = Math.max(d.moved, Math.abs(dx));
    if (d.moved > 6) {
      dragging.current = true;
      state.current.scroll = Math.max(-0.4, Math.min(list.length - 0.6, d.s - dx / 70));
    }
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d && d.moved > 6) go(Math.round(state.current.scroll));
    setTimeout(() => (dragging.current = false), 0);
  };

  /* horizontal wheel / trackpad scrubbing (vertical wheel keeps scrolling the page) */
  const wheelTimer = useRef<number>(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const on = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) && !e.shiftKey) return;
      e.preventDefault();
      gsap.killTweensOf(state.current);
      const delta = e.shiftKey ? e.deltaY : e.deltaX;
      state.current.scroll = Math.max(0, Math.min(list.length - 1, state.current.scroll + delta / 160));
      dragging.current = true;
      window.clearTimeout(wheelTimer.current);
      wheelTimer.current = window.setTimeout(() => {
        dragging.current = false;
        go(Math.round(state.current.scroll));
      }, 140);
    };
    el.addEventListener('wheel', on, { passive: false });
    return () => el.removeEventListener('wheel', on);
  }, [go, list.length]);

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: list.length - 1 };
    if (e.key in map) {
      e.preventDefault();
      go(map[e.key]);
    } else if (e.key === 'Enter' && e.target === e.currentTarget) {
      readRef.current?.click();
    }
  };

  const item = list[selected];

  return (
    <section aria-labelledby="shelf-title" className="mt-9">
      <h2 id="shelf-title" className="sr-only">
        Edition shelf
      </h2>
      <div role="group" aria-label="Filter the shelf" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0">
        {filters.map((f) => (
          <button
            key={String(f.id)}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`min-h-[44px] shrink-0 rounded-pill border px-5 text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors duration-1 ease-cine ${filter === f.id ? 'border-accent bg-accent text-on-accent' : 'border-line text-muted hover:border-line-strong hover:text-text'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Edition shelf — use left and right arrow keys to browse, Enter to read"
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={() => drag.current && onUp()}
        onFocus={() => lenis?.stop()}
        onBlur={() => lenis?.start()}
        className="relative mt-7 h-[52svh] min-h-[360px] cursor-grab touch-pan-y overflow-hidden rounded-md border border-line active:cursor-grabbing lg:h-[64svh]"
        data-shelf
      >
        <Suspense fallback={<div className="absolute inset-0 flex items-center justify-center"><span className="spinner size-[32px] rounded-full border-2 border-line-strong border-t-accent" /></div>}>
          <ShelfScene items={shelfItems} visible={visible} state={state} selected={selected} onPick={go} dragging={dragging} tier={tier} active={active} />
        </Suspense>
        <button type="button" aria-label="Previous edition" onClick={() => go(selected - 1)} disabled={selected === 0} className="absolute left-4 top-1/2 inline-flex size-[48px] -translate-y-1/2 items-center justify-center rounded-pill border border-line-strong bg-bg/60 text-text backdrop-blur transition-opacity duration-2 hover:bg-surface-2 disabled:opacity-30">
          <IconArrowLeft />
        </button>
        <button type="button" aria-label="Next edition" onClick={() => go(selected + 1)} disabled={selected >= list.length - 1} className="absolute right-4 top-1/2 inline-flex size-[48px] -translate-y-1/2 items-center justify-center rounded-pill border border-line-strong bg-bg/60 text-text backdrop-blur transition-opacity duration-2 hover:bg-surface-2 disabled:opacity-30">
          <IconArrowRight />
        </button>
        <p className="eyebrow pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-subtle">
          {list.length ? `${selected + 1} / ${list.length}` : ''}
        </p>
      </div>

      {/* caption (DOM twin of the selected spine) */}
      <div aria-live="polite" className="mx-auto mt-7 min-h-[180px] max-w-[44rem] text-center">
        {item && (
          <div key={item.id} className="[animation:pillar-in_var(--dur-3)_var(--ease-cine)]">
            <p className="eyebrow text-subtle">{item.meta}</p>
            <p className="mt-3 font-display text-h1 text-text">{item.title}</p>
            <p className="measure-narrow mx-auto mt-4 text-body text-muted">{item.blurb}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {item.edition?.reader.type === 'embed' ? (
                <>
                  <Link ref={readRef} to={`/editions/${item.edition.slug}`} state={{ background: location }} className={buttonClass('primary')}>
                    Read {item.title} <IconArrowRight width={16} height={16} />
                  </Link>
                  <a href={item.edition.reader.url} target="_blank" rel="noopener noreferrer" className={buttonClass('ghost')}>
                    Open in new tab <IconExternal width={16} height={16} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </>
              ) : (
                <ButtonA ref={readRef} href={item.edition?.reader.url ?? item.href} arrow>
                  {item.kind === 'series' ? 'View on Instagram' : `Read ${item.title}`}
                </ButtonA>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
