import { Link } from 'react-router';
import { nav, site } from '../content/site';
import { RevealText } from './RevealText';
import { ButtonA, Eyebrow, IconArrowRight } from './ui';

export function Footer() {
  const f = site.footer;
  return (
    <footer className="relative z-10 border-t border-line bg-surface-1">
      <div className="container-page section-y grid gap-9 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Eyebrow>{f.brand}</Eyebrow>
          <RevealText as="h2" className="mt-5 font-display text-display tracking-[-0.025em] text-text">
            {f.title}
          </RevealText>
          <p className="measure-narrow mt-6 text-lead text-muted">{f.body}</p>
          <ButtonA href={site.mailto} arrow className="mt-7">
            {f.cta}
          </ButtonA>
        </div>
        <div className="grid grid-cols-2 gap-7 lg:col-span-4 lg:col-start-9 lg:self-end">
          <nav aria-labelledby="footer-explore">
            <h3 id="footer-explore" className="eyebrow text-subtle">{f.exploreTitle}</h3>
            <ul className="mt-5 space-y-1">
              {nav.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="group inline-flex min-h-[44px] items-center gap-2 text-lead text-text transition-colors duration-1 hover:text-muted">
                    {n.label}
                    <IconArrowRight width={14} height={14} className="-translate-x-1 opacity-0 transition-[opacity,transform] duration-2 ease-cine group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-social">
            <h3 id="footer-social" className="eyebrow text-subtle">{f.socialTitle}</h3>
            <ul className="mt-5 space-y-1">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="group inline-flex min-h-[44px] items-center gap-2 text-lead text-text transition-colors duration-1 hover:text-muted">
                    {s.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                    <IconArrowRight width={14} height={14} className="-rotate-45 opacity-50 transition-opacity duration-2 group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="container-page flex flex-col items-center justify-between gap-3 border-t border-line py-6 text-center md:flex-row">
        <p className="eyebrow text-subtle">{f.copyright}</p>
        <p className="eyebrow text-subtle">{f.credit}</p>
      </div>
    </footer>
  );
}
