// Single source of truth for motion (see design-system.md §6).
export const ease = {
  cine: 'cubic-bezier(0.22, 1, 0.36, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
} as const;

/** Durations in seconds (GSAP units). CSS mirrors these as --dur-1..5. */
export const dur = { 1: 0.15, 2: 0.3, 3: 0.6, 4: 0.9, 5: 1.4 } as const;

export const stagger = { words: 0.06, items: 0.08, max: 0.6 } as const;

/** GSAP ease names registered in design/gsap.ts */
export const gsapEase = { cine: 'cine', inOut: 'cineInOut' } as const;
