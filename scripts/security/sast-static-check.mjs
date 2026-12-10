#!/usr/bin/env node
/**
 * Deterministic static security & workflow SAST checks (complements CodeQL SAST in CI).
 * Enforces SHA-pinned actions, persist-credentials: false, env-var indirection,
 * privilege separation in release-and-rollback.yml, and zero dangerous JS/DOM sinks.
 */
import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CODE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs']);
const CODE_ROOTS = ['src', 'cms-v5/src', 'scripts/security'];
const WORKFLOWS_DIR = '.github/workflows';

const DANGEROUS_CODE_PATTERNS = [
  { id: 'EVAL_CALL', severity: 'HIGH', re: /\beval\s*\(/ },
  { id: 'NEW_FUNCTION', severity: 'HIGH', re: /\bnew\s+Function\s*\(/ },
  { id: 'DOCUMENT_WRITE', severity: 'HIGH', re: /\bdocument\.write(?:ln)?\s*\(/ },
  { id: 'DANGEROUSLY_SET_INNER_HTML', severity: 'HIGH', re: /\bdangerouslySetInnerHTML\b/ },
  { id: 'INNER_HTML_ASSIGN', severity: 'HIGH', re: /\.(?:innerHTML|outerHTML)\s*=/ },
  { id: 'JAVASCRIPT_URI_LITERAL', severity: 'HIGH', re: /['"`]\s*javascript:/i },
];

const SHA_PINNED_USES_RE = /@[0-9a-f]{40}$/;
const UNSAFE_EXPR_IN_RUN_RE = /\$\{\{\s*(?:inputs|github\.event|github\.head_ref)\b/;

async function collectFiles(dir, rootDir) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const out = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await collectFiles(full, rootDir)));
    } else if (entry.isFile()) {
      out.push({ full, rel: relative(rootDir, full).replaceAll('\\', '/') });
    }
  }
  return out;
}

function stripCommentsForScan(source) {
  // Strip block comments and full-line comments while preserving line count/strings approximately
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/^\s*\/\/.*$/gm, '');
}

function auditWorkflowContent(rel, text) {
  const findings = [];
  const lines = text.split(/\r?\n/);

  // 1. Top-level permissions must be {} or read-only
  let inTopPerms = false;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^permissions:\s*(.*)/.test(line)) {
      const rest = line.replace(/^permissions:\s*/, '').trim();
      if (rest && rest !== '{}' && /\bwrite\b/i.test(rest)) {
        findings.push({ rule: 'TOP_LEVEL_WRITE_PERMISSION', severity: 'HIGH', file: rel, line: i + 1, detail: rest });
      }
      inTopPerms = rest === '';
      continue;
    }
    if (inTopPerms) {
      if (/^\S/.test(line)) {
        inTopPerms = false;
      } else if (/:\s*write\b/i.test(line)) {
        findings.push({ rule: 'TOP_LEVEL_WRITE_PERMISSION', severity: 'HIGH', file: rel, line: i + 1, detail: line.trim() });
      }
    }
  }

  // 2. Every third-party/official uses: must be 40-char SHA-pinned; checkout must have persist-credentials: false
  for (let i = 0; i < lines.length; i += 1) {
    const usesMatch = /^\s*(?:-\s*)?uses:\s*([^\s#]+)/.exec(lines[i]);
    if (!usesMatch) continue;
    const actionRef = usesMatch[1];
    if (!actionRef.startsWith('./') && !SHA_PINNED_USES_RE.test(actionRef)) {
      findings.push({
        rule: 'UNPINNED_ACTION_REF',
        severity: 'HIGH',
        file: rel,
        line: i + 1,
        detail: `Action not pinned to 40-char commit SHA: ${actionRef}`,
      });
    }
    if (actionRef.startsWith('actions/checkout@')) {
      const blockSlice = lines.slice(i, Math.min(lines.length, i + 10)).join('\n');
      if (!/persist-credentials:\s*false\b/.test(blockSlice)) {
        findings.push({
          rule: 'CHECKOUT_PERSIST_CREDENTIALS',
          severity: 'MEDIUM',
          file: rel,
          line: i + 1,
          detail: 'actions/checkout missing persist-credentials: false',
        });
      }
    }
  }

  // 3. No untrusted ${{ inputs.* }} / ${{ github.event.* }} direct shell interpolation in run:
  let inRunBlock = false;
  let runIndent = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const runMatch = /^(\s*)(?:-\s*)?run:\s*(.*)$/.exec(line);
    if (runMatch) {
      const indent = runMatch[1].length + (line.trimStart().startsWith('-') ? 2 : 0);
      const inline = runMatch[2].trim();
      if (inline === '|' || inline === '|-' || inline === '>' || inline === '>-') {
        inRunBlock = true;
        runIndent = indent;
      } else {
        if (UNSAFE_EXPR_IN_RUN_RE.test(inline)) {
          findings.push({
            rule: 'DIRECT_INPUT_INTERPOLATION_IN_RUN',
            severity: 'HIGH',
            file: rel,
            line: i + 1,
            detail: inline,
          });
        }
        inRunBlock = false;
      }
      continue;
    }
    if (inRunBlock) {
      if (line.trim() === '') continue;
      const curIndent = line.search(/\S/);
      if (curIndent <= runIndent) {
        inRunBlock = false;
        i -= 1;
        continue;
      }
      if (UNSAFE_EXPR_IN_RUN_RE.test(line)) {
        findings.push({
          rule: 'DIRECT_INPUT_INTERPOLATION_IN_RUN',
          severity: 'HIGH',
          file: rel,
          line: i + 1,
          detail: line.trim(),
        });
      }
    }
  }

  // 4. Privilege separation invariant specifically on release-and-rollback.yml
  if (rel.endsWith('/release-and-rollback.yml')) {
    const jobsSplit = text.split(/^  ([a-z0-9_-]+):\s*$/m);
    const jobs = [];
    for (let j = 1; j < jobsSplit.length; j += 2) {
      jobs.push({ name: jobsSplit[j], body: jobsSplit[j + 1] || '' });
    }
    const buildJobs = jobs.filter((jb) => /verify-po-approval\.mjs|npm run build/.test(jb.body));
    const deployJobs = jobs.filter((jb) => /actions\/deploy-pages@|pages:\s*write/.test(jb.body));
    if (buildJobs.length === 0 || deployJobs.length === 0) {
      findings.push({
        rule: 'MISSING_SEGREGATED_RELEASE_JOBS',
        severity: 'CRITICAL',
        file: rel,
        line: 1,
        detail: 'release-and-rollback.yml must segregate build and deploy into separate jobs.',
      });
    }
    for (const bj of buildJobs) {
      if (/pages:\s*write|id-token:\s*write|environment:|actions\/deploy-pages@/m.test(bj.body)) {
        findings.push({
          rule: 'BUILD_JOB_HAS_DEPLOY_PRIVILEGE',
          severity: 'CRITICAL',
          file: rel,
          line: 1,
          detail: `Build job "${bj.name}" must not possess github-pages environment or write tokens.`,
        });
      }
    }
    for (const dj of deployJobs) {
      if (/actions\/checkout@|npm\s+ci|npm\s+run\s+build/.test(dj.body)) {
        findings.push({
          rule: 'DEPLOY_JOB_EXECUTES_SOURCE_BUILD',
          severity: 'CRITICAL',
          file: rel,
          line: 1,
          detail: `Deploy job "${dj.name}" must not checkout or build candidate source.`,
        });
      }
    }
  }

  return findings;
}

