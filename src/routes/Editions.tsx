import { CoverCard } from '../components/Cards';
import { NextCard } from '../components/NextCard';
import { RevealText } from '../components/RevealText';
import { Eyebrow } from '../components/ui';
import { editions } from '../content/editions';
import { site } from '../content/site';
import { useDocumentMeta } from '../lib/hooks';
import { Shelf } from '../three/shelf/Shelf';

export default function Editions() {
  useDocumentMeta('Editions', `${site.editionsPage.lede} Read every Quills 'N' Stills edition since 2020.`, '/editions');
  return (
    <>
      <section aria-labelledby="page-title" className="container-page pb-9 pt-[calc(var(--nav-h)+var(--spacing-9))]">
        <header className="text-center">
          <Eyebrow>{editions.length} editions · 2020 — 2026</Eyebrow>
          <RevealText as="h1" id="page-title" tabIndex={-1} immediate className="font-opsz-max mt-5 font-display text-display tracking-[-0.025em] text-text">
            {site.editionsPage.title}
          </RevealText>
          <p className="mx-auto measure-narrow mt-6 text-lead text-muted">{site.editionsPage.lede}</p>
        </header>
        <Shelf />
        <h2 className="eyebrow mt-10 border-b border-line pb-5 text-center text-subtle">Every edition</h2>
        <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-9">
          {editions.map((e, i) => (
            <li key={e.slug}>
              <CoverCard edition={e} priority={i < 4} />
            </li>
          ))}
        </ul>
      </section>
      <NextCard prev={{ to: '/', label: 'Journal' }} next={{ to: '/heads', label: 'Heads' }} />
    </>
  );
}
