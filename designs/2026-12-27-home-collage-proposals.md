# Home page collage: 3 proposals

> **Status: Closed 2026-12-27.** Proposal D was chosen and is built (see `designs/2026-12-27-wedance-live-upgrade.md`, "Phase 2 home build"). The mockups for A–C predate two changes:
> - The "Próximos eventos" button was removed.
> - The archive links changed from `btn-outline-success` to `btn-success` for contrast.
>
> The Instagram URL lives in `src/constants/social.ts` as `INSTAGRAM_URL`.


Phase 2 of [2026-12-27-wedance-live-upgrade.md](2026-12-27-wedance-live-upgrade.md). The Human asked for a home page that is a **collage of the new photos**, shown as mockups, not code.

Mockups: `designs/references/2027-home/proposals/`. Every mockup was rendered with the real photos, real Bootstrap 5 CSS, `src/assets/base.css` (dark theme, brand green) and `wedance-logo.png`, then captured with playwright-cli at 390 px and 1280 px wide.

Placeholder text in the mockups, to confirm before implementation:
- "Brasil Latin Open 2026" (subtitle)
- "Nossa temporada 2026" (C section title)
- The polaroid captions in B ("No palco", "Dança a dois", "1º lugar!", "Time completo", "Equipe Wedance", "Os troféus", "Com a bandeira")
- "Siga no Instagram" / "Fale no WhatsApp". The Instagram URL is `INSTAGRAM_URL` in `src/constants/social.ts`. WhatsApp can reuse `buildWhatsAppLink` from `src/constants/whatsapp.ts`.

## 1. Asset inventory

All new files are from the Brasil Latin Open 2026. Five iPhone files are **Live Photos**: a still (`.jpg`/`.HEIC`) plus a 1.6–2.9 s companion clip (`.mov`/`.MP4`) of the same moment.

### Photos

| File | Format | Pixels | Orientation | Size | What it shows / quality | Verdict |
|---|---|---|---|---|---|---|
| `0022_v2_99fdbd72-….jpg` | JPEG | 4000×2667 | Landscape 3:2 | 4.5 MB | Professional photo. 4 Wedance dancers in gold costumes on a dark stage with spotlights; faces clear. Sharp, dark (good contrast behind the white logo). | **Use** (best hero) |
| `0043_v2_d00953e0-….jpg` | JPEG | 4000×2667 | Landscape 3:2 | **8.5 MB** | Professional photo. 13 people (team and coaches, with medals) holding the "We Dance Company" banner on stage. Sharp, well lit. | **Use** (resize the source; it is the heaviest file) |
| `20261106_124651.jpg` | JPEG | 4000×2252 | Landscape 16:9 | 1.8 MB | Android phone. Wide shot from far away: about 10 people, small in frame, a lot of backdrop and ceiling. Sharp, but the dancers are tiny at tile size. | **Skip** (bad crop for a collage; the same group appears better elsewhere) |
| `IMG-20261107-WA0115.jpg` | JPEG | 1600×988 | Landscape | 176 KB | WhatsApp copy (recompressed, no EXIF). Pink and gold team in an acrobatic pose. Sharp enough up to ~800 px. | **Use** (do not show it larger than 800 px wide) |
| `IMG_2817.jpg` | JPEG | 3464×4618 | Portrait 3:4 | 1.3 MB | iPhone. A couple in green costumes in a dance pose in front of the backdrop. Sharp. | **Use** |
| `IMG_2873.jpg` | JPEG | 4618×3464 | Landscape 4:3 | 2.0 MB | iPhone. 12 dancers in pink and gold, posed group. Sharp, colorful. | **Use** |
| `IMG_2903.jpg` | JPEG | 4618×3464 | Landscape 4:3 | 1.1 MB | iPhone. One dancer posing; mostly backdrop. Sharp but weak; same backdrop as 2873. | **Optional** (filler only) |
| `IMG_2936.HEIC` | **HEIC** | 3464×4618 | Portrait 3:4 | 1.3 MB | iPhone. Full team with trophies, kneeling over the "We Dance" floor mat. Sharp. | **Use after conversion** |
| `IMG_2970.HEIC` | **HEIC** | 3024×4032 | Portrait 3:4 | 1.1 MB | iPhone. Dancer raising the 1st-place trophy. Sharp, strong emotion. | **Use after conversion** |

