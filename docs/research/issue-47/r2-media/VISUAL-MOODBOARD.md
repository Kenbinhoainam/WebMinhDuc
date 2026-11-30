# MinhDucWeb Task R2 (Issue #47) — Flagship Visual Moodboard & Corporate Photography Direction

- **Phase:** Phase 4 — Art Direction, Visual System & Production Shoot Brief (R2-C)
- **Date (UTC):** `2026-11-30`
- **Brand Subject:** **Công ty TNHH Nhân lực Minh Đức Vina** — Industrial Workforce & FDI HR Solutions in Northern Vietnam (Bắc Ninh · Hải Phòng · Quảng Ninh)
- **Governance & Privacy Gate:** **PUBLIC-SAFE DELIVERABLE.** Grounded in `src/brand-colors.css`, `src/brand-type.css`, PO decisions (`v14`–`v24`), and direct visual inspection of audited Drive & repository assets. Zero raw Drive/Sheets URLs, zero Drive IDs, zero personal PII, zero unverified names.

---

## 1. Brand Visual DNA

### 1.1 Official Brand Emblem & Logo Usage Rules
Derived from official master **`MD-BRAND-0001`** (`1182×1182` square JPEG, byte-identical to repo `minh-duc-logo.jpg`) and its pixel-extracted transparent derivative **`REPO-BRAND-LOGO-TRANS`** (`minh-duc-logo-transparent.webp`):

- **Anatomy:** Circular emblem split between **Minh Đức Red** (`#BD1E2D`, upper arc & inner `d` dot) and **Minh Đức Blue** (`#1B489D`, lower body) with negative-space white `md` monogram; paired with bold serif **`MINH ĐỨC`** wordmark in `#1B489D` and clean neutral-slate tagline **`Nhân lực là tài sản`**.
- **Header & Hero End-Screen Rules (PO Decision v16):**
  - **Zero glow halo or drop-shadow** behind the transparent logo (`hero-finish-logo`).
  - Place transparent lockup directly on pure white (`#FFFFFF`), luminous ice-blue (`#EAF4FF` / `#F2F7FC`), or high-contrast bright architectural atrium wash (`flagship-atrium.webp` + translucent `#f3f8fd` scrim).
  - On dark navy surfaces (`#12263F` footer or dark photo masthead overlays), ensure crisp contrast via approved white-pill badge or future white-reversed vector lockup; never place dark-blue wordmark text directly over dark imagery.
  - Maintain **≥ 15% clear space** (minimum equal to the circular emblem radius) on all four sides.
  - **Master Asset Upgrade:** Produce a clean **vector SVG** (plus `2×` `768×548` lossless transparent PNG/WebP master) traced precisely from `MD-BRAND-0001` so the logo renders razor-sharp on 2×/3× Retina screens and print capability profiles (`/about-us#profile`).

### 1.2 Brand Color System (`src/brand-colors.css`)
Photography curation and post-processing MUST harmonize with Minh Đức Vina's exact UI tokens:

| Role | Token | Hex | Visual Photography Pairing Rule |
|---|---|---|---|
| **Primary Brand Blue** | `--md-blue` | `#1B489D` | Echoed naturally by the blue HQ storefront sign (`MD-IMG-0023`, `0035`), blue polo collars (`MD-IMG-0040`, `0128`), and architectural canopy (`industrial-campus`, `learning-space`). |
| **Brand Accent Red** | `--md-red` | `#BD1E2D` | Echoed subtly by Vietnamese flags (`0023`, `0035`), red polo trim, festive Ao Dai (`0170`, `0173`), and Minh Đức red Tet gift bags (`0116`). Keep natural — never oversaturate reds into neon crimson. |
| **Deep Corporate Navy** | `--md-surface-dark` / `--md-ink-strong` | `#12263F` / `#132A43` | Used for dark bottom scrims on photo mastheads (`rgba(8,26,47,0.91)` → transparent) and hero letterbox frame (`#101D34`). |
| **Airy Brand Surface** | `--md-surface-blue` / `--md-surface-soft` | `#EAF4FF` / `#F6FAFF` | Light canvas behind cards, Hero End-Screen, and split mastheads — demands bright, clean, well-exposed daylight/studio photography (never dark, muddy, or neon-club photos!). |
| **Body Ink & Muted Slate** | `--md-ink` / `--md-muted` | `#183653` / `#486178` | Crisp captions & body hierarchy beside high-clarity photographs. |

