import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';

const dom = new JSDOM('<!doctype html><html lang="vi"><body><div id="root"></div></body></html>', {
  url: 'http://localhost/WebMinhDuc/admin-demo?section=content&tab=articles',
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.HTMLInputElement = dom.window.HTMLInputElement;
globalThis.HTMLTextAreaElement = dom.window.HTMLTextAreaElement;
globalThis.HTMLSelectElement = dom.window.HTMLSelectElement;
globalThis.Node = dom.window.Node;
globalThis.Event = dom.window.Event;
globalThis.CustomEvent = dom.window.CustomEvent;
globalThis.KeyboardEvent = dom.window.KeyboardEvent;
globalThis.MouseEvent = dom.window.MouseEvent;
globalThis.requestAnimationFrame = cb => setTimeout(() => cb(Date.now()), 0);
globalThis.cancelAnimationFrame = id => clearTimeout(id);
window.matchMedia = () => ({matches: false, media: '', addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}});
window.scrollTo = () => {};
globalThis.FormData = dom.window.FormData;
globalThis.Element = dom.window.Element;
dom.window.Element.prototype.scrollTo = () => {};
Object.defineProperty(globalThis, 'navigator', {value: dom.window.navigator, configurable: true});

const cssPlugin = {
  name: 'stub-css',
  setup(b) { b.onLoad({filter: /\.css$/}, () => ({contents: '', loader: 'js'})); },
};

const cacheDir = path.join(process.cwd(), 'node_modules', '.cache');
await fs.mkdir(cacheDir, {recursive: true});
const outFile = path.join(cacheDir, `cms-editorial-test-${process.pid}.mjs`);
await build({
  stdin: {
    contents: `
      import React, {act} from 'react';
      import {createRoot} from 'react-dom/client';
      import {MemoryRouter, Route, Routes} from 'react-router-dom';
      import {LocaleProvider} from './src/i18n';
      import {EditorGuard} from './src/admin-demo/EditorGuard';
      import {ContentPanel} from './src/admin-demo/ContentPanel';
      import {MediaPanel} from './src/admin-demo/MediaPanel';
      import {PreviewPanel} from './src/admin-demo/PreviewPanel';
      import {NewsPage, ArticlePage} from './src/EditorialPages';
      import {HomeNews} from './src/HomeEditorial';
      import Home from './src/Home';
      import {ServiceDirectory} from './src/ServiceShowcase';
      import {ServicePage} from './src/pages/info/ServicesPages';
      import * as store from './src/cms-demo-store';
      export {
        React, act, createRoot, MemoryRouter, Route, Routes, LocaleProvider,
        EditorGuard, ContentPanel, MediaPanel, PreviewPanel,
        NewsPage, ArticlePage, HomeNews, Home, ServiceDirectory, ServicePage, store,
      };
    `,
    resolveDir: process.cwd(),
  },
  bundle: true,
  packages: 'external',
  platform: 'node',
  format: 'esm',
  jsx: 'automatic',
  jsxImportSource: './src/i18n-runtime',
  plugins: [cssPlugin],
  outfile: outFile,
  logLevel: 'silent',
});

const mod = await import(pathToFileURL(outFile).href);
await fs.unlink(outFile).catch(() => {});
const {
  React, act, createRoot, MemoryRouter, Route, Routes, LocaleProvider,
  EditorGuard, ContentPanel, MediaPanel, PreviewPanel,
  NewsPage, ArticlePage, HomeNews, Home, ServiceDirectory, ServicePage, store,
} = mod;

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function mount(element) {
  const container = document.getElementById('root');
  container.innerHTML = '';
  const root = createRoot(container);
  act(() => { root.render(element); });
  return {
    container,
    unmount() { act(() => { root.unmount(); }); },
  };
}

function setInputValue(el, value) {
  const proto = el instanceof HTMLTextAreaElement
    ? HTMLTextAreaElement.prototype
    : el instanceof HTMLSelectElement
      ? HTMLSelectElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new Event('input', {bubbles: true}));
    el.dispatchEvent(new Event('change', {bubbles: true}));
  });
}

