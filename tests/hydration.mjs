import {siteUrl, sitePath} from './pages-paths.mjs';
import {build} from 'esbuild';
import {readFile,rm,mkdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {pathToFileURL} from 'node:url';

const temp='.hydration-test';
if(!process.argv.includes('--case')) {
 await mkdir(temp,{recursive:true});
 try {
  await build({entryPoints:['src/i18n.tsx'],bundle:true,platform:'node',format:'esm',outfile:`${temp}/i18n.mjs`,packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {localizedPath,localeFromPath,languageSwitchUrl}=await import(pathToFileURL(`${process.cwd()}/${temp}/i18n.mjs`).href);
  assert.equal(localizedPath('/ko/jobs/example','en'),'/en/jobs/example');
  assert.equal(localizedPath('/en/jobs/example','vi'),'/jobs/example');
  assert.equal(localizedPath('/','ja'),'/ja');
  assert.equal(localizedPath('/vi','en'),'/en');
  assert.equal(localeFromPath('/zh/jobs'),'zh');
  assert.equal(languageSwitchUrl('/ko/jobs','?q=kho','#details','ja'),'/ja/jobs?q=kho#details');
  await build({entryPoints:['src/main.tsx'],bundle:true,platform:'node',format:'esm',outfile:`${temp}/client.mjs`,packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  for(const url of ['/','/about-us','/services','/careers','/consultation','/jobs','/saved-jobs','/jobs?q=kho','/testimonials','/partners','/news','/en/news/chon-cong-viec-phu-hop','/en','/zh','/ko','/ja','/en/jobs','/zh/jobs','/ko/jobs','/ja/jobs','/en/consultation','/zh/consultation','/ko/consultation','/ja/consultation', '/en/admin-demo', '/ja/admin-demo']) {
   const result=spawnSync(process.execPath,[process.argv[1],'--case',url],{encoding:'utf8',timeout:60000});
   assert.equal(result.status,0,`${url}: ${result.stdout}\n${result.stderr}`);process.stdout.write(result.stdout);
  }
 } finally {await rm(temp,{recursive:true,force:true});}
} else {
 const route=process.argv[process.argv.indexOf('--case')+1],path=route.split('?')[0];
 const html=await readFile(`dist${path==='/'?'':path}/index.html`,'utf8');
 const dom=new JSDOM(html,{url:`${siteUrl}${route}`,pretendToBeVisual:true});
 const {window}=dom;
 // jsdom does not initialize the live muted state from the markup as browsers do.
 window.document.querySelectorAll('video[muted]').forEach(video=>{video.muted=true});
 // React's submit handling constructs FormData from a DOM form. Use the JSDOM
 // constructor for that form, as the Node/Undici constructor only accepts no argument.
 for(const key of ['window','document','navigator','HTMLElement','Element','Node','Event','FormData','MutationObserver','localStorage','location','requestAnimationFrame','cancelAnimationFrame']) Object.defineProperty(globalThis,key,{configurable:true,writable:true,value:window[key]});
 window.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
 window.HTMLMediaElement.prototype.play=()=>Promise.resolve();window.HTMLMediaElement.prototype.pause=()=>{};
 window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
 window.localStorage.setItem('minhduc.saved-jobs.v1',JSON.stringify(['MD001','MD003']));
 assert.equal(window.document.querySelector('.cookie-notice'),null,'pre-rendered page omits the storage notice');
 const errors=[]; const original=console.error;console.error=(...args)=>{errors.push(args.map(String).join(' '));original(...args)};
 const initialHeading=window.document.querySelector('h1');assert.ok(initialHeading);
 if (path.endsWith('/admin-demo')) {
   assert.equal(window.document.documentElement.lang, 'vi', 'prerendered ADMIN language');
   assert.equal(initialHeading.textContent.trim(), 'Tổng quan');
 }
 await import(pathToFileURL(`${process.cwd()}/${temp}/client.mjs`).href);
 if (path.endsWith('/admin-demo')) {
   const {document} = window;
   const locale = path.split('/')[1];
   const button = [...document.querySelectorAll('button')].find(el => el.textContent.trim() === 'Khôi phục mẫu');
   assert.ok(button, 'Vietnamese reset action');
   button.focus();
   // Locale chunks load asynchronously. Opening the same dialog is idempotent.
   await waitFor(() => {
     if (document.querySelector('[role="dialog"]')) return true;
     button.click();
     return false;
   }, 'interactive reset');
   assert.equal(document.querySelector('h1'), initialHeading, 'server heading survives hydration');
   assert.equal(document.querySelector('footer, .language-trigger'), null);
   document.dispatchEvent(new window.KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
   await waitFor(() => !document.querySelector('[role="dialog"]'), 'reset canceled by Escape');
   assert.equal(document.activeElement, button);
   if (locale === 'ja') {
     await checkDraftNavigation(window);
     await checkModuleNavigation(window);
   }
   const website = [...document.querySelectorAll('a')].find(el => el.textContent.trim() === 'Xem website mẫu');
   assert.ok(website);
   website.click();
   await waitFor(() => document.querySelector('.language-trigger')?.dataset.locale === locale &&
     document.documentElement.lang === locale, 'SPA return to public locale');
   assert.equal(window.location.pathname.replace(/\/$/, ''), sitePath('/' + locale));
   assert.equal(errors.length, 0, errors.join('\n'));
 } else {
  // SSR is allowed to say zero until the client has read the seeded storage.
  // A slow CI worker can still be booting when a fixed-duration sleep expires.
  await new Promise((resolve,reject)=>{
    const root=window.document.getElementById('root');
    const observer=new window.MutationObserver(check);
    const timeout=setTimeout(()=>{
      observer.disconnect();
      reject(new Error(`Client state did not hydrate on ${route}`));
    },20000);
    function check() {
      const headerReady=/2/.test(root.querySelector('.header-saved')?.getAttribute('aria-label')||'');
      const listReady=path!=='/saved-jobs' || root.querySelectorAll('.jobs-saved-directory .job-card').length===2;
      const heading=root.querySelector('h1');
      const routeReady=heading?.textContent && (!(route.includes('?') || path==='/testimonials') || heading!==initialHeading);
      if (!headerReady || !listReady || !routeReady) return;
      clearTimeout(timeout);
      observer.disconnect();
      resolve();
    }
    observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-label']});
    check();
  });
  assert.equal(errors.length,0,`React errors: ${errors.join('\n')}`);
  assert.ok(window.document.querySelector('h1')?.textContent, 'client content missing');
  assert.equal(window.document.querySelector('.cookie-notice'),null,'first visit omits the storage notice');
  assert.ok(window.document.querySelector('footer a[href$="/privacy-policy"]'),'privacy policy remains accessible from the footer');
  assert.match(window.document.title,/Minh Đức Vina/);
  const locale=/^\/(en|zh|ko|ja)(?:\/|$)/.exec(path)?.[1]||'vi';
  assert.equal(window.document.querySelector('.language-trigger')?.getAttribute('data-locale'),locale);
  assert.equal(window.document.documentElement.lang,locale==='zh'?'zh-Hans':locale);
  if(locale!=='vi') assert.ok(window.document.querySelector('.brand')?.getAttribute('href')?.startsWith(sitePath('/'+locale)));
  assert.match(window.document.querySelector('.header-saved')?.getAttribute('aria-label')||'',/2/);
  if(!route.includes('?') && path!=='/testimonials') assert.equal(window.document.querySelector('h1'),initialHeading,'pre-rendered heading was replaced');
  if(path==='/saved-jobs') {assert.equal(window.document.querySelectorAll('.job-card').length,2);assert.match(window.document.querySelector('.jobs-result-bar')?.textContent||'',/2/);}
  if(route.includes('?') || path==='/testimonials') assert.notEqual(window.document.querySelector('h1'),initialHeading,'fallback should render fresh');
  if(route.includes('?')) {assert.equal(window.document.querySelector('#jobs-query')?.value,'kho');assert.equal(window.document.querySelectorAll('.job-card').length,2);}
  if(path==='/testimonials') assert.match(window.document.querySelector('link[rel="canonical"]')?.href||'',/\/partners$/);
 }
 console.error=original;dom.window.close();console.log(`PASS hydration ${route}`);
}

async function waitFor(condition, label) {
 const deadline = Date.now() + 20000;
 while (!condition()) {
  if (Date.now() >= deadline) throw Error(`Timed out waiting for ${label}`);
  await new Promise(resolve => setTimeout(resolve, 25));
 }
}

async function checkDraftNavigation(window) {
 const {document} = window;
 const find = (selector, label) => [...document.querySelectorAll(selector)].find(el => el.textContent.trim() === label);
 const click = (selector, label) => {
  const element = find(selector, label);
  assert.ok(element, label);
  element.click();
 };
 const query = name => new URL(window.location.href).searchParams.get(name);
 const editor = () => document.querySelector('#admin-panel form:has(input[name="slug"])');
 async function fill(selector, value) {
  const el = editor()?.querySelector(selector);
  assert.ok(el, selector);
  const prototype = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value').set.call(el, value);
  el.dispatchEvent(new window.Event('input', {bubbles: true}));
  await new Promise(resolve => setTimeout(resolve, 0));
 }
 click('a', 'Tạo bài viết mới');
 await waitFor(() => editor()?.querySelector('input[name="title"]'), 'new article editor');
 await fill('[name="title"]', 'A');
 const back = () => click('#admin-panel a', '← Quay lại danh sách bài viết');
 back();
 await waitFor(() => find('[role="dialog"] button', 'Tiếp tục chỉnh sửa'), 'unsaved prompt');
 click('[role="dialog"] button', 'Tiếp tục chỉnh sửa');
 await waitFor(() => !document.querySelector('[role="dialog"]'), 'continue editing');
 assert.equal(document.querySelector('[name="title"]').value, 'A');
 // Test browser history too: Back must offer the same guard and restore the editor URL.
 window.history.back();
 await waitFor(() => find('[role="dialog"] button', 'Lưu nháp & rời đi') && query('edit') === 'new', 'guarded browser Back');
 click('[role="dialog"] button', 'Lưu nháp & rời đi');
 await waitFor(() => document.activeElement?.getAttribute('name') === 'title' &&
   document.activeElement.getAttribute('aria-invalid') === 'true', 'focus after invalid save');
 assert.equal(query('edit'), 'new');
 await fill('[name="title"]', 'Bài mẫu kiểm tra điều hướng');
 await fill('[name="slug"]', 'new');
 await fill('[name="excerpt"]', 'Tóm tắt mẫu đủ dài cho phiên kiểm thử.');
 await fill('[name="sections"]', 'Nội dung chính');
 await fill('.ed-cms-section-card textarea', 'Đoạn văn minh họa.');
 click('button', 'Lưu bản nháp');
 await waitFor(() => query('edit') === 'new' && query('entity') &&
   editor()?.querySelector('h2')?.textContent === 'Chỉnh sửa bài viết', 'reserved slug resolves to stored article');
 await fill('[name="slug"]', 'another-slug');
 click('button', 'Lưu bản nháp');
 await waitFor(() => query('edit') === 'another-slug' && !query('entity'), 'stored article changes draft slug');
 await fill('[name="title"]', 'Tiêu đề đã chỉnh sửa');
 back();
 await waitFor(() => find('[role="dialog"] button', 'Lưu nháp & rời đi'), 'valid draft prompts before leaving');
 click('[role="dialog"] button', 'Lưu nháp & rời đi');
 const editedLink = () => document.querySelector('#admin-panel a[href*="edit=another-slug"]');
 await waitFor(() => editedLink()?.textContent.includes('Tiêu đề đã chỉnh sửa'), 'save and navigate to article list');
 editedLink().click();
 await waitFor(() => document.querySelector('[name="title"]')?.value === 'Tiêu đề đã chỉnh sửa', 'reopen saved article');
 await fill('[name="title"]', 'Bỏ sửa đổi này');
 back();
 await waitFor(() => find('[role="dialog"] button', 'Bỏ thay đổi & rời đi'), 'discard prompt');
 click('[role="dialog"] button', 'Bỏ thay đổi & rời đi');
 await waitFor(() => editedLink()?.textContent.includes('Tiêu đề đã chỉnh sửa'), 'discard preserves saved draft');
 assert.ok(!document.body.textContent.includes('Bỏ sửa đổi này'));
}

async function checkModuleNavigation(window) {
 const {document} = window;
 const panels = {
  media: '[aria-label="Thư viện Media kiểm duyệt sẵn"]',
  jobs: '[aria-label="Nhóm việc làm và tuyển sinh"]',
  leads: '[aria-label="Hàng đợi hồ sơ"]',
  ai: '[aria-label="Thiết lập nguồn và kênh AI mô phỏng"]',
 };
 for (const [section, selector] of Object.entries(panels)) {
  const link = document.querySelector(`.admin-menu a[href$="?section=${section}"]`);
  assert.ok(link, `missing ADMIN menu item for ${section}`);
  link.click();
  await waitFor(() => document.querySelector(`#admin-panel ${selector}`), `${section} module`);
  assert.equal(document.documentElement.lang, 'vi');
  assert.match(window.location.pathname, /\/ja\/admin-demo\/?$/);
 }
}
