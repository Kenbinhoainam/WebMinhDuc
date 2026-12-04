# PUB-REF-PLAN-01 · 07 — Performance engineering plan

## 1. Baseline (Live, 2026-12-04, lab only)

Method:

- Lighthouse 12.8.2, Chrome 158 headless.
- 3 runs each for mobile (default throttling) and desktop (`--preset=desktop`) against https://kenbinhoainam.github.io/WebMinhDuc/.
- Medians are reported.

Raw JSON is kept privately (`perf/lh-*.json`). These are **lab** values, not field Core Web Vitals.

| Metric | Mobile median (runs) | Desktop median |
|---|---|---|
| Performance score | 88 (88 / 91 / 72) | 98 (98 / 98 / 100) |
| FCP | 2.10 s | 0.51 s |
| LCP | 2.55 s | 0.61 s |
| TBT | 278 ms (one run 1 012 ms) | 48 ms |
| CLS | 0.004 (source `.hero-player-tools`) | 0.001 |
| Speed Index | 3.32 s | 1.16 s |
| TTFB | 61 ms | 53 ms |
| Transfer | 4.77 MB | 4.25 MB |
| Requests | 23 | 23 |

**Detail:**

- **LCP element:** `img.hero-poster` (`minhduc-poster-1s.webp`, 1024×576, 34.6 KB, `fetchpriority=high`).
- **Mobile LCP phases:** TTFB 901, load delay 413, load 663, render delay 575 ms.
- **Mobile main thread:** Style & Layout 1 587 ms, Other 670 ms, Script 444 ms.

**Transfer by type (mobile):**

| Type | Transfer | Notes |
|---|---|---|
| HTML | 12.7 KB | |
| JS | 151 KB gz (474 KB raw, 1 file) | Unused 50.6 KB |
| CSS | 30.9 KB gz | Render-blocking ≈ 300 ms; unused 11 KB |
| Fonts | 116 KB (115 984 B) | 4 files |
| Images | 493 KB | 14 requests; mis-sized 146 KB |
| Video | 3.9–9.4 MB | 83–92 % of bytes |

Non-video initial transfer: about 814 KB on mobile, 617 KB on desktop.

**Findings that drive the plan:**

1. **Video dominates bytes.** `preload="none"` is defeated because the script sets `src` and calls `play()` on mount once the hero intersects.
2. The 5 service-card images (59–85 KB each, 960w) load at 1.33 s on mobile despite `loading=lazy`. They sit in a horizontal rail inside the lazy-load margin, and `sizes` overstates them.
3. React auto-preloads the header logo **plus 5 partner logos** into `<head>`, adding early contention.
4. Style & Layout at 1.6 s on mobile. Contributors: the perpetual partner marquee rAF (22 px/s), carousel measurement and 30+ reveal observers.
5. GitHub Pages sends `Cache-Control: max-age=600` on everything, gzip only, no brotli, and the headers cannot be configured. Small payloads matter more than cache strategy.
6. The source film master is **1024×576**. Any 720p or 1080p rung would be an upscale with zero quality gain.

## 2. Targets and budgets

**Controlled lab targets** (median of 5 runs, same machine, same Lighthouse version; engineering targets, not an SLA):

| Metric | Mobile | Desktop |
|---|---|---|
| Lighthouse Performance | ≥ 90 | ≥ 95 |
| LCP | ≤ 2.5 s (stretch 2.0 s) | ≤ 1.0 s |
| CLS | ≤ 0.1 (stretch 0.05) | ≤ 0.05 |
| TBT | ≤ 200 ms | ≤ 100 ms |
| FCP | ≤ 1.8 s | ≤ 0.6 s |

**Per-resource budgets** (homepage, transfer, before any user interaction, measured up to Lighthouse end-of-trace):

