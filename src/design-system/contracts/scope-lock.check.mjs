import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..', '..', '..');

// Authoritative default base SHA (reconciled Batch 03 PR #81 receipt HEAD).
const DEFAULT_BASE = 'f9f284d57deb657ae13adcdd65fda4a1707f912a';

const args = process.argv.slice(2);
let baseRef = DEFAULT_BASE;
let stage1Mode = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--base' && args[i + 1]) {
    baseRef = args[i + 1];
    i++;
  } else if (args[i].startsWith('--base=')) {
    baseRef = args[i].slice('--base='.length);
  } else if (args[i] === '--stage1') {
    stage1Mode = true;
  }
}

// Fail closed if the baseline commit is missing (never silently skip shallow checkouts).
let resolvedBase = '';
try {
  resolvedBase = execFileSync('git', ['rev-parse', '--verify', `${baseRef}^{commit}`], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
} catch (err) {
  console.error(`FAIL scope-lock: base commit "${baseRef}" could not be resolved in git history (fail-closed, no shallow fallback).`);
  process.exit(1);
}
assert.match(resolvedBase, /^[0-9a-f]{40}$/, `Invalid resolved base SHA: ${resolvedBase}`);

const diffOutput = execFileSync('git', ['diff', '--name-only', resolvedBase], {
  cwd: root,
  encoding: 'utf8',
});
const untrackedOutput = execFileSync('git', ['ls-files', '--others', '--exclude-standard'], {
  cwd: root,
  encoding: 'utf8',
});

const changedPaths = [...new Set([
  ...diffOutput.split(/\r?\n/),
  ...untrackedOutput.split(/\r?\n/),
].map((s) => s.trim()).filter(Boolean))];

const LOCKED_EXACT = new Set([
  'src/Header.tsx',
  'src/sprint-navigation.css',
  'src/locale-selector.css',
  'src/jobs-data.ts',
  'src/partners.ts',
  'src/pages/info/ServicesDirectoryPage.tsx',
  'src/pages/info/services-directory.css',
  '.github/workflows/release-and-rollback.yml',
]);

const LOCKED_PREFIXES = [
  'src/admin-demo/',
  'scripts/security/',
];

// Scoped WP-R4 publishedSnapshot.isFeatured leak bugfix allowlist inside cms-v5/.
const CMS_SNAPSHOT_BUGFIX_ALLOWLIST = new Set([
  'cms-v5/src/data/fixture.ts',
  'cms-v5/src/screens/editorial/editorialWorkflow.ts',
  'cms-v5/src/data/demoAdapter.ts',
  'cms-v5/src/data/demoAdapter.test.ts',
  'cms-v5/src/screens/editorial/editorialWorkflow.test.ts',
]);

// Scoped PO Decision FH-PO-01 (MinhDucWeb-Platform#28#issuecomment-7555582061) CodeQL alerts #8/#9 remediation.
const SEC_UPSTREAM_01_ALLOWLIST = new Set([
  'cms-v5/src/data/structuredContent.ts',
  'cms-v5/src/data/structuredContent.test.ts',
]);

// Mode C Stage 1 deferred paths owned by VISUAL-ASSETS-B03-EPOCH-01 / Stage 2 integration.
const STAGE1_DEFERRED_EXACT = new Set([
  'src/ServiceShowcase.tsx',
  'src/service-showcase.css',
  'src/pages/info/ServicesDirectoryPage.tsx',
  'src/pages/info/services-directory.css',
  'src/pages/info/ServicesPages.tsx',
  'src/pages/info/services-reference.css',
  'src/Education.tsx',
  'src/education.css',
  'src/pages/info/data.ts',
  'tests/services-directory-design.mjs',
  'tests/reference-structure.mjs',
  'tests/rev-v6-contracts.mjs',
  '.github/workflows/ci-preview-gate.yml',
  'docs/releases/deployment-mapping.json',
  'src/i18n-catalogs/v18-services.json',
]);

const STAGE1_DEFERRED_PREFIXES = [
  'public/assets/minhduc-v6/svc-',
  'docs/public-v6/',
  'src/i18n-runtime/locales/',
];

const violations = [];
for (const p of changedPaths) {
  if (LOCKED_EXACT.has(p) || LOCKED_PREFIXES.some((prefix) => p.startsWith(prefix))) {
    violations.push(`Locked file/directory modified: ${p}`);
    continue;
  }
  if (p.startsWith('cms-v5/') && !CMS_SNAPSHOT_BUGFIX_ALLOWLIST.has(p) && !SEC_UPSTREAM_01_ALLOWLIST.has(p)) {
    violations.push(`CMS redesign boundary violation (outside scoped isFeatured / FH-PO-01 allowlists): ${p}`);
  }
  if (stage1Mode && (STAGE1_DEFERRED_EXACT.has(p) || STAGE1_DEFERRED_PREFIXES.some((prefix) => p.startsWith(prefix)))) {
    violations.push(`Mode C Stage 1 Batch-03 deferred path modified: ${p}`);
  }
}

assert.equal(
  violations.length,
  0,
  `FAIL scope-lock against ${resolvedBase}:\n  - ${violations.join('\n  - ')}`,
);

console.log(`scope-lock.check.mjs OK (base=${resolvedBase}, stage1=${stage1Mode}, checked=${changedPaths.length} changed paths, 0 violations)`);
