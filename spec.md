# Quills 'N' Stills — Website Rebuild Specification

| | |
|---|---|
| **Project** | Rebuild of https://qnsiiitkota.vercel.app/, the official magazine club of IIIT Kota (under CACS) |
| **Version** | 1.1 (Milestones 1–5 built; awaiting club sign-off and deploy) |
| **Date** | 2026-12-12 |
| **Companion docs** | `design-system.md` (look and motion), `system-designs.md` (architecture and 3D), `audit/` (live-site evidence) |

---

## 1. Goals

1. Rebuild the site as a **cinematic, tactile 3D editorial experience**: a dark arthouse-gallery look, four signature 3D/scroll mechanics, a preloader and film grain.
2. **Zero feature loss.** Every piece of content, link and behaviour in §4 survives, checked by an automated parity test against `audit/content.json`.
3. Fix today's gaps: real URLs/deep links, Esc-to-close reader, meta/OG/favicon, accessibility labels, keyboard support.
4. Stay fast: LCP ≤ 2.5 s on 4G mobile, 60 fps on desktop, graceful fallbacks down to no-WebGL.

### Non-goals
- No CMS or backend. Content lives in typed files under `src/content/`.
- The site won't invent events, debates, galleries, registration forms or venue details, because the live site has none (§7).
- No changes to the externally hosted magazines (pubhtml5 / Yumpu).

## 2. Requested content changes (intentional deviations from the live site)

| # | Change | Detail |
|---|---|---|
| C1 | **Masthead → "Heads"** | Nav label, page heading, route `/heads`. `/masthead` and `/team` redirect there. The mobile menu shows "Heads" |
| C2 | **New coordinators** | **Parijat Biswas, Coordinator** · **Rohit, Co-Coordinator** |
| C3 | **Departed third-years removed** | The previous Coordinators, Leads and Advisors are removed and their seats become `To be announced` placeholders (§5.5) |
| C4 | Remaining members | Former Senior and Junior Executives stay listed with role `TBC` until the club confirms |
| C5 | Palette & type | Cream/gold/Playfair become obsidian/ivory/orange with Fraunces + Inter (per `design-system.md`) |

## 3. Live-site audit summary

Audited 2026-12-12 with Playwright (Chromium), headless, `networkidle`, at 1440×900 and 390×844. Evidence is in `audit/`: 11 screenshots, `content.json` and `inventory.md`.

- **Tech:** Vite + React + Tailwind SPA, single JS bundle. Fonts are Playfair Display, Lora and Inter. Favicon is the default `vite.svg`. There are no meta description or OG tags.
- **Navigation model:** four views (Journal, Editions, Masthead, About) toggled by React state on `/`. **There are no URL routes**, so nothing to preserve beyond `/`.
- **Modal:** a full-screen "Reader" with the pubhtml5 flipbook in an iframe, a spinner and a Close button. Esc does not close it.
- **Responsive:** below `md` the pill nav becomes a hamburger dropdown labelled HOME · ABOUT · EDITIONS · TEAM (no Submit).
- **Assets:** 36 team photos (all return 200 and lazy-load), 16 edition covers, the logo, 3 local images.

## 4. Feature-parity checklist (acceptance criteria)

Each row must pass in the new build. ✅ = verified by `tests/parity.spec.ts` or e2e.

### 4.1 Global
| ID | Item (live) | Rebuild requirement |
|---|---|---|
| G1 | Logo `/q-n-s.webp` + "Quills 'N' Stills" + "Est. 2020" → home | Same text and image. Link to `/` with `aria-label="Quills 'N' Stills — home"` |
| G2 | Nav: Journal · Editions · Masthead · About | Journal · Editions · **Heads** · About as real links, with an active state (accent dot) |
| G3 | Nav "Submit →" → `mailto:magazine.iiitkota@gmail.com` | Same mailto |
| G4 | Mobile hamburger: Home · About · Editions · Team | Full-screen menu: Home · Editions · Heads · About + Submit. Labelled, focus-trapped, Esc closes it |
| G5 | Footer "QUILLS & STILLS / Stay Connected." + "We are always looking for new voices. Submit your photography, articles, or artwork to be featured in our upcoming editions." | Verbatim |
| G6 | Footer "Submit Entry" → mailto | Same |
| G7 | Footer Explore: Journal, Editions, Masthead, About | Journal, Editions, **Heads**, About |
| G8 | Footer Social: Instagram `https://www.instagram.com/qns_iiitkota/`, LinkedIn `https://in.linkedin.com/company/qns-iiitkota`, Facebook `https://www.facebook.com/qns.iiitkota/` | Same URLs, new tab, `rel="noopener noreferrer"`, 44 px targets |
| G9 | "© 2025 IIIT Kota. All rights reserved." · "Designed with ♥ by QnS Team" | Verbatim (the year stays 2025 unless the club updates it) |
| G10 | Document title "Quills 'N' Stills" | The title is kept as the site name and suffixed per route ("Editions — Quills 'N' Stills"). Add a meta description, OG image and favicon |

