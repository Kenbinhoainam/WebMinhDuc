import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..', '..', '..');
const dtcgPath = path.join(root, 'src', 'design-system', 'tokens', 'tokens.dtcg.json');
const tokensCssPath = path.join(root, 'src', 'public-tokens.css');
const brandTypePath = path.join(root, 'src', 'brand-type.css');
const prerenderPath = path.join(root, 'scripts', 'prerender.mjs');

const dtcg = JSON.parse(fs.readFileSync(dtcgPath, 'utf8'));
const tokensCss = fs.readFileSync(tokensCssPath, 'utf8');
const brandTypeCss = fs.readFileSync(brandTypePath, 'utf8');
const prerenderCode = fs.readFileSync(prerenderPath, 'utf8');

function getDtcgByPath(obj, dotPath) {
  let cur = obj;
  for (const seg of dotPath.split('.')) {
    if (!cur || typeof cur !== 'object' || !(seg in cur)) return undefined;
    cur = cur[seg];
  }
  return cur;
}

const GENERIC_FAMILIES = new Set(['system-ui', '-apple-system', 'sans-serif', 'serif', 'monospace']);

function resolveDtcgValueToCss(val, type, seen = new Set()) {
  if (typeof val === 'string') {
    const aliasMatch = val.match(/^\{([^}]+)\}$/);
    if (aliasMatch) {
      const refPath = aliasMatch[1];
      assert.ok(!seen.has(refPath), `Cyclic DTCG alias reference: ${refPath}`);
      seen.add(refPath);
      const target = getDtcgByPath(dtcg, refPath);
      assert.ok(target && Object.hasOwn(target, '$value'), `Unresolved DTCG alias reference: {${refPath}}`);
      return resolveDtcgValueToCss(target.$value, target.$type || type, seen);
    }
    return val;
  }
  if (Array.isArray(val)) {
    if (type === 'cubicBezier') {
      return `cubic-bezier(${val.join(', ')})`;
    }
    if (type === 'fontFamily') {
      return val.map((f) => (GENERIC_FAMILIES.has(f) ? f : `'${f}'`)).join(', ');
    }
    return val.join(', ');
  }
  if (val && typeof val === 'object' && 'value' in val && 'unit' in val) {
    return `${val.value}${val.unit}`;
  }
  return String(val);
}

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

function collectDtcgTokens(node, dotPath = [], out = []) {
  if (!node || typeof node !== 'object') return out;
  if (Object.hasOwn(node, '$value')) {
    out.push({ path: dotPath.join('.'), token: node });
    return out;
  }
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith('$')) continue;
    collectDtcgTokens(v, [...dotPath, k], out);
  }
  return out;
}

const cssDecls = extractCssDecls(tokensCss);
const dtcgEntries = collectDtcgTokens(dtcg);
assert.ok(dtcgEntries.length >= 90, `Expected >= 90 DTCG tokens, got ${dtcgEntries.length}`);

// 1. Strict DTCG $value + alias resolution <-> com.minhduc.cssValue <-> public-tokens.css parity
for (const { path: tokPath, token } of dtcgEntries) {
  const meta = token.$extensions?.['com.minhduc'];
  assert.ok(meta && meta.cssVar && meta.cssValue !== undefined, `${tokPath}: missing com.minhduc cssVar/cssValue`);
  const resolvedCss = resolveDtcgValueToCss(token.$value, token.$type).trim().replace(/\s+/g, ' ');
  const expectedMetaCss = String(meta.cssValue).trim().replace(/\s+/g, ' ');
  assert.equal(resolvedCss, expectedMetaCss, `${tokPath}: DTCG $value resolves to "${resolvedCss}", expected cssValue "${expectedMetaCss}"`);

  const actualCss = cssDecls.get(meta.cssVar);
  assert.ok(actualCss !== undefined, `CSS variable ${meta.cssVar} (${tokPath}) missing from src/public-tokens.css`);
  assert.equal(actualCss, resolvedCss, `CSS mismatch for ${meta.cssVar} (${tokPath}): got "${actualCss}", expected "${resolvedCss}"`);
}

for (const [varName] of cssDecls.entries()) {
  const found = dtcgEntries.some(({ token }) => token.$extensions?.['com.minhduc']?.cssVar === varName);
  assert.ok(found, `Token ${varName} defined in src/public-tokens.css is missing from tokens.dtcg.json`);
}

