# Issue #63 Privacy & Asset Hygiene Verification Report (Sanitized)

**Date:** 2026-12-05  
**Tracker:** Issue #63 (Follow-up `#63#issuecomment-7433948476`)  
**Policy Rule Preserved:** This report separates **PO Approval Status** (do not re-request prior approvals) from **Actual Code/Artifact Execution & Verification Status**. No restricted personal data, private URLs, or raw Drive IDs are printed in public outputs.

> **STATUS: ISSUE #63 REMAINS OPEN** — Approvals are recorded, but legacy repository cleanup and Drive-owner sharing revocation remain incomplete / unverified outside the scope of this frontend feature PR.

---

## 1. PO-Approved Decisions (Preserved Without Re-Approval)

Per Issue #47 (`#issuecomment-7312019334`, `#issuecomment-7312048056`) and Issue #63:
- **`PO-R2-01`:** Revoke public `"Anyone with link"` sharing permissions on private company Drive media folders/files.
- **`PO-R2-02`:** Remove raw private Google Drive / Google Sheets URLs and raw file IDs from public repository documents and scripts.
- **`PO-R2-03`:** Purge legacy mirrored third-party reference assets (`www.hr2b.com`).
- **`PO-MEDIA-01`:** Do not ship legacy third-party mirror imagery into production bundles.
- **`PO-MEDIA-02`:** Strip EXIF metadata and keep pending/unconsented human portraits out of public Git & Preview artifacts.

---

## 2. Actual Execution & Verification Status (Observed in Current Workspace & Build)

| Remediation Item | Approval Status | Current Execution Status | Verified Technical Findings (Sanitized) | Required Remediation Action & Owner |
|---|---|---|---|---|
| **`PO-R2-01` (Drive Sharing Revocation)** | Approved | **`NOT_VERIFIED` (`BLOCKED_ADMIN_ACCESS`)** | Read-only Drive permission inspection via operator account returned HTTP `403 insufficientFilePermissions` on both private Drive items because ownership belongs to separate company media/document accounts. Cannot verify `"anyoneWithLink"` removal from this workspace. | **Drive Owner / Google Workspace Admin Action Required:** Check sharing ACLs on private photo folder and capability PDF under owning accounts and restrict to authorized internal emails only. Do not mutate Drive permissions from agent tooling. |
| **`PO-R2-02` (Private Drive/Sheet Links in Public Repo)** | Approved | **INCOMPLETE in Current Tree** | Sanitized repo scan detected residual private Drive/Sheets links and file IDs in **legacy documentation and build scripts** (`docs/flagship/`: 8 files including 244 rows in `v16-photo-audit.csv`, plus inventory JSONs/MDs; `scripts/`: 2 files `media-inventory.py` & `prepare-minhduc-v16-media.mjs`). **Zero** private Drive URLs or IDs exist inside `src/`, `public/`, or compiled `dist/` HTML/JS runtime. | **Dedicated Sanitized Cleanup PR Needed:** Purge/redact Drive links and raw file IDs from `docs/flagship/` and legacy `scripts/` (explicitly scoped separately; no Git history rewrite per PO directive `#63`). |
| **`PO-R2-03` & `PO-MEDIA-01` (Legacy HR2B Reference Mirror)** | Approved | **INCOMPLETE in Current `public/` & `dist/`** | Legacy mirror directories still reside inside `public/` and are copied into `dist/` during build: `public/mirror/www.hr2b.com/` (**66 files, 18,408,816 B / ~18.4 MB**) and `public/optimized/mirror/www.hr2b.com/` (**76 files, 6,649,052 B / ~6.65 MB**). Legacy helper exports also remain in `src/pages/info/data.ts` (lines 2–13) and `src/shared.tsx` (line 6), though inactive in the flagship homepage. | **Dedicated Asset Purge PR Needed:** Remove legacy mirror assets (`~25.05 MB` total across `public/mirror/` and `public/optimized/mirror/`) and clean dormant `data.ts` / `shared.tsx` upload constants once regression scripts referencing paths are updated. |
| **Leadership & Personnel Portraits (`minhduc-r2/leader-*.webp`)** | Prior candidate state | **ACTIVE ON `/about-us#leadership`** | 4 executive portraits (`leader-ha-ngoc-trung.webp`, `leader-duong-thi-luyen.webp`, `leader-do-thi-thu.webp`, `leader-hoang-van-truong.webp`) are live on `/about-us#leadership`. Check consistency with Issue `#47` `DEC-CMI-01` (3-leader sheet scope) and formal portrait consent archival. | PO / Compliance check: confirm explicit portrait consent and alignment with `DEC-CMI-01` for `/about-us#leadership`. |
| **Private Capability PDF PII (Pages 4–5, 7, 13)** | Not approved for public release | **COMPLIANT (KEPT PRIVATE)** | Private 13-page PDF containing founder CCCD/ID numbers, DOBs, addresses, statutory bank deposit details, and 16 staff portraits is **NOT** in Git, `public/`, or `dist/`. | Keep strictly out of public repo; use `/about-us#profile` structured web page. |
| **New Candidate Photography (`MDV-PH-05`, `MDV-PH-06`, etc.)** | `BLK-CONSENT-01 = PENDING` | **COMPLIANT (KEPT PRIVATE)** | Zero new Drive photographs or derivatives exist in Git or `dist/`. Visual comparison was prepared strictly in the private operator session. | Hold out of repo until written PO consent (`BLK-CONSENT-01`) is granted. |
| **Metadata Hygiene & Partner Logos Added in `PUB-FINAL`** | `PO-MEDIA-02` | **VERIFIED COMPLIANT** | All newly added partner WebPs (`goertek`, `jinko-solar`, `tonly`, `bumjin`, `gelex`, `ducar`) and responsive hero/about WebP+AVIF variants verified `EXIF = 0`; all SVGs verified clean XML with zero external URLs or scripts. Unapproved legacy marks (`SAMSUNG`, `TACU`, `glovitech.webp` mismatch) removed from UI surfaces. | Maintain `EXIF = 0` check on all future image additions. |

