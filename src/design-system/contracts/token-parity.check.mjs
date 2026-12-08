import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..', '..', '..');
const dtcgPath = path.join(root, 'src', 'design-system', 'tokens', 'tokens.dtcg.json');
const tokensCssPath = path.join(root, 'src', 'public-tokens.css');

const dtcg = JSON.parse(fs.readFileSync(dtcgPath, 'utf8'));
const tokensCss = fs.readFileSync(tokensCssPath, 'utf8');

function extractCssDecls(cssText) {
  const map = new Map();
  const rootMatch = cssText.match(/:root\s*\{([\s\S]*?)\}/);
  assert.ok(rootMatch, 'Could not find :root block in src/public-tokens.css');
  const motionMatch = cssText.match(/\.pub-type,\s*\r?\n\.site-header ~ main#main\s*\{([\s\S]*?)\}/);
  assert.ok(motionMatch, 'Could not find scoped motion token block in src/public-tokens.css');
  const declRe = /(--(?:cb|pub|motion)-[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  for (const block of [rootMatch[1], motionMatch[1]]) {
    let m;
    while ((m = declRe.exec(block)) !== null) {
      map.set(m[1], m[2].trim().replace(/\s+/g, ' '));
    }
  }
  return map;
}

function collectDtcgTokens(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (Object.hasOwn(node, '$value')) {
    out.push(node);
    return out;
  }
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith('$')) continue;
    collectDtcgTokens(v, out);
  }
  return out;
}

const cssDecls = extractCssDecls(tokensCss);
const dtcgTokens = collectDtcgTokens(dtcg);
assert.ok(dtcgTokens.length >= 60, `Expected >= 60 DTCG tokens, got ${dtcgTokens.length}`);

// 1. Validate DTCG <-> public-tokens.css parity
for (const tok of dtcgTokens) {
  const meta = tok.$extensions?.['com.minhduc'];
  assert.ok(meta && meta.cssVar && meta.cssValue !== undefined, 'DTCG token missing com.minhduc cssVar/cssValue metadata');
  const actual = cssDecls.get(meta.cssVar);
  assert.ok(actual !== undefined, `CSS variable ${meta.cssVar} missing from :root in src/public-tokens.css`);
  assert.equal(actual, meta.cssValue.trim().replace(/\s+/g, ' '), `Token mismatch for ${meta.cssVar}`);
}

// Check all --cb-*, --pub-*, --motion-* defined in :root are represented in DTCG
for (const [varName] of cssDecls.entries()) {
  const found = dtcgTokens.some((t) => t.$extensions?.['com.minhduc']?.cssVar === varName);
  assert.ok(found, `Token ${varName} defined in :root of src/public-tokens.css is missing from tokens.dtcg.json`);
}

// 2. Collect ALL defined --cb-*, --pub-*, --motion-* across non-admin CSS files & prerender
function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'admin-demo') continue;
      walk(full, files);
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

const allSrcFiles = walk(path.join(root, 'src'));
const cssFiles = allSrcFiles.filter((f) => f.endsWith('.css'));
const checkFiles = [...cssFiles, path.join(root, 'scripts', 'prerender.mjs')];

const definedVars = new Set();
const defRe = /(--(?:cb|pub|motion)-[a-z0-9-]+)\s*:/gi;
for (const f of checkFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  let m;
  while ((m = defRe.exec(txt)) !== null) {
    definedVars.add(m[1]);
  }
}

const usedRe = /var\(\s*(--(?:cb|pub|motion)-[a-z0-9-]+)(?:\s*,|\s*\))/gi;
const undefinedRefs = [];
for (const f of checkFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  let m;
  while ((m = usedRe.exec(txt)) !== null) {
    if (!definedVars.has(m[1])) {
      undefinedRefs.push({ file: path.relative(root, f), token: m[1] });
    }
  }
}
assert.equal(undefinedRefs.length, 0, `Undefined CSS custom properties found: ${JSON.stringify(undefinedRefs)}`);

// 3. Verify media-manifest files exist on disk under public/ (if public exists)
const manifestPath = path.join(root, 'src', 'media-manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
for (const [assetPath, info] of Object.entries(manifest)) {
  assert.ok(info.width > 0 && info.height > 0, `Invalid manifest dimensions for ${assetPath}`);
  const relPublic = assetPath.replace(/^\/WebMinhDuc\//, '');
  const fullPublic = path.join(root, 'public', relPublic);
  assert.ok(fs.existsSync(fullPublic), `Missing manifest asset on disk: ${fullPublic}`);
  for (const v of info.variants || []) {
    const vPublic = path.join(root, 'public', v.src.replace(/^\/WebMinhDuc\//, ''));
    assert.ok(fs.existsSync(vPublic), `Missing variant asset on disk: ${vPublic}`);
  }
}

// 4. Verify locked files untouched against baseline commit 7575aeb if reachable in git
let hasBaseCommit = false;
try {
  execFileSync('git', ['cat-file', '-e', '7575aeb^{commit}'], { cwd: root, stdio: 'ignore' });
  hasBaseCommit = true;
} catch {
  hasBaseCommit = false;
}

if (hasBaseCommit) {
  const lockedPaths = [
    'src/Header.tsx',
    'src/sprint-navigation.css',
    'src/locale-selector.css',
    'src/jobs-data.ts',
    'src/partners.ts',
    'cms-v5/src',
    'src/admin-demo',
    'scripts/security',
    '.github/workflows/release-and-rollback.yml',
  ];
  const diffOut = execFileSync('git', ['diff', '7575aeb', '--', ...lockedPaths], { cwd: root, encoding: 'utf8' });
  assert.equal(diffOut.trim(), '', `Locked files modified since 7575aeb:\n${diffOut.slice(0, 400)}`);
} else {
  const jobsData = fs.readFileSync(path.join(root, 'src', 'jobs-data.ts'), 'utf8');
  assert.ok(jobsData.includes("id: 'MD005'") && jobsData.includes("'closed'"), 'MD005 must remain status closed');
}

console.log(`token-parity.check.mjs OK (${dtcgTokens.length} DTCG tokens, 0 undefined refs, ${Object.keys(manifest).length} manifest assets verified, locked surfaces intact)`);
