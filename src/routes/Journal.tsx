import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Numerals } from '../components/Numerals';
import { PillarTabs } from '../components/PillarTabs';
import { Picture } from '../components/Picture';
import { RevealText } from '../components/RevealText';
import { ButtonA, ButtonLink, Eyebrow, IconArrowRight } from '../components/ui';
import { careerCatalyst, latestEdition } from '../content/editions';
import { site } from '../content/site';
import { useDocumentMeta } from '../lib/hooks';
import { HeroStage } from '../three/hero/HeroStage';
import type { PillarId } from '../three/hero/HeroScene';

export default function Journal() {
  useDocumentMeta(null, site.description, '/');
  const location = useLocation();
  const h = site.hero;
  const [pillar, setPillar] = useState<PillarId | null>(null);

  return (
    <>
      {/* HERO — 3D chiaroscuro stage behind the copy (spec §5.1) */}
      <section aria-labelledby="page-title" className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden pb-9 pt-[52svh] lg:justify-center lg:pb-0 lg:pt-[calc(var(--nav-h)+var(--spacing-9))]">
        <HeroStage pillar={pillar} />
        <div className="container-page">
          <div className="max-w-[min(100%,58rem)]">
            <Eyebrow className="text-muted">{h.eyebrow}</Eyebrow>
            <RevealText as="h1" id="page-title" tabIndex={-1} immediate delay={0.1} className="font-opsz-max mt-5 font-display text-mega font-light tracking-[-0.03em] text-text">
              {h.titleA} <em className="font-light text-muted">{h.amp}</em> {h.titleB}
            </RevealText>
            <p className="measure-narrow mt-6 text-lead text-muted">{h.tagline}</p>
            <div className="mt-7 flex flex-col items-start gap-4 md:flex-row">
              <ButtonLink to={`/editions/${latestEdition.slug}`} state={{ background: location }} arrow>
                {h.primaryCta}
              </ButtonLink>
              <ButtonA href={site.mailto} variant="ghost">
                {h.secondaryCta}
              </ButtonA>
            </div>
            <PillarTabs onChange={(id) => setPillar(id as PillarId)} />
          </div>
        </div>
      </section>

      {/* CURATED PICKS */}
      <section aria-labelledby="curated-title" className="container-page section-y">
        <div className="flex items-end justify-between gap-5 border-b border-line pb-6">
          <RevealText as="h2" id="curated-title" className="font-display text-h1 text-text">
            {site.curated.title}
          </RevealText>
          <p className="eyebrow shrink-0 text-subtle">{site.curated.meta}</p>
        </div>
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          <li>
            <FeatureCard
              to={`/editions/${latestEdition.slug}`}
              state={{ background: location }}
              image={latestEdition.image}
              title={latestEdition.title}
              blurb={latestEdition.blurb!}
              ariaLabel={`Read ${latestEdition.title}`}
            />
          </li>
          <li>
            <FeatureCard href={careerCatalyst.href} image={careerCatalyst.image} title={careerCatalyst.title} blurb={careerCatalyst.blurb} ariaLabel={`${careerCatalyst.title} on Instagram (opens in a new tab)`} />
          </li>
        </ul>
        <div className="mt-8 flex justify-center">
          <ButtonLink to="/editions" variant="ghost" arrow>
            Browse the archive
          </ButtonLink>
        </div>
      </section>

      <Numerals />
    </>
  );
}

type FeatureProps = { image: string; title: string; blurb: string; ariaLabel: string } & ({ to: string; state?: unknown; href?: never } | { href: string; to?: never; state?: never });

function FeatureCard({ image, title, blurb, ariaLabel, ...link }: FeatureProps) {
  const body = (
    <>
      <div className="aspect-[4/5] overflow-hidden md:aspect-[4/3]">
        <Picture asset={image} alt="" sizes="(min-width: 768px) 50vw, 100vw" className="h-full w-full object-cover object-top transition-transform duration-4 ease-cine group-hover:scale-[1.03]" />
      </div>
      <div className="absolute inset-0 flex flex-col justify-end bg-[linear-gradient(to_top,rgb(5_6_10/0.92),rgb(5_6_10/0)_60%)] p-6 md:p-7">
        <h3 className="font-display text-h1 italic text-text">{title}</h3>
        <p className="mt-3 flex items-center gap-3 text-body text-muted">
          {blurb}
          <IconArrowRight width={18} height={18} className="shrink-0 text-text transition-transform duration-2 ease-cine group-hover:translate-x-1" />
        </p>
      </div>
    </>
  );
  const cls = 'group relative block overflow-hidden rounded-md border border-line transition-[border-color,transform] duration-3 ease-cine hover:border-line-strong';
  return link.href ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={ariaLabel}>
      {body}
    </a>
  ) : (
    <Link to={link.to!} state={link.state} className={cls} aria-label={ariaLabel}>
      {body}
    </Link>
  );
}
