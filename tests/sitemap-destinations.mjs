import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import { pathToFileURL } from 'node:url';
import { rm } from 'node:fs/promises';
import assert from 'node:assert/strict';
const bundle = `${process.cwd()}/.sitemap-test.mjs`;
await build({stdin:{contents:`export {articles} from './src/editorial-data'; export {loadLocale} from './src/i18n-runtime/catalog'; export {LocaleProvider} from './src/i18n'; export {AboutPage,NewsPage} from './src/InfoPages'; export {JobsPage,CareersPage} from './src/JobsPages'; export {ContactPage,ContactForm} from './src/Contact';`,resolveDir:process.cwd(),sourcefile:'sitemap-entry.tsx'},bundle:true,platform:'node',format:'esm',outfile:bundle,packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
try {
 const dom=new JSDOM('<div id="root"></div>',{url:'http://localhost/',pretendToBeVisual:true});
 for(const key of ['window','document','navigator','HTMLElement','Element','Node','Event','MutationObserver','localStorage','location','requestAnimationFrame','cancelAnimationFrame']) Object.defineProperty(globalThis,key,{configurable:true,writable:true,value:dom.window[key]});
 window.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};globalThis.IS_REACT_ACT_ENVIRONMENT=true;
 const React=await import('react');const {act}=React;const {createRoot}=await import('react-dom/client');const {MemoryRouter,useLocation,useNavigate}=await import('react-router-dom');
 const {AboutPage,NewsPage,JobsPage,CareersPage,ContactPage,ContactForm,LocaleProvider,loadLocale,articles}=await import(pathToFileURL(bundle).href);const root=createRoot(document.getElementById('root'));let navigate,location;
 function Harness({component:Component}){navigate=useNavigate();location=useLocation();return React.createElement(Component)}
 const render=async(path,component)=>act(()=>root.render(React.createElement(MemoryRouter,{initialEntries:[path],key:path},React.createElement(Harness,{component}))));
 const click=async(el)=>act(()=>el.dispatchEvent(new window.MouseEvent('click',{bubbles:true})));
 await render('/about-us#history',AboutPage);for(const id of ['profile','history','partners','achievements'])assert.ok(document.getElementById(id)?.querySelector('h2'));assert.ok(document.querySelector('#profile a[href="/services"]'));assert.doesNotMatch(document.getElementById('history').textContent,/mô phỏng|nhân vật giả định/i);
 const historyTabs=[...document.querySelectorAll('.about-timeline-track [role=tab]')];assert.equal(historyTabs.length,4);assert.match(document.querySelector('#history-panel').textContent,/Doanh nghiệp mô tả vị trí/);await click(historyTabs[1]);assert.equal(historyTabs[1].getAttribute('aria-selected'),'true');assert.match(document.querySelector('#history-panel').textContent,/rút ngắn|rà soát quy trình|đội ngũ tư vấn/i);await act(()=>historyTabs[1].dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true})));assert.equal(historyTabs[2].getAttribute('aria-selected'),'true');assert.equal(document.activeElement,historyTabs[2]);assert.match(document.querySelector('#history-panel').textContent,/Hải Phòng|Quảng Ninh|chi nhánh/i);
 const profile=document.querySelector('.info-team-card');profile.focus();await click(profile);assert.ok(document.querySelector('[role=dialog]'));assert.match(document.querySelector('[role=dialog]').textContent,/lắng nghe nhu cầu/);await act(()=>document.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true})));assert.equal(document.querySelector('[role=dialog]'),null);assert.equal(document.activeElement,profile);
 await render('/careers#open-positions',CareersPage);for(const id of ['open-positions','position-benefits','cv-requirements','career-contact'])assert.ok(document.getElementById(id));assert.match(document.getElementById('cv-requirements').textContent,/CV không bắt buộc.*3 tệp.*5 MB mỗi tệp, tổng 15 MB/);assert.ok(document.querySelector('#open-positions .job-card'));
 for(const level of ['Phổ thông','Tay nghề']){await render(`/jobs?skillLevel=${encodeURIComponent(level)}#job-listings`,JobsPage);assert.ok(document.querySelector('#job-listings .jobs-browser'));assert.equal(document.querySelector('#jobs-skillLevel').value,level);}
 await render('/contact#consultation',ContactPage);assert.ok(document.querySelector('#consultation form'));
 for (const title of ['Tuyển sinh cao đẳng & đại học','Tuyển sinh cao đẳng và đại học','Tuyển sinh cao đẳng']) { const Form=()=>React.createElement(ContactForm,{initialService:title});await render('/contact?service='+encodeURIComponent(title),Form);const select=document.querySelector('[name=service]');assert.equal(select.value,'Tuyển sinh cao đẳng');assert.match(select.selectedOptions[0].textContent,/đại học/); }
 await Promise.all(['vi','en','zh','ko','ja'].map(loadLocale));
 for (const locale of ['vi','en','zh','ko','ja']) { await act(()=>root.render(React.createElement(LocaleProvider,{value:locale},React.createElement(MemoryRouter,{key:locale},React.createElement(ContactForm,{initialService:'Tuyển sinh cao đẳng & đại học'})))));const select=document.querySelector('[name=service]');assert.equal(select.value,'Tuyển sinh cao đẳng');assert.ok(select.selectedOptions[0].textContent.trim());if(locale!=='vi')assert.notEqual(select.selectedOptions[0].textContent,'Tuyển sinh cao đẳng & đại học'); }
 await render('/news?category=workers#news-listings',NewsPage);
 const tabs=()=>[...document.querySelectorAll('.info-tabs button')];
 const workers=articles.filter(article=>article.category==='Dành cho người lao động');
 const firstPage=[...document.querySelectorAll('.info-news-card a')].map(link=>link.getAttribute('href'));
 assert.equal(tabs()[1].getAttribute('aria-pressed'),'true');
 assert.deepEqual(firstPage,workers.slice(0,9).map(article=>'/news/'+article.slug));
 assert.ok([...document.querySelectorAll('.info-news-meta')].every(el=>el.textContent.includes('Dành cho người lao động')));
 await click(tabs()[2]);assert.equal(location.search,'?category=employers');assert.equal(location.hash,'#news-listings');assert.equal(tabs()[2].getAttribute('aria-pressed'),'true');
 await click(tabs()[3]);assert.equal(location.search,'?category=hr');await act(()=>navigate(-1));assert.equal(tabs()[2].getAttribute('aria-pressed'),'true');await act(()=>navigate(-1));assert.equal(tabs()[1].getAttribute('aria-pressed'),'true');await act(()=>navigate(1));assert.equal(tabs()[2].getAttribute('aria-pressed'),'true');
 await click(tabs()[0]);
 const pageCount=Math.ceil(articles.length/9);
 await click(document.querySelector('.info-pagination button[aria-label="Trang sau"]'));
 assert.equal(location.search,'?page=2');
 assert.ok(document.querySelector('.info-result-count').textContent.endsWith('Trang 2/'+pageCount));
 assert.equal(document.querySelector('.info-news-section'),null,'featured band is absent on later pages');
 await act(()=>navigate(-1));
 assert.ok(document.querySelector('.info-result-count').textContent.endsWith('Trang 1/'+pageCount));
 await act(()=>root.unmount());dom.window.close();console.log('PASS sitemap destination anchors, filters and history');
} finally {await rm(bundle,{force:true});}
