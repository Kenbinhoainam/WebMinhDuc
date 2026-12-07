import {build} from 'esbuild';
import {mkdir, rm, readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';

const temp='.hero-review'; await mkdir(temp,{recursive:true});
try {
 await build({stdin:{contents:"export {default as Hero} from './src/HomeHero'; export {LocaleProvider,localeBase} from './src/i18n'; export {loadLocale} from './src/i18n-runtime/catalog';",resolveDir:process.cwd(),sourcefile:'hero-review.tsx'},bundle:true,platform:'node',format:'esm',packages:'external',loader:{'.css':'empty'},outfile:`${temp}/bundle.mjs`,logLevel:'silent'});
 const {Hero,LocaleProvider,localeBase,loadLocale}=await import(pathToFileURL(`${process.cwd()}/${temp}/bundle.mjs`).href);
 const assets=JSON.parse(await readFile('src/hero-assets.json','utf8'));
 let viCopy;
 for(const locale of ['vi','en','zh','ko','ja']){
  await loadLocale(locale);const base=localeBase(locale);
  const html=renderToStaticMarkup(React.createElement(LocaleProvider,{value:locale},React.createElement(MemoryRouter,{basename:base||'/',initialEntries:[`${base}/`]},React.createElement(Hero))));
  const dom=new JSDOM(html),doc=dom.window.document,heading=doc.querySelector('h1'),heroPhoto=doc.querySelector('.pub-hero-photo');
  assert.equal(doc.querySelectorAll('h1').length,1);assert.ok(!heading.closest('[aria-hidden="true"]'));assert.ok(heading.textContent.trim());
  assert.equal(doc.querySelectorAll('.home-hero video').length,0,'Corporate Blue V6 Hero renders static architecture backdrop without hero <video>');
  assert.equal(doc.querySelector('.home-hero')?.dataset.showBrand,'true','light architectural Hero pairs with transparent dark-ink header on desktop');
  assert.deepEqual([...doc.querySelectorAll('.hero-actions a')].map(a=>a.getAttribute('href')),[`${base||"/"}#business-contact`,`${base}/jobs`]);
  assert.equal(doc.querySelectorAll('.hero-actions').length,1);
  assert.ok(doc.querySelector('.pub-hero-lockup .pub-hero-logo'));
  assert.ok(doc.querySelector('.pub-hero-curve svg'),'curved red/blue bottom divider present');
  assert.equal(heroPhoto.getAttribute('src'),'/WebMinhDuc/assets/minhduc-v6/hero-arch-1376.webp');
  assert.equal(heroPhoto.getAttribute('fetchpriority'),'high');assert.equal(heroPhoto.getAttribute('alt'),'');
  assert.ok(doc.querySelector('.pub-hero-bg source[media="(max-width: 767px)"][type="image/avif"]'),'mobile cropped AVIF Hero art direction present');
  const copy=[heading.textContent,doc.querySelector('.pub-hero-subtitle').textContent,...[...doc.querySelectorAll('.hero-actions a')].map(a=>a.textContent)];
  if(locale==='vi')viCopy=copy;else assert.ok(copy.every((s,i)=>s!==viCopy[i]),`${locale}: hero messages translated`);
  dom.window.close();
 }
 const css=await readFile('src/hero-media.css','utf8');
 assert.match(css,/\.pub-hero-photo\s*\{[^}]*object-fit:\s*cover/,'architecture backdrop fills Hero proportionally');
 assert.match(css,/@media\s*\(prefers-reduced-motion:\s*no-preference\)/,'entrance motion respects reduced-motion preference');
 assert.match(css,/@media\s*\(forced-colors:\s*active\)/,'high contrast mode clears scrim cleanly');
 assert.match(css,/\.hero-actions\s*\{[^}]*display:\s*grid/s,'mobile viewport stacks CTA buttons cleanly');
 assert.ok(!css.includes('min-height:100svh'),'hero avoids forced 100svh height bloat');
 console.log('PASS hero SSR: Corporate Blue V6 static architecture Hero across 5 locales, 2 fixed CTAs, responsive AVIF art direction and light-hero header compatibility');
} finally {await rm(temp,{recursive:true,force:true});}