### 1.3 Multilingual Typography Pairing (`src/brand-type.css`)
- **Display & Headings:** `Inter` (variable WOFF2 with full Vietnamese diacritic coverage `U+1EA0–1EF9`), tight editorial tracking (`-0.025em` to `-0.035em`).
- **Body & Captions:** `Roboto` (variable WOFF2), clean utilitarian legibility for B2B tables, job cards, and photo captions.
- **5-Locale CJK Readiness (`vi`, `en`, `zh-Hans`, `ko`, `ja`):** Automatic CJK stacks (`Noto Sans SC / KR / JP`, `PingFang`, `Malgun Gothic`, `Hiragino`). Because CJK and English headlines vary ±35% in line length over photo mastheads, **every masthead photo MUST preserve a generous uncluttered lower-third scrim zone (bottom 30%)** so headlines never collide with human faces or signage in any of the 5 languages.

---

## 2. Anti-AI-Stock Visual Philosophy: *"Authentic Northern Vietnam Industrial Manpower & Human-First Care"*

Minh Đức Vina serves two high-trust audiences simultaneously:
1. **FDI Manufacturing & HR Directors** (Vietnamese, Korean, Japanese, Chinese, Taiwanese enterprises across Bắc Ninh, Hải Phòng, Quảng Ninh) evaluating **operational scale, legal credibility, and reliability**.
2. **Northern Vietnam Industrial Workers & Vocational Students** evaluating **transparency, warmth, and real human support** before trusting a recruiter with their livelihood.

Generic stock photography (e.g., Western boardrooms, Malaysian iced-matcha cafe meetings like retired `editorial/business-team.webp`, or lens-flared empty microphones like retired `editorial/admissions-seminar.webp`) **destroys trust with both audiences instantly**.

### Four Curatorial Pillars
1. **Real Uniforms, Real Storefronts, Real Scale First:** Lead high-intent pages (`/`, `/about-us`, `/contact`, `/jobs`) with unmistakable real Minh Đức Vina branding — white blue/red-trimmed company polos, the crisp blue Bắc Ninh headquarters sign (`MD-IMG-0023`, `0035`), and genuine ~35-person team scale (`MD-IMG-0170`, `0173`).
2. **Human-First Industrial Warmth:** Industrial manpower does not have to look cold or mechanical. `MD-IMG-0040` (coordinators wearing clip-on mics and holding dossiers smiling alongside factory workers wearing ID lanyards in front of a clean loading bay) and `MD-IMG-0116` (handing Minh Đức red Tet gift bags to workers) prove care in action.
3. **Honest Separation of Real Photos vs. Conceptual Architecture (PO v16):** Where real Drive imagery genuinely does not exist yet (`Hero End-Screen`, `Industrial Campus`, `Learning Space`), use clean, restrained blue/white architectural renders (`flagship-atrium`, `industrial-campus`, `learning-space`) **with explicit non-real conceptual labels** — NEVER disguise AI illustrations as real Minh Đức buildings or factories, and NEVER generate fake AI portraits of Vietnamese workers or executives!
4. **Zero Informal Noise on B2B Surfaces:** Real does NOT mean messy. Eliminate ceiling AC vents, plastic water bottles on banquet floors, cigarette packs, dark KTV club rooms, casual phone breaks, and waving cash banknotes from formal B2B surfaces.

---

## 3. Lighting, Color Grading & Compositional Consistency System

Our audited flagship pool spans **four distinct lighting/camera environments**. Without subtle harmonization during R2-D derivative export, mixing warm gala flash beside cool overcast factory bays and blue AI renders looks disjointed. Apply this unified Art Director finishing recipe at derivative generation time:

