import {siteBase, sitePath} from './pages-paths.mjs';
import {existsSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const desktopHeroPreloadUrl=sitePath('/assets/minhduc-v6/home-hero-1376.avif').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const mobileHeroPreloadUrl=sitePath('/assets/minhduc-v6/home-hero-mobile-640.avif').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const aboutHeroPreloadUrl=sitePath('/assets/minhduc-v6/about-reception-1024.avif').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const eduHeroPreloadUrl=sitePath('/assets/minhduc-v6/edu-facade-banner-1024.avif').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const beVietnamHref=sitePath('/assets/fonts/be-vietnam-pro-latin-400.woff2').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const montserratHref=sitePath('/assets/fonts/montserrat-latin-700.woff2').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const fontPreloadHref=sitePath('/assets/fonts/inter-latin-wght-normal.woff2').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
for (const locale of ['', '/en', '/zh', '/ko', '/ja']) {
 const html=await readFile(`dist${locale}/index.html`,'utf8');
 const head=html.split('</head>')[0];
 const desktopHero=new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bas="image")(?=[^>]*\\bhref="${desktopHeroPreloadUrl}")[^>]*>`,'gi');
 const mobileHero=new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bas="image")(?=[^>]*\\bhref="${mobileHeroPreloadUrl}")[^>]*>`,'gi');
 assert.equal([...html.matchAll(desktopHero)].length,1,`${locale||'/'}: exactly one desktop hero-arch preload`);
 assert.equal([...head.matchAll(desktopHero)].length,1,`${locale||'/'}: desktop hero-arch preload in head`);
 assert.match(head.match(desktopHero)[0],/fetchpriority="high"/i,`${locale||'/'}: desktop hero priority`);
 assert.equal([...html.matchAll(mobileHero)].length,1,`${locale||'/'}: exactly one mobile hero-arch preload`);
 assert.match(head.match(mobileHero)[0],/media="\(max-width:\s*767px\)"/i,`${locale||'/'}: mobile hero media query`);
 for (const [label, href] of [['Be Vietnam Pro', beVietnamHref], ['Montserrat', montserratHref], ['Inter', fontPreloadHref]]) {
  const fontPreloads=[...head.matchAll(new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bas="font")(?=[^>]*\\bhref="${href}")[^>]*>`,'gi'))];
  assert.equal(fontPreloads.length,1,`${locale||'/'}: exactly one ${label} latin font preload in head`);
  assert.match(fontPreloads[0][0],/crossorigin/i,`${locale||'/'}: ${label} font preload includes crossorigin`);
 }
 for(const n of [1,2,3,4])assert.doesNotMatch(html,new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bhref="[^"]*edge-${n}(?:-no-noise)?\\.png")[^>]*>`,'i'),`${locale||'/'}: decorative edge ${n} not preloaded`);
 const aboutHead=(await readFile(`dist${locale}/about-us/index.html`,'utf8')).split('</head>')[0];
 assert.ok(new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bas="image")(?=[^>]*\\bhref="${aboutHeroPreloadUrl}")[^>]*>`,'i').test(aboutHead),`${locale}/about-us: preloads about-reception AVIF`);
 const eduHead=(await readFile(`dist${locale}/education/index.html`,'utf8')).split('</head>')[0];
 assert.ok(new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bas="image")(?=[^>]*\\bhref="${eduHeroPreloadUrl}")[^>]*>`,'i').test(eduHead),`${locale}/education: preloads edu-facade-banner AVIF`);
}
console.log('PASS homepage preload output');
const manifestPath=existsSync('dist/.vite/manifest.json')?'dist/.vite/manifest.json':'node_modules/.cache/vite-client-manifest.json';
const manifest=JSON.parse(await readFile(manifestPath,'utf8'));
function dependencyStyles(entry,seen=new Set()) {
 if(seen.has(entry))return [];
 seen.add(entry);const chunk=manifest[entry];assert.ok(chunk,`known manifest chunk: ${entry}`);
 return [...new Set([...(chunk.css||[]),...(chunk.imports||[]).flatMap(key=>dependencyStyles(key,seen))])];
}
const globalCss=manifest['index.html'].css||[];
for(const [entry,routes] of [
 ['src/pages/info/AboutPage.tsx',['/about-us']],
 ['src/pages/info/ServicesPages.tsx',['/services','/services/labor-supply','/services/recruitment','/services/hr-consulting']],
 ['src/pages/info/PartnersPage.tsx',['/partners']],
 ['src/EditorialPages.tsx',['/news','/news/ho-so-xin-viec','/events','/events/ngay-hoi-ket-noi-viec-lam','/privacy-policy','/terms-of-use']],
 ['src/JobsPages.tsx',['/careers','/jobs','/saved-jobs','/jobs/cong-nhan-lap-rap-bac-ninh']],
 ['src/Contact.tsx',['/contact']],
 ['src/Consultation.tsx',['/consultation']],
 ['src/Education.tsx',['/education','/education/tu-xa-quan-tri']],
]) {
 const css=dependencyStyles(entry);
 assert.ok(css.some(asset=>!globalCss.includes(asset)),`${entry}: route CSS emitted directly or in a shared imported chunk`);
 for(const locale of ['', '/en', '/zh', '/ko', '/ja'])for(const route of routes){
  const head=(await readFile(`dist${locale}${route}/index.html`,'utf8')).split('</head>')[0];
  for(const asset of css)assert.ok(head.includes(`href="${siteBase}/${asset}"`),`${locale}${route}: stylesheet available before hydration`);
 }
}
const cmsHead=(await readFile('dist/admin-demo/index.html','utf8')).split('</head>')[0];
assert.match(cmsHead,new RegExp(`href="${siteBase}/admin-demo/assets/[^"]+\\.css"`),'isolated CMS sub-build loads its own stylesheet bundle');
for(const asset of globalCss)assert.ok(!cmsHead.includes(`href="${siteBase}/${asset}"`),'isolated CMS sub-build excludes Public global CSS');
console.log('PASS lazy route styles in prerendered head across five locales + isolated /admin-demo/');