| Resource | Baseline | Budget | Lever |
|---|---|---|---|
| HTML (vi home) | 12.7 KB | ≤ 16 KB | New sections add markup; keep SVG icons as lucide components, not inline data |
| CSS (all, gz) | 30.9 KB | ≤ 34 KB | New CSS ≤ 6 KB gz total; delete dead rules from `home-reference.css` and `partners-strip-controls.css` when the homepage no longer uses them |
| JS entry (gz) | 151 KB | ≤ 151 KB (no growth; stretch 145 KB) | No new deps. Dialog and counter logic ≤ 2 KB. Remove the homepage marquee import path if tree-shakeable. |
| Fonts | 116 KB (115 984 B), 4 files | ≤ 120 KB; 1 preload | Preload Inter latin only |
| Hero poster (LCP) | 34.6 KB WebP 1024w | ≤ 26 KB AVIF 1024w / ≤ 14 KB AVIF 640w; WebP fallback ≤ 35 / ≤ 18 KB | `<picture>` with srcset |
| Other above-fold images | logo 40 KB WebP | ≤ 40 KB (unchanged: header locked) | — |
| Below-fold images loaded before interaction | ≈ 450 KB | ≤ 120 KB | Correct `sizes`, `fetchpriority=low`, no eager partner logos |
| Video bytes before the `load` event | Request starts at 1.48 s, before load completes | **0 B** before `load` + idle. After that the bytes are progressive and excluded from the "before interaction" total, but they are reported. | Deferred attach (§3) |
| Requests | 23 | ≤ 20 | Remove 5 partner-logo requests |
| Total non-video initial transfer | 814 KB mobile / 617 KB desktop | ≤ 500 KB / ≤ 650 KB | Sum of the above |

## 3. Hero media plan

### 3.1 Source facts

| File | Bytes | Codec / profile | Resolution | Bitrate | Duration | Audio | Faststart |
|---|---|---|---|---|---|---|---|
| `minhduc-corporate-59381d80.mp4` (Live) | 19 754 706 | H.264 High L3.1, 30 fps, GOP ≈ 4.3 s | 1024×576 | 1 157 kbps | 132.13 s | AAC stereo 44.1 kHz 32 kbps | Yes (moov 107 KB) |
| `minhduc-corporate-1de77724.webm` | 22 292 313 | VP9 P0 30 fps | 1024×576 | ≈ 1 349 kbps | 132.13 s | Opus | n/a |
| `minhduc-poster-1s.webp` | 34 628 | WebP lossy | 1024×576 | — | — | — | — |

### 3.2 Encoding ladder

Encode from the original MP4. It is the highest-quality source present; never re-encode from a derivative of it.

| Rung | Use | Settings (ffmpeg, libx264) | Expected size |
|---|---|---|---|
| `hero-576.mp4` | ≥ 768 px | `-c:v libx264 -profile:v high -preset slow -crf 23 -maxrate 1300k -bufsize 2600k -g 60 -keyint_min 60 -sc_threshold 0 -pix_fmt yuv420p -c:a aac -b:a 64k -ac 2 -movflags +faststart` | 14–17 MB (visually transparent to the source; −15 to −30 %) |
| `hero-480.mp4` | < 768 px | Scale to `854:480` (lanczos), `-crf 25 -maxrate 850k -bufsize 1700k`, other settings the same | 9–11 MB |
| Poster | LCP | Extract the **same frame** as the current poster (t = 1 s). AVIF (`avifenc --min 24 --max 34 -s 4`) and WebP q78 at 1024w and 640w. | ≤ 26 / 14 KB AVIF |

**Rules:**

- **Do not** encode new VP9/WebM rungs: the existing WebM is larger than H.264 at the same resolution. The existing WebM file stays only as the error/codec fallback that `HomeHero` and `video-library.ts` already reference. It is never fetched unless MP4 fails.
- An AV1 rung is **not** recommended: Safari support needs hardware, and the size gain is under 30 % at this resolution.
- The audio bitrate rises from 32 to 64 kbps to remove the risk of audible degradation.
- Content, length (132.13 s ± 0.05) and frame size stay identical. Gemini must verify duration, resolution, fps and faststart of every output with `ffprobe` and record the values. If they don't match, the original stays.

**Tooling:** a full ffmpeg/ffprobe build is a local dev tool (for example `winget install Gyan.FFmpeg`), not a project dependency. The Playwright-bundled ffmpeg lacks MP4/WebP demuxers and must not be used. Original files are preserved. New files use content-hashed names (`minhduc-corporate-576-<hash8>.mp4`), referenced from `src/hero-assets.json`.

