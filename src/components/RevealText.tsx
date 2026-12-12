import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react';
import { gsap, SplitText } from '../design/gsap';
import { dur, gsapEase, stagger } from '../design/motion';
import { introDone } from '../lib/loading';

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** play immediately (hero) instead of on scroll */
  immediate?: boolean;
  delay?: number;
  id?: string;
  tabIndex?: number;
};

/**
 * Headline that reveals word by word, sliding up out of a line mask (design-system.md §3.4).
 * Text is visible without JS; the hidden state only applies once <html> has .js-motion.
 */
export function RevealText({ as: Tag = 'h2', children, className = '', immediate, delay = 0, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      let split: SplitText | undefined;
      let tween: gsap.core.Tween | undefined;
      const run = () => {
        split = new SplitText(el, { type: 'lines,words', linesClass: 'reveal-line', mask: 'lines' });
        el.setAttribute('data-revealed', '');
        tween = gsap.from(split.words, {
          yPercent: 110,
          duration: dur[4],
          ease: gsapEase.cine,
          stagger: Math.min(stagger.words, stagger.max / Math.max(split.words.length, 1)),
          delay,
          scrollTrigger: immediate ? undefined : { trigger: el, start: 'top 85%', once: true },
        });
      };
      let alive = true;
      Promise.all([document.fonts.ready, immediate ? introDone : null]).then(() => alive && run());
      return () => {
        alive = false;
        tween?.scrollTrigger?.kill();
        tween?.kill();
        split?.revert();
      };
    });
    mm.add('(prefers-reduced-motion: reduce)', () => {
      el.setAttribute('data-revealed', '');
    });
    return () => mm.revert();
  }, [immediate, delay]);

  return (
    <Tag ref={ref} data-reveal className={className} {...rest}>
      {children}
    </Tag>
  );
}

/** Subtle paragraph fade (y: 12, dur-2) on scroll. */
export function FadeIn({ children, className = '', as: Tag = 'div' }: { children: ReactNode; className?: string; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(el, { opacity: 0, y: 12, duration: dur[3], ease: gsapEase.cine, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    return () => mm.revert();
  }, []);
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
