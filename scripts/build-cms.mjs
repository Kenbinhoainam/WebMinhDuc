import { execFileSync } from 'node:child_process';
import { access, copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { base as hostingBase } from './hosting-profile.mjs';

export const HOSTING_PROFILES = Object.freeze({
  '': Object.freeze({
    hb: '',
    publicHome: '/',
    cb: '/admin-demo',
    cmsBase: '/admin-demo/',
  }),
  '/WebMinhDuc': Object.freeze({
    hb: '/WebMinhDuc',
    publicHome: '/WebMinhDuc/',
    cb: '/WebMinhDuc/admin-demo',
    cmsBase: '/WebMinhDuc/admin-demo/',
  }),
});

export const LOCALE_SHIMS = Object.freeze([
  ['en', 'en'],
  ['zh', 'zh-Hans'],
  ['ko', 'ko'],
  ['ja', 'ja'],
]);

const LOCALE_SHIM_MAP = new Map(LOCALE_SHIMS);

// Pure static inline scripts (zero template interpolation in JS body) reading allowlisted data-* attributes.
export const LOCALE_SHIM_SCRIPT_BODY =
  "(function(){try{var s=document.currentScript||document.getElementById('mdv-cms-locale-shim');if(!s)return;var base=s.getAttribute('data-cms-base')||'';var loc=s.getAttribute('data-locale')||'';if(!/^(?:\\/[A-Za-z0-9_-]+)?\\/admin-demo\\/$/.test(base)||!/^(?:en|zh|ko|ja)$/.test(loc))return;var p=new URLSearchParams(location.search);if(!p.has('returnLocale'))p.set('returnLocale',loc);var h=location.hash||'';location.replace(base+'?'+p.toString()+h);}catch(e){}})();";

export const REDIRECT_SCRIPT_BODY =
  "(function(){try{var el=document.currentScript||document.getElementById('mdv-spa-redirect');if(!el)return;var hb=el.getAttribute('data-hb')||'';var cb=el.getAttribute('data-cb')||'';var cmsBase=el.getAttribute('data-cms-base')||'';if(!/^(?:|\\/[A-Za-z0-9_-]+)$/.test(hb))return;if(cb!==hb+'/admin-demo'||cmsBase!==hb+'/admin-demo/')return;var p=location.pathname||'/';var q=location.search||'';var h=location.hash||'';var safePath=/^\\/(?![/\\\\])[^\\u0000-\\u001F]*$/;var target=p+q+h;if(!safePath.test(p)||!safePath.test(target))return;if(p===cb||p.indexOf(cb+'/')===0){if(p===cmsBase&&!q&&!h)return;sessionStorage.setItem('mdv.cms.spa_redirect',target);location.replace(cmsBase);return;}if(new URLSearchParams(q).get('demoPreview')==='1'){if(hb&&p!==hb&&p.indexOf(hb+'/')!==0)return;var rel=hb?(p.slice(hb.length)||'/'):p;var m=rel.match(/^\\/(en|zh|ko|ja)(?:\\/|$)/);var lp=m?'/'+m[1]:'';var sub=lp?(rel.slice(lp.length)||'/'):rel;var dest=sub.indexOf('/news/')===0?hb+lp+'/news/?demoPreview=1':sub.indexOf('/events/')===0?hb+lp+'/events/?demoPreview=1':sub.indexOf('/jobs/')===0?hb+lp+'/jobs/?demoPreview=1':(sub==='/about-us'||sub.indexOf('/about-us/')===0)?hb+lp+'/about-us/?demoPreview=1':(sub==='/education'||sub.indexOf('/education/')===0)?hb+lp+'/education/?demoPreview=1':hb+lp+'/?demoPreview=1';if(!safePath.test(dest)||dest===target)return;sessionStorage.setItem('mdv.public.spa_redirect',target);location.replace(dest);}}catch(e){}})();";

export function resolveHostingProfile(base = hostingBase) {
  if (!Object.prototype.hasOwnProperty.call(HOSTING_PROFILES, base)) {
    throw new Error(`Unsupported hostingBase: ${String(base)}`);
  }
  return HOSTING_PROFILES[base];
}

export function buildLocaleShimHtml(locale, base = hostingBase) {
  const profile = resolveHostingProfile(base);
  const langTag = LOCALE_SHIM_MAP.get(locale);
  if (!langTag) {
    throw new Error(`Unsupported locale shim: ${String(locale)}`);
  }
  const fallbackUrl = `${profile.cmsBase}?returnLocale=${locale}`;
  const shimScript =
    `<script id="mdv-cms-locale-shim" data-cms-base="${profile.cmsBase}" data-locale="${locale}">` +
    LOCALE_SHIM_SCRIPT_BODY +
    '</script>';
  return `<!doctype html><html lang="${langTag}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="refresh" content="0;url=${fallbackUrl}"><title>CMS Demo V5.1 | Minh Đức Vina</title>${shimScript}</head><body><main><a href="${fallbackUrl}">Mở CMS Demo V5.1</a></main></body></html>`;
}

export function build404Html(template404Raw, base = hostingBase) {
  const profile = resolveHostingProfile(base);
  const redirectScript =
    `<script id="mdv-spa-redirect" data-hb="${profile.hb}" data-cb="${profile.cb}" data-cms-base="${profile.cmsBase}">` +
    REDIRECT_SCRIPT_BODY +
    '</script>';
  const template404 = template404Raw.replaceAll('/WebMinhDuc/', profile.publicHome);
  return template404.includes('</head>')
    ? template404.replace('</head>', () => `  ${redirectScript}\n</head>`)
    : `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Không tìm thấy trang | Minh Đức Vina</title>${redirectScript}</head><body><main><h1>Không tìm thấy trang</h1><a href="${profile.publicHome}">Về trang chủ Minh Đức</a></main></body></html>`;
}

const HOSTING_PROFILE = resolveHostingProfile(hostingBase);
const CMS_DIR = join(process.cwd(), 'cms-v5');
const CMS_DIST_DIR = join(process.cwd(), 'dist', 'admin-demo');
const CMS_BASE_PATH = HOSTING_PROFILE.cmsBase;

const CMS_STATIC_ROUTES = [
  'dashboard',
  'notifications',
  'pages',
  'pages/home',
  'pages/about-overview',
  'pages/about-milestones',
  'pages/about-profile',
  'pages/about-activities',
  'pages/about',
  'pages/services',
  'pages/jobs',
  'pages/news',
  'pages/events',
  'pages/partners',
  'pages/education',
  'pages/contact',
  'pages/contact-general',
  'pages/contact-b2b',
  'services',
  'services/labor-supply',
  'services/recruitment',
  'services/hr-consulting',
  'services/training-consulting',
  'services/headhunting',
  'articles',
  'articles/new',
  'articles/art-01',
  'articles/art-02',
  'articles/art-03',
  'articles/art-04',
  'translations',
  'media',
  'leads',
  'leads/duplicates',
  'leads/lead-01',
  'leads/lead-02',
  'leads/lead-03',
  'leads/lead-04',
  'leads/lead-05',
  'leads/lead-06',
  'jobs',
  'jobs/job-01',
  'jobs/job-02',
  'jobs/job-03',
  'jobs/job-04',
  'jobs/job-05',
  'jobs/job-06',
  'jobs/job-07',
  'jobs/job-08',
  'admissions-internal',
  'exports',
  'reports',
  'marketing/seo',
  'ai',
  'ai/studio',
  'ai/translate',
  'integrations',
  'system/audit',
  'system/accounts',
  'system/settings',
  'system/states',
  'settings/security',
  'login',
  'login/mfa-verify',
  '_specimen',
];

async function ensureCmsDependencies() {
  const viteScript = join(CMS_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
  try {
    await access(viteScript);
    return viteScript;
  } catch {
    if (process.platform === 'win32') {
      execFileSync('cmd.exe', ['/c', 'npm.cmd', 'ci', '--prefix', 'cms-v5', '--no-audit', '--no-fund'], {
        stdio: 'inherit',
      });
    } else {
      execFileSync('npm', ['ci', '--prefix', 'cms-v5', '--no-audit', '--no-fund'], {
        stdio: 'inherit',
      });
    }
    return viteScript;
  }
}

async function main() {
  const viteScript = await ensureCmsDependencies();

  execFileSync(process.execPath, [viteScript, 'build'], {
    cwd: CMS_DIR,
    stdio: 'inherit',
    env: {
      ...process.env,
      CMS_BASE_PATH,
      CMS_OUT_DIR: '../dist/admin-demo',
    },
  });

  const cmsEntryHtml = await readFile(join(CMS_DIST_DIR, 'index.html'), 'utf8');
  for (const route of CMS_STATIC_ROUTES) {
    const outDir = join(CMS_DIST_DIR, route);
    await mkdir(outDir, { recursive: true });
    await writeFile(join(outDir, 'index.html'), cmsEntryHtml, 'utf8');
  }

  for (const [locale] of LOCALE_SHIMS) {
    const shimDir = join('dist', locale, 'admin-demo');
    await mkdir(shimDir, { recursive: true });
    await writeFile(join(shimDir, 'index.html'), buildLocaleShimHtml(locale, hostingBase), 'utf8');
  }

  const template404Raw = await readFile(join('public', '404.html'), 'utf8');
  const final404 = build404Html(template404Raw, hostingBase);
  await writeFile(join('dist', '404.html'), final404, 'utf8');

  // Preserve Vite client manifest outside dist/ for internal preload tests while stripping .vite/ from shipped artifact
  const viteManifestPath = join('dist', '.vite', 'manifest.json');
  try {
    await access(viteManifestPath);
    await mkdir(join('node_modules', '.cache'), { recursive: true });
    await copyFile(viteManifestPath, join('node_modules', '.cache', 'vite-client-manifest.json'));
  } catch {
    // ignore if absent
  }
  await rm(join('dist', '.vite'), { recursive: true, force: true });

  console.log(
    `PASS build-cms: built CMS V5.1 at ${CMS_BASE_PATH} (${CMS_STATIC_ROUTES.length} deep-link routes, 4 locale handoffs, SPA 404 recovery, dist/.vite pruned; live Public partner logos preserved)`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
