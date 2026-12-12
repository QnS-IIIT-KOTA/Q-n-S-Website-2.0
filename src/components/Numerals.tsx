import { useLayoutEffect, useRef } from 'react';
import { process } from '../content/process';
import { gsap } from '../design/gsap';
import { assetUrl } from './Picture';
import { FadeIn, RevealText } from './RevealText';
import { Eyebrow } from './ui';

/** Oversized image-masked numerals 01–04 with parallax inside the glyph (spec §5.4). */
export function Numerals() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      root.current?.querySelectorAll<HTMLElement>('.numeral').forEach((el) => {
        gsap.fromTo(el, { '--py': '20%', y: 40 }, { '--py': '80%', y: -40, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="process-title" className="container-page section-y">
      <Eyebrow>From idea to edition</Eyebrow>
      <RevealText as="h2" id="process-title" className="mt-5 font-display text-h1 text-text">
        How an issue comes to life
      </RevealText>
      <ol className="mt-9 space-y-9 lg:space-y-10">
        {process.map((s, i) => {
          const right = i % 2 === 0;
          return (
            <li key={s.n} className="grid items-center gap-5 md:grid-cols-12 md:gap-7">
              <div
                aria-hidden="true"
                className={`numeral select-none md:col-span-6 ${right ? 'md:order-2 md:col-start-7 md:text-right' : 'md:col-span-6'}`}
                style={{ ['--img' as string]: `url(${assetUrl(s.image)})` }}
              >
                {s.n}
              </div>
              <FadeIn className={`md:col-span-5 ${right ? 'md:order-1 md:col-start-1' : 'md:col-start-8'}`}>
                <h3 className="font-display text-h2 text-text"><span className="sr-only">Step {s.n}: </span>{s.title}</h3>
                <p className="measure-narrow mt-4 text-body text-muted">{s.body}</p>
              </FadeIn>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