export async function runStaticSastCheck(rootDir = process.cwd()) {
  const absRoot = resolve(rootDir);
  const findings = [];
  let scannedCodeFiles = 0;
  let scannedWorkflowFiles = 0;

  for (const relRoot of CODE_ROOTS) {
    const files = await collectFiles(join(absRoot, relRoot), absRoot);
    for (const file of files) {
      if (file.rel.includes('.test.') || file.rel.includes('.spec.')) continue;
      if (!CODE_EXTENSIONS.has(extname(file.rel).toLowerCase())) continue;
      scannedCodeFiles += 1;
      const raw = await readFile(file.full, 'utf8');
      const cleaned = stripCommentsForScan(raw);
      const lines = cleaned.split(/\r?\n/);
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        for (const pat of DANGEROUS_CODE_PATTERNS) {
          if (pat.re.test(line)) {
            findings.push({
              rule: pat.id,
              severity: pat.severity,
              file: file.rel,
              line: i + 1,
              detail: line.trim().slice(0, 140),
            });
          }
        }
      }
    }
  }

  const wfFiles = await collectFiles(join(absRoot, WORKFLOWS_DIR), absRoot);
  for (const wf of wfFiles) {
    if (!wf.rel.endsWith('.yml') && !wf.rel.endsWith('.yaml')) continue;
    scannedWorkflowFiles += 1;
    const text = await readFile(wf.full, 'utf8');
    findings.push(...auditWorkflowContent(wf.rel, text));
  }

  return {
    status: findings.length === 0 ? 'PASS' : 'FAIL',
    scanned_code_files: scannedCodeFiles,
    scanned_workflow_files: scannedWorkflowFiles,
    findings_count: findings.length,
    findings,
  };
}

async function main() {
  const summary = await runStaticSastCheck(process.cwd());
  console.log(JSON.stringify(summary, null, 2));
  if (summary.findings_count > 0) {
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(2);
  });
}
