import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Picture } from '../../components/Picture';
import { detectTier, type Tier } from '../../lib/gpu';
import { complete, track } from '../../lib/loading';
import type { PillarId } from './HeroScene';

const HeroScene = lazy(() => track('hero-chunk', import('./HeroScene'), 2));

/**
 * Hero 3D stage. Tier ≥ 1 → lazy WebGL scene (paused when off-screen);
 * tier 0 (no WebGL / reduced motion / save-data) → pre-rendered poster with a CSS spotlight.
 */
export function HeroStage({ pillar }: { pillar: PillarId | null }) {
  const [tier, setTier] = useState<Tier | null>(null);
  const [visible, setVisible] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const capture = typeof location !== 'undefined' && new URLSearchParams(location.search).has('capture');

  useEffect(() => {
    let alive = true;
    detectTier().then((t) => alive && setTier(t));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (tier === 0) complete('hero');
  }, [tier]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && !document.hidden), { rootMargin: '100px' });
    io.observe(el);
    const vis = () => setVisible(!document.hidden && el.getBoundingClientRect().bottom > 0);
    document.addEventListener('visibilitychange', vis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
    };
  }, []);

  return (
    <div ref={box} aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[64svh] lg:inset-0 lg:h-auto" data-hero-stage data-tier={tier ?? ''}>
      {tier === 0 && <PosterFallback />}
      {tier !== null && tier > 0 && (
        <Suspense fallback={null}>
          <HeroScene tier={tier} pillar={pillar} active={visible} preserve={capture} />
        </Suspense>
      )}
      {/* readability scrims over the stage */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(5_6_10/0.82)_0%,rgb(5_6_10/0.35)_45%,transparent_70%)] max-lg:bg-[linear-gradient(0deg,var(--color-bg)_0%,rgb(5_6_10/0.4)_30%,transparent_55%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[var(--spacing-10)] bg-[linear-gradient(0deg,var(--color-bg),transparent)]" />
    </div>
  );
}

/** Static poster + cursor-following CSS spotlight (static under reduced motion). */
function PosterFallback() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const on = (e: PointerEvent) => {
      el.style.setProperty('--mx', `${(e.clientX / window.innerWidth) * 100}%`);
      el.style.setProperty('--my', `${(e.clientY / window.innerHeight) * 100}%`);
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => window.removeEventListener('pointermove', on);
  }, []);
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden" style={{ ['--mx' as string]: '68%', ['--my' as string]: '40%' }}>
      <Picture asset="media/hero-poster" alt="" priority sizes="100vw" className="h-full w-full object-cover object-[70%_50%]" />
      <div className="absolute inset-0 bg-[radial-gradient(38%_45%_at_var(--mx)_var(--my),transparent_0%,rgb(5_6_10/0.55)_100%)]" />
    </div>
  );
}
