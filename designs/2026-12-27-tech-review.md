# wedance.live tech review and SEO check (Phase 3)

Status: **Closed 2026-12-27.** The fix-now items and the tests are done (see the Update section). The remaining findings are tracked outside this project.

Parent design: `designs/2026-12-27-wedance-live-upgrade.md` (Phase 3, report only). No source files were changed.


## Update after the follow-up fixes and the home build (2026-12-27)

This report is a snapshot taken before the follow-up fixes and the Proposal D home build. Current state:

| Page | Perf | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` mobile (Proposal D) | 98 | 100 | 100 | 100 | 2.3 s | 0 | 50 ms |
| `/` desktop | 100 | 100 | 100 | 100 | 0.6 s | 0 | 0 ms |
| `/archived/2026/lottery` mobile | 99 | 100 | 100 | 69 | 1.7 s | 0 | 100 ms |

- The archived lottery page's SEO score of 69 is expected: `is-crawlable` fails because `/archived/**` is intentionally `noindex`.
- The 3 "fix now" a11y items are done, and A11y is now 100.
- The sitemap now lists only `/`. Archived pages are `noindex` through the `X-Robots-Tag` header and the router's robots meta.
- **Tests are done.** There are 16 specs, all passing:
  - `src/constants/__tests__/lotteryQueryParams.spec.ts` covers `parseLotteryPrefill`.
  - `src/router/__tests__/index.spec.ts` covers the legacy `/blo` links, the redirects, and the title, canonical and robots meta.
- Run them once with `npm run test:unit -- --run`.
- The router spec found a real bug: the seller-link rule was a `beforeEnter` on `lottery`, which vue-router skips when only the query changes on the same route. It is now a global `router.beforeEach`.
- Enabling the specs needed one config change: `tsconfig.vitest.json` dropped its empty `"lib": []` override, which hid ES2022 (`Array.prototype.at`) from code under test.
- The shared `LotteryView` is now keyed by route name (`<RouterView :key="$route.name" />` in `src/App.vue`), so switching in-app between the winners and sales pages remounts it with the correct hero.
- **Still open as Notion tasks:** the Vue `rc` pin, `npm audit`, CSP/HSTS, `npm outdated`, prerendering for per-page OG tags, trimming Bootstrap CSS, and the Day page's unconverted images.

## Source

- Branch `upgrade-site` at `3a9b38f`, with Phases 1 and 2 uncommitted in the working tree.
- `npm run build` (vue-tsc and vite 8.2.0) passed in 775 ms. `npm run preview` served on `http://localhost:4173`.
- Lighthouse 13.9.1 ran through `npx lighthouse`, mobile form factor, simulated throttling, headless Chrome (`/usr/bin/google-chrome`). Reports are in the scratchpad: `lh-home.json`, `lh-lottery.json`.
- The SEO checks used `playwright-cli` (`eval` after JS render). `curl` checked the static files.
- Tech review: `npm ls`, `npm outdated`, `npm audit --omit=dev`, `npx eslint .`, `npx oxlint .`, `npx vitest run`.
- Caveat: `vite preview` does not apply `firebase.json`. It has no 301s and no cache headers, so the redirects seen locally come from the router. The Firebase 301 is checked by the Phase 4 `curl` smoke test.

## Lighthouse (mobile)

| Category | `/` | `/archived/2026/lottery` |
|---|---|---|
| Performance | **100** | **99** |
| Accessibility | **95** | **95** |
| Best Practices | **100** | **100** |
| SEO | **100** | **100** |

| Metric | `/` | `/archived/2026/lottery` |
|---|---|---|
| LCP | 1.3 s | 1.7 s |
| CLS | 0 | 0 |
| TBT | 50 ms | 100 ms |
| FCP | 1.2 s | 1.3 s |
| Total byte weight | 355 KiB | 395 KiB |

For comparison, `/blo` scored 59 on Performance (LCP 4.5 s, CLS 0.512) in the 2026-09-23 audit. These numbers come from localhost, so expect production to be a few points lower.

### Top failed audits

| Audit | Page | Detail |
|---|---|---|
| `color-contrast` (a11y) | `/` | The 4 "Arquivo 2026" `btn-outline-success btn-sm` links have #198754 on #0a0a0a, a ratio of 4.36:1. The minimum is 4.5:1. |
| `link-in-text-block` (a11y) | archived pages | The `ArchiveBanner` "Voltar ao início" link is #8fc93e next to #f2f2f2 text, a ratio of 1.77:1, and has no underline. |
| `unsized-images` | `/` | The logo `<img>` in `HomeView.vue` has no `width`/`height`. CLS is still 0 because the logo is the only content. |
| `render-blocking-insight` | both | `index-*.css` (231 KB, 31 KB gzip, all of Bootstrap) blocks render for about 270-300 ms |
| `unused-css-rules` | both | About 29 KiB of unused Bootstrap CSS |
| `unused-javascript` | both | About 76 KiB, all of it `gtag/js`. No app code is flagged. |
| `bf-cache` | both | "Internal error" in headless mode. This is not actionable. |
| `llms-txt`, `ard-schema` | both | These are new "agentic browsing" audits and are not part of the 4 scored categories. Low value. |

## SEO checks (playwright-cli, after JS)

| Entry URL | Final URL | `document.title` | Rendered canonical | Banner |
|---|---|---|---|---|
| `/` | `/` | Wedance | `https://wedance.live/` | no |
| `/archived/2026/lottery` | same | Rifa Wedance | `https://wedance.live/archived/2026/lottery` | yes |
| `/archived/2026/lottery/sales` | same | Bilhetes — Rifa Wedance | `https://wedance.live/archived/2026/lottery/sales` | yes |
| `/archived/2026/events` | same | Programação — Wedance | `https://wedance.live/archived/2026/events` | yes |
| `/archived/2026/day` | same | Dance Day 2026 — Wedance | `https://wedance.live/archived/2026/day` | yes |
| `/blo?seller=samara&ticket=2` | `/archived/2026/lottery/sales?seller=samara&ticket=2` | Bilhetes — Rifa Wedance | `.../archived/2026/lottery/sales` (no query, correct) | yes |
| `/blo` | `/archived/2026/lottery` | Rifa Wedance | `.../archived/2026/lottery` | yes |
| `/programacao` | `/archived/2026/events` | Programação — Wedance | `.../archived/2026/events` | yes |
| `/nope` | `/` | Wedance | `https://wedance.live/` | no |

- **Prefill:** on `/blo?seller=samara&ticket=2`, the seller `<select>` is `samara` and the ticket input is `2`. The `beforeEnter` rule works.
- **Static og tags:** all 9 are on every page (`og:type`, `locale`, `site_name`, `title`, `description`, `url`, `image`, `image:width`, `image:height`), plus the `twitter:*` tags.
- **JSON-LD on `/`:** it parses, `@type` is `Organization`.
- **Static files:** `/sitemap.xml` returns 200 `text/xml` and lists `/` plus the 4 archived URLs (lastmod 2026-12-27). `/robots.txt` returns 200 `text/plain`, with `Allow: /` and the Sitemap line. `/og-image.png` returns 200.
- **Known limitation:** link-preview bots (WhatsApp, Facebook, X) do not run JS, so they only see the static `index.html` tags. Every URL, including archived ones, previews as "Wedance" with `og:url` set to `https://wedance.live/` and `og-image.png`. The router updates only the title and canonical; `og:*` and `description` never change. Googlebot runs JS and sees the per-route title and canonical. Fixing this needs prerendering or SSG (for example `vite-ssg`, or prerendering the 5 routes into per-path HTML).

## Tech review

### Vue `rc` pin and the 13 overrides

- `npm ls vue vue-router --depth=0` shows **`vue@3.6.0-rc.2` (overridden)** and `vue-router@5.2.0`.
- `"rc"` is a moving dist-tag. The lockfile holds rc.2, but the tag now points to **3.6.0-rc.21**. Any `npm install` without the lockfile (a fresh clone with `npm i`, or a lockfile regen) silently jumps 19 release candidates.
- The latest stable release is **3.5.48**. The app uses nothing from 3.6 that we know of: there is no Vapor mode (`@vue/runtime-vapor` and `compiler-vapor` are only overridden). This needs a check before the pin.
- The 13 overrides force every `@vue/*` package to `rc`, including `@vue/compat`, which is not used. This also pulls in the vulnerable `@vue/server-renderer` (below).
- Risk: medium. It is a release-candidate runtime in production with non-reproducible installs. Proposal: pin `vue` to `~3.5.48`, delete the `overrides` block, then build and click through the 5 routes.

### `npm audit --omit=dev`: 4 high

| Package | Advisory | Reaches the shipped bundle? |
|---|---|---|
| `@vue/server-renderer` 3.6.0-rc.1 to rc.5 (via `vue`) | GHSA-g2v6-rqmx-r4w6, an XSS in SSR attribute names | No. The app is client-only and does not use SSR. It is fixed by leaving rc.2. |
| `nanoid` <3.3.18 (via postcss in vite) | GHSA-2v37-7h3g-55p8, an infinite loop when size is 0 | No, build time only |
| `source-map-js` 1.0.0 to 1.2.1 (via the compilers and postcss) | GHSA-68fv-2mgg-jv7q, a DoS from source-map offsets | No, build time only |

`npm audit fix` (non-force) handles nanoid and source-map-js. The Vue item goes away with the pin above.

### `npm outdated` (23 packages)

- Runtime:
  - `vue` 3.6.0-rc.2: see above.
  - `vue-router` 5.2.0 → 5.7.7 (minor).
  - `bootstrap` 5.3.8 → 5.3.9 (patch).
- Major bumps available, all dev-only:
  - `typescript` 6 → 7.1
  - `vitest` 4 → 5.1
  - `jsdom` 29 → 31
  - `@types/jsdom` 28 → 30
  - `@types/node` 24 → 26 (keep 24 to match `engines`)
- `oxlint` and `eslint-plugin-oxlint` are pinned with `~1.7x` and are 25 minors behind (latest 1.99). They need to be bumped together.
- Everything else is a patch or minor update within range: `vite` 8.4.6, `eslint` 10.17, `vue-tsc` 3.4.5, `@vitejs/plugin-vue` 6.1.2, `@vue/test-utils` 2.6.0, `prettier` 3.10.3, and others.

### Tests

`vitest.config.ts` exists with `include: **/*.{test,spec}.?(c|m)[jt]s?(x)`. There are zero spec files, so `vitest run` finds nothing. First candidates, all pure and DOM-free:

1. **`parseLotteryPrefill`** (`src/constants/lotteryQueryParams.ts`):
   - a known seller gives its id and `hasSellerPrefill`
   - an unknown seller gives `''`
   - `ticket=2` gives 2
   - `ticket=abc`, `-1` and `2.5` give 0
   - a value over the max is clamped
   - an array value uses its first element
2. **Router `beforeEnter` and redirects** (`src/router/index.ts`): build the router with `createMemoryHistory`, then assert:
   - `/blo` lands on `lottery`
   - `/blo?seller=x` and `/blo?ticket=2` land on `lottery-sales` with the query kept
   - `/programacao` lands on `events-schedule`
   - `/nope` lands on `/`
   - `afterEach` sets `document.title` and the canonical (jsdom is already installed)

   This is the rule that keeps old seller links alive.
3. **`parseTicketParam` / `clampTicketQuantity`** edge cases, if they are not already covered by item 1.

Also add `"test:unit:run": "vitest run --passWithNoTests"` or similar for CI, so that `vitest` doesn't sit in watch mode.

### Security headers (`firebase.json`)

The site sends only `Cache-Control`. There is no CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy` or `Permissions-Policy`. External origins in use:
- `www.googletagmanager.com`: the script
- `*.google-analytics.com` and `*.analytics.google.com`: beacons
- `wa.me`, `instagram.com` and `andrespayema.com`: plain links only, so no CSP entry is needed

