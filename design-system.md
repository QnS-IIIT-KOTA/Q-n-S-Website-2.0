# Quills 'N' Stills — Design System

> **Direction:** a dark literary-and-cinema gallery. It should feel like an arthouse film title sequence playing inside a museum exhibition, never a startup template.
> **Status:** v1, Milestone 1. Every component in the rebuild uses only these tokens. Raw hex values in components are not allowed.
> **Sources:** the user brief (palette, fonts, atmosphere), `ui-ux-pro-max` research (pattern *Scroll-Triggered Storytelling*, style *Swiss Modernism 2.0* grid discipline plus *Vintage Analog / Retro Film* grain, GSAP presets, UX rules), and the live-site audit in `audit/`.

---

## 1. Principles

1. **Darkness is the stage.** Content is lit, not boxed. Use light, contrast and negative space before borders, cards or shadows.
2. **One accent, one meaning.** Orange `#FF6B2C` means "act here / you are here", and nothing else.
3. **Type is the hero.** Oversized Fraunces carries the emotion. Inter carries information.
4. **One motion language.** Every transition uses the same curve and the same duration scale, so the whole site moves as one system.
5. **Readable first, cinematic second.** Every 3D or scroll effect has a final readable state, which is what reduced-motion users, no-JS visitors and crawlers see.

## 2. Colour

### 2.1 Primitive palette
| Token | Hex | Use |
|---|---|---|
| `obsidian-950` | `#05060A` | Page background (the "stage") |
| `obsidian-900` | `#0C0E14` | Raised surface: nav pill, modal chrome |
| `obsidian-800` | `#14161E` | Card / panel surface, input bg |
| `obsidian-700` | `#1E212B` | Hover surface, skeletons |
| `ivory-50` | `#F3EDE2` | Primary text, headlines, icons |
| `stone-300` | `#A89F91` | Secondary text: body copy on dark, captions |
| `stone-500` | `#8A8377` | Tertiary text: meta, dates, eyebrows (≥ 12 px) |
| `stone-700` | `#6E685F` | **Non-text only**: dividers, disabled outlines, decorative numerals |
| `ember-500` | `#FF6B2C` | Accent: primary CTA fill, active nav, focus ring, selected spine |
| `ember-400` | `#FF8A55` | Accent hover |
| `ember-600` | `#E85A1E` | Accent pressed |
| `danger-500` | `#F05252` | Errors (rare: form fallbacks only) |

**No purple, no gradients between hues.** The only gradients allowed are obsidian→transparent scrims over imagery and the vignette.

### 2.2 Semantic tokens (CSS custom properties)
```css
:root {
  --bg:            #05060A;
  --surface-1:     #0C0E14;
  --surface-2:     #14161E;
  --surface-3:     #1E212B;
  --text:          #F3EDE2;
  --text-muted:    #A89F91;
  --text-subtle:   #8A8377;
  --line:          rgb(243 237 226 / 0.10);   /* hairlines */
  --line-strong:   rgb(243 237 226 / 0.22);
  --accent:        #FF6B2C;
  --accent-hover:  #FF8A55;
  --accent-press:  #E85A1E;
  --on-accent:     #05060A;                    /* never ivory on orange */
  --focus:         #FF6B2C;
  --scrim:         linear-gradient(to top, rgb(5 6 10 / .92), rgb(5 6 10 / 0) 60%);
}
```

### 2.3 Verified contrast (WCAG 2.2)
| Pair | Ratio | Verdict |
|---|---|---|
| ivory `#F3EDE2` on obsidian `#05060A` | **17.38** | AAA |
| stone-300 `#A89F91` on obsidian | **7.75** | AAA body |
| stone-300 on surface-2 `#14161E` | **6.91** | AA+ |
| stone-500 `#8A8377` on obsidian | **5.39** | AA (≥ 12 px only) |
| stone-700 `#6E685F` on obsidian | 3.67 | **Non-text / large display only** |
| ember `#FF6B2C` on obsidian | **7.13** | AA: accent text and focus ring are OK |
| obsidian on ember (button label) | **7.13** | AA: **required** CTA label colour |
| ivory on ember | 2.44 | ❌ **Forbidden** |

