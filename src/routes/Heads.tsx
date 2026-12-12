import { PersonCard } from '../components/Cards';
import { NextCard } from '../components/NextCard';
import { RevealText } from '../components/RevealText';
import { Eyebrow } from '../components/ui';
import { heads } from '../content/heads';
import { site } from '../content/site';
import { useDocumentMeta } from '../lib/hooks';

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export default function Heads() {
  useDocumentMeta('Heads', "The people behind the pages of Quills 'N' Stills, IIIT Kota.", '/heads');
  return (
    <>
      <section aria-labelledby="page-title" className="container-page pb-9 pt-[calc(var(--nav-h)+var(--spacing-9))]">
        <header className="text-center">
          <Eyebrow>{site.headsPage.eyebrow}</Eyebrow>
          <RevealText as="h1" id="page-title" tabIndex={-1} immediate className="font-opsz-max mt-5 font-display text-display tracking-[-0.025em] text-text">
            {site.headsPage.title}
          </RevealText>
        </header>
        {heads.map((g) => (
          <section key={g.team} aria-labelledby={`team-${slug(g.team)}`} className="mt-10">
            <div className="border-b border-line pb-5">
              <RevealText as="h2" id={`team-${slug(g.team)}`} className="font-display text-h1 text-text">
                {g.team}
              </RevealText>
            </div>
            <ul className={`mt-8 grid gap-x-5 gap-y-8 ${g.team === 'Coordinators' ? 'grid-cols-1 sm:grid-cols-2 md:mx-auto md:max-w-[640px]' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'}`}>
              {g.members.map((m, i) => (
                <PersonCard key={`${m.name}-${m.role}-${i}`} person={m} />
              ))}
            </ul>
          </section>
        ))}
      </section>
      <NextCard prev={{ to: '/editions', label: 'Editions' }} next={{ to: '/about', label: 'About' }} />
    </>
  );
}
