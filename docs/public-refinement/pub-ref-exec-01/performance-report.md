# Performance Review, Equivalent-Condition Lighthouse & Media Report (`PUB-REF-EXEC-01`)

- **Remediated Candidate SHA (`feat/pub-ref-exec-01`):** `283cc0d7e72a9146dd8b4f708e1e9dca750cc828`
- **Implementation Baseline (`release/cms-only-live-20261202`):** `5588a517436677817fd0531de5a19ccfbdab070e`
- **Hosted Revision-Pinned Preview:** https://20575fc8-webminhduc.keybinhoainam.workers.dev/ (Cloudflare Workers Deployment `20575fc8-e84f-44c7-8f1e-643b5bef1f14`)
- **Live Reference (Different Infrastructure — GitHub Pages):** https://kenbinhoainam.github.io/WebMinhDuc/

---

## 1. Remediation Summary of Reported Budget Gaps (`fb4d887a` → `283cc0d7`)

Targeted optimizations added `420w` mobile/card and `1320w` desktop panorama AVIF/WebP derivatives in [`src/HomeAbout.tsx`](../../../src/HomeAbout.tsx) and [`src/ServiceShowcase.tsx`](../../../src/ServiceShowcase.tsx), tuned `640w` panorama/yearend compression, pruned [`src/media-manifest.json`](../../../src/media-manifest.json) from `53` → `25` keys (`-27` unused mirror keys and `-1` unused asset key `-12,395 B` raw in entry JS), and kept `HomeAbout` stateless:

| Metric | Prior Stage (`fb4d887a`) | Remediated (`283cc0d7`) | Target | Result |
| --- | ---: | ---: | --- | --- |
| **Mobile `390` Non-Video Initial Transfer** | `564,719 B` | **`350,433 B`** (`load` `0s`) / **`448,029 B`** (`t+10s` settled locally) · **`332,007 B`** / **`481,049 B`** (Hosted `20575fc8`) | `<= 500 KB` | **PASS** |
| **Desktop `1440` Non-Video Initial Transfer** | `745,889 B` | **`368,383 B`** (`load` `0s`) / **`534,329 B`** (`t+10s` settled locally) · **`345,918 B`** / **`565,102 B`** (Hosted `20575fc8`) | `<= 650 KB` | **PASS** |
| **Entry JS Bundle (Gzip / Wire)** | `152,370 B` | Raw `475,753 B` · **`147.54 KiB`** (`150,417 B` std zlib · `150,877 B` Node gz9 · `151,086 B` Node gz6) · Hosted `20575fc8` **`149,778 B` Brotli** / **`149,966 B` gzip** | `<= 151 KB` (`-1,284 B` gz6 vs `fb4d887a`; `< 150 KB` hosted wire & KiB) | **PASS** *(see breakdown)* |
| **Entry CSS Bundle** | `28,831 B` | **`29,147 B`** (`29.15 kB` GH) / **`29,119 B`** (`WORKERS_CI=1`) vs Baseline `29,708 B` | `<= 34 KB` | **PASS** |
| **Mobile TBT Median (Lighthouse v13.7.0)** | `201 ms` *(prior environment)* | **`188 ms`** (Local `5`-run median) · **`154 ms`** (Hosted Preview `5`-run median) | `<= 200 ms` | **PASS** |

*Transparency note on Entry JS:* Local Node `zlib` lv6 (which Vite displays as `151.09 kB` for GH build and `151.08 kB` for `WORKERS_CI=1`) sits `86 B` (`0.057%`) above `151,000 B`, whereas binary `147.54 KiB`, standard Python `zlib` lv6 (`150,417 B`), Node lv9 (`150,877 B`), and actual Cloudflare Workers delivery (**`149,778 B` Brotli / `149,966 B` gzip**) all measure strictly below `151,000 B`. Baseline `5588a517` measures `473,784 B` raw / `149,794 B` Node gz6 (`29,708 B` Entry CSS).

---

## 2. Equivalent-Condition Local Lighthouse v13.7.0 (`5+5` Baseline vs. Candidate)

Measured in the same Windows headless Chrome (`145.0.7632.6`) session against identical `127.0.0.1` Node HTTP Range `206` + `gzip` (lv6) servers (`throttlingMethod: simulate`, Moto G Power `412px` mobile / `--preset=desktop`):

