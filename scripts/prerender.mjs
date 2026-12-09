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
const fontBase=`${hostingBase}/assets/fonts`;
const heroV6Base=`${hostingBase}/assets/minhduc-v6`;
const interFontPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/inter-latin-wght-normal.woff2`)}" crossorigin/>`;
const interViFontPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/inter-vietnamese-wght-normal.woff2`)}" crossorigin/>`;
const beVietnamLatinPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/be-vietnam-pro-latin-400.woff2`)}" crossorigin/>`;
const beVietnamViPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/be-vietnam-pro-vietnamese-400.woff2`)}" crossorigin/>`;
const beVietnam500LatinPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/be-vietnam-pro-latin-500.woff2`)}" crossorigin/>`;
const beVietnam500ViPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/be-vietnam-pro-vietnamese-500.woff2`)}" crossorigin/>`;
const beVietnam600LatinPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/be-vietnam-pro-latin-600.woff2`)}" crossorigin/>`;
const beVietnam600ViPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/be-vietnam-pro-vietnamese-600.woff2`)}" crossorigin/>`;
const beVietnam700LatinPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/be-vietnam-pro-latin-700.woff2`)}" crossorigin/>`;
const beVietnam700ViPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/be-vietnam-pro-vietnamese-700.woff2`)}" crossorigin/>`;
const montserratLatinPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/montserrat-latin-700.woff2`)}" crossorigin/>`;
const montserratViPreload=`<link rel="preload" as="font" type="font/woff2" href="${escape(`${fontBase}/montserrat-vietnamese-700.woff2`)}" crossorigin/>`;
const homeHeroMobilePreload=`<link rel="preload" as="image" href="${escape(`${heroV6Base}/home-hero-mobile-640.avif`)}" imagesrcset="${escape(`${heroV6Base}/home-hero-mobile-480.avif 480w, ${heroV6Base}/home-hero-mobile-640.avif 640w`)}" imagesizes="100vw" media="(max-width: 767px)" type="image/avif" fetchpriority="high"/>`;
const homeHeroDesktopPreload=`<link rel="preload" as="image" href="${escape(`${heroV6Base}/home-hero-1376.avif`)}" imagesrcset="${escape(`${heroV6Base}/home-hero-640.avif 640w, ${heroV6Base}/home-hero-768.avif 768w, ${heroV6Base}/home-hero-1024.avif 1024w, ${heroV6Base}/home-hero-1376.avif 1376w, ${heroV6Base}/home-hero-1672.avif 1672w`)}" imagesizes="100vw" media="(min-width: 768px)" type="image/avif" fetchpriority="high"/>`;
const homePosterPreload=`${homeHeroMobilePreload}${homeHeroDesktopPreload}`;
const aboutHeroPreload=`<link rel="preload" as="image" href="${escape(`${heroV6Base}/about-reception-1024.avif`)}" imagesrcset="${escape(`${heroV6Base}/about-reception-640.avif 640w, ${heroV6Base}/about-reception-1024.avif 1024w, ${heroV6Base}/about-reception-1376.avif 1376w, ${heroV6Base}/about-reception-1915.avif 1915w`)}" imagesizes="(min-width: 1024px) 72vw, (max-width: 639px) 700px, 100vw" type="image/avif" fetchpriority="high"/>`;
const jobsHeroMobilePreload=`<link rel="preload" as="image" href="${escape(`${heroV6Base}/hero-arch-mobile-480.webp`)}" media="(max-width: 767px)" type="image/webp" fetchpriority="high"/>`;
const jobsHeroDesktopPreload=`<link rel="preload" as="image" href="${escape(`${heroV6Base}/hero-arch-1024.webp`)}" media="(min-width: 768px)" type="image/webp" fetchpriority="high"/>`;
const jobsHeroPreload=`${jobsHeroMobilePreload}${jobsHeroDesktopPreload}`;
const educationHeroPreload=`<link rel="preload" as="image" href="${escape(`${heroV6Base}/edu-facade-banner-1024.avif`)}" imagesrcset="${escape(`${heroV6Base}/edu-facade-banner-640.avif 640w, ${heroV6Base}/edu-facade-banner-1024.avif 1024w, ${heroV6Base}/edu-facade-banner-1376.avif 1376w, ${heroV6Base}/edu-facade-banner-1920.avif 1920w`)}" imagesizes="100vw" type="image/avif" fetchpriority="high"/>`;
const educationDetailHeroPreload=`<link rel="preload" as="image" href="${escape(`${heroV6Base}/edu-facade-banner-1024.avif`)}" media="(max-width: 767px)" type="image/avif" fetchpriority="high"/><link rel="preload" as="image" href="${escape(`${heroV6Base}/edu-facade-banner-1376.avif`)}" media="(min-width: 768px)" type="image/avif" fetchpriority="high"/>`;
const hqFrontHeroPreload=`<link rel="preload" as="image" href="${escape(`${heroV6Base}/hq-front-banner-1024.avif`)}" imagesrcset="${escape(`${heroV6Base}/hq-front-banner-640.avif 640w, ${heroV6Base}/hq-front-banner-1024.avif 1024w, ${heroV6Base}/hq-front-banner-1376.avif 1376w, ${heroV6Base}/hq-front-banner-1920.avif 1920w`)}" imagesizes="(max-width: 767px) 580px, 100vw" type="image/avif" fetchpriority="high"/>`;
const hrConsultHeroPreload=`<link rel="preload" as="image" href="${escape(`${heroV6Base}/about-reception-1024.avif`)}" imagesrcset="${escape(`${heroV6Base}/about-reception-640.avif 640w, ${heroV6Base}/about-reception-1024.avif 1024w, ${heroV6Base}/about-reception-1376.avif 1376w, ${heroV6Base}/about-reception-1915.avif 1915w`)}" imagesizes="(max-width: 767px) 580px, 100vw" type="image/avif" fetchpriority="high"/>`;
const partnersHeroPreload=`<link rel="preload" as="image" href="${escape(`${hostingBase}/assets/minhduc-v18/industrial-campus-960.webp`)}" imagesrcset="${escape(`${hostingBase}/assets/minhduc-v18/industrial-campus-480.webp 480w, ${hostingBase}/assets/minhduc-v18/industrial-campus-960.webp 960w, ${hostingBase}/assets/minhduc-v18/industrial-campus.webp 1600w`)}" imagesizes="(max-width:767px) 100vw, 55vw" type="image/webp" fetchpriority="high"/>`;
const contactHeroPreload=`<link rel="preload" as="image" href="${escape(`${heroV6Base}/about-hero-1024.avif`)}" media="(max-width: 767px)" type="image/avif" fetchpriority="high"/><link rel="preload" as="image" href="${escape(`${heroV6Base}/about-hero-1376.avif`)}" media="(min-width: 768px)" type="image/avif" fetchpriority="high"/>`;
const sharedCriticalParts=[
`@font-face{font-family:'Be Vietnam Pro';font-style:normal;font-display:swap;font-weight:400;src:url(${fontBase}/be-vietnam-pro-vietnamese-400.woff2) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}`,
`@font-face{font-family:'Be Vietnam Pro';font-style:normal;font-display:swap;font-weight:400;src:url(${fontBase}/be-vietnam-pro-latin-400.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`,
`@font-face{font-family:'Be Vietnam Pro';font-style:normal;font-display:swap;font-weight:500;src:url(${fontBase}/be-vietnam-pro-vietnamese-500.woff2) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}`,
`@font-face{font-family:'Be Vietnam Pro';font-style:normal;font-display:swap;font-weight:500;src:url(${fontBase}/be-vietnam-pro-latin-500.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`,
`@font-face{font-family:'Be Vietnam Pro';font-style:normal;font-display:swap;font-weight:600;src:url(${fontBase}/be-vietnam-pro-vietnamese-600.woff2) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}`,
`@font-face{font-family:'Be Vietnam Pro';font-style:normal;font-display:swap;font-weight:600;src:url(${fontBase}/be-vietnam-pro-latin-600.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`,
`@font-face{font-family:'Be Vietnam Pro';font-style:normal;font-display:swap;font-weight:700;src:url(${fontBase}/be-vietnam-pro-vietnamese-700.woff2) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}`,
`@font-face{font-family:'Be Vietnam Pro';font-style:normal;font-display:swap;font-weight:700;src:url(${fontBase}/be-vietnam-pro-latin-700.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`,
`@font-face{font-family:'Be Vietnam Pro Fallback';src:local('Arial');ascent-override:90.61%;descent-override:24.01%;line-gap-override:0.00%;size-adjust:110.36%}`,
`@font-face{font-family:'Montserrat';font-style:normal;font-display:swap;font-weight:700;src:url(${fontBase}/montserrat-vietnamese-700.woff2) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}`,
`@font-face{font-family:'Montserrat';font-style:normal;font-display:swap;font-weight:700;src:url(${fontBase}/montserrat-latin-700.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`,
`@font-face{font-family:'Montserrat';font-style:normal;font-display:swap;font-weight:800;src:url(${fontBase}/montserrat-vietnamese-700.woff2) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}`,
`@font-face{font-family:'Montserrat';font-style:normal;font-display:swap;font-weight:800;src:url(${fontBase}/montserrat-latin-700.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`,
`@font-face{font-family:'Montserrat Fallback';src:local('Arial');ascent-override:85.79%;descent-override:22.25%;line-gap-override:0.00%;size-adjust:112.83%}`,
`@font-face{font-family:'Inter';font-style:normal;font-display:swap;font-weight:100 900;src:url(${fontBase}/inter-vietnamese-wght-normal.woff2) format('woff2-variations');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}`,
`@font-face{font-family:'Inter';font-style:normal;font-display:swap;font-weight:100 900;src:url(${fontBase}/inter-latin-wght-normal.woff2) format('woff2-variations');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`,
`@font-face{font-family:'Roboto';font-style:normal;font-display:swap;font-weight:100 900;src:url(${fontBase}/roboto-vietnamese-wght-normal.woff2) format('woff2-variations');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}`,
`@font-face{font-family:'Roboto';font-style:normal;font-display:swap;font-weight:100 900;src:url(${fontBase}/roboto-latin-wght-normal.woff2) format('woff2-variations');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`,
`:root{--cb-navy:#09234F;--cb-blue-corp:#103E8D;--cb-blue-primary:#1764C7;--cb-blue-mid:#288AE2;--cb-red:#D51F35;--cb-red-hover:#B3182B;--cb-sky:#B9DDF5;--cb-ice:#EAF5FD;--cb-canvas:#F6FAFE;--cb-ink-body:#334E68;--cb-ink-muted:#4A6580;--cb-border:#CFE2F5;--cb-border-strong:#A7CBEF;--cb-border-subtle:#DFECF9;--md-surface:#fff;--md-surface-blue:#eaf4ff;--md-ink:#183653;--md-blue:#1b489d;--md-red:#bd1e2d;--md-red-hover:#971827;--md-rule:#c6d9ec;--md-focus:#075fb9;--md-radius-md:12px;--md-radius-pill:999px;--md-radius-control:var(--md-radius-pill);--font-body:'Be Vietnam Pro','Be Vietnam Pro Fallback','Inter','Roboto',system-ui,-apple-system,sans-serif;--font-display:'Inter','Roboto',system-ui,-apple-system,sans-serif;--pub-font-text:'Be Vietnam Pro','Be Vietnam Pro Fallback','Inter','Roboto',system-ui,-apple-system,'Segoe UI',sans-serif;--pub-font-body:var(--pub-font-text);--pub-font-heading:'Montserrat','Montserrat Fallback','Be Vietnam Pro','Inter','Roboto',system-ui,sans-serif;--pub-h1-hero:clamp(28px,calc(1.75vw + 21px),50px);--pub-rail-std:min(1200px,calc(100% - clamp(64px,9vw,160px)));--header-height:72px}`,
`html[lang="zh-Hans"]{--pub-font-text:'Be Vietnam Pro','Be Vietnam Pro Fallback','Noto Sans SC','PingFang SC','Microsoft YaHei','Inter','Roboto',system-ui,sans-serif;--pub-font-body:var(--pub-font-text);--pub-font-heading:'Montserrat','Montserrat Fallback','Be Vietnam Pro','Noto Sans SC','PingFang SC','Microsoft YaHei',system-ui,sans-serif}`,
`html[lang="ko"]{--pub-font-text:'Be Vietnam Pro','Be Vietnam Pro Fallback','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic','Inter','Roboto',system-ui,sans-serif;--pub-font-body:var(--pub-font-text);--pub-font-heading:'Montserrat','Montserrat Fallback','Be Vietnam Pro','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif}`,
`html[lang="ja"]{--pub-font-text:'Be Vietnam Pro','Be Vietnam Pro Fallback','Noto Sans JP','Hiragino Kaku Gothic ProN','Yu Gothic','Inter','Roboto',system-ui,sans-serif;--pub-font-body:var(--pub-font-text);--pub-font-heading:'Montserrat','Montserrat Fallback','Be Vietnam Pro','Noto Sans JP','Hiragino Kaku Gothic ProN','Yu Gothic',system-ui,sans-serif}`,
`.site-header{--font-body:'Roboto',system-ui,-apple-system,sans-serif;--font-display:'Inter','Roboto',system-ui,-apple-system,sans-serif;font-family:var(--font-body)}html[lang="zh-Hans"] .site-header{--font-body:'Roboto','Noto Sans SC','PingFang SC','Microsoft YaHei',system-ui,sans-serif;--font-display:'Inter','Noto Sans SC','PingFang SC','Microsoft YaHei',system-ui,sans-serif}html[lang="ko"] .site-header{--font-body:'Roboto','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;--font-display:'Inter','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif}html[lang="ja"] .site-header{--font-body:'Roboto','Noto Sans JP','Hiragino Kaku Gothic ProN','Yu Gothic',system-ui,sans-serif;--font-display:'Inter','Noto Sans JP','Hiragino Kaku Gothic ProN','Yu Gothic',system-ui,sans-serif}`,
`.pub-type,.site-header ~ main#main > :not(.home-hero){--font-body:var(--pub-font-text);--font-display:var(--pub-font-heading);font-family:var(--pub-font-text)}.pub-type :is(h1,h2,h3,h4){font-family:var(--pub-font-heading)}`,
`html:is([lang="zh-Hans"],[lang="ko"],[lang="ja"]) .pub-type :is(h1,h2,h3,h4){letter-spacing:0;line-height:1.32}`,
`@media(min-width:768px){:root{--header-height:80px}}@media(max-width:1023px){:root{--pub-rail-std:calc(100% - 56px)}}@media(max-width:767px){:root{--pub-rail-std:calc(100% - 36px)}}@media(max-width:359px){:root{--pub-rail-std:calc(100% - 28px)}}`,
`*{box-sizing:border-box}html{scroll-padding-top:100px}body{margin:0;font-family:var(--font-body);font-size:15px;line-height:1.65;color:var(--md-ink);background:var(--cb-canvas,#F6FAFE)}a{color:inherit;text-decoration:none}img{display:block;max-width:100%;height:auto}button{font:inherit;cursor:pointer;color:inherit}.sr-only,.motion-sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.skip-link{position:fixed;left:16px;top:-120px;z-index:500;display:inline-flex;align-items:center;min-height:44px;padding:10px 20px;border-radius:999px;border:2px solid #fff;background:#09234f;color:#fff;font-weight:700;font-size:14px;box-shadow:0 8px 24px rgba(9,35,79,.24)}.skip-link:focus,.skip-link:focus-visible{top:14px;outline:3px solid var(--md-focus);outline-offset:2px}`,
`.site-header.site-header{--header-ink:var(--md-ink);--header-control:var(--md-surface-blue);position:sticky;inset:0 0 auto;z-index:40;width:100%;color:var(--header-ink);background:#fff;box-shadow:0 1px 0 #193d6714}.site-header .header-shell{width:min(1680px,calc(100% - clamp(24px,6vw,96px)));margin-inline:auto}.site-header .header-inner{display:flex;align-items:center;justify-content:space-between;height:72px;gap:12px}.site-header .brand{display:block;flex:none;width:76px;height:58px}.site-header .brand img{display:block;width:100%;height:100%;object-fit:contain}.site-header .header-actions{display:flex;align-items:center;gap:6px;flex:none}.site-header :is(.header-search,.header-saved,.menu-button,.language-trigger){display:flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;height:44px;border:1px solid transparent;border-radius:var(--md-radius-control);color:var(--header-ink);background:var(--header-control)}.site-header :is(.header-search,.header-saved,.menu-button){position:relative;flex:0 0 44px;width:44px;padding:0}.site-header .header-search span{display:none}.site-header .header-saved>.header-saved-count{position:absolute;inset:-2px -2px auto auto;display:grid;place-items:center;min-width:20px;height:20px;padding:0 4px;border:2px solid #fff;border-radius:999px;background:#c92132;color:#fff;font:700 11px/1 var(--font-body)}.desktop-nav,.language-panel[hidden],.desktop-subnav[hidden]{display:none}`,
`.language-selector{position:relative;flex:none}.language-trigger{display:flex;align-items:center;gap:6px;min-height:44px;padding:7px 10px;border:1px solid rgba(255,255,255,.4);border-radius:999px;background:rgba(255,255,255,.12);color:inherit;font-size:12px;font-weight:700;white-space:nowrap}.locale-flag{display:block;width:23px;height:15px;border-radius:2px;overflow:hidden}.language-chevron{width:14px;height:14px}`,
`@media(max-width:380px){.site-header .header-actions{gap:3px}.site-header .brand{width:64px}.site-header .language-trigger{min-width:44px;justify-content:center;padding-inline:6px}.site-header .language-trigger .language-chevron{display:none}}@media(max-width:390px){.language-label{display:none}}`,
`@media(min-width:768px){.site-header .header-inner{height:80px}.site-header .brand{width:92px;height:66px}.site-header .header-actions{gap:10px}}`,
`@media(min-width:1024px){.site-header[data-home="true"]{position:fixed}body:has(.home-hero[data-show-brand="true"]) .site-header[data-home="true"]:not(.is-scrolled){--header-ink:#173861;--header-control:#ffffffe6;background:transparent;box-shadow:none}body:has(.home-hero[data-show-brand="true"]) .site-header[data-home="true"]:not(.is-scrolled) .brand{width:92px;height:66px;padding:0;border-radius:0;background:transparent;box-shadow:none}}`,
`@media(max-width:1279px),(max-width:1400px) and (pointer:coarse){.site-header.site-header[data-home="true"]{--header-ink:var(--md-ink);--header-control:var(--md-surface-blue);position:sticky;background:#fff;box-shadow:0 1px 0 #193d6714}.site-header.site-header[data-home="true"]:not(.is-scrolled) .brand{width:92px;height:66px;padding:0;border-radius:0;background:transparent;box-shadow:none}}`,
`@media(max-width:767px){.site-header.site-header[data-home="true"]:not(.is-scrolled) .brand{width:76px;height:58px}}`,
`@media(min-width:1280px){.site-header .header-inner{gap:clamp(18px,2.2vw,42px)}.site-header .desktop-nav{font-family:var(--font-display)}.desktop-nav{display:block;flex:1;min-width:0}.desktop-nav>ul{display:flex;justify-content:space-evenly;align-items:center;gap:8px;list-style:none;padding:0;margin:0}.desktop-nav-heading>a{display:flex;align-items:center;justify-content:center;min-height:44px;padding:4px 6px;font-weight:650;font-size:clamp(14px,1.05vw,17px);line-height:1.4;white-space:nowrap}.site-header .menu-button{display:none}}`,
];
const homeCriticalCss=`<style id="pub-critical-css">${[
...sharedCriticalParts,
`.home-content-width{width:var(--pub-rail-std,min(1200px,calc(100% - clamp(64px,9vw,160px))));margin-inline:auto}@media(max-width:1023px){.home-content-width{width:calc(100% - 56px)}}@media(max-width:767px){.home-content-width{width:calc(100% - 36px)}}@media(max-width:359px){.home-content-width{width:calc(100% - 28px)}}`,
`.home-hero.section-home-banner{--header-row:0px;--hero-room:clamp(540px,74svh,760px);position:relative;display:grid;grid-template-rows:minmax(0,1fr);min-height:var(--hero-room);overflow:hidden;isolation:isolate;background:var(--cb-ice,#EAF5FD);color:var(--cb-navy,#09234F)}.pub-hero-bg{position:absolute;inset:0;z-index:-2;overflow:hidden;pointer-events:none}.pub-hero-bg picture{display:contents}.pub-hero-photo{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 48%}.pub-hero-scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(246,250,254,.58) 0%,rgba(234,245,253,.22) 22%,rgba(234,245,253,0) 50%),radial-gradient(ellipse 58% 60% at 49% 35%,rgba(244,249,255,.74) 0%,rgba(234,245,253,.38) 56%,rgba(234,245,253,0) 100%),linear-gradient(96deg,rgba(246,250,254,.48) 0%,rgba(234,245,253,.22) 38%,rgba(224,242,254,0) 72%)}.home-hero .hero-stage{position:relative;display:grid;place-items:center;width:100%;min-width:0;padding:clamp(104px,11vh,140px) 0 clamp(96px,12vh,136px)}.pub-hero-inner{display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px}.pub-hero-lockup{display:grid;place-items:center;margin-bottom:2px}.pub-hero-logo{display:block;width:clamp(136px,12.5vw,194px);height:auto;object-fit:contain}.pub-hero-title{margin:0;max-width:min(100%,740px);font-family:var(--pub-font-heading);font-size:var(--pub-h1-hero,clamp(28px,calc(1.75vw + 21px),50px));font-weight:800;line-height:1.18;letter-spacing:-.02em;color:var(--cb-navy,#09234F);text-wrap:balance}.pub-hero-subtitle{margin:0;max-width:min(100%,660px);font-family:var(--pub-font-text);font-size:clamp(15px,calc(.2vw + 14.2px),18px);font-weight:400;line-height:1.55;color:var(--cb-ink-body,#334E68);text-wrap:balance}.home-hero .hero-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:14px;margin-top:10px}.home-hero .hero-actions .btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-width:190px;min-height:50px;padding:13px 26px;border-radius:999px;background:var(--cb-red,#D51F35);border:1px solid var(--cb-red,#D51F35);color:#fff;font-family:var(--pub-font-text);font-size:15px;font-weight:700;line-height:1.25}.home-hero .hero-actions .btn-secondary{min-width:152px;background:rgba(255,255,255,.94);border:1.5px solid var(--cb-border-strong,#A7CBEF);color:var(--cb-navy,#09234F)}.pub-hero-curve{position:absolute;inset:auto 0 0 0;z-index:1;height:clamp(54px,7vw,108px);pointer-events:none}.pub-hero-curve svg{display:block;width:100%;height:100%}`,
`@media(max-width:1279px),(max-width:1400px) and (pointer:coarse){.home-hero.section-home-banner{--header-row:80px;--hero-room:clamp(460px,68svh,620px)}.home-hero .hero-stage{padding:clamp(44px,7vh,72px) 0 clamp(76px,9vw,108px)}}`,
`@media(max-width:767px){.home-hero.section-home-banner{--header-row:72px;--hero-room:auto;min-height:0}.pub-hero-photo{object-position:50% 60%}.pub-hero-scrim{background:linear-gradient(180deg,rgba(246,250,254,.93) 0%,rgba(234,245,253,.84) 54%,rgba(224,242,254,.48) 100%)}.home-hero .hero-stage{padding:36px 0 74px}.pub-hero-logo{width:122px}.pub-hero-title{font-size:clamp(26px,7vw,34px)}.pub-hero-subtitle{font-size:15px}.home-hero .hero-actions{display:grid;grid-template-columns:minmax(0,1fr);width:min(100%,340px);gap:10px}.home-hero .hero-actions .btn,.home-hero .hero-actions .btn-secondary{width:100%;min-width:0}.pub-hero-curve{height:44px}}`,
`.section-home-about.pub-about{position:relative;padding-block:clamp(32px,3vw,48px) clamp(52px,4.8vw,76px);background:linear-gradient(180deg,var(--cb-canvas,#F6FAFE) 0%,#EEF6FD 60%,#E4F1FC 100%)}.pub-about .pub-about-intro{display:grid;grid-template-columns:minmax(0,.94fr) minmax(0,1.06fr);align-items:center;gap:clamp(28px,3.5vw,48px)}.pub-about .pub-about-copy-col,.pub-about .pub-about-media-col{min-width:0}.pub-about .pub-about-heading{margin:0;font-family:var(--pub-font-heading);font-size:clamp(26px,calc(1.3vw + 18px),36px);font-weight:800;line-height:1.2;letter-spacing:-.015em;color:var(--cb-navy,#09234F);overflow-wrap:break-word}.pub-about .pub-about-heading-line{display:block}.pub-about .pub-about-lead{max-width:52ch;margin:14px 0 0;font-size:15px;line-height:1.65;color:var(--cb-ink-body,#334E68);font-weight:400}@media(max-width:980px){.pub-about .pub-about-intro{grid-template-columns:minmax(0,1fr);gap:24px}}`,
`.home-hero~section{content-visibility:auto;contain-intrinsic-size:auto 720px}`,
].join('')}</style>`;
const aboutCriticalCss=`<style id="pub-critical-css">${[
...sharedCriticalParts,
`.about-page{--about-blue:var(--cb-navy,#09234F);--about-blue-corp:var(--cb-blue-corp,#103E8D);--about-blue-bright:var(--cb-blue-primary,#1764C7);--about-red:var(--cb-red,#D51F35);--about-ink:var(--cb-ink-body,#334E68);--about-muted:var(--cb-ink-muted,#4A6580);--about-line:var(--cb-border,#CFE2F5);background:var(--cb-canvas,#F6FAFE);color:var(--about-ink)}.about-page .container{width:var(--pub-rail-std,min(1200px,calc(100% - clamp(64px,9vw,160px))));max-width:none;margin-inline:auto;padding-inline:0}.about-profile-hero{position:relative;display:grid;align-items:center;min-height:clamp(350px,30vw,430px);overflow:hidden;isolation:isolate;background:linear-gradient(125deg,#F6FAFE 0%,#EAF5FD 55%,#D9EDFC 100%);border-bottom:1px solid var(--about-line)}.about-profile-bg{position:absolute;inset:0;z-index:-1;pointer-events:none}.about-profile-bg picture{display:contents}.about-profile-photo{display:block;width:100%;height:100%;object-fit:cover;object-position:64% 48%}.about-profile-scrim{position:absolute;inset:0;background:linear-gradient(96deg,rgba(246,250,254,.96) 0%,rgba(246,250,254,.86) 36%,rgba(234,245,253,.36) 56%,rgba(234,245,253,.04) 78%,rgba(234,245,253,0) 100%)}@media(min-width:1024px){.about-profile-bg{left:auto;right:0;width:72%}.about-profile-photo{object-position:56% 48%}.about-profile-scrim{background:linear-gradient(90deg,rgba(246,250,254,1) 0%,rgba(246,250,254,.92) 18%,rgba(234,245,253,.48) 38%,rgba(234,245,253,.08) 64%,rgba(234,245,253,0) 100%)}}.about-profile-inner{padding-block:clamp(32px,3.6vw,48px)}.about-profile-copy{max-width:680px}.about-profile-copy h1{margin:0 0 10px;font-family:var(--pub-font-heading);font-size:clamp(32px,calc(2vw + 22px),48px);font-weight:800;line-height:1.15;letter-spacing:-.025em;color:var(--about-blue-corp,#103E8D);text-wrap:balance}.about-page .about-profile-kicker{max-width:54ch;margin:0 0 22px;font-family:var(--pub-font-text);font-size:16px;font-weight:500;line-height:1.58;color:var(--about-ink,#334E68)}.about-profile-actions{display:flex;flex-wrap:wrap;align-items:center;gap:12px 22px;margin-top:12px}.about-page .pub-about-cta-red{display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:11px 22px;border-radius:999px;background:var(--about-red);border:1px solid var(--about-red);color:#fff;font-family:var(--pub-font-text);font-size:15px;font-weight:700}.about-page .about-text-action{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:6px 0;color:var(--about-blue-corp);font:700 15px/1.4 var(--pub-font-text);text-decoration:underline;text-underline-offset:5px}.about-profile-hero .about-hero-stats,.about-hero-stats{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr) minmax(0,.72fr) minmax(0,1.18fr);gap:12px;max-width:680px;margin-top:22px;padding-top:0;border-top:0}.about-hero-stat{display:flex;flex-direction:column;justify-content:center;gap:3px;padding:13px 12px;border-radius:10px;background:rgba(255,255,255,.94);border:1px solid var(--cb-border,#CFE2F5);box-shadow:0 6px 16px rgba(9,35,79,.07)}.about-hero-stat strong{font-family:var(--pub-font-heading);font-size:clamp(20px,1.75vw,27px);font-weight:800;line-height:1.05;color:var(--about-blue);font-variant-numeric:tabular-nums}.about-hero-stat strong sup{color:var(--about-red);font-size:.58em;line-height:0;vertical-align:baseline;position:relative;top:var(--pub-stat-sup-top,-.48em);margin-inline-start:1px}.about-hero-stat > span{font-size:11.5px;font-weight:600;line-height:1.3;color:var(--about-muted)}.about-openletter,.about-history{position:relative;overflow:hidden}.about-openletter-watermark,.about-history-watermark{position:absolute;left:50%;top:50%;width:min(920px,92vw);height:auto;transform:translate(-50%,-50%);pointer-events:none}@media(max-width:960px){.about-profile-scrim{background:linear-gradient(180deg,rgba(246,250,254,.96) 0%,rgba(246,250,254,.92) 55%,rgba(234,245,253,.84) 100%)}}@media(max-width:767px){.about-profile-hero .about-hero-stats,.about-hero-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}@media(max-width:639px){.about-profile-hero{min-height:0}.about-profile-bg{height:300px;bottom:auto}.about-profile-photo{object-position:62% 48%;opacity:.82}.about-profile-scrim{background:linear-gradient(180deg,rgba(246,250,254,.46) 0%,rgba(234,245,253,.74) 58%,#F6FAFE 100%)}}`,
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
 const fontPreloads=locale==='vi'
  ? `${beVietnamViPreload}${beVietnamLatinPreload}${montserratViPreload}${montserratLatinPreload}${interFontPreload}`
  : `${beVietnamLatinPreload}${montserratLatinPreload}${interFontPreload}`;
 const innerFontPreloads=locale==='vi'
  ? `${beVietnamViPreload}${beVietnamLatinPreload}${montserratViPreload}${montserratLatinPreload}`
  : `${beVietnamLatinPreload}${montserratLatinPreload}`;
 const aboutFontPreloads=locale==='vi'
  ? `${fontPreloads}${beVietnam500ViPreload}${beVietnam500LatinPreload}${beVietnam600ViPreload}${beVietnam600LatinPreload}${beVietnam700ViPreload}${beVietnam700LatinPreload}`
  : `${fontPreloads}${beVietnam500LatinPreload}${beVietnam600LatinPreload}${beVietnam700LatinPreload}`;
 const isRemoteEducationDetail=page.path==='/education/tu-xa-quan-tri'||page.path==='/education/tu-xa-ke-toan';
 const isHqFrontRoute=page.path==='/news'||page.path==='/events'||page.path==='/careers'||page.path.startsWith('/jobs/');
 let headPreloads=innerFontPreloads;
 let inlineCriticalCss='';
 if(page.path==='/'){
  headPreloads=`${homePosterPreload}${fontPreloads}`;
  inlineCriticalCss=homeCriticalCss;
 }else if(page.path==='/about-us'){
  headPreloads=`${aboutHeroPreload}${aboutFontPreloads}`;
  inlineCriticalCss=aboutCriticalCss;
 }else if(page.path==='/jobs'){
  headPreloads=`${jobsHeroPreload}${innerFontPreloads}`;
 }else if(page.path==='/education'){
  headPreloads=`${educationHeroPreload}${innerFontPreloads}`;
 }else if(isRemoteEducationDetail){
  headPreloads=`${educationDetailHeroPreload}${innerFontPreloads}`;
 }else if(isHqFrontRoute){
  headPreloads=`${hqFrontHeroPreload}${innerFontPreloads}`;
 }else if(page.path==='/services/hr-consulting'){
  headPreloads=`${hrConsultHeroPreload}${innerFontPreloads}`;
 }else if(page.path==='/partners'){
  headPreloads=`${partnersHeroPreload}${innerFontPreloads}`;
 }else if(page.path==='/contact'){
  headPreloads=`${contactHeroPreload}${innerFontPreloads}`;
 }
 html=html.replace(/(<meta name="viewport"[^>]*>)/i,`$1${headPreloads}`);
 if(inlineCriticalCss){
  html=html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/,`${inlineCriticalCss}<link rel="stylesheet" crossorigin href="$1" media="print" onload="this.media='all'"/><noscript><link rel="stylesheet" crossorigin href="$1"/></noscript>`);
 }
 const entryScriptMatch=html.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/);
 if(entryScriptMatch){
  html=html.replace(entryScriptMatch[0],'').replace('</body>',`<script type="module" crossorigin src="${entryScriptMatch[1]}" fetchpriority="low"></script></body>`);
 }
 let body=await render(path);
 // React emits matching image preloads in the rendered root. Keep the earlier
 // head preload for discovery and remove any redundant body preload hint.
 if(page.path==='/') body=body.replace(/<link\b(?=[^>]*\brel="preload")(?=[^>]*\bhref="[^"]*home-hero[^"]*")[^>]*\/?>/gi,'');
 if(page.path==='/about-us'||page.path==='/services/hr-consulting') body=body.replace(/<link\b(?=[^>]*\brel="preload")(?=[^>]*\bhref="[^"]*about-reception[^"]*")[^>]*\/?>/gi,'');
 if(page.path==='/education') body=body.replace(/<link\b(?=[^>]*\brel="preload")(?=[^>]*\bhref="[^"]*edu-facade-banner[^"]*")[^>]*\/?>/gi,'');
 if(isHqFrontRoute) body=body.replace(/<link\b(?=[^>]*\brel="preload")(?=[^>]*\bhref="[^"]*hq-front-banner[^"]*")[^>]*\/?>/gi,'');
 if(page.path==='/partners') body=body.replace(/<link\b(?=[^>]*\brel="preload")(?=[^>]*\bhref="[^"]*industrial-campus[^"]*")[^>]*\/?>/gi,'');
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
 await writeFile('dist/404.html', adaptHostingPaths(await readFile('dist/404.html', 'utf8')));
}