function click(el) {
  act(() => { el.click(); });
}

function findButton(root, text) {
  const btn = Array.from(root.querySelectorAll('button')).find(b => b.textContent.trim().includes(text));
  assert.ok(btn, `Expected button containing "${text}"`);
  return btn;
}

// ---------- AC-CMS-02: Validation & zero empty records ----------
{
  store.resetCmsSession();
  const view = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/admin-demo?section=content&tab=articles&edit=new']},
        React.createElement(EditorGuard, null, React.createElement(ContentPanel)),
      ),
    ),
  );
  const saveBtn = findButton(view.container, 'Lưu bản nháp');
  click(saveBtn);
  const alert = view.container.querySelector('[role="alert"]');
  assert.ok(alert, 'AC-CMS-02: error alert should render on empty save');
  const titleInput = view.container.querySelector('input[name="title"]');
  assert.equal(titleInput.getAttribute('aria-invalid'), 'true');
  assert.ok(titleInput.getAttribute('aria-describedby'));
  assert.equal(Object.values(store.getCmsSnapshot().entities).filter(e => e.draftVersion.kind === 'article').length, 15);

  setInputValue(titleInput, 'A');
  click(findButton(view.container, 'Xuất bản mẫu'));
  assert.ok(view.container.querySelector('[role="alert"]').textContent.includes('5 ký tự'));
  assert.equal(store.selectPublishedArticles().length, 15);
  view.unmount();
}

