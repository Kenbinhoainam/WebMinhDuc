# Licenses, Vendored Source & Adaptation Register (`cms-v5`)

- **Scope:** Publication-safe CMS V5.1 customer demo sub-build (`cms-v5/`, mounted at `/admin-demo/`).
- **Approved Baseline Provenance SHA:** `7c8badfa880e4c854bf47f00209c0d7bbec87361`
- **Upstream MIT Repository:** `https://github.com/untitleduico/react`
- **Pinned Upstream Commit:** `bff7606f3ce705f0ba5984f383f11f865024e1f7` (`MIT License`, see `src/components/uui/LICENSE`)
- **PRO Compliance:** Zero Untitled UI PRO components, zero PRO templates, zero paid/authenticated extracts.

## 1. Thin Adapters (Zero Unreviewed External Runtime Calls)

| Adapter Path | Replaces Upstream Import | Justification |
|---|---|---|
| `src/components/uui/_adapters/motion-react.tsx` | `motion/react` (`AnimatePresence`, `motion`) imported by `file-upload-base.tsx` | Strips optional motion runtime dependency and renders deterministic semantic elements with CSS transitions honoring `prefers-reduced-motion`. |

## 2. Pinned npm Dependencies (Frozen Lockfile)

| Package | Exact Version | License | Role |
|---|---|---|---|
| `@axe-core/playwright` | `4.14.1` | MPL-2.0 | WCAG 2.1 AA automated audits |
| `@internationalized/date` | `3.12.4` | Apache-2.0 | Date picker calendar primitives |
| `@playwright/test` | `1.65.1` | Apache-2.0 | Cross-width responsive & E2E verification |
| `@react-aria/utils` | `3.34.1` | Apache-2.0 | React Aria utility helpers |
| `@react-stately/utils` | `3.12.1` | Apache-2.0 | React Stately state helpers |
| `@tailwindcss/vite` | `4.3.5` | MIT | Tailwind v4 Vite integration |
| `@types/node` | `26.6.11` | MIT | Node types |
| `@types/react` | `19.3.2` | MIT | React 19 types |
| `@types/react-dom` | `19.3.0` | MIT | React DOM 19 types |
| `@untitledui/file-icons` | `0.0.9` | MIT | File type icons for UUI EmptyState & FileUpload |
| `@untitledui/icons` | `0.0.23` | MIT | Primary icon set (stroke 2) |
| `@vitejs/plugin-react` | `6.3.0` | MIT | Vite React plugin |
| `input-otp` | `1.5.0` | MIT | 6-digit MFA PinInput |
| `pngjs` | `7.0.0` | MIT | Visual verification utility |
| `react` | `19.3.1` | MIT | UI runtime |
| `react-aria` | `3.53.1` | Apache-2.0 | ARIA hooks |
| `react-aria-components` | `1.22.1` | Apache-2.0 | Accessible UI primitives |
| `react-dom` | `19.3.1` | MIT | DOM renderer |
| `react-router` | `7.18.7` | MIT | Client routing |
| `recharts` | `3.11.2` | MIT | Dashboard & Reports charts |
| `sonner` | `2.0.8` | MIT | Accessible toast notifications |
| `tailwind-merge` | `3.7.1` | MIT | Class merging for UUI `cx` |
| `tailwindcss` | `4.3.5` | MIT | Utility CSS v4 |
| `tailwindcss-animate` | `1.0.7` | MIT | Tailwind CSS animation plugin |
| `tailwindcss-react-aria-components` | `2.2.0` | Apache-2.0 | React Aria Tailwind variants |
| `typescript` | `6.0.3` | Apache-2.0 | TypeScript compiler |
| `vite` | `8.3.8` | MIT | Dev server and bundler |
| `vitest` | `5.1.1` | MIT | Unit testing for fixture, demo adapter, and export math |

## 3. Self-Hosted Font Licenses (`public/fonts/**`)

| Family | Subset Files | License |
|---|---|---|
| Inter Variable (opsz + wght) | `public/fonts/inter-opsz/*.woff2` | SIL OFL-1.1 (`LICENSE` beside files) |
| Source Serif 4 Variable (opsz) | `public/fonts/source-serif-4/*.woff2` | SIL OFL-1.1 (`LICENSE` beside files) |
| Geist Mono (400, 500) | `public/fonts/geist-mono/*.woff2` | SIL OFL-1.1 (`LICENSE` beside files) |

## 4. Exported Vendored MIT Files from `untitleduico/react@bff7606f3ce705f0ba5984f383f11f865024e1f7` (74 files)

- `src/components/uui/LICENSE` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/_adapters/motion-react.tsx` — Project-owned thin adapter
- `src/components/uui/application/empty-state/empty-state.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/application/modals/modal.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/application/pagination/pagination-base.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/application/table/table.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/application/tabs/tabs.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/avatar/avatar.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/avatar/base-components/avatar-add-button.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/avatar/base-components/avatar-badge.ts` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/avatar/base-components/avatar-company-icon.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/avatar/base-components/avatar-count.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/avatar/base-components/avatar-online-indicator.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/avatar/base-components/index.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/avatar/base-components/verified-tick.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/badges/badge-types.ts` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/badges/badges.tsx` — MIT (`untitleduico/react@bff7606`, sanitized external flag URL removed)
- `src/components/uui/base/button-group/button-group.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/buttons/button-utility.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/buttons/button.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/buttons/close-button.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/checkbox/checkbox.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/dropdown/dropdown.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/input/hint-text.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/input/input.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/input/label.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/input/pin-input.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/progress-indicators/progress-indicators.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/radio-buttons/radio-buttons.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/select/combobox.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/select/popover.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/select/select-footer.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/select/select-item.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/select/select-shared.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/select/select.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/tags/base-components/tag-checkbox.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/tags/base-components/tag-close-x.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/tags/tags.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/textarea/textarea.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/toggle/toggle.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/base/tooltip/tooltip.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/foundations/dot-icon.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/foundations/featured-icon/featured-icon.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/foundations/integration-icons/bolt-icon.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/foundations/integration-icons/chatgpt-icon.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/foundations/integration-icons/cursor-icon.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/foundations/integration-icons/github-icon.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/foundations/integration-icons/index.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/foundations/integration-icons/nextjs-icon.tsx` — MIT (`untitleduico/react@bff7606`)
- `src/components/uui/shared-assets/background-patterns/{grid,grid-check,index}.tsx` — MIT (`untitleduico/react@bff7606`)
- Plus additional vendored UUI sub-components (`foundations/integration-icons/*`, `shared-assets/illustrations/*`) totaling 74 files under `src/components/uui/`, `src/hooks/`, `src/styles/theme.css`, and `src/utils/`.
- `src/hooks/use-breakpoint.ts` — MIT (`untitleduico/react@bff7606`)
- `src/hooks/use-resize-observer.ts` — MIT (`untitleduico/react@bff7606`)
- `src/styles/theme.css` — MIT (`untitleduico/react@bff7606`)
- `src/utils/cx.ts` — MIT (`untitleduico/react@bff7606`)
- `src/utils/is-react-component.ts` — MIT (`untitleduico/react@bff7606`)
