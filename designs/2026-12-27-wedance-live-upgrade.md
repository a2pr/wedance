# wedance.live upgrade: archive 2026, new home page, SEO and tech review

Notion: https://app.notion.com/p/441d92dfb62981be9745e7216fcd301f
Budget: 5 h.
Status: **Closed 2026-12-27.** Shipped to https://wedance.live and verified in production (see "Phase 4 production verification"). Notion Results are tracked outside this project.

## Goal

- The 2026 pages move under `/archived/2026/...`: lottery winners, lottery sales flow, schedule, and Dance Day. Old links keep working.
- `/` becomes a real home page with new art and event photos.
- SEO check and a report-only tech review. The numbers go into the Notion "Results" section.
- Legacy pages stay live under `/archived` so later projects can revisit them.
- Out of scope: new event or lottery features. A review finding becomes its own Notion task unless it takes under 15 min.

## Verified current state (2026-12-27, branch `upgrade-site` @ `3a9b38f`)

| Area | Finding | Where |
|---|---|---|
| Router | History mode. Routes: `home` `/`, `lottery` `/blo`, `events-schedule` `/programacao`, and a catch-all that redirects to `/`. No `meta`, no guards. | `src/router/index.ts:4-23` |
| Hosting | `**` rewrites to `/index.html`. Cache headers on `/assets/**` (immutable) and `/index.html` (no-cache). **No `redirects`, no CSP or HSTS.** | `firebase.json` |
| Meta tags | Every tag is for /blo: title `Rifa Wedance — BLO 26`, canonical and `og:url` `https://wedance.live/blo`, and `og:image` `blo-og-image.jpg`. No JSON-LD. | `index.html:6-22` |
| OG image | `public/og-image.png` exists, but nothing references it | `public/` |
| Query params | `seller` and `ticket`, read only in `LotteryView.vue:15` (`parseLotteryPrefill`) | `src/constants/lotteryQueryParams.ts:4-5` |
| Hardcoded links | Only two: `<router-link to="/programacao">` and `<router-link to="/">` | `HomeView.vue:18`, `EventsScheduleView.vue:43` |
| Titles | Set in `onMounted` in 3 views. `HOME_PAGE_TITLE` is a local constant in the view, not in `src/constants`. | `HomeView.vue:5,8`, `LotteryView.vue:197`, `EventsScheduleView.vue:16` |
| Lottery view | The prizes, promotion, ticket picker, seller picker and payment sections are commented out. Their imports remain, which causes 5 lint errors. | `LotteryView.vue` template |
| Lottery hero | Shows `winners.jpeg`. The pre-draw version (as of `efc23f0`) showed `hero-banner.jpeg` with `LOTTERY_FLYER_ALT`. | `LotteryHeroSection.vue:3-4` |
| Day page | `DayView.vue` is not routed. Its components (`WelcomeSection`, `ScheduleSection`, `RegistrationForm`) still exist. | `src/views/DayView.vue` |
| Sitemap | Lists `/`, `/blo` and `/programacao` | `public/sitemap.xml` |
| Imagetools | Pattern is `?w=800&format=webp`. The ambient decl only matches `*&format=webp`. | `env.d.ts:4-7` |
| Analytics | `window.gtag?.('event', …)` only. Nothing reads the path, so the move is safe. | `src/utils/analytics.ts` |
| Tests | `vitest` is installed and the script is `test:unit`. No spec files. | `package.json` |
| Deps | `"vue": "rc"` plus 13 `"rc"` overrides | `package.json:23` |

## Corrections to the original plan

1. Phase 0 is mostly done already. `after-blo` is merged (`main`, `upgrade-site` and `origin/main` all point to `3a9b38f`), and `winners.jpeg` is tracked. The only task left is gathering the assets into `designs/references/2027-home/`.
2. `public/og-image.png` already exists and is **reused** for the generic preview.
3. The test command is `npm run test:unit`.

