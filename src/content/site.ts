// All site copy. Strings marked "verbatim" come from the live site (audit/content.json) — keep them exact.
export const site = {
  name: "Quills 'N' Stills",
  established: 'Est. 2020',
  email: 'magazine.iiitkota@gmail.com',
  mailto: 'mailto:magazine.iiitkota@gmail.com',
  description:
    "Quills 'N' Stills is the official magazine club of IIIT Kota — stories, poetry, photography and art by the students of IIIT Kota since 2020.",
  url: 'https://qnsiiitkota.vercel.app',

  hero: {
    eyebrow: 'The Official Magazine of IIIT Kota', // verbatim
    titleA: 'Quills',
    amp: '&',
    titleB: 'Stills',
    tagline:
      'Unveiling stories, one word at a time. A digital sanctuary for the aspiring journalists and artists of tomorrow.', // verbatim
    primaryCta: 'Read the Kota Diaries Issue', // verbatim
    secondaryCta: 'Submit Your Work', // verbatim
  },

  curated: {
    title: 'Curated Picks', // verbatim
    meta: 'Vol. 2026', // verbatim
  },

  editionsPage: {
    title: 'The Archives', // verbatim
    lede: 'A visual history of our literary journey.', // verbatim
  },

  headsPage: {
    eyebrow: 'The People Behind the Pages', // verbatim
    title: 'Heads', // renamed from "Masthead" (spec C1)
  },

  about: {
    eyebrow: 'Est. 2020', // verbatim
    title: 'The Club', // verbatim
    intro:
      "Quills ‘n’ Stills is the official magazine club under CACS, IIIT Kota. We are a kaleidoscope of thoughts, a canvas for the imagination, and a voice for the silent stories echoing through our campus.", // verbatim
    missionTitle: 'Our Mission', // verbatim
    mission: [
      'From the first edition launched in September 2020, our mission has been singular: to punch above our weight. We discover budding poets, writers, and artists who are redefining the boundaries of student creativity.', // verbatim
      "Whether it's a haiku scribbled on a napkin or a digital masterpiece, QnS is the platform where your art finds its audience.", // verbatim
    ],
    imageAlt: 'The QnS team at work',
    ctaEyebrow: 'Submit Your Work', // verbatim
    ctaTitle: 'Have a story to tell?', // verbatim
    ctaBody:
      "We are constantly on the lookout for fresh voices. Drop us a mail and let's create something extraordinary.", // verbatim
  },

  footer: {
    brand: 'Quills & Stills', // verbatim
    title: 'Stay Connected.', // verbatim
    body: 'We are always looking for new voices. Submit your photography, articles, or artwork to be featured in our upcoming editions.', // verbatim
    cta: 'Submit Entry', // verbatim
    exploreTitle: 'Explore', // verbatim
    socialTitle: 'Social', // verbatim
    copyright: '© 2025 IIIT Kota. All rights reserved.', // verbatim
    credit: 'Designed with ♥ by QnS Team', // verbatim
  },

  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/qns_iiitkota/' },
    { label: 'LinkedIn', href: 'https://in.linkedin.com/company/qns-iiitkota' },
    { label: 'Facebook', href: 'https://www.facebook.com/qns.iiitkota/' },
  ],
} as const;

export type NavItem = { label: string; to: string; mobileLabel?: string };
export const nav: NavItem[] = [
  { label: 'Journal', to: '/', mobileLabel: 'Home' },
  { label: 'Editions', to: '/editions' },
  { label: 'Heads', to: '/heads' },
  { label: 'About', to: '/about' },
];