---

## 3. `DEC-08` — CMS V5.1 Demo Sync Preflight Awareness

Per PO decision `DEC-08` (Issue `#63#issuecomment-7434442507`), this audit explicitly records security and hygiene guardrails for the upcoming official CMS V5.1 synchronization (`CMS-SYNC-01`):
- **Preserve Existing Approvals:** `PO-R2-01`..`PO-R2-03` and `PO-MEDIA-01`..`PO-MEDIA-02` stay approved without re-asking PO.
- **Public Demo / Static Host Boundary:** `/admin-demo` remains a prototype client-side demo using `localStorage` and synthetic demo fixtures only. Do not store real worker CCCD/ID numbers, bank details, unconsented personal phone numbers, or real production credentials in browser storage, bundles, or CI artifacts.
- **UI & Dependency Provenance:** Only allowlist MIT/permissive dependencies reviewed during CMS V5.1 gate checks; preserve headerless isolated `/admin-demo` layout (`Roboto` font + CSS chunk isolation) so public homepage LCP receives zero CMS JS/CSS payload.
- **Noindex Is Not Access Control:** Prototype `noindex,nofollow` headers/meta prevent indexing, not URL access; confidential business PDFs, internal HR tables, and private Drive identifiers must never be deployed into static Vite/Workers assets.

---

## 4. Conclusion

- No Git history rewrite was performed.
- No Google Drive permissions were mutated.
- **Issue #63 MUST REMAIN OPEN** until the separate-scope legacy cleanup (`PO-R2-02` docs/scripts redaction + `PO-R2-03`/`PO-MEDIA-01` `public/mirror/` removal) and Drive admin permission verification (`PO-R2-01`) are executed and verified.