## Phase 1: archive routes

### Route table (`src/router/index.ts`)

| Path | Name | View | Notes |
|---|---|---|---|
| `/` | `home` | `HomeView.vue` | |
| `/archived/2026/lottery` | `lottery` | `LotteryView.vue` | `props: { salesOpen: false }`, winners page, `beforeEnter` rule |
| `/archived/2026/lottery/sales` | `lottery-sales` | `LotteryView.vue` | `props: { salesOpen: true }`, the full purchase flow |
| `/archived/2026/events` | `events-schedule` | `EventsScheduleView.vue` | |
| `/archived/2026/day` | `dance-day` | `DayView.vue` | Code unchanged |
| `/blo` | n/a | n/a | `redirect: { name: 'lottery' }` |
| `/programacao` | n/a | n/a | `redirect: { name: 'events-schedule' }` |
| `/:pathMatch(.*)*` | n/a | n/a | Redirect to `/` |

- Every route has `meta: { title, canonical }`.
- One `router.afterEach` sets `document.title` and the `<link rel="canonical">` `href` (`https://wedance.live` + `meta.canonical`). The `onMounted` title calls are removed.
- `RouteMeta` augmentation lives in `env.d.ts`.
- Titles come from constants:
  - `HOME_PAGE_TITLE` moves to `src/constants/home.ts`.
  - `LOTTERY_SALES_PAGE_TITLE` goes in `lotteryUi.ts`.
  - `DANCE_DAY_PAGE_TITLE` goes in `archive.ts`.

### Old lottery link rule

People still have seller links like `/blo?seller=X&ticket=2` that led to the purchase flow.

| Old link | Lands on |
|---|---|
| `/blo` (no query) | `/archived/2026/lottery` (winners) |
| `/blo?seller=…` and/or `ticket=…` | `/archived/2026/lottery/sales?seller=…&ticket=…` (prefill kept) |
| Anything else unknown | `/` |

Firebase redirects match only the path, not the query string, so the rule is split across layers:
1. `firebase.json` sends `/blo` with a 301 to `/archived/2026/lottery`, and the query string passes through. Crawlers get a real 301.
2. In the router, `/blo` has `redirect: { name: 'lottery' }`. This covers dev and in-app navigation.
3. The `lottery` route has one `beforeEnter`. If `to.query` has `LOTTERY_SELLER_QUERY_PARAM` or `LOTTERY_TICKET_QUERY_PARAM`, it returns `{ name: 'lottery-sales', query: to.query }`. Guards run on a redirect's target, so this one rule covers both entry paths.

The existing `parseLotteryPrefill` then pre-fills the sales page.

### Legacy lottery sales page (no copy of the view)

- `LotteryView.vue` gets a `salesOpen: boolean` prop. The five commented-out section blocks become `v-if="salesOpen"`. That keeps the existing imports and clears the lint errors.
- `LotteryHeroSection.vue` gets a `winners: boolean` prop.
  - `true` shows `winners.jpeg` with `LOTTERY_WINNERS_*`.
  - `false` shows `hero-banner.jpeg` with `LOTTERY_FLYER_ALT`, the markup as of `efc23f0`.
- The payment and PIX section stays as it was.

### Hosting (`firebase.json`)

```json
"redirects": [
  { "source": "/blo", "destination": "/archived/2026/lottery", "type": 301 },
  { "source": "/programacao", "destination": "/archived/2026/events", "type": 301 }
]
```

### Internal links, banner, sitemap

- Internal links use named routes (`{ name: 'events-schedule' }`, `{ name: 'home' }`).
- `src/components/ArchiveBanner.vue` appears on all 4 archived pages.
  - Text: `ARCHIVE_BANNER_TEXT = 'Edição 2026, encerrada'` and `ARCHIVE_BANNER_LINK_LABEL = 'Voltar ao início'`, both placeholders, in `src/constants/archive.ts`.
  - Links to `{ name: 'home' }` and uses the existing palette.
