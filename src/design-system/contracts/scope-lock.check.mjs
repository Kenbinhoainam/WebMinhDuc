import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..', '..', '..');

// Authoritative default base SHA (updated cleanly during Stage 2 rebase onto Batch 03).
const DEFAULT_BASE = '6fdeb3ebacead39718beceb1a2514eb6625d827d';

const args = process.argv.slice(2);
let baseRef = DEFAULT_BASE;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--base' && args[i + 1]) {
    baseRef = args[i + 1];
    i++;
  } else if (args[i].startsWith('--base=')) {
    baseRef = args[i].slice('--base='.length);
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

const violations = [];
for (const p of changedPaths) {
  if (LOCKED_EXACT.has(p) || LOCKED_PREFIXES.some((prefix) => p.startsWith(prefix))) {
    violations.push(`Locked file/directory modified: ${p}`);
    continue;
  }
  if (p.startsWith('cms-v5/') && !CMS_SNAPSHOT_BUGFIX_ALLOWLIST.has(p)) {
    violations.push(`CMS redesign boundary violation (outside scoped isFeatured snapshot fix): ${p}`);
  }
}

assert.equal(
  violations.length,
  0,
  `FAIL scope-lock against ${resolvedBase}:\n  - ${violations.join('\n  - ')}`,
);

console.log(`scope-lock.check.mjs OK (base=${resolvedBase}, checked=${changedPaths.length} changed paths, 0 locked/CMS-redesign violations)`);