EXIF orientation is 1 or missing on all files, so nothing needs to be rotated.

### Videos (Live Photo companions)

| File | Duration | Coded / displayed | Codec | Audio | Size | Motion | Verdict |
|---|---|---|---|---|---|---|---|
| `IMG_2817.mov` | 2.93 s | 1920×1440, rotate −90 → 1440×1920 | HEVC ~10.8 Mb/s | PCM s16le (uncompressed) | 4.5 MB | Almost none | Skip |
| `IMG_2873.mov` | 1.95 s | 1920×1440 landscape | HEVC ~10.4 Mb/s | PCM s16le | 3.6 MB | Almost none | Skip |
| `IMG_2903.mov` | 2.24 s | 1920×1440 landscape | HEVC ~10.9 Mb/s | PCM s16le | 3.2 MB | Almost none | Skip |
| `IMG_2936.MP4` | 1.58 s | 1920×1440, rotate −90 → 1440×1920 | HEVC ~10.5 Mb/s | PCM s16le | 2.9 MB | Small | Skip |
| `IMG_2970.MP4` | 2.66 s | 1920×1440, rotate −90 → 1440×1920 | HEVC ~10.5 Mb/s | PCM s16le | 3.8 MB | **Trophy being raised** | **Optional**, the only clip worth a ▶ tile |

### Findings

- **Nothing can ship as-is.**
  - The two HEIC files do not render in most browsers. sharp's prebuilt libvips does not decode HEVC HEIC either, so vite-imagetools cannot read them.
  - All five clips are HEVC (Chrome on Windows/Android without hardware support will not play them) and carry an uncompressed PCM audio track.
- **Live Photo clips are near-duplicates of their stills.** They are under 3 s and barely move. Only `IMG_2970.MP4` adds something.
- **Near-duplicates:** `IMG_2903` and `IMG_2873` share the same backdrop and framing. `20261106_124651` shows the same moment as `IMG_2936` but from much farther away.
- **Too small:** `IMG-20261107-WA0115.jpg` (1600 px, WhatsApp-compressed) is fine for tiles up to 800 px but not for a full-bleed hero.
- **Heavy sources:** the two `_v2` photos are 4000 px and 4.5 MB / 8.5 MB. The build output is fine (imagetools resizes), but the repo grows. Downscale the sources to a 2000 px long edge before committing.
- **Machine note:** the local `/usr/local/bin/magick` build has no JPEG, PNG or HEIC delegates, and `heif-convert` is not installed. For these mockups HEIC was decoded with `pillow-heif`, installed only in the scratchpad.
- **Photo rights (closed 2026-12-27):** the `_v2` photos look like the event photographer's work. The Human chose not to track usage rights or credit in this project.

**Use (7):** `0022`, `0043`, `WA0115`, `IMG_2817`, `IMG_2873`, `IMG_2936`, `IMG_2970`. **Optional:** `IMG_2903` (filler), `IMG_2970.MP4` (one video tile). **Skip:** `20261106_124651`, and the other four clips.

## 2. Proposals

All three keep the current idioms from `HomeView.vue` and `EventsScheduleView.vue`:
- Dark `data-bs-theme` background `#0a0a0a`.
- `btn btn-success btn-lg` for "Próximos eventos" (the Bootstrap green that is live today).
- `btn-outline-success btn-sm` for the four "Arquivo 2026" links, with the `h6 text-muted text-uppercase` heading.
- `wedance-logo.png` at `min(80vw, 380px)`.
- The same muted footer, "Site desenvolvido por Andres Payema".
- Brand green `#8fc93e` only as an accent (the polaroid tape and the ▶ badge).
- Instagram/WhatsApp as `btn-outline-light btn-sm`, so they never compete with the green CTA.

### Proposal A: full-bleed mosaic

