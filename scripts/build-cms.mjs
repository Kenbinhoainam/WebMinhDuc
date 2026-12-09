import { execFileSync } from 'node:child_process';
import { access, copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { base as hostingBase } from './hosting-profile.mjs';

const CMS_DIR = join(process.cwd(), 'cms-v5');
const CMS_DIST_DIR = join(process.cwd(), 'dist', 'admin-demo');
const CMS_BASE_PATH = `${hostingBase}/admin-demo/`;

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

  for (const [locale, langTag] of [
    ['en', 'en'],
    ['zh', 'zh-Hans'],
    ['ko', 'ko'],
    ['ja', 'ja'],
  ]) {
    const shimDir = join('dist', locale, 'admin-demo');
    const fallbackUrl = `${CMS_BASE_PATH}?returnLocale=${locale}`;
    await mkdir(shimDir, { recursive: true });
    await writeFile(
      join(shimDir, 'index.html'),
      `<!doctype html><html lang="${langTag}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="refresh" content="0;url=${fallbackUrl}"><title>CMS Demo V5.1 | Minh Đức Vina</title><script>var p=new URLSearchParams(location.search);if(!p.has('returnLocale'))p.set('returnLocale','${locale}');location.replace(${JSON.stringify(CMS_BASE_PATH)}+'?'+p.toString());</script></head><body><main><a href="${fallbackUrl}">Mở CMS Demo V5.1</a></main></body></html>`,
      'utf8',
    );
  }

  const publicHome = hostingBase ? `${hostingBase}/` : '/';
  const cmsBaseNoSlash = `${hostingBase}/admin-demo`;
  const redirectScript = `<script>(function(){try{var p=location.pathname||'/';var q=location.search||'';var h=location.hash||'';var cb=${JSON.stringify(cmsBaseNoSlash)};if(p===cb||p.indexOf(cb+'/')===0){sessionStorage.setItem('mdv.cms.spa_redirect',p+q+h);location.replace(${JSON.stringify(CMS_BASE_PATH)});return;}if(new URLSearchParams(q).get('demoPreview')==='1'){var hb=${JSON.stringify(hostingBase)};var rel=hb&&p.indexOf(hb)===0?p.slice(hb.length):p;var m=rel.match(/^\\/(en|zh|ko|ja)(?:\\/|$)/);var lp=m?'/'+m[1]:'';var dest=rel.indexOf('/news/')>=0?hb+lp+'/news/?demoPreview=1':rel.indexOf('/jobs/')>=0?hb+lp+'/jobs/?demoPreview=1':rel.indexOf('/about-us')>=0?hb+lp+'/about-us/?demoPreview=1':rel.indexOf('/education')>=0?hb+lp+'/education/?demoPreview=1':hb+lp+'/?demoPreview=1';sessionStorage.setItem('mdv.public.spa_redirect',p+q+h);location.replace(dest);}}catch(e){}})();</script>`;
  const template404 = (await readFile(join('public', '404.html'), 'utf8'))
    .replaceAll('/WebMinhDuc/', publicHome);
  const final404 = template404.includes('</head>')
    ? template404.replace('</head>', `  ${redirectScript}\n</head>`)
    : `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Không tìm thấy trang | Minh Đức Vina</title>${redirectScript}</head><body><main><h1>Không tìm thấy trang</h1><a href="${publicHome}">Về trang chủ Minh Đức</a></main></body></html>`;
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

main();
