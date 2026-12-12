// 01–04 creative cycle (spec §5.4). DRAFT copy for club review.
export type Stage = { n: string; title: string; body: string; image: string };

export const process: Stage[] = [
  {
    n: '01',
    title: 'Ideate & Pitch',
    body: 'Every edition begins with a theme and an open call. Ideas arrive by mail, in meetings and on scraps of paper.',
    image: 'media/team-in-action',
  },
  {
    n: '02',
    title: 'Write & Script',
    body: 'Writers draft, editors sharpen. Poems, columns and features are shaped until each piece finds its voice.',
    image: 'covers/poetic-musings',
  },
  {
    n: '03',
    title: 'Shoot & Frame',
    body: 'Photographers and designers build the visual language — the stills, covers and spreads around the words.',
    image: 'covers/kota-diaries',
  },
  {
    n: '04',
    title: 'Publish & Showcase',
    body: 'The finished edition goes live for the whole campus to read — and joins the archive alongside every issue since 2020.',
    image: 'covers/glitchpop',
  },
];
