import { Link } from 'react-router';
import { IconArrowLeft, IconArrowRight } from './ui';

type L = { to: string; label: string };

/** Previous / next section navigation cards at the end of each page. */
export function NextCard({ prev, next }: { prev?: L; next?: L }) {
  return (
    <nav aria-label="More sections" className="container-page grid gap-5 pb-9 md:grid-cols-2">
      {prev ? (
        <Link to={prev.to} className="group flex min-h-[120px] flex-col justify-between rounded-md border border-line p-6 transition-colors duration-2 ease-cine hover:border-line-strong hover:bg-surface-1">
          <span className="eyebrow flex items-center gap-2 text-subtle">
            <IconArrowLeft width={14} height={14} className="transition-transform duration-2 ease-cine group-hover:-translate-x-1" /> Previous
          </span>
          <span className="font-display text-h2 text-text">{prev.label}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link to={next.to} className="group flex min-h-[120px] flex-col items-end justify-between rounded-md border border-line p-6 text-right transition-colors duration-2 ease-cine hover:border-line-strong hover:bg-surface-1">
          <span className="eyebrow flex items-center gap-2 text-subtle">
            Next <IconArrowRight width={14} height={14} className="transition-transform duration-2 ease-cine group-hover:translate-x-1" />
          </span>
          <span className="font-display text-h2 text-text">{next.label}</span>
        </Link>
      )}
    </nav>
  );
}