### 4.2 Journal (`/`)
| ID | Item | Rebuild requirement |
|---|---|---|
| J1 | Eyebrow "The Official Magazine of IIIT Kota" | Verbatim, over the 3D hero |
| J2 | H1 "Quills & Stills" | Verbatim. Fraunces mega, italic "&", word-by-word mask reveal |
| J3 | Tagline "Unveiling stories, one word at a time. A digital sanctuary for the aspiring journalists and artists of tomorrow." | Verbatim |
| J4 | Button "Read the Kota Diaries Issue" → reader (pubhtml5 `ltmr/aupb`) | Primary button → `/editions/kota-diaries` reader modal |
| J5 | Button "Submit Your Work" → mailto | Ghost button, same mailto |
| J6 | "Curated Picks" + "Vol. 2026" | Verbatim heading and meta |
| J7 | Card **Kota Diaries**: "Latest Issue • Explore our newest release." → `https://online.pubhtml5.com/ltmr/aupb/` | Same text and target (opens the reader. The "Open in new tab" variant keeps the direct URL) |
| J8 | Card **Career Catalyst**: "Explore career insights in our latest Instagram series." image `/assets/career_catalyst_instagram.jpg` → `https://www.instagram.com/qns_iiitkota/p/DQuHNZmEuzb/` | Same text, image and link (new tab) |
| J9 | *New* pillar switcher | 4 tabs mapped to the real teams (§5.1) |
| J10 | *New* numerals 01–04 | Creative-cycle section (§5.4). The copy is marked "draft, club to review" |

### 4.3 Editions (`/editions`)
| ID | Item | Rebuild requirement |
|---|---|---|
| E1 | "The Archives" / "A visual history of our literary journey." | Verbatim |
| E2 | 16 edition cards (cover, title, season, hover "Read") | All 16 in the **3D spine shelf** *and* the accessible grid |
| E3 | Click → reader modal (15 pubhtml5) | Reader modal plus deep link `/editions/:slug` |
| E4 | January'21 Edition → Yumpu in a new tab | Still a new tab: `https://www.yumpu.com/en/document/read/65221874/qns-january-edition` |
| E5 | Reader: full screen, spinner, Close | Same, plus Esc, focus trap, back button closes, and an "Open in new tab" fallback |

**Editions data (must match exactly):**
| # | Slug | Title | Season | Reader |
|---|---|---|---|---|
| 1 | kota-diaries | Kota Diaries | Winter 2026 | https://online.pubhtml5.com/ltmr/aupb/ |
| 2 | quillboard-ed-2 | Quillboard Ed. 2 | Summer 2025 | https://online.pubhtml5.com/ltmr/qsfj/ |
| 3 | inkspire | INKSPIRE | Winter 2024 | https://online.pubhtml5.com/ltmr/zgyz/ |
| 4 | quillboard | Quillboard | Winter 2024 | https://online.pubhtml5.com/ltmr/fjmv/ |
| 5 | elegance | Elegance | Summer 2024 | https://online.pubhtml5.com/ltmr/ozro/ |
| 6 | glitchpop | Glitchpop | Spring 2024 | https://online.pubhtml5.com/ltmr/khxo/ |
| 7 | the-collegiate | The Collegiate | Fall 2023 | https://online.pubhtml5.com/ltmr/lbav/ |
| 8 | jaipur-diaries | Jaipur Diaries | Winter 2022 | https://online.pubhtml5.com/ltmr/okwz/ |
| 9 | midsummer | Midsummer | Summer 2022 | https://online.pubhtml5.com/ltmr/qykz/ |
| 10 | all-you-need-is-love | All you need is Love | Winter 2022 | https://online.pubhtml5.com/ltmr/zwjo/ |
| 11 | mental-health | Mental Health | Winter 2021 | https://online.pubhtml5.com/ltmr/udjw/ |
| 12 | childhood-diaries | Childhood Diaries | Summer 2021 | https://online.pubhtml5.com/ltmr/zpcz/ |
| 13 | poetic-musings | Poetic Musings | Spring 2021 | https://online.pubhtml5.com/ltmr/fmmz/ |
| 14 | the-wonders-of-science | The Wonders of Science | Winter 2021 | https://online.pubhtml5.com/ltmr/tcwp/ |
| 15 | january-21 | January'21 Edition | Winter 2021 | **external** https://www.yumpu.com/en/document/read/65221874/qns-january-edition |
| 16 | september-20 | September'20 Edition | Fall 2020 | https://online.pubhtml5.com/kjgi/ohqu/ |