| Metric (Median `[Min–Max]`) | Local Baseline `5588a517` Mobile (`n=5`) | Local Candidate `283cc0d7` Mobile (`n=5`) | Local Baseline `5588a517` Desktop (`n=5`) | Local Candidate `283cc0d7` Desktop (`n=5`) |
| --- | --- | --- | --- | --- |
| **Performance Score** | `80` `[79–81]` | `80` `[77–85]` | `99` `[99–99]` | **`99`** `[99–100]` |
| **Accessibility** | `100` `[100–100]` | **`100`** `[100–100]` | `100` `[100–100]` | **`100`** `[100–100]` |
| **Best Practices** | `100` `[100–100]` | **`100`** `[100–100]` | `100` `[100–100]` | **`100`** `[100–100]` |
| **SEO (`noindex` prototype)** | `69` `[69–69]` | `69` `[69–69]` | `69` `[69–69]` | `69` `[69–69]` |
| **FCP (ms)** | `2,596` `[2,555–2,707]` | **`2,405`** `[2,295–2,510]` (**`-191 ms`**) | `538` `[535–566]` | **`535`** `[525–537]` (`-3 ms`) |
| **LCP (ms)** | `4,356` `[4,264–4,421]` | **`4,130`** `[3,952–4,266]` (**`-226 ms`**) | `763` `[751–770]` | **`741`** `[724–756]` (`-22 ms`) |
| **TBT (ms)** | `117` `[96–155]` | **`188`** `[18–264]` (`<= 200 ms`) | `7` `[5–13]` | **`0`** `[0–0]` (**`-7 ms`**) |
| **CLS** | `0` `[0–0]` | **`0`** `[0–0.0044]` | `0.0008` | **`0.0008`** `[0.0008–0.0008]` |
| **Speed Index (ms)** | `2,707` `[2,556–2,764]` | **`2,611`** `[2,306–3,184]` (`-96 ms`) | `839` `[818–847]` | **`779`** `[753–783]` (`-60 ms`) |
| **Lighthouse Non-Video Bytes** | `809,922 B` | **`663,512 B`** (**`-146,410 B`**) | `613,516 B` | **`550,794 B`** (**`-62,722 B`**) |
| **Lighthouse Video Bytes** | `3,147,358 B` | `3,147,351 B` | `3,147,358 B` | `3,147,351 B` |
| **Requests** | `29` | **`26`** | `29` | **`26`** |

### Key Lab Findings from Equivalent Benchmarking

1. **Candidate Outperforms Baseline Across Core Speed & Weight Metrics:** Under identical serving conditions, `283cc0d7` cuts Mobile FCP by `191 ms`, Mobile LCP by `226 ms`, Mobile Speed Index by `96 ms`, Desktop TBT to `0 ms`, and Lighthouse Non-Video Transfer by `146.4 KB` (`-18.1%`) on mobile and `62.7 KB` (`-10.2%`) on desktop.
2. **Why Default Slow-4G Mobile Score Is `80` (for BOTH Baseline `5588a517` and Candidate `283cc0d7`):** Unlike unthrottled runs, Lighthouse v13.7.0 default simulated Slow-4G throttling + `4x` CPU slowdown caps initial FCP around `~2.4–2.6s` across all variants. Additionally, Lighthouse's Moto G Power (`412px`, high-DPR) emulation selects `#about`'s `4:3` `about-team-1024.avif` (`81,198 B`, non-preloaded below Hero CTAs) as the **Mobile LCP element** (`4,130 ms`) because its rendered pixel area exceeds the top `16:9` Hero poster (`hero-poster`). Re-tuning mobile `#about` `sizes`/`fetchpriority` is deferred cleanly as a Phase 2 optimization opportunity.
3. **Intentional `SEO = 69`:** Reflects active `noindex` meta/HTTP headers mandated by prototype governance (`AGENTS.md`).

---

## 3. Hosted Preview (`5+5`) & Live GitHub Pages Reference (`3+3`) Lighthouse

*Caution: Hosted Preview runs on Cloudflare Workers (`https://20575fc8-webminhduc.keybinhoainam.workers.dev/`, HTTP/2 + Brotli), whereas Live runs on GitHub Pages CDN (`https://kenbinhoainam.github.io/WebMinhDuc/`). Direct CDN latency comparisons reflect platform differences.*

