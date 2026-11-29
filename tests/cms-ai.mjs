import assert from 'node:assert/strict';
import {mkdir, rm, writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';

const dir = '.cms-ai-test';
await mkdir(dir, {recursive: true});

let dom;
const originalFetch = globalThis.fetch;
let fetchCalls = 0;

try {
  await writeFile(
    `${dir}/entry.tsx`,
    `
    export * from '../src/cms-demo-store';
    export * from '../src/cms-demo-ai';
    export {AiPanel} from '../src/admin-demo/AiPanel';
    export {articleEditorUrl} from '../src/admin-demo/Overview';
    `,
  );

  await build({
    entryPoints: [`${dir}/entry.tsx`],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: `${dir}/bundle.mjs`,
    packages: 'external',
    loader: {'.css': 'empty'},
    logLevel: 'silent',
  });

  // Set up JSDOM environment (with prefers-reduced-motion: reduce for deterministic 0ms generation)
  dom = new JSDOM('<div id="root"></div>', {
    url: 'https://example.test/admin-demo?section=ai',
    pretendToBeVisual: true,
  });

  let storageWrites = 0;
  const spyStorage = {
    getItem: () => null,
    setItem: () => { storageWrites++; },
    removeItem: () => { storageWrites++; },
    clear: () => { storageWrites++; },
    key: () => null,
    length: 0,
  };
  Object.defineProperty(dom.window, 'localStorage', {value: spyStorage, configurable: true});
  Object.defineProperty(dom.window, 'sessionStorage', {value: spyStorage, configurable: true});
  dom.window.matchMedia = query => ({
    matches: query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });

  for (const key of [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'Element',
    'Node',
    'Event',
    'KeyboardEvent',
    'MutationObserver',
    'requestAnimationFrame',
    'cancelAnimationFrame',
    'localStorage',
    'sessionStorage',
  ]) {
    Object.defineProperty(globalThis, key, {value: dom.window[key], configurable: true});
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  // AC-CMS-15: Instrument global fetch to prove 0 external network requests.
  globalThis.fetch = async (...args) => {
    fetchCalls++;
    throw new Error('Unexpected network request in mock AI test: ' + String(args[0]));
  };

  const React = await import('react');
  const {act} = React;
  const {createRoot} = await import('react-dom/client');
  const {MemoryRouter, Route, Routes, useLocation} = await import('react-router-dom');
  const mod = await import(pathToFileURL(`${process.cwd()}/${dir}/bundle.mjs`));

  function ok(result) {
    assert.equal(result.ok, true, result.message);
    return result.value;
  }

  // =========================================================================
  // PART 1: Store & Deterministic Composer Contract Checks (AC-CMS-08/09/10/12/15)
  // =========================================================================
  mod.resetCmsSession();
  const initialSources = mod.listAiSources();
  assert.equal(initialSources.filter(s => s.sourceType === 'article').length, 15);
  assert.equal(initialSources.filter(s => s.sourceType === 'job').length, 8);
  assert.equal(initialSources.filter(s => s.sourceType === 'education').length, 3);
  assert.ok(initialSources.every(s => s.eligible && s.revisionId === 'REV-SEED'));

  // AC-CMS-08: Draft-only source MUST be blocked
  const draftOnly = ok(mod.saveCmsDraft(null, {
    ...mod.blankArticle(),
    title: 'Bài thử nghiệm chỉ có nháp',
    slug: 'bai-thu-nghiem-chi-co-nhap',
    excerpt: 'Tóm tắt bản nháp chưa từng xuất bản mẫu trong phiên.',
    sections: [{heading: 'Mục nháp', paragraphs: ['Nội dung chưa được duyệt xuất bản.']}],
  }));
  assert.equal(draftOnly.publishedVersion, null);
  const draftOption = mod.listAiSources().find(s => s.id === draftOnly.id);
  assert.equal(draftOption.eligible, false);
  assert.equal(draftOption.revisionId, null);

  const blocked = mod.composeAiDrafts(draftOnly.id, {
    channels: ['website', 'facebook', 'zalo', 'tiktok'],
    tone: 'b2b',
    length: 'standard',
  });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.field, 'source');

  // AC-CMS-08: Published A + Draft B -> reads ONLY A
  const publishedA = ok(mod.publishCms(draftOnly.id, {
    ...draftOnly.draftVersion,
    title: 'Bản xuất bản A — Quy trình tiếp nhận nhân lực Bắc Ninh',
    excerpt: 'Nội dung bản A đã xuất bản mẫu để kiểm chứng truy vết nguồn AI.',
    sections: [{heading: 'Điểm chính bản A', paragraphs: ['Thông tin xác minh A tại KCN Bắc Ninh.']}],
  }));
  const revA = publishedA.publishedVersion.revisionId;
  assert.equal(revA, 'REV-001');

  const draftB = ok(mod.saveCmsDraft(draftOnly.id, {
    ...publishedA.draftVersion,
    title: 'Bản nháp B CHƯA XUẤT BẢN — Dữ liệu chưa duyệt',
    excerpt: 'Tóm tắt bản nháp B tuyệt đối không được lọt vào bản nháp AI.',
    sections: [{heading: 'Mục B chưa duyệt', paragraphs: ['SECRET_DRAFT_B_TOKEN không được xuất hiện.']}],
  }));
  assert.equal(draftB.publishedVersion.revisionId, revA);

  const pendingOption = mod.listAiSources().find(s => s.id === draftOnly.id);
  assert.equal(pendingOption.eligible, true);
  assert.equal(pendingOption.hasPendingDraft, true);
  assert.equal(pendingOption.displayTitle, publishedA.publishedVersion.title);

  const batchA = ok(mod.composeAiDrafts(draftOnly.id, {
    channels: ['website', 'facebook', 'zalo', 'tiktok'],
    tone: 'b2b',
    length: 'standard',
  }));
  mod.recordAiBatch(batchA);
  assert.deepEqual(Object.keys(batchA.sourceRef).sort(), ['publishedAt', 'revisionId', 'sourceId', 'sourceTitle', 'sourceType']);
  assert.equal(batchA.sourceRef.revisionId, revA);
  assert.ok(JSON.stringify(batchA).includes('Bản xuất bản A'));
  assert.ok(!JSON.stringify(batchA).includes('SECRET_DRAFT_B_TOKEN'));
  assert.ok(!JSON.stringify(batchA).includes('CHƯA XUẤT BẢN'));

  // Job MD001 published REV-SEED + draft B-job isolation
  const md001 = mod.getCmsSnapshot().entities.MD001;
  ok(mod.saveCmsDraft('MD001', {
    ...md001.draftVersion,
    title: 'MD001 DRAFT_ONLY_LEAK_CHECK',
    intro: 'JOB_DRAFT_LEAK_TOKEN không được xuất hiện trong AI.',
  }));
  const batchJob = ok(mod.composeAiDrafts('MD001', {
    channels: ['website', 'facebook', 'zalo', 'tiktok'],
    tone: 'recruitment',
    length: 'standard',
  }));
  assert.equal(batchJob.sourceRef.revisionId, 'REV-SEED');
  assert.ok(!JSON.stringify(batchJob).includes('JOB_DRAFT_LEAK_TOKEN'));
  assert.notEqual(batchJob.facebook, batchA.facebook);

  // Education grounding & TikTok text script verification
  const batchEdu = ok(mod.composeAiDrafts('tu-xa-quan-tri', {
    channels: ['website', 'facebook', 'zalo', 'tiktok'],
    tone: 'admissions',
    length: 'short',
  }));
  assert.match(batchEdu.tiktok, /KỊCH BẢN TIKTOK/);
  assert.match(batchEdu.tiktok, /0–3s/);
  assert.match(batchEdu.tiktok, /3–15s/);
  assert.match(batchEdu.tiktok, /15–30s/);
  assert.match(batchEdu.tiktok, /30–40s/);
  assert.match(batchEdu.tiktok, /không phải tệp video/i);
  assert.notEqual(batchEdu.zalo, batchJob.zalo);

  // AC-CMS-09: Publish B -> Generate B -> Batch A preserves REV-001 provenance
  const publishedB = ok(mod.publishCms(draftOnly.id, {
    ...draftB.draftVersion,
    title: 'Bản xuất bản B — Quy trình cập nhật mới nhất',
    excerpt: 'Nội dung bản B đã xuất bản chính thức trong phiên demo.',
    sections: [{heading: 'Điểm mới bản B', paragraphs: ['Cập nhật quy trình B đã được phê duyệt.']}],
  }));
  const revB = publishedB.publishedVersion.revisionId;
  assert.equal(revB, 'REV-002');

  const batchB = ok(mod.composeAiDrafts(draftOnly.id, {
    channels: ['website', 'facebook', 'zalo', 'tiktok'],
    tone: 'b2b',
    length: 'standard',
  }));
  mod.recordAiBatch(batchB);
  assert.equal(batchB.sourceRef.revisionId, revB);
  const storedA = mod.getAiWorkspaceSnapshot().batches.find(b => b.id === batchA.id);
  const storedB = mod.getAiWorkspaceSnapshot().batches.find(b => b.id === batchB.id);
  assert.equal(storedA.sourceRef.revisionId, revA);
  assert.equal(storedB.sourceRef.revisionId, revB);
  assert.equal(mod.resolveSourceRevision(storedA.sourceRef).title, publishedA.publishedVersion.title);
  assert.equal(mod.resolveSourceRevision(storedB.sourceRef).title, publishedB.publishedVersion.title);

  // =========================================================================
  // PART 2: Interactive JSDOM Component Checks for <AiPanel />
  // =========================================================================
  mod.resetCmsSession();
  const draftForUi = ok(mod.saveCmsDraft(null, {
    ...mod.blankArticle(),
    title: 'Nháp UI bị chặn',
    slug: 'nhap-ui-bi-chan',
    excerpt: 'Tóm tắt nháp UI dùng để kiểm tra chặn trong AiPanel.',
    sections: [{heading: 'Mục 1', paragraphs: ['Đoạn 1.']}],
  }));

  let lastLocation = '';
  function LocationSpy() {
    const loc = useLocation();
    lastLocation = loc.pathname + loc.search;
    return null;
  }

  const root = createRoot(document.getElementById('root'));
  await act(async () => {
    root.render(
      React.createElement(
        MemoryRouter,
        {initialEntries: [`/admin-demo?section=ai&source=${draftForUi.id}&channel=website`]},
        React.createElement(LocationSpy),
        React.createElement(
          Routes,
          null,
          React.createElement(Route, {path: '/admin-demo', element: React.createElement(mod.AiPanel)}),
        ),
      ),
    );
  });

  // Draft-only source selected via query param -> blocked alert + disabled Generate button
  assert.match(document.body.textContent, /Chế độ mô phỏng AI \(Demo\)/);
  assert.match(document.body.textContent, /Nguồn chưa từng xuất bản — đã chặn tạo nháp AI/);
  const findButton = text => [...document.querySelectorAll('button')].find(b => b.textContent.includes(text));
  assert.equal(findButton('Tạo bản nháp mô phỏng').disabled, true);

  // Switch source select to MD001 (published REV-SEED)
  const sourceSelect = document.querySelector('select[name="ai-source"]');
  await act(async () => {
    Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, 'value').set.call(sourceSelect, 'MD001');
    sourceSelect.dispatchEvent(new Event('change', {bubbles: true}));
  });
  assert.equal(findButton('Tạo bản nháp mô phỏng').disabled, false);

  // Toggle error simulation ON -> Generate -> role="alert" + Thử lại -> Click Thử lại -> succeeds!
  const simErrorBox = [...document.querySelectorAll('input[type="checkbox"]')].at(-1);
  await act(async () => {
    simErrorBox.click();
  });
  await act(async () => {
    findButton('Tạo bản nháp mô phỏng').click();
  });
  assert.ok(document.querySelector('[role="alert"]'), 'Error state must render role="alert"');
  assert.match(document.querySelector('[role="alert"]').textContent, /Mô phỏng lỗi kết nối AI|Mô phỏng lỗi kết nối Trợ lý AI/i);

  await act(async () => {
    findButton('Thử lại').click();
  });
  assert.match(document.body.textContent, /Bản nháp AI — Chưa duyệt \/ Chưa xuất bản/);
  assert.match(document.body.textContent, /MD001/);

  // Open provenance snapshot modal & close with Escape
  await act(async () => {
    findButton('Xem nguồn phiên bản đã dùng').click();
  });
  assert.ok(document.querySelector('[role="dialog"]'), 'Snapshot modal should open');
  assert.match(document.querySelector('[role="dialog"]').textContent, /REV-SEED/);
  await act(async () => {
    document.dispatchEvent(new dom.window.KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
  });
  assert.equal(document.querySelector('[role="dialog"]'), null, 'Escape should close snapshot modal');

  // Edit Facebook, Zalo, TikTok in UI -> copy (success + reject) + save social draft
  let copiedPayloads = [];
  Object.defineProperty(dom.window.navigator, 'clipboard', {
    value: {
      writeText: async text => { copiedPayloads.push(text); },
    },
    configurable: true,
  });

  for (const [tabLabel, channelKey] of [
    ['Facebook', 'facebook'],
    ['Zalo', 'zalo'],
    ['Kịch bản TikTok (văn bản)', 'tiktok'],
  ]) {
    await act(async () => {
      findButton(tabLabel).click();
    });
    const textarea = document.querySelector(`textarea[name="ai-${channelKey}-text"]`);
    assert.ok(textarea, `Textarea for ${channelKey} must exist`);
    const edited = `[Marketing sửa ${channelKey}] ` + textarea.value;
    await act(async () => {
      Object.getOwnPropertyDescriptor(dom.window.HTMLTextAreaElement.prototype, 'value').set.call(textarea, edited);
      textarea.dispatchEvent(new Event('input', {bubbles: true}));
    });
    await act(async () => {
      findButton('Sao chép nội dung').click();
    });
    assert.equal(copiedPayloads.at(-1), edited);
    assert.ok(document.querySelector('[role="status"]'));
    await act(async () => {
      findButton('Lưu vào danh sách nháp mạng xã hội').click();
    });
  }
  assert.equal(mod.getCmsSnapshot().socialDrafts.length, 3);
  assert.match(document.body.textContent, /Danh sách nháp mạng xã hội trong phiên \(3\)/);
  assert.match(document.body.textContent, /Nháp chờ marketing đăng thủ công/);

  // Simulate clipboard rejection in UI -> MUST show role="alert", NOT success
  Object.defineProperty(dom.window.navigator, 'clipboard', {
    value: {
      writeText: async () => { throw new Error('NotAllowedError'); },
    },
    configurable: true,
  });
  await act(async () => {
    findButton('Sao chép nội dung').click();
  });
  const clipAlert = document.querySelector('[role="alert"]');
  assert.ok(clipAlert, 'Clipboard reject must render role="alert"');
  assert.match(clipAlert.textContent, /từ chối quyền clipboard|thủ công/i);

  // Switch back to Website tab -> edit title -> Lưu thành bản nháp CMS & mở Editor
  await act(async () => {
    findButton('Website').click();
  });
  const titleInput = document.querySelector('input[name="ai-web-title"]');
  await act(async () => {
    Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set.call(
      titleInput,
      titleInput.value + ' [Marketing đã hiệu đính]',
    );
    titleInput.dispatchEvent(new Event('input', {bubbles: true}));
  });
  await act(async () => {
    findButton('Lưu thành bản nháp CMS & mở Editor').click();
  });
  assert.match(lastLocation, /\/admin-demo\?section=content&tab=articles&edit=/);
  const savedWeb = Object.values(mod.getCmsSnapshot().entities).find(
    e => e.sourceRef?.sourceId === 'MD001' && e.draftVersion.kind === 'article',
  );
  assert.ok(savedWeb, 'Saved website draft must exist in CMS store');
  assert.equal(savedWeb.status, 'draft');
  assert.equal(savedWeb.publishedVersion, null);
  assert.ok(savedWeb.draftVersion.title.includes('[Marketing đã hiệu đính]'));
  assert.equal(savedWeb.sourceRef.revisionId, 'REV-SEED');

  // Unmount & verify session reset clears both store socialDrafts and AI workspace
  await act(async () => {
    root.unmount();
  });
  mod.resetCmsSession();
  assert.equal(mod.getCmsSnapshot().socialDrafts.length, 0);
  assert.equal(mod.getAiWorkspaceSnapshot().batches.length, 0);

  // AC-CMS-15 final assertions
  assert.equal(fetchCalls, 0, 'Mock AI must perform 0 network requests');
  assert.equal(storageWrites, 0, 'Mock AI must perform 0 localStorage/sessionStorage writes');

  console.log('PASS CMS-G AI mock + AiPanel JSDOM: draft-only block, published A vs draft B isolation, rev A/B provenance, 4 channels, error/retry, modal Escape, website & social draft handoff, clipboard reject, reset, and 0 network/storage');
} finally {
  globalThis.fetch = originalFetch;
  dom?.window?.close();
  await rm(dir, {recursive: true, force: true});
}
