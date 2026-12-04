# Hero Media Pipeline & Performance Benchmark Report (`PUB-REF-EXEC-01`)

**Scope Reference:** Master Review §05.E — Hero Optimization, Media Provenance & Transfer Measurements  
**Base Compared Against:** Live `https://kenbinhoainam.github.io/WebMinhDuc/` (legacy desktop/mobile MP4 + unoptimized `.webp`)

---

## 1. Hero Video Transcoding (`ffprobe` Verification)

Four unused legacy mirror/old MP4 files (`-12,804,887 B`) were removed cleanly from the repo, and two progressive-streaming H.264 `faststart` variants were encoded in `public/assets/hero/`:

| File | Exact Size (Bytes) | Duration | Codec & Profile | Resolution & FPS | Pixel Format | Audio Stream | `moov` Atom Offset (`faststart`) |
| --- | ---: | --- | --- | --- | --- | --- | --- |
| `public/assets/hero/minhduc-hero-576p.mp4` | `8,095,469` (`7.72 MiB`) | `132.1333s` (`2:12`) | H.264 High L3.1 | `1024×576`, `30 fps` | `yuv420p` | AAC LC 44.1 kHz 2ch (`32,007 bps`) | Offset `32` (`size 107,201`, `mdat @ 107,241`) |
| `public/assets/hero/minhduc-hero-480p.mp4` | `5,455,287` (`5.20 MiB`) | `132.1333s` (`2:12`) | H.264 High L3.0 | `854×480`, `30 fps` | `yuv420p` | AAC LC 44.1 kHz 2ch (`32,007 bps`) | Offset `32` (`size 107,391`, `mdat @ 107,431`) |

- **Playback Strategy (`src/HomeHero.tsx` + `src/hero-assets.json`):** Poster `<img>` renders as the LCP element with `fetchpriority="high"` preload in SSR HTML (`scripts/prerender.mjs`). Video `<source>` attachment is deferred until after `window.load` + idle (`requestIdleCallback` fallback) + Hero viewport intersection + `canAutoplayVideo` (`!prefersReducedMotion && !saveData && effectiveType !== 'slow-2g'/'2g'/'3g'`). Mobile `< 768px` selects `480p.mp4`; `>= 768px` selects `576p.mp4`. Native full-duration playback (non-looping) transitions to the branded Hero Endcard (`data-show-brand="true"`).
- **Constrained Network Probe (`3G` + `saveData: true`):** Verified **`0` `.mp4`/`.webm` network requests** issued; Hero transitions directly to the interactive fallback endcard with all CTAs functional and manual replay intact.

---

## 2. Playwright Network Transfer Comparison (`at-load`, `t+10s`, `t+30s`)

Measured in Chromium (`304d023` build served over local HTTP Range `206` + `gzip`) vs Live GitHub Pages:

| Profile | Stage | Video Requests | Video Transfer (Bytes) | Non-Video Transfer (Bytes) | Total Transfer (Bytes) | Hero `<video>` Source |
| --- | --- | --- | ---: | ---: | ---: | --- |
| **Candidate Mobile `390`** | `at-load` (`385 ms`) | **`0`** | **`0 B`** | `564,719 B` (`16` reqs) | `564,719 B` | Deferred (`0 B` before load) |
| **Candidate Mobile `390`** | `t+10s` (`startMs: 444`) | `1` (`206`, post-load) | `3,145,728 B` | `574,066 B` (`18` reqs) | `3,719,794 B` | `minhduc-hero-480p.mp4` |
| **Candidate Mobile `390`** | `t+30s` | `1` (`206`, post-load) | **`5,242,880 B`** | `574,066 B` | `5,816,946 B` | `minhduc-hero-480p.mp4` |
| **Live Mobile `390`** | `at-load` (`1166 ms`) | `1` (`206`, **`beforeLoad: true`**) | `3,623,895 B` | `508,692 B` (`20` reqs) | `4,132,587 B` | `minhduc-corporate-59381d80.mp4` |
| **Live Mobile `390`** | `t+10s` (`startMs: 950`) | `1` (`206`) | `9,446,885 B` | `561,506 B` (`21` reqs) | `10,008,391 B` | `minhduc-corporate-59381d80.mp4` |
| **Live Mobile `390`** | `t+30s` | `1` (`206`) | **`12,082,752 B`** | `561,506 B` | `12,644,258 B` | `minhduc-corporate-59381d80.mp4` |
| **Candidate Desktop `1440`** | `at-load` (`381 ms`) | **`0`** | **`0 B`** | `745,889 B` (`18` reqs) | `745,889 B` | Deferred (`0 B` before load) |
| **Candidate Desktop `1440`** | `t+10s` (`startMs: 458`) | `1` (`206`, post-load) | `3,145,728 B` | `755,236 B` (`20` reqs) | `3,900,964 B` | `minhduc-hero-576p.mp4` |
| **Candidate Desktop `1440`** | `t+30s` | `1` (`206`, post-load) | **`5,242,880 B`** | `755,236 B` | `5,998,116 B` | `minhduc-hero-576p.mp4` |
| **Live Desktop `1440`** | `at-load` (`1273 ms`) | `1` (`206`, **`beforeLoad: true`**) | `2,811,788 B` | `564,214 B` (`22` reqs) | `3,376,002 B` | `minhduc-corporate-59381d80.mp4` |
| **Live Desktop `1440`** | `t+10s` (`startMs: 1088`) | `1` (`206`) | `9,442,806 B` | `617,024 B` (`23` reqs) | `10,059,830 B` | `minhduc-corporate-59381d80.mp4` |
| **Live Desktop `1440`** | `t+30s` | `1` (`206`) | **`12,260,417 B`** | `617,024 B` | `12,877,441 B` | `minhduc-corporate-59381d80.mp4` |

