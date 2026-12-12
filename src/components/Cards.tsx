import type { PointerEvent as ReactPointerEvent } from 'react';
import { Link, useLocation } from 'react-router';
import type { Edition } from '../content/editions';
import { seasonLabel } from '../content/editions';
import type { Person } from '../content/heads';
import { Picture } from './Picture';

/** Link props for opening an edition: embed → reader route (over the current page), external → new tab. */
export function useEditionLink() {
  const location = useLocation();
  return (e: Edition) =>
    e.reader.type === 'external'
      ? ({ as: 'a', href: e.reader.url, target: '_blank', rel: 'noopener noreferrer' } as const)
      : ({ as: 'link', to: `/editions/${e.slug}`, state: { background: location } } as const);
}

export function CoverCard({ edition, priority }: { edition: Edition; priority?: boolean }) {
  const link = useEditionLink()(edition);
  const inner = (
    <>
      <div className="relative aspect-[3/4] overflow-hidden rounded-sm border border-line transition-[transform,border-color,box-shadow] duration-3 ease-cine group-hover:-translate-y-2 group-hover:border-line-strong group-hover:shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9)] group-focus-visible:-translate-y-2">
        <Picture
          asset={edition.image}
          alt=""
          sizes="(min-width: 1440px) 340px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          priority={priority}
          className="h-full w-full object-cover transition-transform duration-4 ease-cine group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 flex items-end justify-center bg-[linear-gradient(to_top,rgb(5_6_10/0.85),rgb(5_6_10/0)_55%)] p-5 opacity-100 transition-opacity duration-2 ease-cine md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
          <span className="rounded-pill bg-text px-5 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-bg">
            Read{edition.reader.type === 'external' ? ' ↗' : ''}
          </span>
        </div>
      </div>
      <div className="mt-5 text-center">
        <h3 className="font-display text-h2 text-text">{edition.title}</h3>
        <p className="eyebrow mt-2 text-subtle">{seasonLabel(edition)}</p>
      </div>
    </>
  );
  const cls = 'group block rounded-sm';
  const label = `Read ${edition.title}, ${seasonLabel(edition)}${link.as === 'a' ? ' (opens in a new tab)' : ''}`;
  return link.as === 'a' ? (
    <a href={link.href} target={link.target} rel={link.rel} className={cls} aria-label={label}>
      {inner}
    </a>
  ) : (
    <Link to={link.to} state={link.state} className={cls} aria-label={label}>
      {inner}
    </Link>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

/** Pointer-driven tilt + warm hover light (mouse only; CSS disables it under reduced motion). */
function tilt(e: ReactPointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--ry', `${(x - 0.5) * 18}deg`);
  el.style.setProperty('--rx', `${(0.5 - y) * 18}deg`);
  el.style.setProperty('--lx', `${x * 100}%`);
  el.style.setProperty('--ly', `${y * 100}%`);
}
function untilt(e: ReactPointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
}

export function PersonCard({ person }: { person: Person }) {
  return (
    <li className="group flex flex-col items-center text-center">
      <div
        onPointerMove={tilt}
        onPointerLeave={untilt}
        className={`tilt relative size-[160px] shrink-0 overflow-hidden rounded-full ${person.placeholder ? 'border border-dashed border-line-strong' : 'border border-line bg-surface-2'}`}
      >
        {person.placeholder ? (
          <span className="flex h-full w-full items-center justify-center font-display text-h2 text-deco" aria-hidden="true">
            ?
          </span>
        ) : person.photo ? (
          <Picture
            asset={person.photo}
            alt={person.name}
            sizes="160px"
            className="h-full w-full object-cover grayscale-[1] contrast-[1.1] transition-[filter] duration-3 ease-cine group-hover:grayscale-0 group-hover:contrast-100"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center font-display text-h1 text-muted" aria-hidden="true">
            {initials(person.name)}
          </span>
        )}
        <span aria-hidden="true" className="tilt-light pointer-events-none absolute inset-0 rounded-full" />
      </div>
      <h4 className={`mt-5 font-display text-h3 ${person.placeholder ? 'italic text-muted' : 'text-text'}`}>{person.name}</h4>
      <p className="eyebrow mt-2 text-subtle">{person.role}</p>
    </li>
  );
}
