import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {adaptHostingPaths, base as hostingBase} from './hosting-profile.mjs';
import {pages,render,localizedSeo,locales,languageTags,localizedPath,loadLocale} from '../.ssr/entry-server.js';
await Promise.all(locales.map(loadLocale));
const template=await readFile('dist/index.html','utf8');
const manifest=JSON.parse(await readFile('dist/.vite/manifest.json','utf8'));
 const styledRoutes=[
 [/^\/about-us$/,'src/pages/info/AboutPage.tsx'],
 [/^\/services(?:\/|$)/,'src/pages/info/ServicesPages.tsx'],
 [/^\/partners$/,'src/pages/info/PartnersPage.tsx'],
 [/^\/(?:news(?:\/|$)|events(?:\/|$)|privacy-policy$|terms-of-use$)/,'src/EditorialPages.tsx'],
 [/^\/(?:jobs(?:\/|$)|saved-jobs$|careers$)/,'src/JobsPages.tsx'],
 [/^\/contact$/,'src/Contact.tsx'],
 [/^\/education(?:\/|$)/,'src/Education.tsx'],
 [/^\/consultation$/,'src/Consultation.tsx'],
 [/^\/admin-demo$/,'src/AdminDemo.tsx'],
];
function routeStyles(path){
 const entry=styledRoutes.find(([pattern])=>pattern.test(path))?.[1];
 const seen=new Set(),styles=new Set();
 function visit(key){
  if(seen.has(key))return;
  seen.add(key);
  const chunk=manifest[key];
  if(!chunk)throw new Error(`Missing client manifest entry: ${key}`);
  for(const dependency of chunk.imports||[])visit(dependency);
  for(const css of chunk.css||[])styles.add(css);
 }
 if(entry)visit(entry);
 return styles;
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const heroAssets=JSON.parse(adaptHostingPaths(await readFile('src/hero-assets.json','utf8')));
const posterPreload=`<link rel="preload" as="image" href="${heroAssets.poster}" fetchPriority="high"/>`;
const interFontPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${hostingBase}/assets/fonts/inter-latin-wght-normal.woff2`)}" crossorigin/>`;
const interViFontPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${hostingBase}/assets/fonts/inter-vietnamese-wght-normal.woff2`)}" crossorigin/>`;
const avifSources=heroAssets.posterSources?.avif;
const avifSorted=avifSources?Object.entries(avifSources).sort(([a],[b])=>Number(a)-Number(b)):[];
const homePosterHref=avifSources?(avifSources['1024']??avifSorted.at(-1)?.[1]??heroAssets.poster):heroAssets.poster;
const homePosterPreload=avifSources&&avifSorted.length
 ? `<link rel="preload" as="image" href="${escape(homePosterHref)}" imagesrcset="${escape(avifSorted.map(([w,src])=>`${src} ${w}w`).join(', '))}" imagesizes="100vw" type="image/avif" fetchpriority="high"/>`
 : `<link rel="preload" as="image" href="${escape(heroAssets.poster)}" fetchpriority="high"/>`;
const fontBase=`${hostingBase}/assets/fonts`;
const homeCriticalCss=`<style id="pub-critical-css">${[
`@font-face{font-family:'Inter';font-style:normal;font-display:swap;font-weight:100 900;src:url(${fontBase}/inter-vietnamese-wght-normal.woff2) format('woff2-variations');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}`,
`@font-face{font-family:'Inter';font-style:normal;font-display:swap;font-weight:100 900;src:url(${fontBase}/inter-latin-wght-normal.woff2) format('woff2-variations');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`,
`@font-face{font-family:'Roboto';font-style:normal;font-display:swap;font-weight:100 900;src:url(${fontBase}/roboto-vietnamese-wght-normal.woff2) format('woff2-variations');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}`,
`@font-face{font-family:'Roboto';font-style:normal;font-display:swap;font-weight:100 900;src:url(${fontBase}/roboto-latin-wght-normal.woff2) format('woff2-variations');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`,
`:root{--md-surface:#fff;--md-surface-blue:#eaf4ff;--md-ink:#183653;--md-blue:#1b489d;--md-red:#bd1e2d;--md-red-hover:#971827;--md-rule:#c6d9ec;--md-focus:#075fb9;--md-radius-md:12px;--md-radius-pill:999px;--md-radius-control:var(--md-radius-pill);--font-body:'Roboto',system-ui,-apple-system,sans-serif;--font-display:'Inter','Roboto',system-ui,-apple-system,sans-serif;--header-height:72px}`,
`@media(min-width:768px){:root{--header-height:80px}}`,
`*{box-sizing:border-box}html{scroll-padding-top:100px}body{margin:0;font-family:var(--font-body);font-size:15px;line-height:1.65;color:var(--md-ink);background:#fff}a{color:inherit;text-decoration:none}img{display:block;max-width:100%;height:auto}button{font:inherit;cursor:pointer;color:inherit}.sr-only,.motion-sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.skip-link{position:fixed;left:20px;top:-100px;z-index:500;background:#fff;color:var(--md-red);padding:15px}.skip-link:focus{top:16px}`,
`.btn{display:inline-flex;align-items:center;justify-content:center;gap:12px;min-height:46px;padding:12px 23px;border:1px solid var(--md-red);border-radius:var(--md-radius-control);background:var(--md-red);color:#fff;font-size:13px;font-weight:600;line-height:1.4;width:fit-content}.btn-secondary{background:transparent;color:var(--md-ink);border-color:#bcbcbc}`,
`.site-header.site-header{--header-ink:var(--md-ink);--header-control:var(--md-surface-blue);position:sticky;inset:0 0 auto;z-index:40;width:100%;color:var(--header-ink);background:#fff;box-shadow:0 1px 0 #193d6714}.site-header .header-shell{width:min(1680px,calc(100% - clamp(24px,6vw,96px)));margin-inline:auto}.site-header .header-inner{display:flex;align-items:center;justify-content:space-between;height:72px;gap:12px}.site-header .brand{display:block;flex:none;width:76px;height:58px}.site-header .brand img{display:block;width:100%;height:100%;object-fit:contain}.site-header .header-actions{display:flex;align-items:center;gap:6px;flex:none}.site-header :is(.header-search,.header-saved,.menu-button,.language-trigger){display:flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;height:44px;border:1px solid transparent;border-radius:var(--md-radius-control);color:var(--header-ink);background:var(--header-control)}.site-header :is(.header-search,.header-saved,.menu-button){position:relative;flex:0 0 44px;width:44px;padding:0}.site-header .header-search span{display:none}.site-header .header-saved>.header-saved-count{position:absolute;inset:-2px -2px auto auto;display:grid;place-items:center;min-width:20px;height:20px;padding:0 4px;border:2px solid #fff;border-radius:999px;background:#c92132;color:#fff;font:700 11px/1 var(--font-body)}.desktop-nav,.language-panel[hidden],.desktop-subnav[hidden]{display:none}`,
`.language-selector{position:relative;flex:none}.language-trigger{display:flex;align-items:center;gap:6px;min-height:44px;padding:7px 10px;border:1px solid rgba(255,255,255,.4);border-radius:999px;background:rgba(255,255,255,.12);color:inherit;font-size:12px;font-weight:700;white-space:nowrap}.locale-flag{display:block;width:23px;height:15px;border-radius:2px;overflow:hidden}.language-chevron{width:14px;height:14px}`,
`@media(max-width:380px){.site-header .header-actions{gap:3px}.site-header .brand{width:64px}.site-header .language-trigger{min-width:44px;justify-content:center;padding-inline:6px}.site-header .language-trigger .language-chevron{display:none}}@media(max-width:390px){.language-label{display:none}}`,
`@media(min-width:768px){.site-header .header-inner{height:80px}.site-header .brand{width:92px;height:66px}.site-header .header-actions{gap:10px}}`,
`@media(min-width:1024px){.site-header[data-home="true"]{position:fixed}.site-header[data-home="true"]:not(.is-scrolled){--header-ink:#fff;--header-control:#152842c2;background:linear-gradient(to bottom,rgba(10,25,47,.82),rgba(10,25,47,.56) 72%,transparent);box-shadow:none}.site-header[data-home="true"]:not(.is-scrolled) .brand{width:104px;height:60px;padding:5px 11px;border-radius:var(--md-radius-md);background:rgba(255,255,255,.95);box-shadow:0 4px 16px rgba(8,22,42,.26)}}`,
`@media(max-width:1279px),(max-width:1400px) and (pointer:coarse){.site-header.site-header[data-home="true"]{--header-ink:var(--md-ink);--header-control:var(--md-surface-blue);position:sticky;background:#fff;box-shadow:0 1px 0 #193d6714}.site-header.site-header[data-home="true"]:not(.is-scrolled) .brand{width:92px;height:66px;padding:0;border-radius:0;background:transparent;box-shadow:none}}`,
`@media(max-width:767px){.site-header.site-header[data-home="true"]:not(.is-scrolled) .brand{width:76px;height:58px}}`,
`@media(min-width:1280px){.site-header .header-inner{gap:clamp(18px,2.2vw,42px)}.desktop-nav{display:block;flex:1;min-width:0}.desktop-nav>ul{display:flex;justify-content:space-evenly;align-items:center;gap:8px;list-style:none;padding:0;margin:0}.desktop-nav-heading>a{display:flex;align-items:center;justify-content:center;min-height:44px;padding:4px 6px;font-weight:650;font-size:clamp(14px,1.05vw,17px);line-height:1.4;white-space:nowrap}.site-header .menu-button{display:none}}`,
`.home-hero.section-home-banner{--header-row:0px;--hero-room:calc(94svh - var(--header-row));display:grid;grid-template-rows:minmax(0,1fr) auto;position:relative;min-height:var(--hero-room);overflow:hidden;background:#101d34;color:#fff}.home-hero .hero-stage{position:relative;display:grid;width:100%;min-width:0;min-height:0;background:#101d34;isolation:isolate}.hero-media{position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse at 50% 44%,#1b3a66 0%,#0d1d35 72%,#081224 100%)}.hero-media picture{display:contents}.hero-media .hero-poster,.hero-media video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center}.hero-media video{opacity:0}.home-hero .hero-brand-finish{display:none}`,
`.home-hero .hero-introduction{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:clamp(14px,2.2vh,26px) max(5vw,calc((100vw - 1600px)/2));color:#173b6c;background:#f5f8fc;border-bottom:1px solid #d5e2ee}.home-hero .hero-intro-copy{display:grid;gap:10px;min-width:0}.home-hero .hero-introduction h1{max-width:38ch;font:650 clamp(21px,2vw,32px)/1.17 var(--font-display);letter-spacing:-.025em;text-wrap:balance;margin:0}.home-hero .hero-chapters{display:flex;flex-wrap:wrap;gap:6px 8px}.home-hero .hero-chapter-pill{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:6px 14px;border:1px solid #c6d9ec;border-radius:999px;background:#fff;color:#183653;font:500 13px/1.3 var(--font-body)}.home-hero .hero-chapter-pill span{color:var(--md-blue);font-weight:700}.home-hero .hero-entry-bar{display:flex;flex:none;align-items:stretch;gap:10px}.hero-entry-bar .btn{min-height:48px;min-width:0;padding:11px clamp(15px,2vw,26px);font-size:15px;line-height:1.35;text-align:center}.hero-entry-bar .btn-secondary{background:#fff;color:#153b70;border:1px solid #9ab0c9}`,
`.home-hero .hero-player-tools{position:absolute;right:max(24px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom));z-index:2;display:flex;align-items:center;gap:8px}body:has(.support-launcher) .home-hero .hero-player-tools{right:calc(max(16px,env(safe-area-inset-right)) + 56px)}.home-hero .hero-player-tools button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:44px;min-height:44px;border:1px solid #ffffff70;border-radius:999px;background:#152b49e6;color:#fff;padding:10px 14px;font-size:14px}.home-hero .video-control span{position:absolute;overflow:hidden;width:1px;height:1px;clip-path:inset(50%);white-space:nowrap}.home-hero .video-control.is-idle span,.home-hero .video-control:focus-visible span{position:static;width:auto;height:auto;clip-path:none}`,
`@media(max-width:1279px),(max-width:1400px) and (pointer:coarse){.home-hero.section-home-banner{--header-row:80px;min-height:0;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;background:#f4f7fb;color:#173b6c}.home-hero[data-show-brand="false"] .hero-stage{aspect-ratio:16/9;grid-template-rows:1fr}.home-hero[data-show-brand="false"] .hero-media{aspect-ratio:16/9}.home-hero .hero-introduction{flex-direction:column;align-items:flex-start;gap:22px;padding:28px max(24px,6vw);background:linear-gradient(115deg,#fff,#f0f5fb)}.home-hero .hero-introduction h1{max-width:30ch;font-size:clamp(27px,3.7vw,42px);line-height:1.18}.home-hero .hero-introduction h1::before{content:"";display:block;width:36px;height:3px;margin-bottom:16px;background:var(--md-red)}.home-hero .hero-entry-bar{width:100%;flex-wrap:wrap;gap:10px}.home-hero .hero-entry-bar .btn{min-height:48px;padding:13px 20px;font-size:15px}body .home-hero[data-show-brand="false"] .hero-player-tools{right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));max-width:calc(100% - 24px)}}`,
`@media(max-width:767px){.home-hero.section-home-banner{--header-row:72px}}`,
`@media(max-width:599px){.home-hero .hero-introduction{gap:20px;padding:24px 22px 26px}.home-hero .hero-introduction h1{font-size:clamp(26px,6.8vw,34px);max-width:25ch}.home-hero .hero-entry-bar{display:grid;grid-template-columns:minmax(0,1fr);gap:9px}.home-hero .hero-entry-bar .btn{width:100%;padding:12px 16px}}`,
`.home-hero~section{content-visibility:auto;contain-intrinsic-size:auto 720px}`,
].join('')}</style>`;
const sitemapUrls = [];
for(const page of pages) for(const locale of locales){
 const path=localizedPath(page.path,locale);
 const s=localizedSeo(page.path,locale); let html=template.replace(/<title>.*?<\/title>/,`<title>${escape(s.title)}</title>`);
 // Lazy route CSS must style prerendered content before JavaScript hydrates it.
 for(const css of routeStyles(page.path)) {
  const href=`${hostingBase}/${css}`;
  if(!html.includes(`href="${href}"`))html=html.replace('</head>',`<link rel="stylesheet" href="${escape(href)}"/>`+'</head>');
 }
 const set=(key,value)=>{html=html.replace(new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*("\\s*\\/?>)`),(_,a,b)=>a+escape(value)+b)};
 set('description',s.description);for(const [k,v] of Object.entries(s.socialTags))set(k,v);
 html=html.replace(/(<link rel="canonical" href=")[^"]*("\s*\/?>)/,(_,a,b)=>a+escape(s.url)+b).replace(/(<script type="application\/ld\+json" id="structured-data">).*?(<\/script>)/,(_,a,b)=>a+JSON.stringify(s.json).replaceAll('<','\\u003c')+b);
 html=html.replace('<html lang="vi">',`<html lang="${s.htmlLang}">`);
 const alternates = s.alternates.map(({hrefLang, href}) =>
  `<link rel="alternate" hreflang="${hrefLang}" href="${escape(href)}"/>`
 ).join('');
 html=html.replace('</head>',alternates+'</head>');
 sitemapUrls.push(s.url);
 if(page.path==='/') {
  const fontPreloads=locale==='vi'?`${interFontPreload}${interViFontPreload}`:interFontPreload;
  html=html.replace(/(<meta name="viewport"[^>]*>)/i,`$1${homePosterPreload}${fontPreloads}`);
  html=html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/,`${homeCriticalCss}<link rel="stylesheet" crossorigin href="$1" media="print" onload="this.media='all'"/><noscript><link rel="stylesheet" crossorigin href="$1"/></noscript>`);
  const entryScriptMatch=html.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/);
  if(entryScriptMatch){
   html=html.replace(entryScriptMatch[0],'').replace('</body>',`<script type="module" crossorigin src="${entryScriptMatch[1]}" fetchpriority="low"></script></body>`);
  }
 } else {
  html=html.replace('</head>',interFontPreload+'</head>');
 }
 let body=await render(path);
 // React emits a matching image preload in the rendered root. Keep the earlier
 // head preload for discovery and remove only this redundant generated hint.
 if(page.path==='/') body=body.replace(posterPreload,'').replace(new RegExp(`<link\\b(?=[^>]*\\brel="preload")(?=[^>]*\\bhref="${heroAssets.poster.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}")[^>]*/>`,'i'),'');
 // React 19 static prerender still emits a completed Suspense segment; inline it
 // to expose content without relying on the streaming replacement script.
 const segment=body.match(/<script>requestAnimationFrame[\s\S]*?<\/script><div hidden id="S:0">([\s\S]*)<\/div><script>\$RB=[\s\S]*?<\/script>$/);
 if(segment) body=body.replace(/<!--\$\?--><template id="B:0"><\/template>[\s\S]*?<!--\/\$-->/,`<!--$-->${segment[1]}<!--/$-->`).replace(segment[0],'');
 if(body.includes('Đang tải nội dung…')) throw new Error(`Unresolved Suspense boundary: ${page.path}`);
 html=html.replace('<div id="root"></div>',`<div id="root">${body}</div>`);
 const dir=join('dist',path);await mkdir(dir,{recursive:true});await writeFile(join(dir,'index.html'),html);
}
for(const locale of locales) {
 const base=locale==='vi'?'':`/${locale}`;
 // Old shared profile links also work when the browser has JavaScript disabled.
 const about=localizedSeo('/about-us',locale);
 const target=hostingBase+localizedPath('/about-us',locale)+'#profile';
 const redirectDir=join('dist',base+'/e-brochure');
 await mkdir(redirectDir,{recursive:true});
 await writeFile(join(redirectDir,'index.html'),`<!doctype html>
<html lang="${languageTags[locale]}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="0;url=${escape(target)}">
<meta name="robots" content="noindex,nofollow">
<title>${escape(about.title)}</title><link rel="canonical" href="${escape(about.url)}">
</head><body><main><a href="${escape(target)}">${escape(about.title)}</a></main></body></html>`);

 for(const [alias,target] of [['/testimonials','/partners'],['/job-seekers','/jobs']]) {
  const dir=join('dist',base+alias);await mkdir(dir,{recursive:true});
  await writeFile(join(dir,'index.html'),await readFile(join('dist',base+target,'index.html')));
 }
}
await mkdir('dist/vi',{recursive:true});await writeFile('dist/vi/index.html',await readFile('dist/index.html'));
// Private prototype: do not advertise a sitemap in robots.txt or submit one.
await writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapUrls.map(url=>`<url><loc>${escape(url)}</loc></url>`).join('')}</urlset>\n`);
await rm('.ssr',{recursive:true,force:true});

if (!hostingBase) {
 // Owner-private Sprint 2 review only. QA diagnostics are intentionally absent from Pages.
 // Historical Sprint 2 QA inventory is optional on clean source branches.
 // Keep the public prerender working when the legacy inventory is absent.
 let inventory;
 try {
  inventory=await readFile('docs/sdd/SEL-2026.11.27-v1.0.0/data/pages-and-urls.jsonl','utf8');
 } catch (error) {
  if (error?.code !== 'ENOENT') throw error;
 }
 if (inventory !== undefined) {
  const routes=inventory.trim().split('\n').map(line=>JSON.parse(line)).filter(row=>row.source_code!=='P41')
   .map(row=>({id:row.source_code,path:row.fields['Đường dẫn']}));
  await writeFile('dist/__sprint2-routes.json',JSON.stringify(routes));
  await writeFile('dist/__sprint2-qa.html',await readFile('tests/s2-browser-matrix.html'));
 }
 for (const path of ['dist/404.html', 'dist/xem-hero/index.html']) {
  await writeFile(path, adaptHostingPaths(await readFile(path, 'utf8')));
 }
}
