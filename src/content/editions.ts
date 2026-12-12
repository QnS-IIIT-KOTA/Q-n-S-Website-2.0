// The archive — must match the live site exactly (spec §4.3). Order = newest first, as published.
export type Season = 'Winter' | 'Summer' | 'Spring' | 'Fall';
export type Reader = { type: 'embed'; url: string } | { type: 'external'; url: string };

export type Edition = {
  slug: string;
  title: string;
  season: Season;
  year: number;
  kind: 'magazine' | 'series';
  reader: Reader;
  /** key into assets.gen.ts */
  image: string;
  featured?: boolean;
  blurb?: string;
};

const pub = (path: string): Reader => ({ type: 'embed', url: `https://online.pubhtml5.com/${path}/` });

export const editions: Edition[] = [
  { slug: 'kota-diaries', title: 'Kota Diaries', season: 'Winter', year: 2026, kind: 'magazine', reader: pub('ltmr/aupb'), image: 'covers/kota-diaries', featured: true, blurb: 'Latest Issue • Explore our newest release.' },
  { slug: 'quillboard-ed-2', title: 'Quillboard Ed. 2', season: 'Summer', year: 2025, kind: 'magazine', reader: pub('ltmr/qsfj'), image: 'covers/quillboard-ed-2' },
  { slug: 'inkspire', title: 'INKSPIRE', season: 'Winter', year: 2024, kind: 'magazine', reader: pub('ltmr/zgyz'), image: 'covers/inkspire' },
  { slug: 'quillboard', title: 'Quillboard', season: 'Winter', year: 2024, kind: 'magazine', reader: pub('ltmr/fjmv'), image: 'covers/quillboard' },
  { slug: 'elegance', title: 'Elegance', season: 'Summer', year: 2024, kind: 'magazine', reader: pub('ltmr/ozro'), image: 'covers/elegance' },
  { slug: 'glitchpop', title: 'Glitchpop', season: 'Spring', year: 2024, kind: 'magazine', reader: pub('ltmr/khxo'), image: 'covers/glitchpop' },
  { slug: 'the-collegiate', title: 'The Collegiate', season: 'Fall', year: 2023, kind: 'magazine', reader: pub('ltmr/lbav'), image: 'covers/the-collegiate' },
  { slug: 'jaipur-diaries', title: 'Jaipur Diaries', season: 'Winter', year: 2022, kind: 'magazine', reader: pub('ltmr/okwz'), image: 'covers/jaipur-diaries' },
  { slug: 'midsummer', title: 'Midsummer', season: 'Summer', year: 2022, kind: 'magazine', reader: pub('ltmr/qykz'), image: 'covers/midsummer' },
  { slug: 'all-you-need-is-love', title: 'All you need is Love', season: 'Winter', year: 2022, kind: 'magazine', reader: pub('ltmr/zwjo'), image: 'covers/all-you-need-is-love' },
  { slug: 'mental-health', title: 'Mental Health', season: 'Winter', year: 2021, kind: 'magazine', reader: pub('ltmr/udjw'), image: 'covers/mental-health' },
  { slug: 'childhood-diaries', title: 'Childhood Diaries', season: 'Summer', year: 2021, kind: 'magazine', reader: pub('ltmr/zpcz'), image: 'covers/childhood-diaries' },
  { slug: 'poetic-musings', title: 'Poetic Musings', season: 'Spring', year: 2021, kind: 'magazine', reader: pub('ltmr/fmmz'), image: 'covers/poetic-musings' },
  { slug: 'the-wonders-of-science', title: 'The Wonders of Science', season: 'Winter', year: 2021, kind: 'magazine', reader: pub('ltmr/tcwp'), image: 'covers/the-wonders-of-science' },
  { slug: 'january-21', title: "January'21 Edition", season: 'Winter', year: 2021, kind: 'magazine', reader: { type: 'external', url: 'https://www.yumpu.com/en/document/read/65221874/qns-january-edition' }, image: 'covers/january21-edition' },
  { slug: 'september-20', title: "September'20 Edition", season: 'Fall', year: 2020, kind: 'magazine', reader: pub('kjgi/ohqu'), image: 'covers/september20-edition' },
];

/** Non-magazine feature shown in Curated Picks (and later on the 3D shelf under "Series"). */
export const careerCatalyst = {
  slug: 'career-catalyst',
  title: 'Career Catalyst',
  blurb: 'Explore career insights in our latest Instagram series.', // verbatim
  href: 'https://www.instagram.com/qns_iiitkota/p/DQuHNZmEuzb/',
  image: 'media/career-catalyst',
  kind: 'series' as const,
};

export const seasonLabel = (e: Pick<Edition, 'season' | 'year'>) => `${e.season} ${e.year}`;
export const editionBySlug = (slug: string) => editions.find((e) => e.slug === slug);
export const latestEdition = editions[0];
