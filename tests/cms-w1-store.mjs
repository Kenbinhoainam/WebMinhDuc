import assert from 'node:assert/strict';
import {build} from 'esbuild';

// Bundle the same singleton used by ADMIN, the public forms and the AI adapter.
const bundle = await build({
  stdin: {
    contents: "export * from './src/cms-demo-store'; export * from './src/demo-submissions'; export * from './src/cms-public'; export {localizedSeo} from './src/seo/metadata'; export {loadLocale} from './src/i18n-runtime/catalog';",
    resolveDir: process.cwd(),
  },
  bundle: true, platform: 'node', format: 'esm', write: false, logLevel: 'silent',
});
const session = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));
await Promise.all(['en', 'ja'].map(session.loadLocale));
checkSession(session);

function checkSession(s) {
  function saved(result) {
    assert.equal(result.ok, true, result.message);
    return result.value;
  }
  function rejected(result, field) {
    assert.equal(result.ok, false);
    assert.equal(result.field, field);
    assert.ok(result.message);
  }
  const seed = s.getCmsSnapshot();
  assert.equal(s.getCmsSnapshot(), seed);
  assert.equal(s.getCmsServerSnapshot(), seed);
  assert.ok(Object.isFrozen(seed.entities));
  const articles = s.selectPublishedArticles(seed);
  assert.equal(articles.length, 15);
  assert.ok(articles.every(a => a.revisionId === 'REV-SEED'));
  assert.equal(articles, s.selectPublishedArticles(seed));
  const initialPublications = s.getServerPublications();
  assert.equal(s.getPublications(), initialPublications);
  const origin = 'https://kenbinhoainam.github.io/WebMinhDuc';
  const seedArticle = seed.entities['ho-so-xin-viec'].publishedVersion;
  const seedMeta = s.localizedSeo('/news/' + seedArticle.slug, 'vi');
  assert.equal(seedMeta.title, seedArticle.seo.title + ' | Minh Đức Vina');
  assert.equal(seedMeta.description, seedArticle.seo.description);
  const viAdmin = s.localizedSeo('/admin-demo', 'vi');
  for (const locale of ['en', 'ja']) {
    const admin = s.localizedSeo('/admin-demo', locale);
    assert.equal(admin.url, origin + '/' + locale + '/admin-demo');
    assert.equal(admin.htmlLang, 'vi');
    assert.equal(admin.title, viAdmin.title);
    assert.equal(admin.description, viAdmin.description);
    assert.equal(admin.json['@graph'].find(node => node['@type'] === 'WebPage').inLanguage, 'vi');
  }
  const assets = Object.values(seed.media);
  assert.equal(assets.filter(a => a.origin === 'company').length, 21);
  assert.equal(assets.filter(a => a.origin === 'illustration').length, 4);
  assert.ok(assets.every(a => !a.src.includes('/mirror/')));

  let changes = 0;
  const stop = s.subscribeCms(() => { changes++; });
  const invalid = s.blankArticle();
  rejected(s.saveCmsDraft(null, invalid), 'title');
  rejected(s.publishCms(null, invalid), 'title');
  assert.equal(s.getCmsSnapshot(), seed);
  const base = seed.entities[articles[0].slug];
  rejected(s.publishCms(base.id, {...base.draftVersion, slug: 'khac'}), 'slug');
  rejected(s.saveCmsDraft(null, {...base.draftVersion}), 'slug');

  const editor = {
    ...s.blankArticle(), title: 'Bài viết thử trong phiên', excerpt: 'Tóm tắt dành cho phiên kiểm thử.',
    sections: [{heading: 'Mục thứ nhất', paragraphs: ['Đoạn mẫu.']}], image: s.imageFromMedia(assets[0].id),
    translations: {ja: {status: 'approved', title: '日本語 A', excerpt: '要約 A', sections: []}},
  };
  const draft = saved(s.saveCmsDraft(null, editor));
  assert.equal(changes, 1);
  assert.notEqual(s.getCmsSnapshot(), seed);
  assert.equal(s.getCmsServerSnapshot(), seed);
  assert.equal(draft.publishedVersion, null);
  assert.equal(s.getPublishedSource(draft.id), null);
  assert.equal(s.selectPublishedArticles().length, 15);
  editor.sections[0].paragraphs[0] = 'Nội dung chưa lưu trong Editor.';
  assert.equal(draft.draftVersion.sections[0].paragraphs[0], 'Đoạn mẫu.');

  const live = {
    ...editor, slug: 'bai-viet-thu', title: 'Bản đang thấy trên Editor',
    seo: {title: 'Tiêu đề SEO bản đầu', description: editor.excerpt},
  };
  const first = saved(s.publishCms(draft.id, live)).publishedVersion;
  assert.equal(first.title, live.title);
  assert.equal(first.sections[0].paragraphs[0], editor.sections[0].paragraphs[0]);
  assert.equal(s.selectPublishedArticles()[0], first);
  assert.equal(s.selectContentLocale(first, 'ja', 'published').title, '日本語 A');
  assert.equal(s.selectContentLocale(first, 'en', 'published').fallback, true);
  assert.equal(s.selectContentLocale(first, 'en', 'published').lang, 'vi');
  const publicPath = '/news/' + live.slug;
  const publishedOnce = s.getPublications();
  assert.equal(publishedOnce[publicPath], first);
  assert.equal(s.publishedSummary(first, 'ja').heading, '日本語 A');
  function articleSeo(locale) {
    return s.localizedSeo(publicPath, locale, s.getPublications()[publicPath]);
  }
  const jaMeta = articleSeo('ja');
  assert.equal(jaMeta.url, origin + '/ja' + publicPath);
  assert.equal(jaMeta.htmlLang, 'ja');
  assert.equal(jaMeta.title, '日本語 A | Minh Đức Vina');
  assert.equal(jaMeta.description, '要約 A');
  const articleNode = jaMeta.json['@graph'].find(n => n['@type'] === 'Article');
  const crumbs = jaMeta.json['@graph'].find(n => n['@type'] === 'BreadcrumbList');
  assert.equal(articleNode.headline, '日本語 A');
  assert.equal(articleNode.inLanguage, 'ja');
  assert.equal(articleNode.mainEntityOfPage['@id'], jaMeta.url + '#webpage');
  assert.equal(crumbs.itemListElement.at(-1).item, jaMeta.url);
  assert.equal(crumbs.itemListElement.at(-1).name, '日本語 A');
  assert.equal(jaMeta.socialTags['og:type'], 'article');
  const firstViMeta = articleSeo('vi');
  assert.equal(firstViMeta.title, 'Tiêu đề SEO bản đầu | Minh Đức Vina');
  const fallback = articleSeo('en');
  assert.equal(fallback.url, origin + '/en' + publicPath);
  assert.equal(fallback.json['@graph'].find(n => n['@type'] === 'Article').inLanguage, 'vi');
  assert.equal(fallback.description, live.excerpt);
  const {sourceRef} = s.getPublishedSource(draft.id);
  assert.equal(sourceRef.sourceId, draft.id);
  assert.equal(sourceRef.revisionId, first.revisionId);
  const next = {
    ...live, image: {...live.image, alt: 'Ảnh sau chỉnh sửa'},
    seo: {
      title: 'Hướng dẫn hồ sơ miền Bắc | Minh Đức Vina',
      description: 'Mô tả SEO đã chỉnh sửa cho bản xuất bản mẫu.',
    },
    translations: {ja: {...live.translations.ja, title: '日本語 B'}},
  };
  const editing = saved(s.saveCmsDraft(draft.id, next));
  assert.equal(editing.publishedVersion, first);
  assert.equal(s.getPublications(), publishedOnce);
  assert.equal(articleSeo('ja').title, jaMeta.title);
  assert.equal(articleSeo('vi').title, firstViMeta.title);
  assert.equal(articleSeo('vi').description, firstViMeta.description);
  assert.equal(s.getPublishedSource(draft.id).version, first);
  assert.equal(s.selectContentLocale(editing.draftVersion, 'ja', 'draft').title, '日本語 B');
  assert.equal(s.selectContentLocale(editing.publishedVersion, 'ja', 'published').title, '日本語 A');
  const beforeError = s.getCmsSnapshot();
  rejected(s.publishCms(draft.id, {...next, excerpt: ''}), 'excerpt');
  rejected(s.saveCmsDraft(draft.id, {...next, slug: 'slug-moi'}), 'slug');
  assert.equal(s.getCmsSnapshot(), beforeError);
  const second = saved(s.publishCms(draft.id, next)).publishedVersion;
  assert.notEqual(second.revisionId, first.revisionId);
  assert.equal(s.getPublications()[publicPath], second);
  assert.equal(articleSeo('ja').title, '日本語 B | Minh Đức Vina');
  for (const locale of ['vi', 'en']) {
    const meta = articleSeo(locale);
    assert.equal(meta.title, next.seo.title, 'published SEO title keeps one brand suffix');
    assert.equal(meta.description, next.seo.description);
    assert.equal(meta.socialTags['og:title'], meta.title);
    assert.equal(meta.socialTags['twitter:title'], meta.title);
    assert.equal(meta.json['@graph'].find(node => node['@type'] === 'WebPage').name, meta.title);
  }
  assert.equal(s.getServerPublications(), initialPublications);
  assert.ok(second.publishedSeq > first.publishedSeq);
  assert.equal(s.resolveSourceRevision(sourceRef), first);
  assert.equal(s.selectContentLocale(second, 'ja', 'published').title, '日本語 B');

  const website = saved(s.saveWebsiteDraft(sourceRef, {...live, slug: 'nhap-website', title: 'Nháp Website đã sửa'}));
  assert.equal(website.publishedVersion, null);
  assert.equal(website.draftVersion.title, 'Nháp Website đã sửa');
  assert.equal(website.sourceRef.revisionId, first.revisionId);
  assert.equal(s.findEditorArticle('nhap-website').id, website.id);
  for (const channel of ['facebook', 'zalo', 'tiktok']) {
    const text = 'Văn bản đã sửa cho ' + channel;
    const social = saved(s.saveSocialDraft(sourceRef, channel, text));
    assert.equal(social.text, text);
    assert.equal(s.resolveSourceRevision(social.sourceRef), first);
  }
  assert.equal(s.getCmsSnapshot().socialDrafts.length, 3);
  saved(s.setMediaDefaults(assets[0].id, 'Giá trị mặc định mới', 'Ghi chú mới'));
  assert.equal(s.imageFromMedia(assets[0].id).alt, 'Giá trị mặc định mới');
  assert.equal(second.image.alt, 'Ảnh sau chỉnh sửa');
  assert.equal(first.image.alt, assets[0].defaultAlt);
  assert.equal(website.draftVersion.image.alt, assets[0].defaultAlt);

  assert.equal(s.canSubmitForm('F03', 'MD007'), false);
  assert.equal(s.canSubmitForm('F04', 'MD001'), false);
  assert.equal(s.canSubmitForm('F06', ''), true);
  assert.equal(s.canSubmitForm('F06', 'other'), true);
  for (const [form, id] of [['F03', 'MD001'], ['F04', 'MD007'], ['F06', 'tu-xa-quan-tri']]) {
    const content = seed.entities[id].draftVersion;
    assert.equal(s.canSubmitForm(form, id), true);
    if (content.kind === 'job') rejected(s.publishCms(id, {...content, internal: !content.internal}), 'internal');
    const closed = {...content, status: 'closed'};
    saved(s.saveCmsDraft(id, closed));
    assert.equal(s.canSubmitForm(form, id), true);
    saved(s.publishCms(id, closed));
    assert.equal(s.canSubmitForm(form, id), false);
  }
  assert.equal(s.canSubmitForm('F05', 'tu-xa-quan-tri'), true);
  const records = s.getSubmissionsServerSnapshot();
  assert.equal(records.length, 6);
  assert.equal(s.getSubmissionsSnapshot(), records);
  let leadsChanged = 0;
  const stopLeads = s.subscribeSubmissions(() => { leadsChanged++; });
  const lead = s.createDemoSubmission({type: 'F02', name: 'Liên hệ mẫu', phone: '000-000-0000', source: 'Demo'});
  s.updateDemoSubmission('MD-001', {owner: 'Phụ trách mẫu'});
  assert.equal(leadsChanged, 2);
  assert.equal(s.getSubmissionsSnapshot()[0].id, lead.id);
  assert.equal(s.getSubmissionsSnapshot().find(r => r.id === 'MD-001').owner, 'Phụ trách mẫu');
  assert.equal(s.getSubmissionsServerSnapshot(), records);

  stop();
  const beforeReset = changes;
  let checkedReset = false;
  const stopPublication = s.subscribePublications(() => {
    assert.equal(s.getCmsSnapshot(), seed, 'public subscribers see a coordinated reset');
    assert.equal(s.getSubmissionsSnapshot(), records);
    checkedReset = true;
  });
  s.resetCmsSession();
  stopPublication();
  assert.equal(checkedReset, true);
  assert.equal(s.getPublications(), initialPublications);
  assert.equal(changes, beforeReset);
  assert.equal(s.getCmsSnapshot(), seed);
  assert.equal(s.getSubmissionsSnapshot(), records);
  assert.equal(s.getSampleEdit('MD-001'), undefined);
  assert.equal(s.getCmsSnapshot().socialDrafts.length, 0);
  assert.equal(s.resolveSourceRevision(sourceRef), null);
  assert.equal(s.canSubmitForm('F03', 'MD001'), true);
  assert.equal(s.canSubmitForm('F03', 'MD005'), false);
  assert.equal(articleSeo('ja').socialTags['og:type'], 'website');
  stopLeads();
  console.log('PASS CMS W1 store: immutable snapshots, validation, revisions, localized publication metadata, media, AI drafts, form status, submissions and reset');
}