// ---------- AC-CMS-03 & AC-CMS-04: Seed slug lock, create, Media Picker, draft vs publish, ordering, blocks ----------
{
  store.resetCmsSession();
  // Seed slug must be readOnly
  const seedView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/admin-demo?section=content&tab=articles&edit=chon-cong-viec-phu-hop']},
        React.createElement(EditorGuard, null, React.createElement(ContentPanel)),
      ),
    ),
  );
  assert.equal(seedView.container.querySelector('input[name="slug"]').readOnly, true, 'DEC-CMS-10: seed slug must be locked');
  seedView.unmount();

  // Create new article
  const createView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/admin-demo?section=content&tab=articles&edit=new']},
        React.createElement(EditorGuard, null, React.createElement(ContentPanel)),
      ),
    ),
  );
  const titleInput = createView.container.querySelector('input[name="title"]');
  const slugInput = createView.container.querySelector('input[name="slug"]');
  const categorySelect = createView.container.querySelector('select[name="category"]');
  const excerptInput = createView.container.querySelector('textarea[name="excerpt"]');
  const secHeading = createView.container.querySelector('input[name="sections"]');
  const secPara = createView.container.querySelectorAll('.ed-cms-section-card textarea')[0];

  assert.equal(slugInput.readOnly, false, 'New article slug editable before first publish');
  setInputValue(titleInput, 'Hướng dẫn chuẩn bị hồ sơ tuyển dụng nhà máy miền Bắc');
  setInputValue(slugInput, 'huong-dan-ho-so-mien-bac');
  setInputValue(categorySelect, 'Dành cho người lao động');
  setInputValue(excerptInput, 'Tóm tắt chi tiết các giấy tờ cần chuẩn bị trước khi ứng tuyển nhà máy.');
  setInputValue(secHeading, 'Hồ sơ cơ bản cần chuẩn bị');
  setInputValue(secPara, 'Người lao động cần mang theo CCCD gắn chip và sơ yếu lý lịch.');

  // Open Media Picker and verify 24 audited assets (0 HR2B mirror, 3 approved portraits)
  click(findButton(createView.container, 'Chọn ảnh từ Thư viện'));
  const modal = document.querySelector('[role="dialog"]');
  assert.ok(modal, 'Media Picker modal should open');
  const cards = modal.querySelectorAll('.ed-cms-media-card');
  assert.equal(cards.length, 24, 'Media Picker must have 20 company + 4 illustration = 24 assets');
  assert.equal(Array.from(cards).some(c => c.querySelector('img').src.includes('/mirror/')), false, '0 HR2B mirror assets');
  assert.ok(modal.textContent.includes('Ảnh ý niệm minh họa, không mô tả là cơ sở thật của Minh Đức.'));
  const targetCard = Array.from(cards).find(c => c.textContent.includes('team-flag-salute.webp'));
  assert.ok(targetCard);
  click(findButton(targetCard, 'Chọn ảnh này'));

  setInputValue(createView.container.querySelector('input[name="image.alt"]'), 'Đội ngũ chào cờ Minh Đức');
  setInputValue(createView.container.querySelector('input[name="image.caption"]'), 'Hoạt động tập thể Minh Đức Vina');

  // Save draft (do NOT publish yet)
  click(findButton(createView.container, 'Lưu bản nháp'));
  assert.ok(createView.container.textContent.includes('Đã lưu bản nháp mẫu'));
  assert.equal(store.selectPublishedArticles().length, 15, 'AC-CMS-03: draft must not appear on /news');

  // Preview draft
  click(findButton(createView.container, 'Xem trước'));
  const previewModal = document.querySelector('[role="dialog"]');
  assert.ok(previewModal.textContent.includes('Bản xem trước NHÁP — chưa ảnh hưởng website mẫu'));
  assert.ok(previewModal.textContent.includes('Hoạt động tập thể Minh Đức Vina'));
  const pubToggle = findButton(previewModal, 'Bản đang xuất bản');
  assert.equal(pubToggle.disabled, true);
  click(findButton(previewModal, 'Đóng xem trước'));

  // AC-CMS-04 step 1: edit title WITHOUT saving draft, click Xuất bản mẫu directly
  setInputValue(createView.container.querySelector('input[name="title"]'), 'Hướng dẫn chuẩn bị hồ sơ tuyển dụng nhà máy miền Bắc (Bản cập nhật ngay trước xuất bản)');
  click(findButton(createView.container, 'Xuất bản mẫu'));
  assert.ok(createView.container.textContent.includes('REV-001'));
  assert.equal(createView.container.querySelector('input[name="slug"]').readOnly, true, 'DEC-CMS-10: slug locked after first publish');
  createView.unmount();

  // Verify public /news page 1 top ordering & fixed featured
  const newsView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/news']}, React.createElement(NewsPage)),
    ),
  );
  const archiveCards = newsView.container.querySelectorAll('.ed-archive article h2');
  assert.ok(archiveCards[0].textContent.includes('(Bản cập nhật ngay trước xuất bản)'), 'AC-CMS-04: newly published must be #1 on /news page 1');
  const featuredHeadings = Array.from(newsView.container.querySelectorAll('.editorial-feature-slide h2')).map(h => h.textContent);
  assert.equal(featuredHeadings.some(t => t.includes('Bản cập nhật ngay trước xuất bản')), false, 'DEC-CMS-10: featured must not be overwritten');
  newsView.unmount();

  // Verify HomeEditorial puts new article at top of category desk without overriding leadArticle
  const homeEdView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/']}, React.createElement(HomeNews)),
    ),
  );
  const workerDeskFirst = homeEdView.container.querySelector('[aria-labelledby="home-news-workers"] ul li');
  assert.ok(workerDeskFirst.textContent.includes('(Bản cập nhật ngay trước xuất bản)'), 'AC-CMS-04: HomeEditorial desk top reflects newly published');
  homeEdView.unmount();

  // Verify public ArticlePage renders exact REV-001 title, alt, caption
  const detailView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/news/huong-dan-ho-so-mien-bac']},
        React.createElement(Routes, null, React.createElement(Route, {path: '/news/:slug', element: React.createElement(ArticlePage)})),
      ),
    ),
  );
  assert.ok(detailView.container.querySelector('h1').textContent.includes('(Bản cập nhật ngay trước xuất bản)'));
  assert.equal(detailView.container.querySelector('.ed-story-photo img').alt, 'Đội ngũ chào cờ Minh Đức');
  assert.equal(detailView.container.querySelector('.ed-story-photo figcaption').textContent, 'Hoạt động tập thể Minh Đức Vina');
  detailView.unmount();

  // AC-CMS-04 step 3-4: invalid publish preserves publishedVersion; draft save after publish does not leak
  const editView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/admin-demo?section=content&tab=articles&edit=huong-dan-ho-so-mien-bac']},
        React.createElement(EditorGuard, null, React.createElement(ContentPanel)),
      ),
    ),
  );
  setInputValue(editView.container.querySelector('input[name="title"]'), '');
  click(findButton(editView.container, 'Xuất bản mẫu'));
  assert.ok(editView.container.querySelector('[role="alert"]'));
  assert.ok(store.selectPublishedArticles()[0].title.includes('(Bản cập nhật ngay trước xuất bản)'), 'Invalid publish must preserve old publishedVersion');

  setInputValue(editView.container.querySelector('input[name="title"]'), 'Hướng dẫn chuẩn bị hồ sơ [Bản nháp chỉnh sửa]');
  click(findButton(editView.container, 'Lưu bản nháp'));
  assert.equal(store.selectPublishedArticles()[0].title.includes('[Bản nháp chỉnh sửa]'), false, 'Draft edit must not leak to public');
  editView.unmount();

  // AC-CMS-04 step 5: Blocks (home-intro & service-labor-supply)
  const homeIntro = store.getCmsSnapshot().entities['home-intro'].draftVersion;
  const pubHome = store.publishCms('home-intro', {
    ...homeIntro,
    title: 'Minh Đức Vina — Kết nối nhân lực miền Bắc 2026',
    excerpt: 'Thông điệp giới thiệu Trang chủ đã được cập nhật từ CMS mẫu.',
  });
  assert.equal(pubHome.ok, true);
  const homeView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/']}, React.createElement(Home)),
    ),
  );
  assert.equal(homeView.container.querySelector('#home-about-title').textContent, 'Minh Đức Vina — Kết nối nhân lực miền Bắc 2026');
  assert.ok(homeView.container.querySelector('#about').textContent.includes('Thông điệp giới thiệu Trang chủ đã được cập nhật từ CMS mẫu.'));
  assert.equal(homeView.container.querySelectorAll('.home-figure').length, 4, '4 metric cards must remain intact');
  homeView.unmount();

  const svcBlock = store.getCmsSnapshot().entities['service-labor-supply'].draftVersion;
  const pubSvc = store.publishCms('service-labor-supply', {
    ...svcBlock,
    excerpt: 'Mô tả ngắn cung ứng nhân lực cập nhật từ CMS.',
    detail: 'Điểm nhấn cung ứng nhân lực cập nhật từ CMS.',
  });
  assert.equal(pubSvc.ok, true);
  const svcDirView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/services']}, React.createElement(ServiceDirectory)),
    ),
  );
  assert.ok(svcDirView.container.textContent.includes('Mô tả ngắn cung ứng nhân lực cập nhật từ CMS.'));
  assert.ok(svcDirView.container.textContent.includes('Điểm nhấn cung ứng nhân lực cập nhật từ CMS.'));
  svcDirView.unmount();

  const svcDetailView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/services/labor-supply']},
        React.createElement(Routes, null, React.createElement(Route, {path: '/services/:slug', element: React.createElement(ServicePage)})),
      ),
    ),
  );
  assert.ok(svcDetailView.container.textContent.includes('Mô tả ngắn cung ứng nhân lực cập nhật từ CMS.'));
  assert.ok(svcDetailView.container.textContent.includes('Điểm nhấn cung ứng nhân lực cập nhật từ CMS.'));
  svcDetailView.unmount();
}

