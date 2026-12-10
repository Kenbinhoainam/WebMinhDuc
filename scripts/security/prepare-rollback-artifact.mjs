#!/usr/bin/env node
/**
 * Builds a clean, verified GitHub Pages rollback artifact directory strictly from
 * an existing baseline's `.pages-output.json` manifest (never rebuilding old source
 * with mismatched build scripts). Rejects path traversal, symlinks, and missing entries.
 */
import { createHash } from 'node:crypto';
import { cp, lstat, mkdir, readFile, rm, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const SHA256_RE = /^[0-9a-f]{64}$/;
const REQUIRED_PAGES_FILES = ['index.html', '404.html', '.nojekyll', 'admin-demo/index.html'];

export function validateManifestRelativePath(rawEntry) {
  if (typeof rawEntry !== 'string' || !rawEntry.trim()) {
    throw new Error(`Invalid manifest path entry: ${JSON.stringify(rawEntry)}`);
  }
  const entry = rawEntry.trim();
  if (entry.startsWith('/') || /^[A-Za-z]:/.test(entry) || entry.includes('\\') || entry.includes('\0')) {
    throw new Error(`Unsafe manifest path (absolute/backslash/null): ${entry}`);
  }
  const segments = entry.split('/');
  if (segments.some((seg) => !seg || seg === '.' || seg === '..')) {
    throw new Error(`Unsafe manifest path segment in: ${entry}`);
  }
  if (segments[0] === '.git' || segments[0] === '.github') {
    throw new Error(`Forbidden repository metadata path in manifest: ${entry}`);
  }
  return entry;
}

export async function prepareRollbackArtifact({ sourceDir, outDir, expectedIndexSha256 = '' }) {
  const absSource = resolve(sourceDir);
  const absOut = resolve(outDir);
  if (absSource === absOut) {
    throw new Error('Output directory must differ from source directory.');
  }

  const normalizedExpected = expectedIndexSha256 ? expectedIndexSha256.trim().toLowerCase() : '';
  if (normalizedExpected && !SHA256_RE.test(normalizedExpected)) {
    throw new Error('expectedIndexSha256 must be a 64-char hex SHA-256 digest.');
  }

  const manifestPath = join(absSource, '.pages-output.json');
  const manifestRaw = await readFile(manifestPath, 'utf8');
  const parsed = JSON.parse(manifestRaw);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('.pages-output.json must be a non-empty array of file paths.');
  }

  const seen = new Set();
  const validatedEntries = [];
  for (const rawEntry of parsed) {
    const cleanRel = validateManifestRelativePath(rawEntry);
    if (seen.has(cleanRel)) {
      throw new Error(`Duplicate manifest entry: ${cleanRel}`);
    }
    seen.add(cleanRel);

    const srcFile = resolve(absSource, cleanRel);
    const relCheck = srcFile.slice(absSource.length + 1).replaceAll('\\', '/');
    if (!srcFile.startsWith(absSource + (process.platform === 'win32' ? '\\' : '/')) || relCheck !== cleanRel) {
      throw new Error(`Manifest path escapes source directory: ${cleanRel}`);
    }

    const lst = await lstat(srcFile);
    if (lst.isSymbolicLink() || !lst.isFile()) {
      throw new Error(`Manifest entry is missing, non-file, or symlink: ${cleanRel}`);
    }
    validatedEntries.push(cleanRel);
  }

  for (const reqFile of REQUIRED_PAGES_FILES) {
    if (!seen.has(reqFile)) {
      throw new Error(`Required GitHub Pages baseline file missing from .pages-output.json: ${reqFile}`);
    }
  }

  await rm(absOut, { recursive: true, force: true });
  await mkdir(absOut, { recursive: true });

  for (const cleanRel of validatedEntries) {
    const srcFile = join(absSource, cleanRel);
    const destFile = join(absOut, cleanRel);
    await mkdir(dirname(destFile), { recursive: true });
    await cp(srcFile, destFile, { dereference: false });
  }

  for (const reqFile of REQUIRED_PAGES_FILES) {
    const st = await stat(join(absOut, reqFile));
    if (!st.isFile()) {
      throw new Error(`Copied output missing required file: ${reqFile}`);
    }
  }

  const indexBytes = await readFile(join(absOut, 'index.html'));
  const indexSha256 = createHash('sha256').update(indexBytes).digest('hex');
  if (normalizedExpected && indexSha256 !== normalizedExpected) {
    throw new Error(
      `Rollback index.html SHA-256 mismatch: expected=${normalizedExpected} actual=${indexSha256}`,
    );
  }

  return {
    status: 'PASS',
    source_dir: absSource,
    out_dir: absOut,
    file_count: validatedEntries.length,
    index_html_bytes: indexBytes.length,
    index_html_sha256: indexSha256,
  };
}

function parseArgs(argv) {
  let sourceDir = '';
  let outDir = '';
  let expectedIndexSha256 = '';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--source' && argv[i + 1]) {
      sourceDir = argv[++i];
    } else if (argv[i] === '--out' && argv[i + 1]) {
      outDir = argv[++i];
    } else if (argv[i] === '--expected-index-sha256' && argv[i + 1]) {
      expectedIndexSha256 = argv[++i];
    }
  }
  if (!sourceDir || !outDir) {
    throw new Error('Usage: prepare-rollback-artifact.mjs --source <dir> --out <dir> [--expected-index-sha256 <hex>]');
  }
  return { sourceDir, outDir, expectedIndexSha256 };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const summary = await prepareRollbackArtifact(args);
  console.log(JSON.stringify(summary, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
