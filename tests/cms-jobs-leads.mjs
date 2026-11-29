import assert from 'node:assert/strict';
import {mkdtemp, rm} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React, {act} from 'react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';

const project = process.cwd();
const tempDir = await mkdtemp(join(project, '.cms-jobs-leads-'));
const dom = new JSDOM('<div id="root"></div>', {
  url: 'https://example.test/', pretendToBeVisual: true,
});
const win = dom.window;
let root;

try {
  const file = join(tempDir, 'entry.mjs');
  await build({
    stdin: {
      contents: [
        "export {JobsPanel} from './src/admin-demo/JobsPanel';",
        "export {LeadsPanel} from './src/admin-demo/LeadsPanel';",
        "export {EditorGuard} from './src/admin-demo/EditorGuard';",
        "export {AdminShell} from './src/admin-demo/AdminShell';",
        "export {JobsPage, JobDetailPage, CareersPage} from './src/JobsPages';",
        "export {EducationPage, EducationDetailPage} from './src/Education';",
        "export {ContactForm} from './src/Contact';",
        "export {duplicates} from './src/admin-demo-data';",
        "export {validDemoPhone} from './src/sharedformvalidation';",
        "export * from './src/cms-demo-store';",
        "export * from './src/demo-submissions';",
      ].join('\n'),
      resolveDir: project,
      sourcefile: 'cms-f-entry.tsx',
    },
    bundle: true, packages: 'external', platform: 'node', format: 'esm',
    outfile: file, loader: {'.css': 'empty'}, logLevel: 'silent',
  });

  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node',
    'Event', 'MutationObserver', 'localStorage', 'sessionStorage', 'location', 'File',
    'FormData', 'requestAnimationFrame', 'cancelAnimationFrame']) {
    Object.defineProperty(globalThis, key, {configurable: true, writable: true, value: win[key]});
  }
  win.matchMedia = () => ({matches: false, addEventListener() {}, removeEventListener() {}});
  win.scrollTo = () => {};
  win.HTMLElement.prototype.scrollIntoView = () => {};
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  const {createRoot} = await import('react-dom/client');
  const mod = await import(pathToFileURL(file).href);
  const h = React.createElement;
  root = createRoot(document.getElementById('root'));
  let renderCount = 0;
  const render = (path, route, element) => act(() => root.render(
    h(MemoryRouter, {key: ++renderCount, initialEntries: [path]},
      h(Routes, null, h(Route, {path: route, element}))),
  ));

  function find(selector, scope = document) {
    const element = scope.querySelector(selector);
    assert.ok(element, 'Missing ' + selector);
    return element;
  }

  function button(label, scope = document) {
    const element = [...scope.querySelectorAll('button')].find(node => node.textContent.trim() === label);
    assert.ok(element, 'Missing button ' + label);
    return element;
  }

  function labeledControl(label, scope = document) {
    const field = [...scope.querySelectorAll('label')].find(node => node.textContent.trim().startsWith(label));
    assert.ok(field, 'Missing label ' + label);
    return find('input, select, textarea', field);
  }

  async function change(element, value) {
    const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set;
    await act(() => {
      set.call(element, value);
      element.dispatchEvent(new win.Event(element.tagName === 'SELECT' ? 'change' : 'input', {bubbles: true}));
    });
  }

  const field = name => find('[name="' + name + '"]');
  const click = element => act(() => element.click());
  const frame = () => act(() => new Promise(resolve => win.requestAnimationFrame(resolve)));
  const submit = form => act(() => form.dispatchEvent(new win.Event('submit', {bubbles: true, cancelable: true})));
  const escape = () => act(() => document.dispatchEvent(new win.KeyboardEvent('keydown', {key: 'Escape', bubbles: true})));
  const jobRoute = '/jobs/:slug';
  const adminJobs = (tab, edit) => '/admin-demo?section=jobs&tab=' + tab + (edit ? '&edit=' + edit : '');
  const worker = '/jobs/cong-nhan-lap-rap-bac-ninh';
  const internal = '/jobs/chuyen-vien-tuyen-dung-bac-ninh';
  const initiallyClosed = '/jobs/ky-thuat-bao-tri-bac-ninh';
  const closedProgram = 'tu-xa-quan-tri';
  const openProgram = 'chinh-quy-cong-nghe';
  const validPhone = '0900 000 103';
  const detail = () => find('[role="dialog"]');
  const substantiveRecords = () => mod.getSubmissionsSnapshot().filter(row => row.id.startsWith('DEMO-'));
  const latest = () => substantiveRecords()[0];

  function publish(id, patch) {
    const entity = mod.getCmsSnapshot().entities[id];
    const result = mod.publishCms(id, {...entity.draftVersion, ...patch});
    assert.equal(result.ok, true, 'Publish failed for ' + id);
    return result.value.publishedVersion;
  }

  async function fillIdentity(name = 'Người gửi mẫu F', phone = validPhone) {
    await change(field('name'), name);
    await change(field('phone'), phone);
  }

  async function apply(path, type, id, phone = validPhone) {
    await render(path, jobRoute, h(mod.JobDetailPage));
    await click(find('.job-apply-button'));
    await fillIdentity('Ứng viên mẫu F', phone);
    await submit(find('form.application-form'));
    assert.equal(latest().type, type);
    assert.equal(latest().linkId, id);
    const receipt = find('.application-success a[href*="admin-demo"]');
    assert.ok(receipt.getAttribute('href').includes(latest().id));
    return latest();
  }

  const jobsPanel = () => h(mod.EditorGuard, null, h(mod.JobsPanel));
  const leadsShell = () => h(mod.AdminShell);

  mod.resetCmsSession();
  await render(adminJobs('jobs'), '/admin-demo', jobsPanel());
  assert.equal(document.querySelectorAll('a[href*="edit=MD00"]').length, 8);
  await render(adminJobs('education'), '/admin-demo', jobsPanel());
  assert.equal(document.querySelectorAll('a[href*="edit="]').length, 3);

  await render(adminJobs('jobs', 'MD001'), '/admin-demo', jobsPanel());
  const originalTitle = field('title').value;
  await change(field('title'), '');
  await click(button('Xuất bản mẫu'));
  await frame();
  assert.equal(field('title').getAttribute('aria-invalid'), 'true');
  assert.equal(document.activeElement, field('title'));
  const toEducation = find('.admin-tabs a[href*="tab=education"]');
  await click(toEducation);
  assert.match(detail().textContent, /Bạn có thay đổi chưa lưu/);
  await click(button('Tiếp tục chỉnh sửa', detail()));
  assert.equal(field('title').value, '');
  await click(toEducation);
  await click(button('Bỏ thay đổi & rời đi', detail()));
  assert.equal(document.querySelectorAll('a[href*="edit="]').length, 3);
  assert.equal(mod.getCmsSnapshot().entities.MD001.draftVersion.title, originalTitle);

  // Draft saves and published snapshots have distinct effects on public pages.
  for (const [id, path, listing, listingComponent] of [
    ['MD001', worker, '/jobs', mod.JobsPage], ['MD007', internal, '/careers', mod.CareersPage],
  ]) {
    await render(adminJobs('jobs', id), '/admin-demo', jobsPanel());
    for (const name of ['id', 'slug', 'internal']) {
      const node = field(name);
      assert.ok(node.readOnly || node.disabled, 'Locked job field: ' + name);
    }
    await change(field('status'), 'closed');
    await click(button('Lưu bản nháp'));
    let entity = mod.getCmsSnapshot().entities[id];
    assert.equal(entity.draftVersion.status, 'closed');
    assert.equal(entity.publishedVersion.status, 'active');
    await render(path, jobRoute, h(mod.JobDetailPage));
    find('.job-apply-button');

    await render(adminJobs('jobs', id), '/admin-demo', jobsPanel());
    await click(button('Xuất bản mẫu'));
    entity = mod.getCmsSnapshot().entities[id];
    assert.equal(entity.publishedVersion.status, 'closed');
    await render(listing, listing, h(listingComponent));
    assert.equal(document.querySelector('.job-card a[href="' + path + '"]'), null);
    await render(listing + '?status=closed', listing, h(listingComponent));
    find('.job-card a[href="' + path + '"]');
    await render(path, jobRoute, h(mod.JobDetailPage));
    assert.match(document.body.textContent, /Vị trí đã đóng, không nhận ứng tuyển/);
    assert.equal(document.querySelector('.job-apply-button, .job-mobile-apply'), null);
    await act(() => publish(id, {status: 'active'}));
    find('.job-apply-button');
  }

  await act(() => publish('MD005', {status: 'active'}));
  await apply(initiallyClosed, 'F03', 'MD005');

  // Close between opening the form and submission before React processes the update.
  await render(worker, jobRoute, h(mod.JobDetailPage));
  await click(find('.job-apply-button'));
  await fillIdentity();
  const jobForm = find('form.application-form');
  const beforeJob = mod.getSubmissionsSnapshot();
  await act(() => {
    publish('MD001', {status: 'closed'});
    jobForm.dispatchEvent(new win.Event('submit', {bubbles: true, cancelable: true}));
  });
  assert.strictEqual(mod.getSubmissionsSnapshot(), beforeJob);
  assert.equal(document.querySelector('.application-success'), null);

  // The current F06 selection wins over any route slug or earlier editor buffer.
  await act(() => mod.resetCmsSession());
  await render(adminJobs('education', closedProgram), '/admin-demo', jobsPanel());
  assert.ok(field('slug').readOnly);
  await change(field('status'), 'closed');
  await click(button('Lưu bản nháp'));
  assert.equal(mod.canSubmitForm('F06', closedProgram), true);
  await click(button('Xuất bản mẫu'));
  assert.equal(mod.canSubmitForm('F06', closedProgram), false);

  const educationEntries = [
    ['/education?form=F06', '/education', mod.EducationPage],
    ['/education/' + openProgram + '?form=F06', '/education/:slug', mod.EducationDetailPage],
    ['/education/' + closedProgram + '?form=F06', '/education/:slug', mod.EducationDetailPage],
  ];
  const beforeF06 = mod.getSubmissionsSnapshot();
  for (const [path, route, component] of educationEntries) {
    await render(path, route, h(component));
    await fillIdentity();
    await change(field('program'), closedProgram);
    await submit(find('.education-form-card form'));
    find('#education-program-error[role="alert"]');
    await frame();
    assert.equal(document.activeElement, field('program'));
    assert.equal(field('program').getAttribute('aria-invalid'), 'true');
    assert.equal(field('name').value, 'Người gửi mẫu F');
    assert.strictEqual(mod.getSubmissionsSnapshot(), beforeF06);
    assert.equal(document.querySelector('.education-success'), null);
  }

  // Keep the chosen value mounted while its published program closes.
  await act(() => publish(closedProgram, {status: 'open'}));
  assert.equal(field('program').value, closedProgram);
  const mountedF06 = find('.education-form-card form');
  await act(() => {
    publish(closedProgram, {status: 'closed'});
    mountedF06.dispatchEvent(new win.Event('submit', {bubbles: true, cancelable: true}));
  });
  find('#education-program-error[role="alert"]');
  assert.strictEqual(mod.getSubmissionsSnapshot(), beforeF06);
  assert.equal(document.querySelector('.education-success'), null);

  await change(field('program'), openProgram);
  assert.equal(document.querySelector('#education-program-error'), null);
  await submit(find('.education-form-card form'));
  assert.equal(substantiveRecords().length, 1);
  assert.equal(latest().id, 'DEMO-0001');
  assert.equal(latest().type, 'F06');
  assert.equal(latest().linkId, openProgram);
  find('.education-success a[href*="DEMO-0001"]');

  for (const [option, linkId] of [['', '—'], ['other', 'other']]) {
    await render('/education?form=F06', '/education', h(mod.EducationPage));
    await fillIdentity();
    await change(field('program'), option);
    await submit(find('.education-form-card form'));
    assert.equal(latest().type, 'F06');
    assert.equal(latest().linkId, linkId);
  }

  await render('/education?form=F05', '/education', h(mod.EducationPage));
  await fillIdentity();
  await change(field('program'), closedProgram);
  await submit(find('.education-form-card form'));
  assert.equal(latest().type, 'F05');
  assert.equal(latest().linkId, closedProgram);
  assert.equal(substantiveRecords().filter(row => row.type === 'F06').length, 3);

  // Use a fresh reset for all six public receipts and H1 fixture dispositions.
  await act(() => mod.resetCmsSession());
  assert.equal(mod.validDemoPhone('000 000 0103'), false);
  const probe = mod.createDemoSubmission({
    type: 'F03', linkId: 'MD001', phone: '000 000 0103', name: 'Mẫu chuẩn hóa', source: 'Mẫu adapter',
  });
  assert.deepEqual(mod.duplicates(mod.getSubmissionsSnapshot(), probe).map(row => row.id), ['MD-003']);
  await act(() => mod.resetCmsSession());

  const receipts = [];
  for (const type of ['F01', 'F02']) {
    await render('/contact?form=' + type, '/contact', h(mod.ContactForm, {initialMode: type, lockMode: true}));
    await fillIdentity();
    if (type === 'F01') {
      await change(field('location'), 'Bắc Ninh');
      await change(field('notes'), 'Kiểm thử nhu cầu nhân lực mẫu.');
      const quantity = field('quantity');
      assert.equal(quantity.required, false);
      await change(quantity, '0');
      const before = mod.getSubmissionsSnapshot();
      await submit(find('form'));
      assert.strictEqual(mod.getSubmissionsSnapshot(), before);
      assert.equal(quantity.getAttribute('aria-invalid'), 'true');
      await change(quantity, '50');
    }
    await submit(find('form'));
    assert.equal(latest().type, type);
    const receipt = find('.form-success a[href*="admin-demo"]');
    assert.ok(receipt.getAttribute('href').includes(latest().id));
    receipts.push(latest());
  }

  receipts.push(await apply(worker, 'F03', 'MD001'));
  receipts.push(await apply(internal, 'F04', 'MD007'));
  for (const type of ['F05', 'F06']) {
    await render('/education?form=' + type, '/education', h(mod.EducationPage));
    await fillIdentity();
    await change(field('program'), openProgram);
    await submit(find('.education-form-card form'));
    assert.equal(latest().type, type);
    find('.education-success a[href*="' + latest().id + '"]');
    receipts.push(latest());
  }
  const duplicate = await apply(worker, 'F03', 'MD001', '0900.000.103');
  assert.deepEqual(mod.duplicates(mod.getSubmissionsSnapshot(), duplicate).map(row => row.id), [receipts[2].id]);

  for (const record of receipts) {
    await render('/admin-demo?type=' + record.type + '&id=' + record.id, '/admin-demo', leadsShell());
    assert.match(detail().textContent, new RegExp(record.id));
    assert.match(detail().textContent, new RegExp(record.type));
    if (record.type === 'F01') {
      const quantityLabel = [...detail().querySelectorAll('dt')].find(node => node.textContent === 'Số lượng');
      assert.equal(quantityLabel?.nextElementSibling?.textContent, '50');
    }
    if (record.type === 'F03') {
      find('.admin-warning', detail());
      assert.ok([...document.querySelectorAll('.cms-leads-duplicate')].some(badge => badge.closest('tr').textContent.includes(record.id)));
    } else {
      assert.equal(detail().querySelector('.admin-warning'), null);
    }
  }

  await render('/admin-demo?type=F03&id=' + duplicate.id, '/admin-demo', leadsShell());
  const owner = labeledControl('Người phụ trách', detail());
  const status = labeledControl('Trạng thái', detail());
  const result = labeledControl('Kết quả xử lý', detail());
  await change(owner, 'Lan (mẫu)');
  for (const value of ['Đang xử lý', 'Đã đóng']) {
    await change(status, value);
    assert.equal(mod.getSubmissionsSnapshot().find(row => row.id === duplicate.id).status, value);
  }
  const csvProbe = '  =1+1, "mẫu"';
  await change(result, csvProbe);
  assert.equal(mod.getSubmissionsSnapshot().find(row => row.id === duplicate.id).result, csvProbe);
  await click(find('.modal-heading button', detail()));
  await change(labeledControl('Tìm kiếm'), duplicate.id);
  await change(labeledControl('Phụ trách'), 'Lan (mẫu)');
  await change(labeledControl('Trạng thái'), 'Đã đóng');
  assert.equal(document.querySelectorAll('.admin-table-wrap tbody tr').length, 1);

  let downloaded;
  const capture = blob => {downloaded = blob; return 'blob:https://example.test/cms-jobs-leads';};
  globalThis.URL.createObjectURL = capture;
  globalThis.URL.revokeObjectURL = () => {};
  win.URL.createObjectURL = capture;
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = () => {};
  await click(button('Xuất CSV mẫu'));
  assert.ok(downloaded);
  const bytes = new Uint8Array(await downloaded.arrayBuffer());
  assert.deepEqual([...bytes.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
  const csv = new TextDecoder('utf-8', {ignoreBOM: true}).decode(bytes);
  assert.equal(csv.split('\r\n').length, 2);
  assert.match(csv, new RegExp(duplicate.id));
  assert.doesNotMatch(csv, new RegExp(receipts[2].id));
  assert.ok(csv.includes(`"'  =1+1, ""mẫu"""`));
  assert.ok(find('.cms-leads-csv-status[role="status"]').textContent.trim());

  await change(labeledControl('Tìm kiếm'), 'Không có mã này');
  await click(button('Xóa bộ lọc'));
  assert.equal(labeledControl('Tìm kiếm').value, '');
  assert.equal(document.querySelectorAll('.admin-table-wrap tbody tr').length, mod.getSubmissionsSnapshot().length);

  // Shared reset must preserve everything until confirmation.
  await act(() => publish('MD001', {status: 'closed'}));
  const stateBeforeCancel = mod.getCmsSnapshot();
  const leadsBeforeCancel = mod.getSubmissionsSnapshot();
  const resetTrigger = button('Khôi phục mẫu');
  await click(resetTrigger);
  await click(button('Hủy', detail()));
  assert.strictEqual(mod.getCmsSnapshot(), stateBeforeCancel);
  assert.strictEqual(mod.getSubmissionsSnapshot(), leadsBeforeCancel);
  assert.equal(document.activeElement, resetTrigger);
  await click(resetTrigger);
  await escape();
  assert.equal(document.querySelector('[role="dialog"]'), null);
  assert.strictEqual(mod.getSubmissionsSnapshot(), leadsBeforeCancel);
  assert.equal(document.activeElement, resetTrigger);
  await click(resetTrigger);
  await click(button('Khôi phục mẫu', detail()));
  assert.equal(mod.getSubmissionsSnapshot().length, 6);
  assert.equal(substantiveRecords().length, 0);
  assert.equal(mod.getCmsSnapshot().entities.MD001.publishedVersion.status, 'active');
  assert.equal(mod.getCmsSnapshot().entities.MD005.publishedVersion.status, 'closed');
  assert.equal(mod.getCmsSnapshot().entities[closedProgram].publishedVersion.status, 'open');
  assert.equal(sessionStorage.length, 0);

  console.log('PASS CMS jobs and education publication, selected F06 gate, six receipts, leads, CSV and reset');
} finally {
  if (root) await act(() => root.unmount());
  dom.window.close();
  await rm(tempDir, {recursive: true, force: true});
}