| Visual Source Family | Representative Assets | Native Optical Profile | Harmonization & Crop Recipe (for Web Masters) |
|---|---|---|---|
| **A. 40MP Studio-Flash Gala Portraits** (`Fujifilm X-T5`) | `MD-IMG-0170`, `MD-IMG-0173`, `MD-IMG-0166`, `MD-IMG-0169`, `MD-IMG-0195` | Warm tungsten-amber hall ceiling (`~3800K`), crisp direct flash on subjects, generous 40MP resolution | 1. **Crop upper brown ceiling & white AC cassettes** (`y: 0–26%`) and floor/corner banquet clutter (`y: 92–100%`).<br>2. **Cool white balance subtly (`-150K` to `-250K`)** and neutralize yellow cast on white shirts so skin tones stay warm while whites match `#FFFFFF` UI cards.<br>3. Gentle micro-contrast (`+5%`) so `MINH ĐỨC VINA` stage banner reads crisply. |
| **B. Golden-Hour Backlit HQ Exterior** (`Galaxy S23 Ultra`) | `MD-IMG-0023`, `MD-IMG-0035` | Warm late-afternoon backlight sky, deep rich `#1B489D` blue HQ sign, shaded foreground faces | 1. **Trim distractions:** right 10% fairy-light tree trunk (`0023`) or right 12% gate bystander (`0035`).<br>2. **Lift shadows subtly (`+0.20` to `+0.30 EV`)** on faces & white uniforms while protecting warm sky highlights (`-10%`).<br>3. Preserve true `#1B489D` sign blue — do not shift toward cyan or violet. |
| **C. Neutral Daylight Industrial & Office Candid** (`Galaxy S23 Ultra` / `pocket tiến 2`) | `MD-IMG-0040`, `MD-IMG-0116`, `MD-IMG-0128`, `MD-IMG-0158`, `MD-IMG-0056`, `MD-IMG-0120` | Flat overcast outdoor daylight (`5500K–6000K`) or bright indoor fluorescent office light | 1. **Edge hygiene crops:** remove bottom 10% bakery box (`0128`), bottom-left beverage cans (`0158` after 200MP→2400w downscale), far-left bystander + far-right red board (`0116`), far-right pillar sign blur (`0003`).<br>2. **Add crisp clarity (`+6%` contrast, `+4%` saturation on blues)** so flat overcast grays feel intentional and editorial rather than dull. |
| **D. Conceptual Architectural Renders & Video Stills** | `flagship-atrium`, `industrial-campus`, `learning-space`, `meeting-10s`, `working-60s`, `worker-gatherings` | Luminous cool-daylight blue/white (`6200K`) renders; soft `576p` video stills | 1. Keep conceptual renders strictly crisp & bright — never apply heavy dark vignettes.<br>2. For `576p` video stills (`meeting-10s`, `working-60s`), apply gentle edge-preserving mild sharpening only and **never upscale beyond `1024px` container width** (replace with 24MP+ stills after Production Shoot / R3 master pull). |

### Universal Compositional & Framing Rules
- **Photo Mastheads (`.md-photo-stage`):** Always position human faces and corporate signage inside the **upper 62% of the frame** (`object-position` `y: 30%–45%`) so the bottom dark gradient (`rgba(8,26,47,0.91)`) guarantees ≥ 7:1 WCAG AAA text contrast for white H1 titles across all 5 languages without covering eyes or logos.
- **Uniform Multi-Card Grids:** Enforce matching aspect ratios across sibling cards (e.g., `3:2` across all 4 `/about-us#activities` cards and both `/events/:slug` gallery cards; `1.03:1` across all 5 Service cards; `4:5` across all 4 Leadership cards). Never mix uncropped `2.14:1` panoramas beside `4:3` frames in the same visual row.
- **Face-Safe Headroom:** Maintain **≥ 10% headroom** above the tallest person's crown in portrait (`4:5`, `3:4`) and circular (`1:1`) crops; never slice foreheads or chins at responsive breakpoint transitions.

---

## 4. Visual Do's & Don'ts Checklist (Grounded in Real Audited Assets)