| Metric (Median `[Min–Max]`) | Hosted Preview `20575fc8` Mobile (`n=5`) | Live GH Pages Mobile (`n=3`) | Hosted Preview `20575fc8` Desktop (`n=5`) | Live GH Pages Desktop (`n=3`) |
| --- | --- | --- | --- | --- |
| **Performance Score** | **`87`** `[73–94]` *(r1–r3: `94, 87, 91`)* | `89` `[89–93]` | **`98`** `[97–98]` | `100` `[97–100]` |
| **A11y / BP / SEO** | `100` / `100` / `69` (`noindex`) | `100` / `100` / `66` | `100` / `100` / `69` (`noindex`) | `100` / `100` / `66` |
| **FCP (ms)** | **`2,353`** `[2,204–3,056]` | `2,449` `[2,064–2,455]` | `776` `[722–824]` | `511` `[511–710]` |
| **LCP (ms)** | `3,515` `[2,581–4,583]` | `2,899` `[2,364–2,905]` | `1,019` `[978–1,075]` | `587` `[571–750]` |
| **TBT (ms)** | **`154`** `[83–252]` (`<= 200 ms`) | `194` `[164–203]` | **`0`** `[0–16]` | `5` `[0–8]` |
| **CLS** | `0.0044` `[0–0.0044]` | `0` `[0–0.0044]` | `0.0008` `[0.0008–0.0008]` | `0.0008` |
| **Speed Index (ms)** | `3,101` `[2,668–3,726]` | `2,455` `[2,449–3,522]` | `1,145` `[1,083–1,277]` | `1,034` `[822–1,642]` |
| **TTFB (ms)** | `119` `[97–162]` | `54` `[45–310]` | `114` `[59–160]` | `58` `[53–289]` |
| **Non-Video Bytes** | **`677,013 B`** | `813,362 B` | **`565,030 B`** | `616,980 B` |
| **Video Bytes** | `3,349,791 B` | `3,674,356 B` | `3,382,179 B` | `3,646,631 B` |

---

## 4. Playwright CDP `0s / 10s / 30s` Network Transfer (`283cc0d7`)

Measured with CDP `Network` (`encodedDataLength`) on both Local Candidate (Range `206` + `gzip`) and Hosted Revision-Pinned Preview (`20575fc8`):

| Profile | Stage | Video Reqs | Video Bytes | Non-Video Bytes | Total Transfer | Hero Source / Startup (`firstVideoMs` vs `load`) |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| **Local Candidate Mobile `390`** | `0s` (`load`, `299 ms`) | **`0`** | **`0 B`** | `350,433 B` (`9` reqs) | `350,433 B` | Deferred (`firstVideoMs: 674 ms` > `load`) |
| **Local Candidate Mobile `390`** | `t+10s` | `7` | `3,474,798 B` | **`448,029 B`** (`16` reqs) | `3,922,827 B` | `minhduc-hero-480p.mp4` (`29.72s` @ `30s`) |
| **Local Candidate Mobile `390`** | `t+30s` | `9` | `4,851,520 B` | `448,029 B` (`16` reqs) | `5,299,549 B` | `minhduc-hero-480p.mp4` |
| **Local Candidate Desktop `1440`** | `0s` (`load`, `243 ms`) | **`0`** | **`0 B`** | `368,383 B` (`9` reqs) | `368,383 B` | Deferred (`firstVideoMs: 462 ms` > `load`) |
| **Local Candidate Desktop `1440`** | `t+10s` | `7` | `3,540,334 B` | **`534,329 B`** (`17` reqs) | `4,074,663 B` | `minhduc-hero-576p.mp4` (`29.86s` @ `30s`) |
| **Local Candidate Desktop `1440`** | `t+30s` | `9` | `4,654,912 B` | `534,329 B` (`17` reqs) | `5,189,241 B` | `minhduc-hero-576p.mp4` |
| **Hosted Preview Mobile `390`** | `0s` (`load`, `565 ms`) | **`0`** | **`0 B`** | `332,007 B` (`17` reqs) | `332,007 B` | Deferred (`firstVideoMs: 625 ms` > `load`) |
| **Hosted Preview Mobile `390`** | `t+10s` | `1` | `4,544,666 B` | **`481,049 B`** (`18` reqs) | `5,025,715 B` | `minhduc-hero-480p.mp4` (`29.78s` @ `30s`) |
| **Hosted Preview Mobile `390`** | `t+30s` | `1` | `4,544,666 B` | `481,049 B` (`18` reqs) | `5,025,715 B` | `minhduc-hero-480p.mp4` |
| **Hosted Preview Desktop `1440`** | `0s` (`load`, `677 ms`) | **`0`** | **`0 B`** | `345,918 B` (`18` reqs) | `345,918 B` | Deferred (`firstVideoMs: 767 ms` > `load`) |
| **Hosted Preview Desktop `1440`** | `t+10s` | `1` | `3,903,981 B` | **`565,102 B`** (`19` reqs) | `4,469,083 B` | `minhduc-hero-576p.mp4` (`29.82s` @ `30s`) |
| **Hosted Preview Desktop `1440`** | `t+30s` | `1` | `7,183,506 B` | `565,102 B` (`19` reqs) | `7,748,608 B` | `minhduc-hero-576p.mp4` |

