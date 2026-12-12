# Quills 'N' Stills — System & 3D Architecture

Companion to `spec.md` (what is built) and `design-system.md` (how it looks and moves). This document covers **how it is built**: stack, structure, rendering, the four signature 3D mechanics, performance tiers and testing.

---

> **As built (Milestones 3–5). These notes override the sections below where they differ.**
> - **One `<Canvas>` per scene, not one shared canvas with drei `<View>`s.** Each scene (hero, shelf, book) owns its Canvas, lazy-loaded with `React.lazy`, and gets `frameloop="never"` when an IntersectionObserver reports it off-screen. Reason: `@react-three/postprocessing` (Bloom and Vignette) works per Canvas, not per View. Only one scene is ever on screen at a time, so there is still only one active context.
> - **Hero sculpture is procedural, with no GLB.** It is a fluted, broken classical **column** in place of the bust, plus a fountain pen with an extruded nib, a manuscript, an ink bottle and a lathe-turned lens (`src/three/hero/Sculpture.tsx`). Materials use canvas textures (`src/three/shared/textures.ts`). There is no third-party model, so there are no licences to track.
> - **Shelf** (`src/three/shelf/`): 16 editions plus Career Catalyst. Each book is a slipcase box with a canvas spine texture (title, season and mark, coloured from the cover's dominant colour). Cover textures load lazily for the selected book ±2. The shelf has filter pills (All, Magazines, Series and each year), arrows, drag, horizontal wheel or Shift+wheel, and the keys ←/→, Home/End and Enter. An `aria-live` caption has Read and Open-in-new-tab actions. Tier 0 renders no shelf; the accessible cover grid is always shown.
> - **Book** (`src/three/book/`): a 320svh scroll track with a sticky Canvas. ScrollTrigger progress drives these phases: the cover lifts (0.06–0.30), then 7 leaves turn with a vertex-shader curl (0.30–0.90), then the camera settles on the spread (0.70–1.0). Spread textures are drawn from `site.ts` copy and the team photo. Camera distance and fog scale with aspect ratio, so the spread fits on phones. Tier 0 shows a still image (`media/book-spread`).
> - **Heads tilt:** done in CSS and DOM (pointer-driven `rotateX`/`rotateY` plus a warm radial light), not WebGL. It is turned off under reduced motion.
> - **Posters:** `media/hero-poster` and `media/book-spread` are captured from the real scenes with `?capture` and kept in `assets-src/media/`. Re-capture them whenever a scene changes.
> - **Bundles:** entry 138 KB gzip. A shared three.js chunk of 244 KB gzip loads only with the first 3D scene, and each scene chunk is under 5 KB gzip.

---

## 1. Stack

| Concern | Choice | Why |
|---|---|---|
| Build | **Vite 6 + React 18 + TypeScript (strict)** | Same family as today's site. It deploys as static files to Vercel and SSR isn't needed |
| Styling | **Tailwind CSS v4** with `@theme` tokens from `design-system.md` | Token-only utilities |
| Routing | **React Router 7** (data router, `createBrowserRouter`) | Real URLs replace today's state-only views |
| 3D | **three r17x**, **@react-three/fiber 8**, **@react-three/drei 9**, **@react-three/postprocessing** | Declarative scenes, `View`, `useProgress`, `PerformanceMonitor`, `ContactShadows`, `useTexture`, KTX2 |
| Motion | **GSAP 3.13** (`ScrollTrigger`, `SplitText`, `CustomEase`) + **Lenis** | One timeline engine for DOM and 3D. SplitText is free since 3.13 |
| GPU tiering | **detect-gpu** | Picks quality tier at boot |
| Assets | `gltf-transform` (Draco/meshopt, KTX2), `sharp` (AVIF/WebP), `@fontsource-variable/fraunces`, `@fontsource-variable/inter` | Self-hosted and compressed |
| Quality | ESLint, Prettier, Vitest + Testing Library, **Playwright** (e2e + visual), `@axe-core/playwright`, Lighthouse CI | — |
| Hosting | Vercel static, with `vercel.json` SPA rewrite and immutable cache headers on `/assets/*` | — |

## 2. Repository layout

```
/
├─ audit/                      # live-site snapshots (reference, not shipped)
├─ public/
│  ├─ q-n-s.webp  favicon.svg  og.jpg
│  ├─ models/  hero-sculpture.glb (meshopt+KTX2)  book.glb (optional)
│  ├─ textures/ covers/<slug>.{avif,webp,ktx2}  spines-atlas.ktx2  wood_*.ktx2  grain.png
│  └─ team/<kebab-name>.webp
├─ src/
│  ├─ main.tsx  App.tsx  router.tsx
│  ├─ content/                 # ALL copy & data — the single source of truth
│  │  ├─ site.ts               # hero copy, footer, socials, email, mission text
│  │  ├─ editions.ts           # 16 editions (+ Career Catalyst series)
│  │  ├─ heads.ts              # roster (current, with placeholders)
│  │  ├─ pillars.ts            # 4 wings for the hero switcher
│  │  └─ process.ts            # 01–04 creative cycle
│  ├─ design/ motion.ts  tokens.css  gsap.ts (register plugins, CustomEase "cine")
│  ├─ lib/ useGpuTier.ts  useReducedMotion.ts  useLenis.ts  useScrollProgress.ts
│  ├─ components/ Nav, MobileMenu, Footer, Button, Pill, CoverCard, PersonCard,
│  │              ReaderModal, RevealText, Grain, Preloader, PageTransition
│  ├─ routes/ Journal.tsx  Editions.tsx  Heads.tsx  About.tsx  NotFound.tsx
│  └─ three/
│     ├─ Stage.tsx             # the single <Canvas>, tiers, postprocessing
│     ├─ hero/ HeroScene.tsx  Sculpture.tsx  CursorLight.tsx  pillarCameras.ts
│     ├─ book/ BookScene.tsx  Page.tsx  pageBend.glsl  spreadTextures.ts
│     ├─ shelf/ ShelfScene.tsx  Spines.tsx  spineAtlas.ts  useShelfControls.ts
│     └─ shared/ Lights.tsx  Floor.tsx  Effects.tsx  Fallback.tsx
├─ tests/ e2e/*.spec.ts  visual/*.spec.ts  parity.spec.ts
└─ scripts/ optimize-assets.mjs  fetch-live-assets.mjs
```

**Content rule:** route components contain no copy literals. All strings come from `src/content/*`, which `scripts/` seed from `audit/content.json`, so parity is checkable by script.

### 2.1 Content model
```ts
type Edition = {
  slug: string;              // "kota-diaries"
  title: string;             // "Kota Diaries"
  season: 'Winter'|'Summer'|'Spring'|'Fall'; year: number;
  kind: 'magazine' | 'series';
  reader: { type: 'embed'; url: string } | { type: 'external'; url: string }; // Yumpu = external
  cover: string;             // /textures/covers/<slug>.webp
  spineColor: string;        // sampled from cover at build time
  featured?: boolean;        // Curated Picks
  blurb?: string;            // "Latest Issue • Explore our newest release."
};
type Person = { name: string; role: string; team: Team; photo?: string; placeholder?: boolean; tbc?: boolean };
type Pillar = { id: 'quills'|'stills'|'design'|'voice'; label: string; team: Team; body: string; camera: CamPose };
```

## 3. Routes & app shell

| Path | Component | Notes |
|---|---|---|
| `/` | `Journal` | Hero + pillar switcher → Curated Picks → numerals 01–04 → footer |
| `/editions` | `Editions` | Spine shelf + accessible grid |
| `/editions/:slug` | `Editions` + `ReaderModal` | Deep link. Closing navigates back to `/editions`. A Yumpu slug opens a new tab and redirects |
| `/heads` | `Heads` | Aliases `/masthead` and `/team` (301-style client redirect) |
| `/about` | `About` | Book sequence + mission + submit CTA |
| `*` | `NotFound` | Dark editorial 404 with links home |

App shell order: `<Preloader/>` → `<Stage/>` (fixed, `z-0`, `pointer-events` only on interactive scenes) → `<Nav/>` → `<main id="content">` (routes, `z-10`) → `<Footer/>` → `<Grain/>` (`z-90`). There's a skip link "Skip to content". Route change runs `PageTransition` and then `ScrollTrigger.refresh()`.

## 4. Rendering architecture

**One WebGL context.** `<Stage>` mounts a single `<Canvas>` fixed to the viewport, using drei **`<View>`** with `<View.Port/>`. Each section renders a DOM placeholder `<View track={ref}>` containing its scene. Only Views in the viewport render (scissor). This avoids multiple contexts, sharing textures and the renderer.

```tsx
<Canvas
  eventSource={document.getElementById('root')!} eventPrefix="client"
  dpr={[1, tier >= 2 ? 2 : 1.5]} gl={{ antialias: false, powerPreference: 'high-performance' }}
  frameloop={anyViewVisible ? 'always' : 'demand'} flat={false} shadows={tier >= 2}
>
  <PerformanceMonitor onDecline={() => degrade()} onIncline={() => improve()}>
    <AdaptiveDpr pixelated={false} /><AdaptiveEvents />
    <Suspense fallback={null}><View.Port /></Suspense>
    {tier >= 2 && <Effects />}   {/* Bloom, Vignette, (DOF in shelf) */}
  </PerformanceMonitor>
  <Preload all />
</Canvas>
```

- **Loading:** every scene is `React.lazy` with its own chunk. `useProgress` feeds the preloader. Only the **hero** assets are awaited before the preloader finishes; book and shelf assets prefetch on idle (`requestIdleCallback`) after the hero.
- **DOM ↔ 3D sync:** GSAP timelines own the state. The scenes read refs (`progress.current`), not React state, so there are no re-renders per frame. ScrollTrigger `onUpdate` writes into refs, and `useFrame` damps toward them with the motion tokens.
- **Accessibility:** canvases are `aria-hidden="true"`. Every interactive 3D affordance has a DOM twin (buttons and a list) that owns focus and keyboard input. The 3D layer mirrors the DOM's selected state.

## 5. Signature mechanics

### 5.1 Chiaroscuro hero + pillar switcher (`/`)
**Scene:** a dark stage (obsidian floor plane with a rough PBR material and `ContactShadows`) and one sculptural composition. Left to right: an **ornate fountain-pen nib** resting on an **open manuscript**, a **classical bust** (low-poly, CC0 base, decimated to about 15 k tris), and a **vintage cinema lens / camera body**. It is one GLB (meshopt, KTX2), **≤ 600 KB**, with shared materials: brass (metalness 1, rough 0.35), marble (rough 0.6, subsurface faked with a sheen), black anodised metal, and paper.

**Lighting:**
- `CursorLight`: a warm `SpotLight` (`#FFD9B8`, angle 0.45, penumbra 0.8, `castShadow` on tier ≥ 2, 1024² shadow map). Its target follows the pointer, projected onto the sculpture's bounding plane with `maath.damp3` (λ = 6). A low-intensity cool rim light sits behind, with ambient near zero (0.03) for true chiaroscuro.
- On touch or no pointer, it drifts on its own along a Lissajous path (`x = sin(t*0.31)`, `y = sin(t*0.23+1)`) and is paused when off-screen.
- Selective bloom catches the brass and glass highlights.

**Pillar switcher** (DOM `role="tablist"` below the title, data from `pillars.ts`):
| Tab | Team (from the live site) | Camera focus |
|---|---|---|
| Quills: Content & Writing | Content Team | Nib + manuscript |
| Stills: Photography & Editing | Photography & Editing Team | Lens |
| Editorial & Design | Design Team | Bust (form) |
| Voice: Social Media | Social Media Team | Wide establishing shot |

Changing tabs runs a GSAP timeline (`dur-4`, `ease.inOut`) that tweens `camera.position`, the `controls target` and the spotlight's *home* target, then cross-fades the description (`dur-3`). Arrow keys move between tabs and auto-activate. There is no OrbitControls, only subtle pointer parallax (±3°).

**Hero DOM over the stage:** eyebrow, "Quills & Stills" (Fraunces mega, italic "&" in stone-300), tagline, then **Read the Kota Diaries Issue** (primary → reader) and **Submit Your Work** (ghost → mailto).

**Fallback:** a pre-rendered 1600 w AVIF poster of the scene lit from the left, with a CSS radial "spotlight" mask that follows the cursor. It is used on tier 0, no WebGL, or reduced motion (static mask).

### 5.2 Opening hardcover book (`/about`)
**Scene:** a dark walnut desk plane (KTX2 albedo and roughness, 1 k), warm key light at the top left, `ContactShadows` plus baked AO under the book. The book is **procedural**: a cover board (Box, leather material with an embossed "Q'n'S" via normal map) and **7 page meshes** (`PlaneGeometry(1, 1.4, 32, 1)`), each bent in a **vertex shader**:
```glsl
// pageBend.glsl — uTurn: 0 (right stack) → 1 (left stack), uCurl: bend amount
float a = uTurn * PI;
float bend = sin(position.x * PI) * uCurl * (1.0 - abs(uTurn*2.0-1.0));
vec3 p = position; p.z += bend * 0.18;
// rotate around spine (x = 0)
transformed = vec3(cos(a)*p.x, p.y, sin(a)*p.x + p.z);
```
**Timeline:** pinned section, ScrollTrigger `scrub: 0.8`, height about 300 vh desktop and 200 vh mobile.
1. 0 → 0.25: camera dollies in, and the cover lifts and opens (`uTurn` 0→1, `uCurl` peaks at 0.5).
2. 0.25 → 0.75: pages fan in sequence (stagger 0.06 of progress each) with curl.
3. 0.75 → 1: it settles on a **double-page spread**. Left page: "Est. 2020 / The Club" + intro. Right page: "Our Mission" + `team_in_action.jpg`. Spread textures are drawn to a `CanvasTexture` at runtime from `site.ts` (Fraunces/Inter via `document.fonts.ready`) at 2048², so the copy is never baked into images.

The DOM copy of the same text sits beside or below the canvas (visually hidden on desktop while the spread shows it, visible on mobile and under reduced motion). "Have a story to tell?" and the Submit + email CTA follow the pin as normal DOM.

**Fallback:** a static rendered image of the open spread with the DOM text.

### 5.3 Archival spine shelf (`/editions` + Curated Picks teaser on `/`)
**Scene:** a long dark shelf (a beveled box with an emissive edge strip at 2 %). The **16 editions plus the Career Catalyst series** are **instanced** (`InstancedMesh` of a rounded box, 17 instances). Spines are textured from one **atlas** (`spineAtlas.ts` renders vertical title + season + the QnS mark per spine to a 4096×1024 canvas → KTX2 at build). Spine colour is sampled from each cover. Covers (front face) load lazily as individual textures only when a spine is selected or neighbours the selection.

**Controls (`useShelfControls`)**
- Filter pills: **All · Magazines · Series**, plus year chips **2026 · 2025 · 2024 · 2023 · 2022 · 2021 · 2020**. Filtered-out spines tilt back and dim (`dur-3`), and the shelf compacts.
- Navigation: ← → buttons (48 px), drag (pointer, with inertia), wheel/trackpad horizontal (Lenis paused inside), keyboard ← → Home End, Enter = Read.
- **Select:** the chosen instance animates out of the shelf. Its matrix is lerped (translate z +0.6, y +0.1, rotate y −28°, x 6°) and a child "booklet" mesh (cover texture) slides 40 % out of the sleeve (`dur-4`, `ease.cine`). Neighbours ease apart by 0.08. DOF focuses on it (tier ≥ 2).
- **Caption** (DOM, `aria-live="polite"`): season eyebrow, title, blurb, **Read** (embed → `ReaderModal`, external → new tab, `rel="noopener noreferrer"`).

**Accessible grid:** below the shelf (or instead of it on tier 0 / reduced motion) is the full 16-cover grid with the original "The Archives / A visual history of our literary journey." heading, so every edition is reachable by link.

**Journal teaser:** "Curated Picks · Vol. 2026" shows the two featured items (Kota Diaries → reader; Career Catalyst → Instagram post) as large cover cards with a light 3D tilt (CSS `perspective`, no WebGL), keeping the live site's behaviour.

### 5.4 Image-masked numerals 01–04 (`/`)
Pure DOM/CSS, no WebGL. Each row is a 12-col grid, alternating (01 right, 02 left, 03 right, 04 left):
```css
.numeral { font: 300 var(--fs-mega)/0.86 var(--font-display); font-variation-settings: "opsz" 144;
  background-image: var(--img); background-size: 140% auto; background-position: 50% var(--py, 50%);
  -webkit-background-clip: text; background-clip: text; color: transparent; }
```
ScrollTrigger scrubs `--py` from 30 % to 70 % (parallax inside the glyph), and the numeral itself drifts −40 px. The title and description (`process.ts`) reveal word by word. The four stages are **01 Ideate & Pitch**, **02 Write & Script**, **03 Shoot & Frame**, **04 Publish & Showcase**. The copy is drafted from the About/mission text and flagged for club review. Images: covers and team photos until real event photography is supplied. Mobile: rows stack, and the numeral is above its text at `clamp(6rem, 38vw, 10rem)`. A `forced-colors` fallback uses `color: CanvasText`.

### 5.5 Heads, About tail, footer
- **Heads:** sections Coordinators → Design → Content → Photography & Editing → Social Media. `PersonCard` grid with CSS 3D tilt on hover (≤ 6°), the colour-on-hover portrait, and placeholder seats. Previous/next cards at the bottom (→ About, ← Editions).
- **Footer:** as in the design system, on every route.

## 6. Performance budget & tiers

| Tier (detect-gpu + runtime) | Applies to | Hero | Book | Shelf | Post-FX | DPR |
|---|---|---|---|---|---|---|
| **3** high | Desktop dGPU / M-series | full, shadows 2048 | 7 pages, AO | DOF on | Bloom + Vignette + DOF | [1, 2] |
| **2** mid | iGPU laptops, flagship phones | full, shadows 1024 | 7 pages | no DOF | Bloom + Vignette | [1, 1.75] |
| **1** low | mid Android, old iPhones | no shadows, baked lighting | 4 pages | no DOF | Vignette (CSS) | [1, 1.25] |
| **0** none | no WebGL / blocklisted / `saveData` / reduced motion | poster + CSS spotlight | static spread | grid only | — | — |

`PerformanceMonitor` drops a tier after 2 s below 50 fps and raises it after 4 s above 58 fps (with hysteresis, capped at the detected tier).

**Budgets**
| Metric | Target |
|---|---|
| Initial JS (route `/`, gzip) | ≤ 250 KB (three loads in the lazy `Stage` chunk, about 160 KB, after first paint) |
| Hero 3D payload | ≤ 900 KB (GLB + KTX2 + HDR-less lighting) |
| Total texture memory | ≤ 64 MB GPU on tier 3, ≤ 24 MB on tier 1 |
| LCP (4G mobile, Moto G Power) | ≤ 2.5 s. The LCP element is the hero headline text, not the canvas |
| CLS | ≤ 0.05 |
| INP | ≤ 200 ms |
| FPS | 60 desktop tier 3, ≥ 45 tier 1 |
| Draw calls | ≤ 60 per visible View |

**Techniques:** instancing (spines), merged static geometry (shelf, desk), KTX2 + mipmaps, meshopt, `frameloop="demand"` with `invalidate()` when idle, Views only render on screen, IntersectionObserver pauses idle drift, `useTexture.preload` for the next likely route, fonts subset (Latin), and `content-visibility: auto` on long DOM sections.

## 7. Accessibility architecture
- Semantic landmarks, a skip link, and one `<h1>` per route (focused after route change).
- All 3D is decorative (`aria-hidden`) with DOM twins for every action. Keyboard parity: tabs (arrows), shelf (arrows, Home, End, Enter), modal (Esc, focus trap, focus return).
- `prefers-reduced-motion` → tier-0 motion path (no Lenis, no scrub, no split, no drift). `prefers-contrast: more` → grain off and stone text raised to ivory.
- Colour contrast is verified in `design-system.md §2.3`, and axe runs in CI for every route.

## 8. Asset pipeline (`scripts/`)
1. `fetch-live-assets.mjs`: downloads covers (`…/files/shot.jpg`), `jan_2021_cover.jpg`, `career_catalyst_instagram.jpg`, `team_in_action.jpg`, `q-n-s.webp` and team photos (paths from `audit/content.json`) into `assets-src/`.
2. `optimize-assets.mjs`: uses sharp to make AVIF/WebP at 600/1200 w (covers) and 320 w (team), samples the dominant spine colour, builds the spine atlas, converts to KTX2 with `toktx`, and runs gltf-transform `optimize` on the GLBs.
3. The output goes to `public/`, plus a generated `src/content/assets.gen.ts` manifest with dimensions and blur placeholders.

## 9. Testing & QA
- **Parity test** (`tests/parity.spec.ts`): loads `audit/content.json` and asserts that every edition title, season and reader URL, every social, mailto and Instagram link, the hero, footer and About strings, and the nav items are present in the new build's DOM. Team assertions use `heads.ts` (the intentional roster change).
- **E2E:** nav on desktop and mobile, the reader opens and closes (button, Esc, back), the Yumpu edition opens a new tab, `/masthead` and `/team` redirect to `/heads`, shelf keyboard control, and the pillar tabs.
- **Visual:** Playwright screenshots at 1440×900 and 390×844 for each route at final scroll states, under reduced motion for determinism.
- **Perf:** Lighthouse CI budgets (section 6) on `/` and `/editions`, plus a manual fps check with `r3f-perf` on tiers 3 and 1 (Chrome DevTools CPU 4×, GPU throttling).
- **A11y:** `@axe-core/playwright` with zero serious or critical issues, and a manual NVDA + keyboard pass.

## 10. Risks & mitigations
| Risk | Mitigation |
|---|---|
| pubhtml5 / Yumpu iframes are slow or block embedding | Spinner, an "Open in new tab" fallback in the modal, and Yumpu stays external as it is today |
| Sculpture asset sourcing/licensing | Use CC0 bases (Poly Haven / Smithsonian Open Access bust) or a simple custom low-poly model, with licences recorded in `public/models/CREDITS.md` |
| Scroll-jacking feels heavy on mobile | Shorter pins (200 vh), native scroll with Lenis `syncTouch: false`, and tier-1 page count |
| Team data churn | `heads.ts` is the only place to edit. Placeholders render clearly as "To be announced" |
