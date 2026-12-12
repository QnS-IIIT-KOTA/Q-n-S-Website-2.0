// Items on the Editions spine shelf (spec §5.3): the 16 magazines + the Career Catalyst series.
import { assets } from './assets.gen';
import { careerCatalyst, editions, seasonLabel, type Edition } from './editions';

export type ShelfItem = {
  id: string;
  title: string;
  meta: string; // "Winter 2026" / "Instagram series"
  year?: number;
  kind: 'magazine' | 'series';
  image: string; // asset key
  color: string; // dominant cover colour (spine)
  blurb: string;
  edition?: Edition; // magazines → reader
  href?: string; // series → external
};

export const shelfItems: ShelfItem[] = [
  ...editions.map((e) => ({
    id: e.slug,
    title: e.title,
    meta: seasonLabel(e),
    year: e.year,
    kind: 'magazine' as const,
    image: e.image,
    color: assets[e.image]?.color ?? '#333333',
    blurb: e.blurb ?? (e.reader.type === 'external' ? 'An early edition, hosted on Yumpu.' : `The ${e.season.toLowerCase()} ${e.year} edition of Quills 'N' Stills.`),
    edition: e,
  })),
  {
    id: careerCatalyst.slug,
    title: careerCatalyst.title,
    meta: 'Instagram series',
    kind: 'series',
    image: careerCatalyst.image,
    color: assets[careerCatalyst.image]?.color ?? '#333333',
    blurb: careerCatalyst.blurb,
    href: careerCatalyst.href,
  },
];

export type ShelfFilter = 'all' | 'magazine' | 'series' | number;
export const shelfYears = [...new Set(editions.map((e) => e.year))].sort((a, b) => b - a);

export const matchesFilter = (item: ShelfItem, f: ShelfFilter) =>
  f === 'all' ? true : typeof f === 'number' ? item.year === f : item.kind === f;