Covers: `<reader>files/shot.jpg` for pubhtml5, and `/assets/jan_2021_cover.jpg` for #15. All are re-hosted locally (see `system-designs.md` §8).

### 4.4 Heads (`/heads`, formerly Masthead)
| ID | Item | Rebuild requirement |
|---|---|---|
| H1 | Eyebrow "The People Behind the Pages" + title | Eyebrow verbatim. Title becomes **"Heads"** |
| H2 | Team groups: Coordinators, Design Team, Content Team, Photography & Editing Team, Social Media Team | Same groups, same order |
| H3 | Circular portraits + name + role | Same, with monogram fallback and placeholder seats |
| H4 | Roster | §5.5 (updated per C2–C4) |

### 4.5 About (`/about`)
| ID | Item | Rebuild requirement |
|---|---|---|
| A1 | "Est. 2020" / "The Club" / "Quills 'n' Stills is the official magazine club under CACS, IIIT Kota. We are a kaleidoscope of thoughts, a canvas for the imagination, and a voice for the silent stories echoing through our campus." | Verbatim, on the 3D book's left page **and** in the DOM |
| A2 | "Our Mission": "From the first edition launched in September 2020, our mission has been singular: to punch above our weight. We discover budding poets, writers, and artists who are redefining the boundaries of student creativity." / "Whether it's a haiku scribbled on a napkin or a digital masterpiece, QnS is the platform where your art finds its audience." | Verbatim, on the right page + DOM |
| A3 | Image `/assets/team_in_action.jpg` (alt "Team working") | On the right page, and in the DOM with a better alt ("The QnS team at work") |
| A4 | "Submit Your Work" + "Have a story to tell?" + "We are constantly on the lookout for fresh voices. Drop us a mail and let's create something extraordinary." + `MAGAZINE.IIITKOTA@GMAIL.COM` | Verbatim, mailto links |

## 5. New experience: functional requirements

### 5.1 Chiaroscuro hero + pillar switcher (Journal)
- A 3D sculpture (fountain-pen nib on an open manuscript, a classical bust, a vintage cinema lens) on a dark stage. A warm spotlight follows the pointer; on touch it drifts on its own.
- Tabs, using the club's real teams: **Quills: Content & Writing** · **Stills: Photography & Editing** · **Editorial & Design** · **Voice: Social Media**. Selecting one moves the camera and the spotlight focus (900 ms) and cross-fades a 1–2 sentence description (drafted, for club review).
- **Accept:** works by mouse, touch and keyboard (arrow keys). Hero text is readable within 2.5 s even before WebGL is ready. Reduced motion shows the static poster.

### 5.2 Opening hardcover book (About)
- A procedural hardcover on a lit walnut desk. Scroll scrubs: the cover lifts → 7 pages fan with curl → it settles on an open spread with A1–A3.
- **Accept:** text on the spread is generated from `site.ts` (not baked). The same text exists in the DOM. Reduced motion and tier 0 show the static open spread. Pin length is ≤ 300 vh desktop and ≤ 200 vh mobile.

### 5.3 Archival spine shelf (Editions)
- 17 spines (16 editions + Career Catalyst series) on a 3D shelf. Filter pills **All · Magazines · Series** and year chips **2020–2026**. Navigation by arrows, drag, wheel and keyboard.
- Selecting a spine pulls it forward, tilts it toward the viewer and slides its booklet halfway out. The caption below updates the season, title, blurb and **Read** action.
- **Accept:** every edition is reachable by keyboard alone and via the always-present grid. Filtering never hides the grid's semantic content from screen readers without announcing it (`aria-live`). Touch: swipe scrubs, tap selects, a second tap reads.

### 5.4 Image-masked numerals 01–04 (Journal)
- Alternating giant numerals filled with club imagery and parallax inside: **01 Ideate & Pitch**, **02 Write & Script**, **03 Shoot & Frame**, **04 Publish & Showcase**. "Debate" was dropped because the club has no debating wing in its data; the club can rename it.
- **Accept:** numerals stay legible as shapes (decorative `aria-hidden`, with a real heading text beside them). They stack on mobile, and parallax is off under reduced motion.

### 5.5 Heads roster (`src/content/heads.ts`)
| Group | Seats |
|---|---|
| **Coordinators** | **Parijat Biswas, Coordinator** · **Rohit, Co-Coordinator** |
| **Design Team** | Design Lead: *To be announced* · Design Advisor: *To be announced* · Aditya Kumar, Shrine Singh, Laxmi Maheshwari, Rupender Sharma, Divyanshi Jain, Vanshika, Pankhuri Agarwal, Prashant Kumar, Vansh Jain (role *TBC*) |
| **Content Team** | Content Lead: *To be announced* · Content Advisor: *To be announced* · Urmila, Atal Vishwas Verma, Prince Kumar, Akshita Singh, Divyansha Yadav, Shruti Chauhan, Vasudev Kumawat, Ayushman Singh Shekhawat, Harsh Raj Singh Rathore (role *TBC*) |
| **Photography & Editing Team** | Lead: *To be announced* · Advisor: *To be announced* · Gopal Regar, Kartik Kumar, Manan Varyani (role *TBC*) |
| **Social Media Team** | Lead: *To be announced* · Meghraj Soni (role *TBC*) |

