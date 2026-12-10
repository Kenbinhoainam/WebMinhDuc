import assert from 'node:assert/strict';
import { lstatSync } from 'node:fs';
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

// Use --no-renames so git mv on a locked path cannot drop the source path from changedPaths,
// and union --cached so staged-only index tampering cannot hide behind a clean working tree.
const diffWorktreeOutput = execFileSync('git', ['diff', '--no-renames', '--name-only', resolvedBase], {
  cwd: root,
  encoding: 'utf8',
});
const diffCachedOutput = execFileSync('git', ['diff', '--cached', '--no-renames', '--name-only', resolvedBase], {
  cwd: root,
  encoding: 'utf8',
});
const untrackedOutput = execFileSync('git', ['ls-files', '--others', '--exclude-standard'], {
  cwd: root,
  encoding: 'utf8',
});

const changedPaths = [...new Set([
  ...diffWorktreeOutput.split(/\r?\n/),
  ...diffCachedOutput.split(/\r?\n/),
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

// Fail-closed exact pre/post Git blob-SHA exception table for PO-authorized LOCKED_EXACT micro-patches.
// Every path remains permanently inside LOCKED_EXACT; no wildcards, no general path unlock, no baseline shift.
// Fails closed unless: (1) path matches an exact entry, (2) poRequestReceipt and poScopeExceptionApprovalUrl are
// distinct concrete Issue #28 receipt URLs (no leading-zero comment IDs), (3) base commit blob SHA === baselineBlobSha,
// (4) disk path is a regular non-symlink file whose normalized Git blob SHA === approvedBlobSha, and
// (5) git index entry is a single stage-0 100644 entry whose blob SHA is either baseline or approved.
const PO_RECEIPT_URL_RE = /^https:\/\/github\.com\/Kenbinhoainam\/MinhDucWeb-Platform\/issues\/28#issuecomment-[1-9]\d*$/;
const GIT_SHA1_RE = /^[0-9a-f]{40}$/;

const LOCKED_EXACT_BLOB_EXCEPTIONS = Object.freeze(Object.assign(Object.create(null), {
  'src/locale-selector.css': Object.freeze({
    issueId: 'VA2-GC-P3 (BUG-06 + BUG-15 Header)',
    baselineBlobSha: '30c4f0f19c974c8bcf57a70671ae380652f85da2',
    approvedBlobSha: 'cb39ab9fbfc177ffbc1e0010224353ed51307427',
    poRequestReceipt: 'https://github.com/Kenbinhoainam/MinhDucWeb-Platform/issues/28#issuecomment-7586089317',
    poScopeExceptionApprovalUrl: 'https://github.com/Kenbinhoainam/MinhDucWeb-Platform/issues/28#issuecomment-7588830023',
  }),
  'src/sprint-navigation.css': Object.freeze({
    issueId: 'VA2-GC-P3 (BUG-15 Header)',
    baselineBlobSha: 'f6b22df4650eb36d61922eaed0fc9a1154146b60',
    approvedBlobSha: 'fc894cd7971eaee6b63c25d21541f41f464eab91',
    poRequestReceipt: 'https://github.com/Kenbinhoainam/MinhDucWeb-Platform/issues/28#issuecomment-7586089317',
    poScopeExceptionApprovalUrl: 'https://github.com/Kenbinhoainam/MinhDucWeb-Platform/issues/28#issuecomment-7588830023',
  }),
  'src/pages/info/services-directory.css': Object.freeze({
    issueId: 'VA2-GC-P3 (BUG-14)',
    baselineBlobSha: '94d5dfc2af586bfbf09a78706006a14c86664bbf',
    approvedBlobSha: '1ea4912bea6a3eba042b24e2db9d03cc8b62af70',
    poRequestReceipt: 'https://github.com/Kenbinhoainam/MinhDucWeb-Platform/issues/28#issuecomment-7586089317',
    poScopeExceptionApprovalUrl: 'https://github.com/Kenbinhoainam/MinhDucWeb-Platform/issues/28#issuecomment-7588830023',
  }),
}));

function validateLockedExactBlobException(relPath) {
  if (!Object.prototype.hasOwnProperty.call(LOCKED_EXACT_BLOB_EXCEPTIONS, relPath)) {
    return { ok: false, reason: `Locked file/directory modified: ${relPath}` };
  }
  const spec = LOCKED_EXACT_BLOB_EXCEPTIONS[relPath];
  if (!GIT_SHA1_RE.test(spec.baselineBlobSha) || !GIT_SHA1_RE.test(spec.approvedBlobSha) || spec.baselineBlobSha === spec.approvedBlobSha) {
    return { ok: false, reason: `Invalid blob-SHA exception config for ${relPath}` };
  }
  if (!PO_RECEIPT_URL_RE.test(spec.poRequestReceipt) || !PO_RECEIPT_URL_RE.test(spec.poScopeExceptionApprovalUrl)) {
    return {
      ok: false,
      reason: `Locked file modified without concrete separate PO scope-exception approval URL: ${relPath} (approval=${spec.poScopeExceptionApprovalUrl})`,
    };
  }
  if (spec.poScopeExceptionApprovalUrl === spec.poRequestReceipt) {
    return {
      ok: false,
      reason: `Locked file scope-exception approval URL must be distinct from initial PO request receipt: ${relPath}`,
    };
  }

  let actualBaseBlob = '';
  try {
    actualBaseBlob = execFileSync('git', ['rev-parse', '--verify', `${resolvedBase}:${relPath}`], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch {
    return { ok: false, reason: `Locked file baseline blob missing at ${resolvedBase}: ${relPath}` };
  }
  if (actualBaseBlob !== spec.baselineBlobSha) {
    return {
      ok: false,
      reason: `Locked file baseline blob mismatch for ${relPath}: expected ${spec.baselineBlobSha}, got ${actualBaseBlob}`,
    };
  }

  const diskPath = path.resolve(root, relPath);
  const st = lstatSync(diskPath, { throwIfNoEntry: false });
  if (!st || !st.isFile()) {
    return { ok: false, reason: `Locked file deleted or non-regular/symlink on disk (forbidden): ${relPath}` };
  }

  let actualWorktreeBlob = '';
  try {
    actualWorktreeBlob = execFileSync('git', ['hash-object', '--filters', '--', relPath], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch {
    return { ok: false, reason: `Unable to hash working-tree blob for ${relPath}` };
  }
  if (actualWorktreeBlob !== spec.approvedBlobSha) {
    return {
      ok: false,
      reason: `Locked file working-tree blob drift for ${relPath}: expected approved ${spec.approvedBlobSha}, got ${actualWorktreeBlob}`,
    };
  }

  let indexEntries = [];
  try {
    const lsOut = execFileSync('git', ['ls-files', '-s', '--', relPath], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
    indexEntries = lsOut ? lsOut.split(/\r?\n/) : [];
  } catch {
    return { ok: false, reason: `Unable to inspect git index entry for ${relPath}` };
  }
  if (indexEntries.length !== 1) {
    return { ok: false, reason: `Locked file must have exactly 1 git index entry: ${relPath} (found ${indexEntries.length})` };
  }
  const indexMatch = /^(100644)\s+([0-9a-f]{40})\s+0\t(.+)$/.exec(indexEntries[0]);
  if (!indexMatch || indexMatch[3] !== relPath) {
    return {
      ok: false,
      reason: `Locked file git index mode/stage violation for ${relPath} (must be mode 100644 stage 0): ${indexEntries[0]}`,
    };
  }
  const actualIndexBlob = indexMatch[2];
  if (actualIndexBlob !== spec.baselineBlobSha && actualIndexBlob !== spec.approvedBlobSha) {
    return {
      ok: false,
      reason: `Locked file staged index blob drift for ${relPath}: got ${actualIndexBlob} (expected baseline ${spec.baselineBlobSha} or approved ${spec.approvedBlobSha})`,
    };
  }

  return { ok: true, spec };
}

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
const authorizedLockedExceptions = [];
for (const p of changedPaths) {
  if (LOCKED_EXACT.has(p)) {
    const verdict = validateLockedExactBlobException(p);
    if (!verdict.ok) {
      violations.push(verdict.reason);
      continue;
    }
    authorizedLockedExceptions.push(`${p}@${verdict.spec.approvedBlobSha.slice(0, 10)}`);
  } else if (LOCKED_PREFIXES.some((prefix) => p.startsWith(prefix))) {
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

console.log(
  `scope-lock.check.mjs OK (base=${resolvedBase}, stage1=${stage1Mode}, checked=${changedPaths.length} changed paths, authorized_blob_exceptions=${authorizedLockedExceptions.length}${authorizedLockedExceptions.length ? ` [${authorizedLockedExceptions.join(', ')}]` : ''}, 0 violations)`,
);
