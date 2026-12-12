import { NextCard } from '../components/NextCard';
import { Picture } from '../components/Picture';
import { FadeIn, RevealText } from '../components/RevealText';
import { ButtonA, Eyebrow, TextLink } from '../components/ui';
import { site } from '../content/site';
import { useDocumentMeta } from '../lib/hooks';
import { BookStage } from '../three/book/BookStage';

export default function About() {
  useDocumentMeta('About', site.about.intro, '/about');
  const a = site.about;
  return (
    <>
      <section aria-labelledby="page-title" className="container-page pb-9 pt-[calc(var(--nav-h)+var(--spacing-9))] text-center">
        <Eyebrow>{a.eyebrow}</Eyebrow>
        <RevealText as="h1" id="page-title" tabIndex={-1} immediate className="font-opsz-max mt-5 font-display text-display tracking-[-0.025em] text-text">
          {a.title}
        </RevealText>
        <p className="mx-auto measure mt-7 text-lead text-muted">{a.intro}</p>
      </section>

      <BookStage />

      <section aria-labelledby="mission-title" className="container-page section-y grid items-center gap-8 lg:grid-cols-12">
        <FadeIn className="lg:col-span-6">
          <figure className="overflow-hidden rounded-md border border-line">
            <Picture asset="media/team-in-action" alt={a.imageAlt} sizes="(min-width: 1024px) 50vw, 100vw" className="h-full w-full object-cover" />
          </figure>
        </FadeIn>
        <div className="lg:col-span-5 lg:col-start-8">
          <RevealText as="h2" id="mission-title" className="font-display text-h1 text-text">
            {a.missionTitle}
          </RevealText>
          {a.mission.map((p) => (
            <FadeIn key={p.slice(0, 12)} as="p" className="measure mt-5 text-body text-muted">
              {p}
            </FadeIn>
          ))}
        </div>
      </section>

      <section aria-labelledby="cta-title" className="container-page section-y">
        <div className="rounded-md border border-line bg-surface-1 px-6 py-9 text-center md:px-9 md:py-10">
          <Eyebrow>{a.ctaEyebrow}</Eyebrow>
          <RevealText as="h2" id="cta-title" className="mt-5 font-display text-display tracking-[-0.025em] text-text">
            {a.ctaTitle}
          </RevealText>
          <p className="mx-auto measure-narrow mt-6 text-lead text-muted">{a.ctaBody}</p>
          <div className="mt-7 flex flex-col items-center gap-5">
            <ButtonA href={site.mailto} arrow>
              {a.ctaEyebrow}
            </ButtonA>
            <TextLink href={site.mailto} className="eyebrow text-text">
              {site.email.toUpperCase()}
            </TextLink>
          </div>
        </div>
      </section>
      <NextCard prev={{ to: '/heads', label: 'Heads' }} next={{ to: '/', label: 'Journal' }} />
    </>
  );
}