- `public/sitemap.xml` lists `/` and the 4 archived URLs, with `lastmod` 2026-12-27.

## Phase 2: new home page

- `index.html` gets generic Wedance tags:
  - Title, description, canonical `https://wedance.live/`, `og:url`
  - `og:image` and `twitter:image` set to `og-image.png`
  - Organization JSON-LD
- `blo-og-image.jpg` stays in `public/`.
- The "Arquivo 2026" section on the home page links to the 4 archived pages. Its text is in `src/constants/home.ts`.
- The hero art, photo gallery and Instagram/WhatsApp CTA are **blocked on assets** in `designs/references/2027-home/`, which doesn't exist yet.
  - Pattern for later: imagetools `?w=400;800&format=webp&as=srcset`, plus a `declare module '*&as=srcset'`.
  - The hero is eager-loaded with `fetchpriority="high"`, and the gallery is lazy-loaded.

## Phase 3: SEO check and tech review (report only)

- Lighthouse (mobile) on `/` and `/archived/2026/lottery`, using `npm run build && npm run preview` and driven by playwright-cli.
- The report goes in `designs/2026-12-27-tech-review.md`.

| Finding | Proposed handling |
|---|---|
| `vue: "rc"` plus 13 `"rc"` overrides | Notion task: pin to stable 3.x |
| `npm outdated` results | Notion task |
| Zero vitest specs | Notion task. A first candidate is `parseLotteryPrefill` and the `beforeEnter` rule. |
| No CSP or HSTS | Notion task. A CSP has to allow the gtag domains. |

## Phase 4: ship (human)

- The Human runs `npm run build:prod` and `firebase deploy --only hosting`.
- AI smoke test after the deploy:

```sh
curl -sI "https://wedance.live/blo?seller=x&ticket=2" | grep -iE '^(HTTP|location)'
curl -sI "https://wedance.live/programacao" | grep -iE '^(HTTP|location)'
curl -s https://wedance.live/ | grep -E '<title>|canonical|og:'
```

Expected:
- The first command shows a 301 to `/archived/2026/lottery?seller=x&ticket=2`.
- In playwright-cli, that URL ends at `/archived/2026/lottery/sales?seller=x&ticket=2`, pre-filled.

The Human checks the WhatsApp preview and fills in the Notion Results.

## Files touched

| File | Change |
|---|---|
| `src/router/index.ts` | Routes, meta, redirects, `beforeEnter`, `afterEach` |
| `env.d.ts` | `RouteMeta` augmentation |
| `src/views/HomeView.vue` | Named link, "Arquivo 2026" links, title moved to meta |
| `src/views/LotteryView.vue` | `salesOpen` prop, `v-if` sections, banner, title moved to meta |
| `src/views/EventsScheduleView.vue`, `src/views/DayView.vue` | Banner, named link, title moved to meta |
| `src/components/LotteryHeroSection.vue` | `winners` prop |
| `src/components/ArchiveBanner.vue` | New |
| `src/constants/archive.ts`, `src/constants/home.ts` | New |
| `src/constants/lotteryUi.ts` | `LOTTERY_SALES_PAGE_TITLE` |
| `firebase.json` | `redirects` |
| `public/sitemap.xml` | Archived URLs |
| `index.html` | Generic meta and JSON-LD |

## Resolved 2026-12-27

1. Reuse `public/og-image.png`.
2. The priority rank is out of scope for this repo.
3. Keep legacy pages under `/archived`: Dance Day and the lottery sales flow.
4. Archive banner text stays as a placeholder.
5. Old `/blo` links follow the rule above.

## Follow-up fixes (2026-12-27)

Approved by the Human after the tech review.