**Result:** Candidate eliminates **100% of pre-`load` video bandwidth contention** (`0 B` vs `2.81–3.62 MB`) and reduces **30-second video transfer by 56.6% on mobile and 57.2% on desktop** (`5.24 MB` vs `12.08–12.26 MB`).

---

## 3. Lighthouse v13.7.0 Benchmark (5+5 Runs, Candidate vs. Live)

Measured at `304d023`: Candidate served over local `127.0.0.1` HTTP `Range 206` + `gzip` (TTFB median `3 ms`); Live measured over GitHub Pages CDN (TTFB median `53 ms`). Look at this environmental caveat when comparing FCP/TTFB:

| Metric (Median / Range) | Candidate Mobile | Live Mobile | Candidate Desktop | Live Desktop |
| --- | --- | --- | --- | --- |
| **Performance Score** | **`96`** (`94–98`) | `95` (`93–97`) | **`100`** (`100–100`) | `100` (`99–100`) |
| **FCP (ms)** | **`916`** (`909–1168`) | `1226` (`1149–1355`) | **`313`** (`298–559`) | `329` (`325–352`) |
| **LCP (ms)** | `1586` (`1584–1591`) | `1491` (`1297–1673`) | **`377`** (`371–559`) | `398` (`394–431`) |
| **TBT (ms)** | **`201`** (`133–271`) | `237` (`183–314`) | **`0`** (`0–24`) | `5` (`1–17`) |
| **CLS** | **`0`** (`0–0`) | `0.0044` (`0–0.0044`) | `0.0008` | `0.0008` |
| **Speed Index (ms)** | `2669` (`1945–3116`) | `2378` (`1986–3113`) | **`730`** (`668–897`) | `790` (`709–1131`) |
| **Requests** | `20` | `23` | `20` | `23` |
| **Lighthouse Video Bytes** | `2,556,168 B` | `3,637,746 B` | `3,211,528 B` | `3,598,761 B` |

*(Remediation commit `d698869` kept bundle composition nearly identical: `-21 B` HTML gz, `-5 B` CSS gz, `+120 B` JS gz; all layout/axe/parity gates re-verified cleanly after `d698869`.)*

---

## 4. Build Bundle & Image Budgets (`d698869`)

| Artifact / Budget | Measured Raw Size | Measured `zlib` Gzip (Lv. 6) | Target Budget | Status |
| --- | ---: | ---: | --- | --- |
| `dist/index.html` (prerendered SSR) | `82,961 B` | **`14,265 B`** (`14.27 KB`) | `<= 16 KB` | PASS |
| Entry CSS (`dist/assets/index-CQrPTlq8.css`) | `160,619 B` | **`28,831 B`** (`28.83 KB` · `28.80 KB` in `WORKERS_CI=1`) | `<= 34 KB` | PASS |
| Entry JS (`dist/assets/index-C6UEWdYa.js`) | `488,148 B` | **`152,370 B`** (`152.37 KB` Vite) | `<= 151 KB` target (`< 500 KB` Vite warn) | **+1.37 KB over reference target** (CSS split saved `./jobs.css` & `./info.css`; remaining JS holds localized home catalog copy & modal focus trap without adding dependencies) |
| Responsive Images (`public/assets/minhduc-pub/`) | `38` files (`1,843,859 B` total) | AVIF + WebP derivatives | EXIF stripped (`0` keys) | PASS |