The inline gtag bootstrap in `index.html` needs a hash or `'unsafe-inline'`. The current hash from `dist/index.html` is `sha256-YG0CD2u6u/Ta3VwcNU28F3GQeSL+MqiIGtc6qATFuis=`. It changes if a single byte of that script changes. JSON-LD is a data block, so CSP does not apply to it. Vue's runtime build needs no `unsafe-eval`, and Bootstrap is CSS only (no JS imported).

Proposed block for `"source": "**"`, starting as `Content-Security-Policy-Report-Only` for one week and then switching to enforce:

```json
{ "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self' 'sha256-YG0CD2u6u/Ta3VwcNU28F3GQeSL+MqiIGtc6qATFuis=' https://www.googletagmanager.com; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; img-src 'self' data: https://*.google-analytics.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; font-src 'self'; media-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
{ "key": "Strict-Transport-Security", "value": "max-age=31536000; includeSubDomains" },
{ "key": "X-Content-Type-Options", "value": "nosniff" },
{ "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
{ "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" }
```

- `style-src 'unsafe-inline'` covers Vue `:style` bindings.
- Add `preload` to HSTS only after confirming that every subdomain is HTTPS.
- A safer option than a hash is to move the gtag bootstrap into `src/main.ts` or a `/public/gtag-init.js` file, which makes `script-src` hash-free.