// ---------- AC-CMS-06: Two articles sharing community-meeting.webp have independent alt/caption ----------
{
  store.resetCmsSession();
  const baseA = store.getCmsSnapshot().entities['chon-cong-viec-phu-hop'].draftVersion;
  const baseB = store.getCmsSnapshot().entities['don-tiep-lao-dong-moi'].draftVersion;
  const sharedImg = store.imageFromMedia('community-meeting.webp');
  assert.equal(store.publishCms('chon-cong-viec-phu-hop', {...baseA, image: {...sharedImg, alt: 'Alt ban đầu A', caption: 'Caption ban đầu A'}}).ok, true);
  assert.equal(store.publishCms('don-tiep-lao-dong-moi', {...baseB, image: {...sharedImg, alt: 'Alt ban đầu B', caption: 'Caption ban đầu B'}}).ok, true);

  // Step 1: edit Media defaults via MediaPanel
  const mediaView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/admin-demo?section=media']},
        React.createElement(EditorGuard, null, React.createElement(MediaPanel)),
      ),
    ),
  );
  const cmCard = Array.from(mediaView.container.querySelectorAll('.ed-cms-media-card')).find(c => c.textContent.includes('community-meeting.webp'));
  click(findButton(cmCard, 'Xem & sửa mặc định'));
  const dialog = document.querySelector('[role="dialog"]');
  setInputValue(dialog.querySelector('input[name="defaultAlt"]'), 'Alt mặc định mới trong Media');
  setInputValue(dialog.querySelector('input[name="defaultCaption"]'), 'Caption mặc định mới trong Media');
  click(findButton(dialog, 'Lưu metadata mặc định'));
  mediaView.unmount();

  assert.equal(store.getCmsSnapshot().entities['chon-cong-viec-phu-hop'].publishedVersion.image.alt, 'Alt ban đầu A');
  assert.equal(store.getCmsSnapshot().entities['don-tiep-lao-dong-moi'].publishedVersion.image.alt, 'Alt ban đầu B');

  // Step 2: draft edit Article A alt/caption (do NOT publish)
  const aCur = store.getCmsSnapshot().entities['chon-cong-viec-phu-hop'].draftVersion;
  assert.equal(store.saveCmsDraft('chon-cong-viec-phu-hop', {...aCur, image: {...aCur.image, alt: 'Alt mới của bài A', caption: 'Chú thích mới của bài A'}}).ok, true);
  assert.equal(store.getCmsSnapshot().entities['chon-cong-viec-phu-hop'].publishedVersion.image.alt, 'Alt ban đầu A');

  // Step 3: publish Article A -> only Article A updates; Article B untouched
  const aDraft = store.getCmsSnapshot().entities['chon-cong-viec-phu-hop'].draftVersion;
  assert.equal(store.publishCms('chon-cong-viec-phu-hop', aDraft).ok, true);

  const viewA = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/news/chon-cong-viec-phu-hop']},
        React.createElement(Routes, null, React.createElement(Route, {path: '/news/:slug', element: React.createElement(ArticlePage)})),
      ),
    ),
  );
  assert.equal(viewA.container.querySelector('.ed-story-photo img').alt, 'Alt mới của bài A');
  assert.equal(viewA.container.querySelector('.ed-story-photo figcaption').textContent, 'Chú thích mới của bài A');
  viewA.unmount();

  const viewB = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/news/don-tiep-lao-dong-moi']},
        React.createElement(Routes, null, React.createElement(Route, {path: '/news/:slug', element: React.createElement(ArticlePage)})),
      ),
    ),
  );
  assert.equal(viewB.container.querySelector('.ed-story-photo img').alt, 'Alt ban đầu B');
  assert.equal(viewB.container.querySelector('.ed-story-photo figcaption').textContent, 'Caption ban đầu B');
  viewB.unmount();
}

