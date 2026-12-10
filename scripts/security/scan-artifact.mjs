#!/usr/bin/env node
/**
 * Build artifact security & allowlist scanner (SEC-04 / SEC-08).
 * Inspects both file paths and file contents of a built output directory.
 * Redacts any potential secret matches before writing JSON output.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';

const TEXT_EXTENSIONS = new Set([
  '.html',
  '.htm',
  '.js',
  '.mjs',
  '.cjs',
  '.css',
  '.json',
  '.txt',
  '.xml',
  '.svg',
  '.webmanifest',
]);

const FORBIDDEN_PATH_PREFIXES = [
  'mirror/',
  'optimized/mirror/',
  'xem-hero/',
  '.vite/',
  '.git/',
  '.github/',
  'src/',
  'cms-v5/',
  'tests/',
  'docs/',
  'scripts/',
];

const FORBIDDEN_EXACT_PATHS = new Set([
  'duyet.html',
  '__sprint2-routes.json',
  '__sprint2-qa.html',
  '.env',
  'assets/minhduc-r2/leader-hoang-van-truong.webp',
]);

const FORBIDDEN_EXTENSIONS = new Set(['.map', '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ts', '.tsx', '.jsx']);

const BLOCKED_HEX32_DIGEST = (process.env.MDV_BLOCKED_HEX32_DIGEST || '').trim().toLowerCase();
const EXTRA_FORBIDDEN_TEXT_RE = (process.env.MDV_FORBIDDEN_TEXT_REGEX || '').trim()
  ? new RegExp(process.env.MDV_FORBIDDEN_TEXT_REGEX.trim(), 'i')
  : null;

const CONTENT_PATTERNS = [
  { id: 'INLINE_SOURCE_MAP', severity: 'HIGH', re: /sourceMappingURL\s*=\s*data:/i, redact: false },
  { id: 'SOURCE_MAPPING_URL', severity: 'MEDIUM', re: /sourceMappingURL\s*=/i, redact: false },
  {
    id: 'PRIVATE_DRIVE_LINK',
    severity: 'HIGH',
    re: /https?:\/\/(?:drive|docs)\.google\.com\/(?:drive\/folders|file\/d|spreadsheets\/d)\/[A-Za-z0-9_-]{12,}/i,
    redact: true,
  },
  { id: 'GOOGLE_API_KEY', severity: 'CRITICAL', re: /AIza[0-9A-Za-z\-_]{35}/, redact: true },
  { id: 'GITHUB_TOKEN', severity: 'CRITICAL', re: /\b(?:gh[pousr]_[A-Za-z0-9_]{36,}|github_pat_[A-Za-z0-9_]{22,})\b/, redact: true },
  { id: 'AWS_KEY', severity: 'CRITICAL', re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/, redact: true },
  { id: 'PRIVATE_KEY_PEM', severity: 'CRITICAL', re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/, redact: true },
  { id: 'AI_PROVIDER_KEY', severity: 'CRITICAL', re: /\b(?:sk-(?:proj-|ant-)[A-Za-z0-9\-_]{24,}|xai-[A-Za-z0-9\-_]{24,})\b/, redact: true },
];

function redactSnippet(val) {
  if (!val || val.length <= 10) return '[REDACTED]';
  return `${val.slice(0, 6)}***${val.slice(-4)}`;
}

async function walkFiles(dir, rootDir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(full, rootDir)));
    } else if (entry.isFile()) {
      files.push({ full, rel: relative(rootDir, full).replaceAll('\\', '/') });
    }
  }
  return files;
}

function parseArgs(argv) {
  let targetDir = 'dist';
  let reportOnly = false;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--dir' && argv[i + 1]) {
      targetDir = argv[++i];
    } else if (argv[i] === '--report-only') {
      reportOnly = true;
    }
  }
  return { targetDir: resolve(process.cwd(), targetDir), reportOnly };
}

async function main() {
  const { targetDir, reportOnly } = parseArgs(process.argv.slice(2));
  const st = await stat(targetDir).catch(() => null);
  if (!st || !st.isDirectory()) {
    console.error(`ERROR: Artifact directory does not exist: ${targetDir}`);
    process.exit(2);
  }

  const allFiles = await walkFiles(targetDir, targetDir);
  const findings = [];
  let scannedTextFiles = 0;

  for (const file of allFiles) {
    const rel = file.rel;
    const baseName = rel.split('/').pop() || rel;

    if (rel.endsWith('.map')) {
      findings.push({ rule: 'SOURCE_MAP_FILE', severity: 'CRITICAL', file: rel, detail: 'Distributable .map file shipped' });
    }
    if (baseName.startsWith('.env')) {
      findings.push({ rule: 'ENV_FILE', severity: 'CRITICAL', file: rel, detail: 'Environment file shipped' });
    }
    if (
      FORBIDDEN_EXACT_PATHS.has(rel) ||
      FORBIDDEN_PATH_PREFIXES.some((p) => rel.startsWith(p)) ||
      rel.split('/').includes('.vite') ||
      rel.includes('leader-hoang-van-truong')
    ) {
      findings.push({ rule: 'FORBIDDEN_ARTIFACT_PATH', severity: 'HIGH', file: rel, detail: 'Unapproved or internal file/directory in artifact' });
    }
    const lowerExt = extname(rel).toLowerCase();
    if (FORBIDDEN_EXTENSIONS.has(lowerExt) && lowerExt !== '.map') {
      findings.push({ rule: 'FORBIDDEN_EXTENSION_IN_DIST', severity: 'CRITICAL', file: rel, detail: `Disallowed file type (${lowerExt}) in deployment artifact` });
    }

    const ext = extname(rel).toLowerCase();
    if (!TEXT_EXTENSIONS.has(ext)) continue;

    scannedTextFiles += 1;
    const content = await readFile(file.full, 'utf8');
    for (const pat of CONTENT_PATTERNS) {
      const m = pat.re.exec(content);
      if (m) {
        findings.push({
          rule: pat.id,
          severity: pat.severity,
          file: rel,
          detail: pat.redact ? `Matched pattern (${redactSnippet(m[0])})` : `Matched directive (${m[0]})`,
        });
      }
    }
    if (EXTRA_FORBIDDEN_TEXT_RE) {
      const m = EXTRA_FORBIDDEN_TEXT_RE.exec(content);
      if (m) {
        findings.push({
          rule: 'EXTRA_FORBIDDEN_TEXT',
          severity: 'HIGH',
          file: rel,
          detail: `Matched pattern (${redactSnippet(m[0])})`,
        });
      }
    }
    if (BLOCKED_HEX32_DIGEST) {
      for (const hexTok of content.match(/\b[0-9a-f]{32}\b/gi) || []) {
        const digest = createHash('sha256').update(hexTok.toLowerCase()).digest('hex');
        if (digest === BLOCKED_HEX32_DIGEST) {
          findings.push({
            rule: 'CF_ACCOUNT_ID_LEAK',
            severity: 'MEDIUM',
            file: rel,
            detail: `Matched pattern (${redactSnippet(hexTok)})`,
          });
          break;
        }
      }
    }
  }

  const byRule = {};
  for (const f of findings) {
    byRule[f.rule] = (byRule[f.rule] || 0) + 1;
  }

  const result = {
    scanned_dir: targetDir,
    total_files: allFiles.length,
    scanned_text_files: scannedTextFiles,
    findings_count: findings.length,
    findings_by_rule: byRule,
    findings_sample: findings.slice(0, 50),
    status: findings.length === 0 ? 'PASS' : 'FAIL',
  };

  console.log(JSON.stringify(result, null, 2));
  if (findings.length > 0 && !reportOnly) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(2);
});