Removed (departed third-years): Mukul Katewa, Ankit Chaurasiya, Kashish Bhutia, Bharti Dhote, Anushka Patel, Muskan Agrawal, Dhrudeep Desai, Pinki, Ariga Sri Naga Charani, Tanveer Singh, Deepanshu, Shreyansh Jaiswal.
Photos are re-hosted from the live paths recorded in `audit/content.json` (e.g. `parijat-biswas.jpg`, `rohit.jpg`).
**Open item:** the club should confirm each `TBC` role and fill the placeholder seats. Edit only `heads.ts`.

### 5.6 Preloader, grain, transitions
As specified in `design-system.md` §5–§7: a 0–100 counter tied to real asset loading, once per session; film grain at 5 %; an obsidian curtain page transition.

## 6. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | LCP ≤ 2.5 s (4G, mid Android), CLS ≤ 0.05, INP ≤ 200 ms, initial JS ≤ 250 KB gzip, 60 fps desktop and ≥ 45 fps tier-1 mobile |
| Adaptivity | GPU tiers 0–3 (`system-designs.md` §6), `dpr={[1,2]}` + `PerformanceMonitor`, `Suspense` and lazy scenes |
| Accessibility | WCAG 2.2 AA: contrast verified, visible focus, full keyboard parity for 3D interactions, `prefers-reduced-motion` and `prefers-contrast` honoured, axe 0 serious/critical |
| Responsiveness | 390, 768, 1024 and 1440 px. No horizontal page scroll. Touch-friendly shelf and stacked numerals |
| SEO / sharing | Per-route title and description, OG image, canonical, `sitemap.xml`, `robots.txt` |
| Browser support | Last 2 versions of Chrome, Edge, Firefox and Safari; iOS Safari 16+; Android Chrome. WebGL2 is preferred, with WebGL1 falling back to tier ≤ 1 |
| Security | External links `rel="noopener noreferrer"`. Iframes are restricted to `online.pubhtml5.com` with `allow="fullscreen"`. CSP is set in `vercel.json` |

## 7. Out of scope / needs content from the club
The live site has **no** events, debates, registration forms, gallery or campus/venue details. If the club supplies content, the design system already covers:
- an **Events** list (upcoming and past cards with date, venue, register link),
- a **Stills gallery** (masonry with lightbox),
- **Venue** details in the footer (IIIT Kota campus address and map link).

These are **not** built until content exists. Placeholder data must never ship as real-looking events.

## 8. Milestones

| # | Milestone | Deliverables | Exit criteria |
|---|---|---|---|
| **1** | Audit & specification ✅ | `audit/`, `spec.md`, `design-system.md`, `system-designs.md` | Club approves this spec |
| **2** | Scaffold & parity UI ✅ | Vite/TS/Tailwind/Router project, tokens, `src/content/*` seeded from `audit/content.json`, asset pipeline, all routes in plain DOM (Nav, Footer, Reader modal, grid, Heads, About), Lenis, page transitions, meta | `parity.spec.ts` green. All §4 rows pass with 3D disabled. Lighthouse a11y ≥ 95 |
| **3** | Atmosphere & hero ✅ | Preloader, grain, headline reveals, `Stage` + tiers, chiaroscuro hero + cursor light + pillar switcher, poster fallback | Hero ≥ 55 fps tier 2. LCP ≤ 2.5 s. Reduced-motion path verified |
| **4** | Signature mechanics ✅ | Spine shelf (filters, drag, keyboard, pull-out, caption), opening book, numerals 01–04, Heads tilt cards | All mechanics keyboard-operable. Bundle and texture budgets met |
| **5** | Hardening & QA ✅ (except Vercel preview, NVDA pass and real-device fps: see `HANDOVER.md`) | Mobile/low-GPU tuning, axe and NVDA pass, visual regression vs `audit/`, Lighthouse CI, full-scroll check at 1440 and 390, Vercel preview | All §6 targets met. Club sign-off, then production deploy |

## 9. Open questions for the club
1. Confirm the roles of the remaining members (`TBC`) and who fills the Lead/Advisor seats.
2. Approve or rename the four pillar labels and the 01–04 stage names and descriptions.
3. Should the © year update to 2026?
4. Provide any event photography, an events list, or venue details you want included (§7).
5. Is the self-hosted favicon/OG artwork OK to derive from the existing `q-n-s.webp` logo?