### 3.3 Loading sequence (replaces attach-on-mount)

```
t0  HTML → poster <picture> (preload AVIF 640/1024 via imagesrcset, fetchpriority=high) = LCP
    CSS → JS (module) → Inter latin preload
t1  hydrate: hero state = 'poster'; H1 + CTAs already interactive (SSR)
t2  window 'load' fired
t3  requestIdleCallback(timeout 1500)  AND  hero ≥10% intersecting  AND  canAutoplay()
      → set video.src (576 or 480 by matchMedia('(min-width:768px)')), preload='auto', play()
      → on 'playing' fade poster (existing)
canAutoplay() = !reducedMotion && !matchMedia('(prefers-reduced-data: reduce)').matches
              && !navigator.connection?.saveData
              && !['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType)
              && document.visibilityState === 'visible'
else → existing 'fallback' brand state with play control (user gesture plays the same rung)
Off-screen while playing → pause (existing) ; ended → end card (no loop, existing)
```

| Policy | Value |
|---|---|
| `preload` | `none` until t3 |
| Mobile | Autoplay allowed (muted, `playsinline`) with the 480p rung, subject to `canAutoplay()` |
| Reduced motion | Never autoplays. Poster/brand state with a play button. |
| Save-Data / slow connection | Same as reduced motion |
| Cache | GitHub Pages fixed at 600 s. Content-hashed filenames guarantee correctness on update. Do **not** add a service worker in this wave. |
| Housekeeping | Remove from the published artifact the unused `optimized/hero-*.mp4` loops (7.0 MB), and the mirrored `hr2b-intro.mp4` (5.76 MB, also an HR2B asset). Keep the referenced WebM fallback. Only after a grep proves they have zero references in `src/`, `scripts/` and `tests/`. Record bytes removed. |

## 4. Below-fold resources

| Item | Action |
|---|---|
| Responsive images | Each new or changed image gets AVIF and WebP derivatives at 1× and 2× of its rendered width (see the sizes in [03 §4](03-content-and-asset-governance.md#42-asset-to-section-mapping)), explicit `width`/`height`, `loading=lazy`, `decoding=async`, accurate `sizes` |
| Solution rail | `sizes="(min-width:1200px) 420px, (min-width:768px) 44vw, 78vw"`; `fetchpriority="low"` on cards 4–5 |
| Partner tiles | Text marks: 0 image bytes. Removes 5 requests and 5 auto-preloads. |
| Stat hover images | 4 × ≤ 28 KB, lazy |
| News | Reuse existing images; generate missing 160w thumbs |
| Video gallery | No `<video>` until click; thumbs lazy |
| Scripts | No new chunks. Optional (only if TBT is still > 200 ms after the above): lazy-hydrate below-fold islands is **out of scope** (prerender/hydration risk). |
| Animation cost | Marquee removed. Reveal observers: reuse one shared observer per group (existing `RevealFrame` already batches). Counter: single rAF for the group (existing). `will-change` only during an active transition. |

## 5. Measurement protocol (Gemini, PUB-WP-09)

1. Build the candidate (`npm run build`). Serve the exact artifact with the existing `ci(browser)` static server, or a `vite preview` of the built `dist`, under the `/WebMinhDuc/` base.
2. Same machine, Chrome stable, Lighthouse 12.8.x, **5 runs** mobile and **5 runs** desktop. Report the **median** and the min/max for each metric. Also run the identical protocol against Live **in the same session** as the control.
3. Record per run: score, FCP, LCP, LCP element, TBT, CLS, SI, transfer, requests, video bytes in trace.
4. Network waterfall screenshot (DevTools, Fast 4G, 4× CPU) for mobile home showing that no `.mp4` request starts before `load`.
5. Report as "lab median". Never as field CWV. A Preview (Cloudflare Workers) run is optional extra evidence because hosting differs from GitHub Pages.
6. **Fail the package** if any budget in §2 is exceeded without a written justification accepted by the integration owner.