### Lint, bundle and dead code

- `npx eslint .` and `npx oxlint .` both pass with exit 0 and no findings. The 5 lint errors from the commented-out imports are gone.
- `npm run build` type-checks cleanly. JS bundles:
  - `index` is 97.2 KB (37.8 KB gzip)
  - `LotteryView` is 53.8 KB (12.6 KB gzip)
  - `DayView` is 12.7 KB
  - every other chunk is under 6 KB
  - routes are lazy-loaded
- CSS: `index` is 231 KB (31 KB gzip). It is the full `bootstrap.min.css`, imported in `main.ts`, and about 29 KiB of it is unused on these pages.
- Large media, all on archived pages that are not routed from the home hero:
  - `schedule-side-left.png` 660 KB and `schedule-side-right.png` 546 KB, used by `ScheduleSection` on `/archived/2026/day`
  - `welcome-flyer.jpeg` 326 KB and `welcome-flyer-mobile.jpeg` 137 KB, used by `WelcomeSection`
  - None of these go through the imagetools WebP pipeline used for the lottery images.
- Dead code: every component in `src/components` is imported somewhere. `@vue/compat` and the vapor packages are in `overrides` but unused.
- The GA ID `G-TKR5GXTNC9` is hardcoded in `index.html`. That is acceptable for a static site, but note it for the CSP-hash approach.

