import {siteBase, sitePath} from './pages-paths.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {poster:posterUrl, posterSources}=JSON.parse(await readFile('src/hero-assets.json','utf8'));
const expectedPosterPreloadUrl=posterSources?.avif ? Object.values(posterSources.avif).at(-1) : posterUrl;
const escapedPoster=expectedPosterPreloadUrl.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const fontPreloadHref=sitePath('/assets/fonts/inter-latin-wght-normal.woff2').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
for (const locale of ['', '/en', '/zh', '/ko', '/ja']) {
 const html=await readFile(`dist${locale}/index.html`,'utf8');
 const head=html.split('</head>')[0];
 const poster=new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bas="image")(?=[^>]*\\bhref="${escapedPoster}")[^>]*>`,'gi');
 assert.equal([...html.matchAll(poster)].length,1,`${locale||'/'}: exactly one poster preload`);
 assert.equal([...head.matchAll(poster)].length,1,`${locale||'/'}: poster preload in head`);
 assert.match(head.match(poster)[0],/fetchpriority="high"/i,`${locale||'/'}: poster priority`);
 const fontPreloads=[...head.matchAll(new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bas="font")(?=[^>]*\\bhref="${fontPreloadHref}")[^>]*>`,'gi'))];
 assert.equal(fontPreloads.length,1,`${locale||'/'}: exactly one Inter latin font preload in head`);
 assert.match(fontPreloads[0][0],/crossorigin/i,`${locale||'/'}: font preload includes crossorigin`);
 for(const n of [1,2,3,4])assert.doesNotMatch(html,new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bhref="[^"]*edge-${n}(?:-no-noise)?\\.png")[^>]*>`,'i'),`${locale||'/'}: decorative edge ${n} not preloaded`);
}
console.log('PASS homepage preload output');
const manifest=JSON.parse(await readFile('dist/.vite/manifest.json','utf8'));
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