// ---------- AC-CMS-07: 5-locale draft/published boundary & fallback on Preview + public SPA ----------
{
  store.resetCmsSession();
  const base = store.getCmsSnapshot().entities['chon-cong-viec-phu-hop'].draftVersion;
  const v1 = store.publishCms('chon-cong-viec-phu-hop', {
    ...base,
    translations: {
      ja: {status: 'approved', title: 'JA v1 タイトル', excerpt: 'JA v1 要約テキスト', sections: [{heading: 'JA v1 見出し', paragraphs: ['JA v1 本文']}]},
    },
  });
  assert.equal(v1.ok, true);

  // EN missing -> VI fallback + banner on public SPA
  const enView = mount(
    React.createElement(LocaleProvider, {value: 'en'},
      React.createElement(MemoryRouter, {initialEntries: ['/news/chon-cong-viec-phu-hop']},
        React.createElement(Routes, null, React.createElement(Route, {path: '/news/:slug', element: React.createElement(ArticlePage)})),
      ),
    ),
  );
  assert.equal(enView.container.querySelector('h1').textContent, base.title, 'EN missing must display VI original title');
  assert.ok(enView.container.querySelector('[data-cms-fallback="true"]'), 'EN missing must display fallback notice');
  enView.unmount();

  // JA approved v1 -> JA v1 without fallback on public SPA
  const jaView1 = mount(
    React.createElement(LocaleProvider, {value: 'ja'},
      React.createElement(MemoryRouter, {initialEntries: ['/news/chon-cong-viec-phu-hop']},
        React.createElement(Routes, null, React.createElement(Route, {path: '/news/:slug', element: React.createElement(ArticlePage)})),
      ),
    ),
  );
  assert.equal(jaView1.container.querySelector('h1').textContent, 'JA v1 タイトル');
  assert.equal(jaView1.container.querySelector('[data-cms-fallback="true"]'), null, 'JA approved must not show fallback notice');
  jaView1.unmount();

  // Step 2: save draft JA v2 (even marked approved) WITHOUT publishing
  const cur = store.getCmsSnapshot().entities['chon-cong-viec-phu-hop'].draftVersion;
  const savedV2 = store.saveCmsDraft('chon-cong-viec-phu-hop', {
    ...cur,
    translations: {
      ja: {status: 'approved', title: 'JA v2 タイトル', excerpt: 'JA v2 要約テキスト', sections: [{heading: 'JA v2 見出し', paragraphs: ['JA v2 本文']}]},
    },
  });
  assert.equal(savedV2.ok, true);

  // Public SPA JA still shows JA v1
  const jaViewStillV1 = mount(
    React.createElement(LocaleProvider, {value: 'ja'},
      React.createElement(MemoryRouter, {initialEntries: ['/news/chon-cong-viec-phu-hop']},
        React.createElement(Routes, null, React.createElement(Route, {path: '/news/:slug', element: React.createElement(ArticlePage)})),
      ),
    ),
  );
  assert.equal(jaViewStillV1.container.querySelector('h1').textContent, 'JA v1 タイトル', 'AC-CMS-07: draft JA v2 must NOT overwrite published JA v1');
  jaViewStillV1.unmount();

  // PreviewPanel shows JA v2 in draft mode and JA v1 in published mode, plus EN fallback
  const entity = store.getCmsSnapshot().entities['chon-cong-viec-phu-hop'];
  const prevView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(PreviewPanel, {
        draftVersion: entity.draftVersion,
        publishedVersion: entity.publishedVersion,
        initialMode: 'draft',
        initialLocale: 'ja',
        onClose() {},
      }),
    ),
  );
  const pDialog = document.querySelector('[role="dialog"]');
  assert.ok(pDialog.textContent.includes('JA v2 タイトル'));
  click(findButton(pDialog, 'Bản đang xuất bản'));
  assert.ok(pDialog.textContent.includes('JA v1 タイトル'));
  click(findButton(pDialog, 'EN'));
  assert.ok(pDialog.textContent.includes('Đang hiển thị bản gốc tiếng Việt'));
  prevView.unmount();

  // Step 3: publish JA v2 -> public SPA JA now shows JA v2
  assert.equal(store.publishCms('chon-cong-viec-phu-hop', entity.draftVersion).ok, true);
  const jaView2 = mount(
    React.createElement(LocaleProvider, {value: 'ja'},
      React.createElement(MemoryRouter, {initialEntries: ['/news/chon-cong-viec-phu-hop']},
        React.createElement(Routes, null, React.createElement(Route, {path: '/news/:slug', element: React.createElement(ArticlePage)})),
      ),
    ),
  );
  assert.equal(jaView2.container.querySelector('h1').textContent, 'JA v2 タイトル');
  jaView2.unmount();
}