### 2.4 Accent discipline (enforced in review)
Orange may appear **only** in these places: primary buttons (`Read`, `Submit Your Work`, `Submit Entry`), the active nav indicator, the active filter pill and pillar tab, the selected spine's edge glow, the keyboard focus ring, and the preloader counter's final "100". It must never appear as section backgrounds, body links, headings, icons-at-rest or decorative shapes.

## 3. Typography

### 3.1 Families
| Role | Family | Source | Notes |
|---|---|---|---|
| Display | **Fraunces** (variable: `opsz` 9–144, `wght` 300–900, `SOFT`, `WONK`) | Google Fonts, self-hosted woff2 subset | Use `opsz: 144` and `SOFT: 0` for high-contrast titles. Italic is used for the "&" and pull quotes |
| Text / UI | **Inter** (variable, `wght` 400–700) | Self-hosted woff2 | Body, nav, buttons, labels. `font-feature-settings: "ss01","cv11"` |
| Long-form italic (optional) | Cormorant Garamond Italic 400 | Self-hosted | Only for epigraphs inside the 3D book spread |

`font-display: swap`. Preload Fraunces (display axis subset) and Inter 400/600. Fallbacks: `Georgia, 'Times New Roman', serif` and `system-ui, sans-serif`, with `size-adjust` metrics to keep CLS below 0.05.

### 3.2 Fluid type scale (min 390 px → max 1440 px)
| Token | Size | Line-height | Tracking | Family / weight | Use |
|---|---|---|---|---|---|
| `--fs-mega` | `clamp(4.5rem, 14vw, 13rem)` | 0.86 | -0.03em | Fraunces 300, opsz 144 | Masked numerals `01–04`, hero wordmark |
| `--fs-display` | `clamp(3rem, 8vw, 7.5rem)` | 0.92 | -0.025em | Fraunces 400 | Page titles ("The Archives", "Heads", "The Club") |
| `--fs-h1` | `clamp(2.25rem, 4.5vw, 4rem)` | 1.0 | -0.02em | Fraunces 500 | Section titles |
| `--fs-h2` | `clamp(1.75rem, 3vw, 2.5rem)` | 1.1 | -0.01em | Fraunces 500 | Card / edition titles |
| `--fs-h3` | `1.375rem` | 1.25 | 0 | Fraunces 600 | Person names, pillar names |
| `--fs-lead` | `clamp(1.125rem, 1.6vw, 1.375rem)` | 1.55 | 0 | Inter 400 | Taglines, intros |
| `--fs-body` | `1rem` (16 px min) | 1.65 | 0 | Inter 400 | Body |
| `--fs-small` | `0.875rem` | 1.5 | 0.01em | Inter 500 | Captions, meta |
| `--fs-eyebrow` | `0.75rem` | 1.2 | 0.24em, UPPERCASE | Inter 600 | Eyebrows ("The Official Magazine of IIIT Kota"), seasons, roles |

The minimum text size is 12 px (eyebrows only). Body text is never below 16 px.

### 3.3 Measure
- `--measure: 66ch` for any paragraph. `--measure-narrow: 44ch` for taglines and captions.
- Headlines use `text-wrap: balance`. Paragraphs use `text-wrap: pretty`.