| Mobile (390) | Desktop (1280) |
|---|---|
| ![A mobile](references/2027-home/proposals/proposal-a-mobile.png) | ![A desktop](references/2027-home/proposals/proposal-a-desktop.png) |

**Layout:**
- An edge-to-edge photo grid with 4 px gaps: 4 columns × 3 rows on desktop and 2 columns on mobile.
- A radial dark vignette, with the logo inside a translucent dark card with a `--color-brand-green-dark` border, centered over the grid.
- Below the grid: "Próximos eventos", then Instagram/WhatsApp, then "Arquivo 2026", then the footer.

**Assets:**
- Desktop: `0022` (2×2), `2817`, `2970` (▶, tall), `WA0115`, `2873`, `0043`, `2936`.
- Mobile: the same set without `2936`.

**Performance:**
- The LCP element is the `0022` tile, loaded eager with `fetchpriority="high"`.
- All other tiles load eagerly too, because they are all above the fold: about 7 requests before first paint. Use `?w=400;800&format=webp&as=srcset` with accurate `sizes` (≈25vw / 50vw) to keep each tile at ~30–60 KB.
- The video is optional. If used, it gets `preload="none"`, a poster, and plays only through an IntersectionObserver.

**Pros:**
- Shows the most photos at once and reads as a "collage" immediately.
- Simple CSS grid.

**Cons:**
- **On mobile, the CTA is below the fold** (≈960 px).
- The logo card covers faces in the middle tiles.
- The most image weight sits above the fold of the three proposals.

### Proposal B: polaroid / scrapbook

| Mobile (390) | Desktop (1280) |
|---|---|
| ![B mobile](references/2027-home/proposals/proposal-b-mobile.png) | ![B desktop](references/2027-home/proposals/proposal-b-desktop.png) |

**Layout:**
- **Desktop:** 7 off-white polaroids (rotated −6° to +5°, each with a short caption and a strip of brand-green "tape") are scattered around a centered column. The column holds the logo, the subtitle, "Próximos eventos" and the "Arquivo 2026" links. Social buttons and the footer sit below.
- **Mobile:** the logo, CTA and Arquivo links come first. Below them is a 2-column stack of tilted polaroids, where the landscape shots span both columns.

**Assets:**
- Desktop: `0022`, `0043`, `2970` (▶), `2817`, `WA0115`, `2873`, `2936`.
- Mobile: the same set without `0043`.

**Performance:**
- On mobile the LCP element is the logo (16 KB PNG), so all photos can be `loading="lazy"`. **This gives the fastest LCP of the three.**
- On desktop, the polaroids are small (200–290 px), so `?w=400;600` is enough.
- Rotation is a CSS `transform`, with no layout cost.
- The video tile gets the same gating as in A.

**Pros:**
- Every link is above the fold on mobile.
- It has the most personality and a "memories of the 2026 season" feel, which fits a page that leads into an archive.
- The lightest of the three.

**Cons:**
- The scattered absolute layout on desktop needs hand-tuned positions, and tablet widths (768–1024) need a third layout.
- The captions are new copy that someone has to write.
- The tilted tiles show less of each photo.

### Proposal C: hero + bento grid

| Mobile (390) | Desktop (1280) |
|---|---|
| ![C mobile](references/2027-home/proposals/proposal-c-mobile.png) | ![C desktop](references/2027-home/proposals/proposal-c-desktop.png) |

**Layout:**
- A full-bleed hero with `0022`. Its dark stage holds the white logo well. A gradient fades to `#0a0a0a`, and the logo, subtitle and "Próximos eventos" sit over the lower part.
- Below the hero: a heading ("Nossa temporada 2026") and a bento grid with rounded 6 px tiles, a max width of 1140 px, and 4 columns on desktop.
  - Desktop: a tall `2970` ▶ tile, `WA0115` and `2873` stacked wide, a tall `2817`, then `0043` wide plus `2936` and `2903`.
  - Mobile: 2 columns with `grid-auto-flow: dense`.
- Then Instagram/WhatsApp, "Arquivo 2026", and the footer.

**Assets:** `0022` (hero), `2970` (▶ video), `WA0115`, `2817`, `2873`, `0043`, `2936`, `2903`.

