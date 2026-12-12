import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Picture } from '../../components/Picture';
import { ScrollTrigger } from '../../design/gsap';
import { detectTier, type Tier } from '../../lib/gpu';

const BookScene = lazy(() => import('./BookScene'));

/**
 * Scroll-driven hardcover (spec §5.2): a tall track with a sticky stage; scroll progress
 * (0 → 1) lifts the cover, fans the pages and settles on the open spread.
 * Decorative only (aria-hidden): the DOM copy around it carries the content.
 * Tier 0 (reduced motion / no WebGL) shows a still of the open spread instead.
 */
export function BookStage() {
  const [tier, setTier] = useState<Tier | null>(null);
  useEffect(() => {
    detectTier().then(setTier);
  }, []);
  if (tier === null) return null;
  if (tier === 0)
    return (
      <div aria-hidden="true" className="container-page" data-book-poster>
        <div className="overflow-hidden rounded-md border border-line">
          <Picture asset="media/book-spread" alt="" sizes="(min-width: 1440px) 1280px, 100vw" className="block h-auto w-full" />
        </div>
      </div>
    );
  return <BookInner tier={tier} />;
}

function BookInner({ tier }: { tier: Tier }) {
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const hint = useRef<HTMLParagraphElement>(null);
  const [active, setActive] = useState(false);
  const preserve = typeof location !== 'undefined' && location.search.includes('capture');

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => {
        progress.current = s.progress;
        if (hint.current) hint.current.style.opacity = String(Math.max(0, 1 - s.progress * 8));
      },
      onToggle: (s) => setActive(s.isActive),
    });
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '200px' });
    io.observe(el);
    return () => {
      st.kill();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={track} aria-hidden="true" className="relative h-[320svh]" data-book>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <Suspense fallback={null}>
          <BookScene progress={progress} tier={tier} active={active} preserve={preserve} />
        </Suspense>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[18svh] bg-gradient-to-b from-bg to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[18svh] bg-gradient-to-t from-bg to-transparent" />
        <p ref={hint} className="eyebrow pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-subtle">
          Scroll to open
        </p>
      </div>
    </div>
  );
}