1. **No indexing under `/archived`.** `firebase.json` sends `X-Robots-Tag: noindex` for `/archived/**`. The archived routes have `meta.noindex`, and `afterEach` adds or removes `<meta name="robots" content="noindex">`, so client-side navigation is covered too. `public/sitemap.xml` lists only `/`. `robots.txt` is unchanged (no `Disallow`), so crawlers can still fetch the pages and see the noindex. The `/blo` and `/programacao` 301s stay.
2. **"Próximos eventos" removed from the home page.** It led to the archived 2026 schedule, and there are no 2027 events yet. The "Arquivo 2026" links still include Eventos. `HOME_UPCOMING_EVENTS_LABEL` was deleted.
3. **Router guard hardening.** `afterEach` skips navigation failures and falls back to `HOME_PAGE_TITLE` and `/` when meta is missing. `RouteMeta` fields are now optional. The `lottery` `beforeEnter` redirect keeps `to.hash`.
4. **Accessibility.** The `ArchiveBanner` link is underlined. The "Arquivo 2026" buttons use `btn-success` (white on #198754, 4.53:1). The home logo has `width="419" height="152"`, and the CSS sizing is unchanged. Lighthouse mobile accessibility is now 100 on `/` and on `/archived/2026/lottery`, up from 95 on both.

## Phase 2 home build (Proposal D)

Approved by the Human 2026-12-27. Built from section 5 of [2026-12-27-home-collage-proposals.md](2026-12-27-home-collage-proposals.md).

### Files

| File | Change |
|---|---|
| `src/views/HomeView.vue` | Crowd hero (`<picture>`, gradient, logo, 2 round social buttons), `columns` photo wall with the gated video tile, then "Arquivo 2026" and the footer, unchanged |
| `src/constants/home.ts` | `HOME_HERO`, `HOME_GALLERY` (order, alts, natural sizes, `desktopOnly`), labels |
| `src/constants/social.ts` | New: `INSTAGRAM_URL`. `lotteryDraw.ts` re-exports it as `LOTTERY_INSTAGRAM_URL` |
| `src/constants/whatsapp.ts` | `WHATSAPP_HOME_MESSAGE` |
| `src/components/icons/WhatsAppIcon.vue` | New, same shape as `InstagramIcon.vue` (Bootstrap Icons path) |
| `env.d.ts` | `declare module '*&as=srcset'` |

### Assets (derived only; the staged raw files are untouched)

| File | From | Build output |
|---|---|---|
| `src/assets/images/home/crowd-mobile.jpg` (1667×2000) | `IMG_2936.HEIC`, y 0–90 %, 5:6 | WebP q75: 800w **75 KB**, 1600w 209 KB |
| `src/assets/images/home/crowd-desktop.jpg` (2000×1125) | `IMG_2936.HEIC`, y 25–67 %, 16:9 | WebP q75: 800w 56 KB, 1600w **154 KB** |
| `src/assets/clip/home-trophy.mp4` (720×960) | `IMG_2970.MP4`, H.264 crf 26, no audio, `+faststart` | 360 KB |
| `src/assets/images/home/home-trophy-poster.webp` | First frame of the clip | 28 KB at 480w |

The gallery imports the raw JPGs directly with `?w=400;800&format=webp&as=srcset` (12–95 KB per file). `IMG_2970.HEIC` is not used, so it was not converted.

### Decisions

- **Breakpoint:** Bootstrap `sm` (575.98 px) instead of the mockup's 600 px, so the desktop-only tile can use `d-none d-sm-block`.
- **One logo element.** On mobile, `.home-hero__brand` turns static and the logo is positioned at the top of the hero.
- **No index.html preload.** Lighthouse confirms that the LCP image is discoverable and has `fetchpriority=high`.
- **No analytics event.** The existing Instagram link in `LotteryPromotionSection` is not tracked either.
- **Hero quality.** The hero uses `quality=75`. The default of 80 gave 90 KB at mobile 800w.

### Verification

- type-check, eslint, oxlint and build all pass. No console errors.
- The video is paused off-screen and plays when visible.
- Lighthouse mobile on `/` (preview): Performance 92–98, Accessibility 100, Best Practices 100, SEO 100. LCP is 2.3 s on the hero `img`, and CLS is 0.
- The 360 KB clip loads on the first view on phones, because the video tile is within 200 px of the fold.
- **Hero fits the first screen (2026-12-27):** the hero photo has `max-height: 100svh; object-fit: cover; object-position: center 35%`, so the logo and social icons always sit at the bottom of the first screen. The Human's 1920×1080 screen (about 1920×940 browser viewport) is the default desktop size. Checked at 1920×940, 1920×1080, 390×844 and 375×667: the logo and icons are inside the viewport at every size.
- **Optional polish (2026-12-27):**
  - The video poster is now built at `w=400`, down from 480, to match the tile size.
  - The hero is capped at `calc(100svh - 120px)` (about 72 px of gallery visible after the section padding), so the gallery peeks in at the bottom of the first screen.
  - There is a new `public/og-image.jpg`: 1200×630, 129 KB, cropped from the crowd photo with the logo. It replaces `og-image.png` (1092×1265, 1.15 MB) in the `og:image` and `twitter:image` tags, with `og:image:width` and `og:image:height` updated. `og-image.png` stays in `public/` so previews that are already cached don't break.
- **Tests and cleanup (2026-12-27):**
  - Added 16 vitest specs: `src/constants/__tests__/lotteryQueryParams.spec.ts` and `src/router/__tests__/index.spec.ts`.
  - The seller-link rule moved from `beforeEnter` to a global `router.beforeEach`, because the spec showed that `beforeEnter` is skipped on query-only changes.
  - `<RouterView :key="$route.name" />` in `src/App.vue` remounts `LotteryView` between the winners and sales pages.
  - `tsconfig.vitest.json` no longer sets `"lib": []`.
  - The tech review and the collage doc were updated to match.
- **Decisions (2026-12-27):** the banner keeps its placeholder text. The home WhatsApp message and image alts stay as built. Photo rights are not tracked here.

## Phase 4 production verification (2026-12-27)

**Redirects (curl):**
- `/blo?seller=x&ticket=2` gives a 301 to `/archived/2026/lottery?seller=x&ticket=2`, so the query survives.
- `/blo` gives a 301 to `/archived/2026/lottery`.
- `/programacao` gives a 301 to `/archived/2026/events`.

**Headers:**
- All 4 `/archived/2026/*` pages send `x-robots-tag: noindex`. `/` does not.
- `/index.html` sends `no-cache`.

**Static files:**
- `sitemap.xml` lists only `/`. `robots.txt` has `Allow: /` and the Sitemap line.
- `og-image.jpg` (1200×630, 129 KB) and the legacy `og-image.png` both return 200.

**Static meta on `/`:**
- The title is `Wedance` and the canonical is `https://wedance.live/`.
- All `og:*` and `twitter:*` tags point to `og-image.jpg`.
- The Organization JSON-LD parses.

**Browser checks (playwright-cli, 390×844 and 1920×940):**
- Every route lands correctly, with the right title, canonical, robots meta and banner.
- `/blo?seller=samara&ticket=2` is pre-filled (samara, 2) on the sales page. `/blo?ticket=2#x` keeps the hash.
- At 1920×940, the home logo and icons end at 792 and 770 px.
- There are 0 broken gallery images and 0 console errors.

**Lighthouse (production):**

| Page | Perf | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` mobile | 100 | 100 | 100 | 100 | 1.7 s | 0 | 50 ms |
| `/` desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 | 0 ms |
| `/archived/2026/lottery` mobile | 99 | 100 | 100 | 69 (noindex, intended) | 1.3 s | 0 | 110 ms |

The September baseline for `/blo` was Perf 59, LCP 4.5 s and CLS 0.512.