**Performance:**
- The LCP element is the single hero image, loaded eager with `fetchpriority="high"` and `?w=800;1600&format=webp&as=srcset`, at about 120 KB for mobile.
- The whole bento grid is below the fold, so it is all `loading="lazy"`.
- The ▶ tile uses `IMG_2970` re-encoded (test: **3.8 MB → 351 KB**, 720×960, H.264, no audio) with a 52 KB poster, `muted playsinline loop preload="none"`, and plays only while it is in the viewport, the same pattern as `bailarina.mp4`.
- The hero could become a video later, but no clip has enough motion to justify it. Keep it as a still.

**Pros:**
- The CTA is above the fold on both sizes.
- Only one image is in the critical path, matching the plan's "hero eager, gallery lazy" rule.
- The bento grid is a plain CSS grid and works at every width with no hand tuning.
- The easiest to extend: adding a photo means adding a tile.

**Cons:**
- On a small phone, the logo sits over the dancers' costumes. This is mitigated by the gradient, but the result is busier than B's plain background.
- Less "scrapbook" than B. The collage starts on the second screen.

## 3. Recommendation

**Proposal C**, with one touch from B: give the bento section a short caption line, if the Human wants a warmer feel.

C is the only design with the primary CTA above the fold on both sizes and a single eager image. It maps directly onto the planned pattern (`fetchpriority="high"` hero, lazy gallery, gated video), and the grid needs no per-breakpoint tuning. **B is the runner-up** if the Human prefers personality over photo size. **A is not recommended** because its mobile CTA falls below the fold and it has the heaviest above-the-fold payload.

## 4. Conversion steps before implementation (human-run; nothing was changed in `src/`)

Do this in a scratch folder, then replace the files in `src/assets/images/`.

```sh
# 0. Tools (pick one HEIC decoder)
sudo apt install libheif-examples          # provides heif-convert
# or: pip install pillow-heif

# 1. HEIC -> JPEG (orientation is already 1)
heif-convert -q 90 IMG_2936.HEIC IMG_2936.jpg
heif-convert -q 90 IMG_2970.HEIC IMG_2970.jpg

# 2. Shrink oversized sources to a 2000px long edge (keeps repo small; imagetools makes the webp sizes)
ffmpeg -i 0022_v2_99fdbd72-25cb-46cb-b1e8-13f3525e6903.jpg -vf "scale='min(2000,iw)':-2" -q:v 3 home-stage.jpg
ffmpeg -i 0043_v2_d00953e0-f8d1-4856-b4c3-48d47cc5b4f4.jpg -vf "scale='min(2000,iw)':-2" -q:v 3 home-team-banner.jpg
#    same for IMG_2817/2873/2903/2936/2970 (portrait: scale=-2:'min(2000,ih)')

# 3. Optional video tile: muted H.264, 720p, faststart + poster (same recipe as bailarina.mp4)
ffmpeg -i IMG_2970.MP4 -an -c:v libx264 -preset slow -crf 26 -vf "scale=720:-2,fps=30" \
  -pix_fmt yuv420p -movflags +faststart home-trophy.mp4          # 3.8 MB -> ~351 KB
ffmpeg -ss 0 -i home-trophy.mp4 -frames:v 1 -q:v 3 home-trophy-poster.jpg   # then ?format=webp via imagetools
```

Then:
- Remove the unused originals from the commit: both `.HEIC` files, the four skipped clips, the raw `IMG_2970.MP4`, and `20261106_124651.jpg`. Short descriptive names, as above, also help the `alt` text constants.
- Add `declare module '*&as=srcset'` to `env.d.ts`, as Phase 2 already plans.
- Put the alt texts, captions and the Instagram URL in `src/constants/social.ts` (pt-BR).

## Reproducing the mockups

The sources live in the session scratchpad: `mock/gen.py` builds `proposal-{a,b,c}.html`, and `shoot.sh` captures them with `playwright-cli screenshot --full-page` at 390×844 and 1280×800. The mockups are throwaway HTML, not implementation code.

## 5. Proposal D: crowd hero