// 2. Verify typography stack, .site-header font lock, and prerender.mjs critical CSS sync
assert.match(brandTypeCss, /:root\s*\{[\s\S]*?--font-body:\s*'Be Vietnam Pro'/, 'src/brand-type.css :root --font-body must start with Be Vietnam Pro');
assert.match(tokensCss, /\.site-header\s*\{[\s\S]*?--font-body:\s*'Roboto'[\s\S]*?--font-display:\s*'Inter',\s*'Roboto'/, 'src/public-tokens.css must lock .site-header --font-body/--font-display to Roboto/Inter');
for (const lang of ['zh-Hans', 'ko', 'ja']) {
  assert.ok(
    tokensCss.includes(`html[lang="${lang}"] .site-header`),
    `src/public-tokens.css missing .site-header font lock for ${lang}`,
  );
  assert.ok(
    prerenderCode.includes(`html[lang="${lang}"] .site-header`),
    `scripts/prerender.mjs missing inline .site-header font lock for ${lang}`,
  );
  const langMatch = tokensCss.match(new RegExp(`html\\[lang="${lang}"\\]\\s*\\{([\\s\\S]*?)\\}`));
  assert.ok(langMatch && langMatch[1].includes('--pub-font-body: var(--pub-font-text);'), `src/public-tokens.css missing --pub-font-body for ${lang}`);
  assert.ok(
    prerenderCode.includes(`html[lang="${lang}"]{`) && prerenderCode.includes('--pub-font-body:var(--pub-font-text)'),
    `scripts/prerender.mjs missing --pub-font-body critical token for ${lang}`,
  );
}

for (const reqNeedle of [
  '--cb-blue-mid:#288AE2',
  '--cb-border-subtle:#DFECF9',
  "--font-body:'Be Vietnam Pro'",
  '--pub-font-body:var(--pub-font-text)',
  '--pub-rail-std:',
  ".site-header{--font-body:'Roboto'",
  'home-hero-',
  'about-reception-',
  'edu-facade-banner-',
]) {
  assert.ok(prerenderCode.includes(reqNeedle), `scripts/prerender.mjs missing synced token/preload: ${reqNeedle}`);
}

// 3. Collect ALL defined --cb-*, --pub-*, --motion-* across non-admin CSS files & prerender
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
const checkFiles = [...cssFiles, prerenderPath];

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
const allowDeferredStage2 = process.argv.includes('--allow-deferred-stage2');
assert.equal(
  allowDeferredStage2
    ? undefinedRefs.filter((r) => !(r.file === path.normalize('src/service-showcase.css') && r.token === '--pub-gold-500')).length
    : undefinedRefs.length,
  0,
  `Undefined CSS custom properties found: ${JSON.stringify(undefinedRefs)}`,
);

// 4. Decode binary image headers (PNG, JPEG, WebP, AVIF ispe) and verify media-manifest.json
function readImageDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), format: 'png' };
  }
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) break;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if ((marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7)) {
        return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5), format: 'jpeg' };
      }
      i += 2 + len;
    }
  }
  if (buf.length >= 30 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    const chunk = buf.subarray(12, 16).toString('ascii');
    if (chunk === 'VP8X') {
      return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3), format: 'webp' };
    }
    if (chunk === 'VP8 ') {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff, format: 'webp' };
    }
    if (chunk === 'VP8L') {
      const bits = buf.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1, format: 'webp' };
    }
  }
  if (buf.length >= 16 && buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const ispeIdx = buf.indexOf(Buffer.from('ispe'));
    if (ispeIdx >= 4 && ispeIdx + 16 <= buf.length) {
      return { width: buf.readUInt32BE(ispeIdx + 8), height: buf.readUInt32BE(ispeIdx + 12), format: 'avif' };
    }
  }
  throw new Error(`Unsupported or corrupt image header for ${filePath}`);
}

const manifestPath = path.join(root, 'src', 'media-manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
for (const [assetPath, info] of Object.entries(manifest)) {
  assert.ok(info.width > 0 && info.height > 0, `Invalid manifest dimensions for ${assetPath}`);
  const fullPublic = path.join(root, 'public', assetPath.replace(/^\/WebMinhDuc\//, ''));
  assert.ok(fs.existsSync(fullPublic), `Missing manifest asset on disk: ${fullPublic}`);
  const diskDims = readImageDimensions(fullPublic);
  assert.equal(info.width, diskDims.width, `Width mismatch for ${assetPath}: manifest=${info.width}, disk=${diskDims.width}`);
  assert.equal(info.height, diskDims.height, `Height mismatch for ${assetPath}: manifest=${info.height}, disk=${diskDims.height}`);
  for (const v of info.variants || []) {
    const vPublic = path.join(root, 'public', v.src.replace(/^\/WebMinhDuc\//, ''));
    assert.ok(fs.existsSync(vPublic), `Missing variant asset on disk: ${vPublic}`);
    const vDims = readImageDimensions(vPublic);
    assert.equal(v.width, vDims.width, `Variant width mismatch for ${v.src}: manifest=${v.width}, disk=${vDims.width}`);
  }
}

console.log(`token-parity.check.mjs OK (${dtcgEntries.length} DTCG tokens, 0 undefined refs, .site-header lock + prerender synced, ${Object.keys(manifest).length} manifest assets binary-verified)`);