### 3.4 Headline reveal (signature)
Headlines reveal **word by word, sliding up out of a mask**:
- Split into words (GSAP `SplitText` `type: "words,lines"`, `mask: "lines"`). Each line wrapper has `overflow: clip`.
- Words go from `yPercent: 110` to `0` with `--ease-cine`, `--dur-4` (900 ms), stagger 0.06 s. Triggered once on enter at `start: "top 85%"`.
- Headlines only (8 words or fewer, per the skill's guidance). Paragraphs use the subtle fade (`y: 12`, `--dur-2`).
- Call `split.revert()` on unmount. Under reduced motion there is no split, and the text appears in its final state immediately.
- No-JS / SSR: text is visible by default. The hidden initial state is applied only after JS adds the `.js-motion` class to `<html>`.

## 4. Spacing, grid and layout

### 4.1 Spacing scale (4 px base, spacious)
`--space-1: 4px · --space-2: 8px · --space-3: 12px · --space-4: 16px · --space-5: 24px · --space-6: 32px · --space-7: 48px · --space-8: 64px · --space-9: 96px · --space-10: 128px · --space-11: 160px · --space-12: 224px`

Only these values are allowed. Tailwind's `spacing` theme is replaced with this scale.

### 4.2 Section rhythm
| Token | Mobile | Desktop |
|---|---|---|
| `--section-y` | `--space-9` (96) | `--space-11` (160) |
| `--section-y-tight` | `--space-8` (64) | `--space-9` (96) |
| `--gutter` | `--space-5` (24) | `--space-7` (48) |
| `--stack` (heading → body) | `--space-5` | `--space-6` |

### 4.3 Grid
- 12-column grid, max width `--container: 1440px`, content max `1280px`. Outer gutter is `--gutter`, column gap `--space-5`.
- Breakpoints: `sm 390 · md 768 · lg 1024 · xl 1440`. Mobile-first, and there must never be any horizontal scroll (except the shelf's own scroller).
- Asymmetry is used on purpose: numerals sit in cols 1–6 or 7–12 and alternate. The hero copy is left-aligned on cols 1–7 over the 3D stage.

## 5. Atmosphere

| Effect | Spec | Budget / fallback |
|---|---|---|
| **Film grain** | Fixed full-viewport overlay. SVG `feTurbulence` (baseFrequency 0.8, 2 octaves) baked to a 256² PNG tile. It is animated by stepping `background-position` 8 times a second (`steps(8)`), `mix-blend-mode: overlay`, opacity **0.05**, `pointer-events: none`, `z-index: 90` | Static (no animation) under reduced motion. Removed entirely when `prefers-contrast: more` |
| **Vignette** | Radial `rgb(0 0 0 / .55)` edges on the 3D stage | — |
| **Bloom** | `@react-three/postprocessing` `Bloom` `luminanceThreshold: 0.85`, `intensity: 0.6`, `mipmapBlur`. It catches only the spotlight hot-spots, the brass nib and the lens glass | Disabled on GPU tier ≤ 1 |
| **Depth of field** | `DepthOfField` only in the spine-shelf close-up (focus on the selected spine, `bokehScale: 2`) | Disabled on tier ≤ 1 and on mobile |
| **Light** | Warm key `#FFD9B8` (2700 K feel) plus a cool rim `#9FB4FF` at low intensity. The orange accent is **not** used as a light colour | — |

## 6. Motion system

### 6.1 Tokens (single source: `src/design/motion.ts`, mirrored as CSS variables)
```ts
export const ease = {
  cine:  'cubic-bezier(0.22, 1, 0.36, 1)', // GSAP: "expo.out"-like custom ease "cine"
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)', // camera moves & page wipes only
};
export const dur = { 1: 0.15, 2: 0.3, 3: 0.6, 4: 0.9, 5: 1.4 }; // seconds
```
| Token | ms | Use |
|---|---|---|
| `--dur-1` | 150 | Hover colour, focus ring, press feedback |
| `--dur-2` | 300 | Buttons, pills, paragraph fades, modal fade-out (exits are faster than entries) |
| `--dur-3` | 600 | Cards, menu open, modal enter, caption cross-fade |
| `--dur-4` | 900 | Headline word reveals, spine pull-out, pillar camera move |
| `--dur-5` | 1400 | Preloader → hero wipe, book cover lift (when not scrubbed) |

- **One curve:** `ease.cine` for everything. `ease.inOut` is used only for GSAP camera tweens and full-screen wipes, where symmetric acceleration reads better. In R3F, tweens go through GSAP (or `maath/easing.damp` with a λ derived from `dur`), never ad-hoc lerp constants.
- Stagger: 0.06 s for words, 0.08 s for list items, capped at a 0.6 s total.
- Scroll scrubs (`scrub: 0.8`) are used for the book, the shelf entrance and the numeral parallax. Lenis is configured with `lerp: 0.1` and `wheelMultiplier: 1`, and is synced to the GSAP ticker.
- Only `transform`, `opacity`, `clip-path` and `filter: blur` (small) are animated. Never width, height or top.
- **Reduced motion** (`gsap.matchMedia`): Lenis is off, scrubs are replaced by static final states, 3D cameras are fixed, the grain is static and the preloader becomes a plain fade. All content stays visible.

### 6.2 Page transitions
Route change: the outgoing content fades (`--dur-2`), an obsidian curtain wipes (`clip-path`, `--dur-3`, `inOut`), then the incoming headline reveal runs. Scroll resets to top, and focus moves to `<h1>`.

## 7. Preloader
- Full screen, `--bg`, centred **counter 000 → 100** in Fraunces `--fs-mega` with tabular numbers (`font-variant-numeric: tabular-nums`). It is driven by drei `useProgress` (the real asset progress) and smoothed so it never runs backwards. The minimum display time is 900 ms.
- Beneath it: the eyebrow "Quills 'N' Stills · Est. 2020" and a 1 px ivory progress hairline.
- At 100 the digits turn `--accent` for 150 ms, then the counter slides up out of its mask (`--dur-3`), and an obsidian curtain lifts (`clip-path inset`, `--dur-5`, `inOut`) to reveal the hero, which starts its headline reveal at 80 % of the wipe.
- It shows once per session (`sessionStorage`). Later navigations use the page transition. Under reduced motion it is a simple 300 ms fade. If assets fail or take more than 8 s, the site falls back to the static hero poster.
- `aria-live="polite"` announces "Loading, n percent" at 25 % steps, and the loader has `role="progressbar"`.

## 8. Components

| Component | Spec |
|---|---|
| **Nav** | Fixed, height 72 px. Logo (`/q-n-s.webp`, 40 px) + "Quills 'N' Stills" (Fraunces h3) + "Est. 2020" (eyebrow). Centre pill: `surface-1/70` + `backdrop-blur(12px)` + `--line`, with items Journal · Editions · Heads · About in Inter 600 12 px, 0.18 em tracking. Active item: ivory text plus a 4 px `--accent` dot below it. Right: **Submit →** (ghost button). It hides on scroll down and shows on scroll up (`--dur-3`). |
| **Mobile menu** | Burger (`aria-label="Open menu"`, 44×44) opens a full-screen obsidian sheet: Home · Editions · Heads (Team) · About as `--fs-display` links revealed word by word, then Submit as the primary button. Focus is trapped, and Esc and the close button close it. |
| **Button / primary** | Fill `--accent`, label `--on-accent`, Inter 600 13 px, 0.16 em uppercase, height 52, padding-x 28, radius 999. Hover: `--accent-hover`, and the arrow shifts 4 px (`--dur-1`). Press: `--accent-press`, scale 0.98. |
| **Button / ghost** | Transparent, 1 px `--line-strong`, ivory label. Hover: border ivory and bg `surface-2`. |
| **Link (inline)** | Ivory with a 1 px underline at 30 % that becomes 100 % on hover. Never orange. |
| **Focus ring** | `outline: 2px solid var(--focus); outline-offset: 4px;` on every interactive element, visible on `:focus-visible`. 3D objects get a matching DOM-proxy focus (see `system-designs.md`). |
| **Pills (filters / pillar tabs)** | Height 40 (hit area 44), radius 999, `--line`. Selected: `--accent` fill + `--on-accent` text. These use `role="tablist"` (pillars) and `aria-pressed` buttons (filters). |
| **Edition caption** | Below the shelf: season (eyebrow) → title (`--fs-h1`) → kicker → primary "Read" + "Open in new tab" ghost. Cross-fades on selection (`--dur-3`). |
| **Cover card (grid fallback)** | 3:4, radius 6, `--line`. Hover: lifts −6 px, cover scale 1.03, scrim plus a "Read" pill. Title in Fraunces h2, season as eyebrow. |
| **Person card (Heads)** | Circular 160 px portrait, grayscale(1) with contrast 1.1 at rest that becomes full colour on hover/focus (`--dur-3`). Name in Fraunces h3, role as eyebrow in stone-500. Missing photo: an initials monogram on `surface-2`. Placeholder seat: dashed `--line-strong` circle, "To be announced". |
| **Reader modal** | `role="dialog"` `aria-modal`, obsidian at 96 %. Iframe in a `surface-1` frame with radius 12 and a spinner while loading. Close is 44×44 at the top right with `aria-label="Close reader"`. Esc closes it, focus returns to the trigger, and the URL syncs to `/editions/:slug`. |
| **Footer** | `surface-1`, top hairline. "Stay Connected." at `--fs-display`, the blurb, **Submit Entry** (primary), Explore and Social columns, then "© 2025 IIIT Kota. All rights reserved. · Designed with ♥ by QnS Team" in eyebrow style. |

Icons: Lucide, 1.5 stroke, 20/24 px, `currentColor`. No emoji as icons (the ♥ in the credit line is text, kept from the original).

## 9. Imagery
- Edition covers are re-hosted locally as AVIF/WebP at 600 and 1200 w (3:4), with the originals kept. Team photos are re-hosted at 320 w, square.
- Treatment: a subtle duotone-friendly grade (`contrast(1.05) saturate(.9)`) and the grain overlay on top. No colour filters on covers, because they are the club's actual artwork.
- Every `<img>` has `alt`, explicit `width`/`height` and `loading="lazy"` (except the LCP image), plus `decoding="async"`.

## 10. UX audit checklist (from `ui-ux-pro-max` rules, applied per section)

| Rule (priority) | Journal | Editions | Heads | About | Footer / Nav |
|---|---|---|---|---|---|
| Contrast ≥ 4.5:1 text, 3:1 UI (P1) | ✔ tokens | caption over 3D on a `--scrim` | stone-500 roles ≥ 12 px | book text mirrored in the DOM | ✔ |
| Keyboard nav + visible focus (P1) | pillar tabs = arrow keys | ←/→ spines, Enter reads | cards focusable only if linked | — | burger, sheet trap |
| Alt text / aria-labels (P1) | 3D canvas `aria-hidden`, poster alt | cover alt = title + season | portrait alt = name | photo alt "QnS team at work" | burger and close labels |
| Touch targets ≥ 44 px, 8 px apart (P2) | tabs 44 | spines tap zone ≥ 44 w, arrows 48 | — | — | social links 44 h |
| No hover-only affordances (P2) | — | "Read" is always visible on touch | colour on tap too | — | — |
| Loading feedback (P2) | preloader | reader spinner | lazy portraits blur-up | — | — |
| CLS < 0.1, lazy media (P3) | poster reserves the canvas box | reserved aspect boxes | fixed 160 px | — | font metric fallbacks |
| No horizontal scroll (P5) | — | shelf is the only scroller | — | — | — |
| Body ≥ 16 px, lh 1.5+ (P6) | ✔ | ✔ | ✔ | ✔ | ✔ |
| Motion has meaning, reduced-motion (P7) | ✔ | ✔ | ✔ | book shows open spread statically | ✔ |
| Deep links, predictable back (P9) | `/` | `/editions/:slug` | `/heads` | `/about` | back closes the modal |

## 11. Tailwind v4 mapping
Tokens live in `src/styles/tokens.css` under `@theme { … }` (`--color-bg`, `--color-text`, `--color-accent`, `--font-display`, `--font-sans`, `--spacing-*`, `--ease-cine`, `--duration-*`). Components use the semantic utilities (`bg-bg`, `text-text-muted`, `ease-cine`, `duration-3`). A lint rule (`eslint-plugin-tailwindcss` + a custom regex check in CI) rejects raw hex values and arbitrary spacing.