The idea: the hero is the photo with the **most people in it**. D celebrates the community, not one stage moment. It is built on the **current** `HomeView.vue`:
- "Próximos eventos" is gone.
- Instagram/WhatsApp are the main CTA.
- The four "Arquivo 2026" links use `btn btn-success btn-sm`.
- The footer is unchanged.

### People count (every new photo)

Counted by eye on 1100 px copies. The installed `opencv-python` build has no Haar/HOG detectors and no DNN model files, so no detector was run. People printed on backdrops are not counted.

| File | People | Notes |
|---|---|---|
| **`IMG_2936.HEIC`** | **14** | 10 standing (arms up) + 4 kneeling in front with 2 trophies. All faces visible and smiling. **Winner.** |
| `0043_v2_….jpg` | 11 | Line-up with the banner. The inventory above says 13. The correct count is 11. |
| `IMG-20261107-WA0115.jpg` | 10 | Acrobatic pose. One face is upside down, one is half hidden. |
| `IMG_2873.jpg` | 10 | Posed line in pink and gold. The inventory says 12. The correct count is 10. |
| `20261106_124651.jpg` | 7 (+1–2 in background) | Wide shot, people small. It is **not** the same moment as `IMG_2936`: a different room and the beige costumes from `0022`/`0043`. |
| `0022_v2_….jpg` | 4 (+2 partly hidden) | Stage shot. |
| `IMG_2817.jpg` | 2 | Couple. |
| `IMG_2903.jpg` | 1 | Solo. |
| `IMG_2970.HEIC` | 1 | Trophy close-up. |

### Chosen photo and crop

**`IMG_2936`**: 14 people, the whole team plus trophies, everyone facing the camera.

Quality is good:
- iPhone, 3464×4618, sharp, evenly lit.
- Enough pixels for a 1600w hero on every crop.
- It is not the 1600 px WhatsApp file.

The problem is shape. It is **portrait 3:4**, and the top ~25% is a plain wall and ceiling. Art direction with two crops in a `<picture>` (`media="(max-width: 600px)"`) solves it:

![D crop guide](references/2027-home/proposals/proposal-d-crop.png)

- **Mobile (green), y 0–90%, 5:6, 3464×4156.**
  - Keeps all 14 people edge to edge.
  - The wall above the raised hands gets a dark top gradient and holds the logo, so no face is covered.
  - The bottom fade sits over the "We Dance" floor mat and holds the subtitle. The CTA buttons follow just below the photo.
  - Ceiling lights and extra floor are trimmed.
- **Desktop (red), y 25–67%, 16:9, 3464×1948.**
  - Starts at the raised hands and ends at the front row's chests. Feet, trophies and mat are cut.
  - Front-row faces end at ~80% of the hero height. The brand row sits in the last ~15%, over the gradient:
    - the logo on the left
    - a green divider
    - the subtitle and the CTA on the right
  - It covers torsos only, never faces.

**Weak spot:** at 390 px the 14 people share the width, so each face is ~20–25 px. That is fine for "look at the whole team", not for recognizing someone. A tighter mobile crop would cut the people at the edges, which defeats the idea. Keep the full width.

### Mockups

| Mobile (390) | Desktop (1280) |
|---|---|
| ![D mobile](references/2027-home/proposals/proposal-d-mobile.png) | ![D desktop](references/2027-home/proposals/proposal-d-desktop.png) |

**Layout:**
- **Hero:** the `IMG_2936` crop, full bleed, with a dark gradient top and bottom.
  - Logo, white `wedance-logo.png`: on mobile it sits over the wall at the top; on desktop it is in the bottom brand row.
  - No subtitle: the logo and CTA sit directly on the photo.
  - CTA: icon-only round buttons, 64 px with 34 px icons, no text. Instagram is solid `btn-success` (`https://www.instagram.com/wedance.company/`, already `LOTTERY_INSTAGRAM_URL` in `src/constants/lotteryDraw.ts`) and WhatsApp is `btn-outline-light` (`buildWhatsAppLink` from `src/constants/whatsapp.ts`). Each needs an `aria-label` ("Instagram", "WhatsApp") as its accessible name.
