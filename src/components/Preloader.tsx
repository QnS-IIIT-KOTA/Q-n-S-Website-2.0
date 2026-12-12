import { useEffect, useRef, useState } from 'react';
import { site } from '../content/site';
import { gsap } from '../design/gsap';
import { dur, gsapEase } from '../design/motion';
import { finishIntro, onProgress } from '../lib/loading';

const SEEN_KEY = 'qns-intro-seen';
const MIN_MS = 900;
const MAX_MS = 8000;

export function shouldShowPreloader() {
  try {
    if (new URLSearchParams(location.search).has('nointro')) return false;
    return !sessionStorage.getItem(SEEN_KEY);
  } catch {
    return true;
  }
}

/**
 * Full-screen 000 → 100 counter tied to real loading progress (design-system.md §7).
 * Never runs backwards, shows at least 900 ms, gives up after 8 s, once per session.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const digits = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [announce, setAnnounce] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let target = 0;
    let shown = 0;
    let lastAnnounce = 0;
    let raf = 0;
    let finished = false;
    document.documentElement.style.overflow = 'hidden';
    const off = onProgress((p) => (target = Math.max(target, p * 100)));

    const render = () => {
      const v = Math.floor(shown);
      if (digits.current) digits.current.textContent = String(v).padStart(3, '0');
      if (bar.current) bar.current.style.transform = `scaleX(${shown / 100})`;
      const step = Math.floor(v / 25) * 25;
      if (step !== lastAnnounce) {
        lastAnnounce = step;
        setAnnounce(step);
      }
    };

    const exit = () => {
      if (finished) return;
      finished = true;
      off();
      try {
        sessionStorage.setItem(SEEN_KEY, '1');
      } catch {}
      const done = () => {
        document.documentElement.style.overflow = '';
        onDone();
      };
      if (reduced) {
        finishIntro();
        gsap.to(root.current, { opacity: 0, duration: dur[2], ease: 'none', onComplete: done });
        return;
      }
      const tl = gsap.timeline({ onComplete: done });
      tl.to(digits.current, { color: 'var(--color-accent)', duration: dur[1] })
        .to(digits.current, { yPercent: -110, duration: dur[3], ease: gsapEase.cine }, `+=${dur[1]}`)
        .to(root.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: dur[5], ease: gsapEase.inOut }, '-=0.25')
        .add(finishIntro, `-=${dur[5] * 0.2}`);
    };

    let prev = start;
    const loop = () => {
      const now = performance.now();
      const elapsed = now - start;
      const dt = Math.min((now - prev) / 1000, 0.5);
      prev = now;
      if (elapsed > MAX_MS) target = 100;
      // time-based ease toward the real target (frame-rate independent); never backwards
      const goal = Math.min(target, 100);
      shown = Math.min(goal, shown + Math.max((goal - shown) * (1 - Math.exp(-5 * dt)), goal > shown ? 40 * dt : 0));
      render();
      if (shown >= 99.9 && elapsed >= MIN_MS) {
        shown = 100;
        render();
        exit();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      off();
      document.documentElement.style.overflow = '';
    };
  }, [onDone]);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[150] flex flex-col items-center justify-center bg-bg"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      role="progressbar"
      aria-label="Loading Quills 'N' Stills"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={announce}
    >
      <p className="eyebrow text-subtle">
        {site.name} · {site.established}
      </p>
      <div className="reveal-line mt-6">
        <span ref={digits} className="block font-display text-mega font-light tabular-nums tracking-[-0.03em] text-text font-opsz-max" aria-hidden="true">
          000
        </span>
      </div>
      <div className="mt-7 h-px w-[min(320px,60vw)] bg-line" aria-hidden="true">
        <div ref={bar} className="h-px origin-left bg-text" style={{ transform: 'scaleX(0)' }} />
      </div>
      <p className="sr-only" aria-live="polite">
        Loading, {announce} percent
      </p>
    </div>
  );
}