### DO — Visual Benchmarks to Emulate
- **DO use poised, high-resolution, zero-clutter corporate group portraits** → **`MD-IMG-0170`** (`5.00`) & **`MD-IMG-0173`** (`5.00`): razor-sharp 40MP focus, cohesive smiles, clear `MINH ĐỨC VINA` branding, clean crop headroom.
- **DO showcase unclipped company signage + uniformed staff in bright natural light** → **`MD-IMG-0023`** (`4.90`) & **`MD-IMG-0035`** (`4.80`): unmistakable legal entity proof (`CÔNG TY TNHH NHÂN LỰC MINH ĐỨC VINA`, Bắc Ninh) with friendly, welcoming posture.
- **DO pair Minh Đức coordinators directly with real factory workers in clean industrial settings** → **`MD-IMG-0040`** (`4.48`): clip-on mics, dossier, factory lanyards, modern loading bay, zero third-party brand conflicts.
- **DO apply surgical edge crops before publishing good editorial scenes** → **`MD-IMG-0128`** (crop bottom bakery box), **`MD-IMG-0116`** (crop left bystander & right board), **`MD-IMG-0158`** (downscale 200MP + crop bottom-left cans), **`MD-IMG-0120`** (clean rear-angle privacy-safe briefing).
- **DO strip 100% of EXIF/GPS metadata** on every single web derivative before committing to `public/` or CDN.

### DON'T — Verified Anti-Patterns Strictly Prohibited
- **DON'T use generic stock photography unrelated to Minh Đức Vina** → Retired `editorial/business-team.webp` (SE-Asian cafe iced-matcha stock), `editorial/admissions-seminar.webp` (cliché empty microphone stock), and orphaned `hero-poster.jpg` (unrelated traffic intersection drone shot).
- **DON'T use legacy HR2B mirror assets** → All 143 files in `public/mirror/` & `public/optimized/mirror/` (27 manifest entries) MUST be deleted permanently.
- **DON'T settle for blurry, obstructed, or low-resolution video grabs on Hero/Leadership slots** → Current `minhduc-poster-1s.webp` (576p frame with blurry green plant leaf cutting across left third, fluorescent ceiling reflection slicing the wall logo, and light switch) and current `REPO-LEADER-01` / `REPO-LEADER-03` (baked hexagon mask!) / `REPO-LEADER-04` (blurry casual jacket).
- **DON'T pick unverified burst frames with mid-motion distractions** → Current `minhduc-r2/yearend-celebration.webp` (central man looking at wristwatch, adjacent colleague covering face) or `minhduc-v18/contact-team.webp` (`MD-IMG-0043`: clipped branch fascia digits, central subject staring up at sky, plastic bucket).
- **DON'T publish casual off-duty or cluttered snapshots on B2B pages** → Current `minhduc-v18/field-team.webp` (`MD-IMG-0051`: staff staring down at smartphones beside a blue 20L water jug) and `minhduc-r2/community-meeting.webp` (`MD-IMG-0005`: dim bamboo village hall with zero Minh Đức branding).
- **DON'T publish unredacted personal PII or uncleared third-party logos** → Current unredacted `recruitment-event.webp` (`MD-IMG-0122`: legible personal recruiter phone numbers & name on standee footers + partner logo grid on screen), `birthday-gifts.webp` (`MD-IMG-0143`: prominent `yody` bags), `yearend-gifts.webp` (`MD-IMG-0175`: prominent `TCL Google TV` box).
- **DON'T EVER publish brand-safety or minor-privacy hard rejects** → `MD-IMG-0197..0200` (`Ảnh chơi game` inappropriate card text), `MD-IMG-0052..0053` (`CCN 30.7` cigarette pack & lighter), `MD-IMG-0149..0156` & `0161..0163` (dark neon KTV rooms), `MD-IMG-0121` (Timemark watermark stamp), `MD-IMG-0097..0110` (highway windshield transit), and `MD-IMG-0001..0002`, `0111..0115`, `0193` (unconsented minors).
- **DON'T place cash-waving bonus photos on B2B FDI pages** → `MD-IMG-0068..0096` (`nhận thưởng md 5.9`): waving fanned VND banknotes reads informal to foreign manufacturing executives; restrict strictly to internal careers culture if used at all.

---

## 5. Targeted Corporate Photoshoot & R3 Video-Still Extraction Brief (Production Gap Closure)

R2-B's 12-category audit revealed **4 critical photographic gaps** (`0` clean non-restricted still photos) that cannot be solved by cropping the existing 201 Drive photos. Closing these 4 gaps takes **1–2 focused shoot days** plus a **zero-cost Task R3 4K video-still extraction sprint**:

### 5.1 Immediate Zero-Cost Bridge: Coordinate with Task R3 (535 Drive Videos)
Before booking external locations, **Task R3 (Video Audit)** should evaluate clean, non-watermarked high-resolution (`1080p` / `4K`) video frames from existing Drive video archives:
- **`trường lào cai quảng ninh` (32 videos, 0 still photos):** Priority #1 target to extract clean, consented frames of vocational/college school counseling and student orientation to replace conceptual `learning-space.webp` on `/education` & `/services/college-admissions`!
- **`Dữ liệu 4.11 Jeil Tech`, `luxshare 6.7`, `Vân Trung` videos:** Inspect for clean industrial park streetscapes, worker bus pick-up/onboarding, and Minh Đức coordinators assisting candidates WITHOUT unauthorized factory interior trade secrets or third-party signage violations.
- **Hero Corporate Film Master (if >576p exists in Drive):** Check whether a native `1080p`/`4K` unwatermarked master of the 132.13s company film exists to extract a sharper opening poster and office/hall stills.

### 5.2 Four Targeted Production Photoshoot Briefs (Pre-Launch Gate)

| Priority | Gap Brief | Target Routes | Exact Shot List & Creative Direction | Technical & Legal Spec |
|---|---|---|---|---|
| **Shoot 1 (P1 — Launch Blocker)** | **Unified Executive & Branch Leadership Portraits** | `/about-us#leadership` (4 slots) | 1. Individual `4:5` head-and-shoulders portraits of all 4 PO-confirmed leaders (HQ Bắc Ninh, CN Bắc Ninh, CN Hải Phòng, CN Quảng Ninh).<br>2. **Unified styling:** Navy/charcoal business suit + crisp white shirt (or formal executive blazer); identical soft light-gray-blue studio backdrop (`#EDF3FA`) with soft key light (`5500K`) + subtle rim light; relaxed confident eye contact, subtle smile.<br>3. Optional 1× wide `16:9` horizontal executive team portrait (`4` leaders together in bright office) for `/about-us#profile`. | ≥ `24MP` (`4000×5000` vertical master), RAW + sRGB JPEG, zero GPS, signed individual portrait release + move out of restricted `ảnh thẻ nhân viên` folder. |
| **Shoot 2 (P1 — Core B2B Differentiation)** | **Real Factory Operations, EHS & Worker Onboarding** | `/services`, `/services/labor-leasing`, `/services/labor-supply`, `/jobs` | 1. Clean modern assembly/packaging line or warehouse (with client factory written permission & zero confidential IP/screens visible; blur or frame out client trademarks).<br>2. Uniformed Minh Đức coordinator welcoming new workers with safety helmets/vests & onboarding checklist outside clean factory entrance.<br>3. Worker shuttle bus boarding or tidy worker dormitory/welfare orientation moment (proving human-first care!). | Wide `16:9` + `3:2` masters (`>= 4000px` wide), crisp daylight/balanced LED (`5500K`), signed client facility clearance + worker media release forms. |
| **Shoot 3 (P1 — B2B Office & HR Consulting)** | **Office Consultation, Headhunt & Workflow Software** | `/services/recruitment`, `/services/hr-consulting`, `/about-us#history`, `/partners` | 1. Clean uncluttered Minh Đức meeting room: 2 uniformed specialists reviewing a structured recruitment plan/laptop dashboard with a B2B client manager (over-the-shoulder & medium-wide angles).<br>2. Authentic B2B partnership handshake / MOU folder exchange in front of Minh Đức logo wall (no plastic water bottles, no fluorescent glare, no potted plant blocking frame!).<br>3. Clean headshot/medium shot of recruiters conducting a structured skilled-technician interview. | `16:9` & `3:2` (`>= 4000px`), soft diffused window/LED lighting, zero confidential client data/PII visible on laptop screens or whiteboards. |
| **Shoot 4 (P2 — Education Pillar)** | **Vocational / College Admissions & Student Counseling** | `/education`, `/services/college-admissions` | 1. Uniformed Minh Đức advisor guiding young adult students/factory workers through college curriculum brochures in a bright sunlit counseling room.<br>2. Consented partner college classroom or technical practice lab (electrical/mechanical/IT lab) matching Northern Vietnam vocational programs. | `16:9` & `4:5`, bright neutral daylight (`5500K`), signed student/adult releases (ensure zero unconsented minors under 18!). |