- **Photo wall (no section title):**
  - A CSS `columns` masonry: 3 columns on desktop, 2 on mobile, max width 1140 px.
  - Tiles keep their **natural aspect ratio**, so no heads are cropped.
  - Ordered by group size: `0043`, `2970` ▶ video, `WA0115`, `2873`, `20261106` (desktop only, to balance the columns), `2817`, `0022`.
  - `IMG_2903` (solo) is left out: D is about the group.
- **Below the wall:** "Arquivo 2026" (`btn-success btn-sm`), then the footer "Site desenvolvido por Andres Payema".
- **New pt-BR copy to confirm:**
  - a WhatsApp opening message for the home page (`whatsapp.ts` only has payment and raffle messages today, so a new constant is needed)
  - the hero `alt`: "Equipe Wedance com os troféus do Brasil Latin Open 2026"

**Above the fold:**
- 390×844: logo, crowd, subtitle and both CTA buttons. The wall starts at ~600 px.
- 1280×800: the full hero (720 px) with the CTA.

### Performance

- **LCP is the hero image.**
  - Load it eager with `fetchpriority="high"`.
  - Use art-directed `<picture>`: two `<source>`s, each `?w=800;1600&format=webp&as=srcset`.
  - Preload it with `imagesrcset` and `media`, so only one crop is fetched.
- **Measured WebP, q75, from the HEIC:**

  | Crop | 800w | 1600w | Target |
  |---|---|---|---|
  | Mobile 5:6 | 800×960, **73 KB** | 1600×1920, 205 KB | Serve 800w on phones (390 × DPR 2 = 780). **Target ≤ 80 KB.** |
  | Desktop 16:9 | 800×450, 54 KB | 1600×900, **150 KB** | Serve 1600w at 1280 px. **Target ≤ 160 KB.** |

  The mobile LCP payload is about 40% smaller than C's ~120 KB.
- **HEIC conversion is a hard prerequisite.**
  - Section 4 step 1 already covers `IMG_2936`.
  - Export the two crops as JPEG sources, e.g. `home-crowd-mobile.jpg` and `home-crowd-desktop.jpg`, at a 2000 px long edge.
  - imagetools then makes the WebP sizes.
- **The wall is entirely below the fold,** so every tile is `loading="lazy"` with `sizes="(max-width: 600px) 50vw, 380px"` and `?w=400;800`.
  - Masonry with natural ratios needs `width`/`height` on each `<img>` to avoid CLS.
  - The ▶ tile uses the same gated `IMG_2970` H.264 clip as C (351 KB, `preload="none"`, plays only while visible).

### D compared with C

**Pros of D:**
- The message is the community: 14 smiling people and trophies say "join us", which matches the new Instagram/WhatsApp CTA better than C's stage shot.
- Lighter mobile LCP (73 KB vs ~120 KB).
- The masonry keeps every photo uncropped. C's bento crops tiles to fixed cells.
- No new placeholder for "Próximos eventos". It already follows the current HomeView.

**Cons of D:**
- Two hero crops instead of one: an extra asset and a `<picture>` with `media`. C's single `0022` crop is simpler.
- The source is a bright, busy phone photo in a plain room. C's dark professional stage photo is more cinematic and holds the white logo with less gradient.
- On mobile the people are small, about 20–25 px per face.
- The mobile logo sits over a gradient-darkened wall, which looks slightly muddy compared with C.
- CSS `columns` masonry flows top to bottom, so the tile order is less controllable than C's grid, and column balance depends on the photo mix. Adding a photo can leave a gap, as `20261106` did on mobile.
- The `IMG_2936` subject appears only in the hero. The wall repeats people already seen, while C's hero and bento show more variety.

**Verdict:** D if the Human wants the home page to say "community" and to drive Instagram/WhatsApp. C if it should say "stage and results". A hybrid is cheap: C's layout with D's crowd hero, i.e. swap `0022` for the `IMG_2936` crops and move `0022` into the bento.

Reproduce with `mock/gen_d.py` (imports the shared parts of `gen.py`) and `bash shoot.sh d` in the session scratchpad. The crops are in `src/d-hero-{m,d}.jpg` there.
