# Handover: Quills 'N' Stills rebuild

Status: **Milestones 1–5 are built and tested locally.** The site has not been deployed. The folder is **not a git repository** yet.

## Run it
```bash
npm install
npm run dev            # http://localhost:5173
npm run build && npm run preview   # production build on :4173
npm run test:e2e       # Playwright: parity + behaviour + axe (desktop 1440 and Pixel 7)
```
Debug query params:
- `?tier=0..3` forces a GPU tier (0 shows posters only).
- `?nointro` skips the preloader.
- `?capture` sets preserveDrawingBuffer, for screenshots.

## Verified
- **Tests:** 36/36 Playwright tests pass. The 6 skips are deliberate (single-viewport tests). They cover content parity with the live site, routing and redirects, the reader modal, the mobile menu, tabs, safe external links, axe on four routes, no horizontal overflow, the preloader, tier-0 posters and the shelf's keyboard, filters and caption.
- **Full scroll at 1440×900 and 390×844 with motion on:** no console errors, no overflow, every reveal fires.
- **Bundle:** entry 138 KB gzip, under the 250 KB budget. three.js is lazy-loaded (244 KB gzip shared).

## Not verified (needs a person or a real device)
- Frame rates on real GPUs and phones. The local tests used software GL, which runs at 2–8 fps and isn't representative. `PerformanceMonitor` steps quality down automatically.
- Screen reader pass (NVDA or VoiceOver) and Lighthouse on a deployed URL.
- Vercel preview deploy. `vercel.json` (SPA rewrite, cache headers, CSP allowing the pubhtml5 iframe) is ready.

## Content to confirm with the club
1. The roles of the remaining members are shown as **"Member"**, marked TBC in `src/content/heads.ts`. The Lead and Advisor seats show "To be announced".
2. The pillar copy (`src/content/pillars.ts`) and the 01–04 process copy (`src/content/process.ts`) are **drafted**, not taken from the live site.
3. The footer says "© 2025" to match the live site. Should it be 2026?
4. Events, a gallery or venue details: none exist on the live site, so none were added.

## Where things live
- Copy: `src/content/*.ts`
- Design tokens: `src/styles/tokens.css` and `design-system.md`
- 3D:
  - Hero: `src/three/hero/`
  - Shelf: `src/three/shelf/`
  - Book: `src/three/book/`
  - Shared canvas textures: `src/three/shared/textures.ts`
- Images: put sources in `assets-src/`, then run `npm run assets:optimize` to generate AVIF/WebP in `public/media/` and the manifest at `src/content/assets.gen.ts`.
