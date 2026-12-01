import {siteBase} from './pages-paths.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {poster:posterUrl}=JSON.parse(await readFile('src/hero-assets.json','utf8'));
const escapedPoster=posterUrl.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const fontPreloads=[
 `${siteBase}/assets/fonts/plus-jakarta-sans-vietnamese-wght-normal.woff2`,
 `${siteBase}/assets/fonts/be-vietnam-pro-vietnamese-400-normal.woff2`,
];
for (const locale of ['', '/en', '/zh', '/ko', '/ja']) {
 const html=await readFile(`dist${locale}/index.html`,'utf8');
 const head=html.split('</head>')[0];
 const poster=new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bhref="${escapedPoster}")[^>]*>`,'gi');
 assert.equal([...html.matchAll(poster)].length,1,`${locale||'/'}: exactly one poster preload`);
 assert.equal([...head.matchAll(poster)].length,1,`${locale||'/'}: poster preload in head`);
 assert.match(head.match(poster)[0],/fetchpriority="high"/i,`${locale||'/'}: poster priority`);
 for (const fontHref of fontPreloads) {
  const escapedFont=fontHref.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const fontRe=new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bas="font")(?=[^>]*\\btype="font/woff2")(?=[^>]*\\bhref="${escapedFont}")(?=[^>]*\\bcrossorigin\\b)[^>]*>`,'gi');
  assert.equal([...head.matchAll(fontRe)].length,1,`${locale||'/'}: critical font preload in head (${fontHref})`);
 }
 assert.match(head,/<meta\s+name="robots"\s+content="noindex,nofollow"\s*\/?>/i,`${locale||'/'}: noindex preserved`);
 for(const n of [1,2,3,4])assert.doesNotMatch(html,new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bhref="[^"]*edge-${n}(?:-no-noise)?\\.png")[^>]*>`,'i'),`${locale||'/'}: decorative edge ${n} not preloaded`);
}
console.log('PASS homepage poster + self-hosted WOFF2 font preload output');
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
 ['src/Consultation.tsx',['/consultation']],
 ['src/Education.tsx',['/education','/education/tu-xa-quan-tri']],
 ['src/AdminDemo.tsx',['/admin-demo']],
]) {
 const css=dependencyStyles(entry);
 assert.ok(css.some(asset=>!globalCss.includes(asset)),`${entry}: route CSS emitted directly or in a shared imported chunk`);
 for(const locale of ['', '/en', '/zh', '/ko', '/ja'])for(const route of routes){
  const head=(await readFile(`dist${locale}${route}/index.html`,'utf8')).split('</head>')[0];
  for(const asset of css)assert.ok(head.includes(`href="${siteBase}/${asset}"`),`${locale}${route}: stylesheet available before hydration`);
 }
}
console.log('PASS lazy route styles in prerendered head across five locales');
