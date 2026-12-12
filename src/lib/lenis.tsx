import Lenis from 'lenis';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '../design/gsap';
import { useReducedMotion } from './hooks';

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

/** Smooth scroll synced to the GSAP ticker. Disabled under reduced motion. */
export function LenisProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const tick = useRef<(t: number) => void>(undefined);

  useEffect(() => {
    if (reduced) return;
    const l = new Lenis({ lerp: 0.1, wheelMultiplier: 1, syncTouch: false });
    l.on('scroll', ScrollTrigger.update);
    tick.current = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick.current);
    gsap.ticker.lagSmoothing(0);
    setLenis(l);
    return () => {
      if (tick.current) gsap.ticker.remove(tick.current);
      l.destroy();
      setLenis(null);
    };
  }, [reduced]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