## Findings

| Finding | Severity | Effort | Proposed handling |
|---|---|---|---|
| `vue: "rc"` plus 13 `rc` overrides: installed 3.6.0-rc.2, the tag has moved to rc.21, stable is 3.5.48. Installs are non-reproducible and a release candidate runs in prod. | High | 30-60 min (pin, remove overrides, regression click-through) | Notion task |
| `npm audit`: 4 high (Vue SSR XSS, nanoid, source-map-js). None reach the client bundle. | Medium | Under 5 min for `npm audit fix`; the Vue one goes with the pin | Notion task (bundle with the pin) |
| No CSP, HSTS, nosniff, Referrer-Policy or Permissions-Policy | Medium | About 1 h (Report-Only first, then enforce) | Notion task |
| Zero vitest specs; the `/blo` seller-link rule has no regression guard | Medium | About 1 h for the first 2 specs | **Done**: 16 specs (see Update) |
| Static og tags are the same on every URL, so link previews are always "Wedance" / `/` | Medium (the WhatsApp seller links are the main traffic) | Half a day to a day (prerender or SSG) | Notion task |
| `ArchiveBanner` link: contrast 1.77:1 with the surrounding text, and no underline (a11y 95) | Low | Under 5 min (`text-decoration-underline`, or `link-light` / `link-underline`) | **Done** |
| Home "Arquivo 2026" buttons `btn-outline-success`: 4.36:1 on #0a0a0a | Low | Under 5 min (a lighter outline variant or `btn-success`) | **Done** |
| Home logo `<img>` has no `width`/`height` | Low | Under 5 min | **Done** |
| `npm outdated`: 23 packages, including majors for TS 7, vitest 5 and jsdom 31; oxlint is 25 minors behind | Low | 1-2 h | Notion task |
| Full Bootstrap CSS (231 KB) blocks render and is about 29 KiB unused | Low (Perf is already 99-100) | 2-4 h (Sass partial imports or PurgeCSS) | Notion task |
| Archived Day page PNG/JPEG assets (about 1.7 MB) are outside the WebP pipeline | Low (archived page) | About 30 min | Notion task |
| `@vue/compat` and the vapor overrides are unused | Info | Goes with the pin | Notion task (same as the pin) |

## Numbers for Notion Results

```
Lighthouse mobile (localhost preview, 2026-12-27)
/                        Perf 100 | A11y 95 | BP 100 | SEO 100 | LCP 1.3s | CLS 0 | TBT 50ms  | 355 KiB
/archived/2026/lottery   Perf 99  | A11y 95 | BP 100 | SEO 100 | LCP 1.7s | CLS 0 | TBT 100ms | 395 KiB
Baseline /blo (2026-09-23, prod): Perf 59 | LCP 4.5s | CLS 0.512

SEO: 5/5 routes have correct title and canonical after JS; 9/9 og tags static; JSON-LD Organization parses;
     sitemap (5 URLs) and robots.txt served; /blo?seller=samara&ticket=2 -> /archived/2026/lottery/sales, prefilled
Limitation: link previews show the static index.html tags only (same preview for every URL)

Tech: vue 3.6.0-rc.2 (rc tag now rc.21, stable 3.5.48) + 13 rc overrides
      npm audit --omit=dev: 4 high (none in the client bundle)
      npm outdated: 23 packages
      eslint 0 / oxlint 0 findings; vitest 0 specs
      JS: 97 KB (38 KB gz) main + lazy routes; CSS 231 KB (31 KB gz)
      Headers: no CSP / HSTS
```