// ---------- AI Website Draft Provenance + Unsaved Guard + Reset ----------
{
  store.resetCmsSession();
  const src = store.getPublishedSource('MD001');
  assert.ok(src);
  const aiDraft = store.saveWebsiteDraft(src.sourceRef, {
    ...store.blankArticle(),
    title: 'Bài viết tuyển dụng tạo từ AI mô phỏng',
    slug: 'bai-viet-ai-mo-phong',
    category: 'Dành cho người lao động',
    excerpt: 'Bản nháp tạo từ nguồn MD001 đã xuất bản trong phiên.',
    sections: [{heading: 'Thông tin tuyển dụng', paragraphs: ['Nội dung đã biên tập lại từ nguồn MD001.']}],
  });
  assert.equal(aiDraft.ok, true);
  assert.equal(aiDraft.value.publishedVersion, null);

  const aiView = mount(
    React.createElement(LocaleProvider, {value: 'vi'},
      React.createElement(MemoryRouter, {initialEntries: ['/admin-demo?section=content&tab=articles&edit=bai-viet-ai-mo-phong']},
        React.createElement(EditorGuard, null, React.createElement(ContentPanel)),
      ),
    ),
  );
  assert.ok(aiView.container.textContent.includes('Nguồn truy vết AI (CMS-P06)'));
  assert.ok(aiView.container.textContent.includes('REV-SEED'));

  // Trigger Unsaved Guard with dirty edit
  setInputValue(aiView.container.querySelector('input[name="title"]'), 'Thay đổi chưa lưu');
  click(aiView.container.querySelector('a'));
  const guardDialog = document.querySelector('[role="dialog"]');
  assert.ok(guardDialog && guardDialog.textContent.includes('Bạn có thay đổi chưa lưu'));
  assert.ok(findButton(guardDialog, 'Tiếp tục chỉnh sửa'));
  assert.ok(findButton(guardDialog, 'Lưu nháp & rời đi'));
  assert.ok(findButton(guardDialog, 'Bỏ thay đổi & rời đi'));
  // Escape closes guard modal and keeps unsaved text
  act(() => { document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); });
  assert.equal(document.querySelector('[role="dialog"]'), null);
  assert.equal(aiView.container.querySelector('input[name="title"]').value, 'Thay đổi chưa lưu');
  aiView.unmount();

  // Reset restores seed state completely
  store.resetCmsSession();
  assert.equal(store.selectPublishedArticles().length, 15);
  assert.equal(Object.values(store.getCmsSnapshot().entities).filter(e => e.draftVersion.kind === 'article').length, 15);
  assert.equal(store.getCmsSnapshot().media['community-meeting.webp'].defaultAlt, 'Buổi trao đổi với người lao động');
}

console.log('PASS CMS Editorial (Group E): AC-CMS-02/03/04/06/07, blocks, AI provenance, unsaved guard, Escape and reset');