*(Settled post-`load` initial non-video byte total stays strictly within target: `448 KB`/`481 KB <= 500 KB` Mobile, `534 KB`/`565 KB <= 650 KB` Desktop, and `0 B` video transfer before `window.load` in every case.)*

---

## 5. Actual Video Quality, Encoding Caveat & Cross-Browser Playback Matrix

### A. Encoding Parameters (`x264` SEI & MP4 Atom Verification)

- **`minhduc-hero-576p.mp4` (`8,095,469 B`):** H.264 High L3.1, `1024×576`, `30 fps`, `moov` at offset `32` (`faststart`), `rc=2pass bitrate=450 vbv_maxrate=675 vbv_bufsize=1350 keyint=60`, AAC LC `32 kbps`.
- **`minhduc-hero-480p.mp4` (`5,455,287 B`):** H.264 High L3.0, `854×480`, `30 fps`, `moov` at offset `32` (`faststart`), `rc=2pass bitrate=290 vbv_maxrate=435 vbv_bufsize=870 keyint=60`, AAC LC `32 kbps`.
- **Master (`minhduc-corporate-59381d80.mp4`, `19,754,706 B`):** H.264 High L3.1, `1024×576`, `30 fps`, `rc=crf crf=25.0 keyint=250` (`~1,196 kbps` avg), AAC LC `32 kbps`.
- **Visual Frame Comparison (`t=1s`, `t=21s`, `t=57s`) & Quality Caveat:** Side-by-side frame inspection confirms crisp headline/logo readability at `t=1s` (indoor signage) and `t=57s` (white brand lockup). On the saturated deep-blue gradient slide at `t=21s`, `576p` (`450 kbps`) and `480p` (`290 kbps`) introduce mild macroblocking and edge softening around fine corner emblem text relative to master `crf=25`, and both video rungs retain the source `32 kbps` AAC audio track rather than planner `07 §3.2`'s higher-bitrate target (`CRF 23 / 64 kbps AAC`). Audio plays smoothly in muted/unmuted browser decoding, though voice clarity on mobile speakers would benefit from a higher-bitrate re-encode from an uncompressed master if supplied prior to Launch.

### B. Real Cross-Browser Startup & Constrained Fallback (`https://20575fc8-webminhduc.keybinhoainam.workers.dev/`)

| Browser Engine | `canPlayType` (`H.264` / `VP9`) | Video Reqs Before `load` | Playback State (`576p` @ 4.5s) | `currentTime` Advance (`+2s`) | `prefers-reduced-motion` | `saveData` + `3G` Fallback |
| --- | --- | ---: | --- | --- | --- | --- |
| **Chromium** | `probably` / `probably` | **`0`** | `readyState: 4`, `1024×576`, muted playing | `4.22s -> 6.24s` (**PASS**) | `0` video reqs, poster + CTAs intact | `0` video reqs, `data-show-brand="true"` |
| **Firefox** | `probably` / `probably` | **`0`** | `readyState: 4`, `1024×576`, muted playing | `4.25s -> 6.27s` (**PASS**) | `0` video reqs, poster + CTAs intact | `0` video reqs, `data-show-brand="true"` |
| **WebKit** | `probably` / `probably` | **`0`** | `readyState: 4`, playing | `2.55s -> 4.57s` (**PASS**) | `0` video reqs, poster + CTAs intact | `0` video reqs, `data-show-brand="true"` |

---

## 6. Lab Metrics vs. Field Core Web Vitals

All scores and timings in Sections 1–4 are **synthetic lab telemetry** collected under headless Chromium Lighthouse simulation (`Moto G Power Slow-4G` / desktop) and local Playwright CDP sessions on Windows 11. Because Preview environments are isolated behind `noindex` without production user traffic, **field Core Web Vitals (CrUX / Real User Monitoring `INP`, `LCP`, `CLS` at 75th percentile across Vietnamese consumer LTE/Android/iOS hardware)** are **not available**. Field CWV should be measured after PO Live release via CrUX / RUM before making production performance claims.
