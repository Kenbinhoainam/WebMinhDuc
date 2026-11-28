import {categories, type ArticleSection} from './editorial-data';
import {recordPublication, clearPublications} from './cms-public';
import {resetDemoSubmissions} from './demo-submissions';
import {createCmsSeed} from './cms-demo-seeds';
import type {
  ArticleContent, CmsContent, CmsEntity, CmsError, CmsImage, CmsLocale, CmsResult, CmsSnapshot,
  MediaAsset, PublishedVersion, SocialDraft, SourceRef, TranslationContent,
} from './cms-demo-types';

export type * from './cms-demo-types';

function freeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}

const seed = freeze(createCmsSeed());
let snapshot = seed;
const listeners = new Set<() => void>();
const history = new Map<string, Map<string, PublishedVersion>>();
let articleSequence = 0;

export const getCmsSnapshot = () => snapshot;
export const getCmsServerSnapshot = () => seed;
export function subscribeCms(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function notify() { for (const listener of listeners) listener(); }

function emit(next: CmsSnapshot, publication?: PublishedVersion) {
  snapshot = freeze(next);
  if (publication) recordPublication(publication);
  notify();
}

export function resetCmsSession() {
  snapshot = seed;
  history.clear();
  articleSequence = 0;
  resetDemoSubmissions(clearPublications);
  notify();
}

function error(field: string, message: string): CmsError { return {ok: false, field, message}; }

export function articleSlug(title: string) {
  return title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function blankArticle(): ArticleContent {
  return {
    kind: 'article', title: '', slug: '', category: 'Góc nhân sự', excerpt: '', date: '',
    sections: [{heading: '', paragraphs: ['']}], translations: {},
  };
}

function entityById(id: string) {
  return Object.hasOwn(snapshot.entities, id) ? snapshot.entities[id] : undefined;
}

function assetById(id: string) {
  return Object.hasOwn(snapshot.media, id) ? snapshot.media[id] : undefined;
}

function validate(editor: CmsContent, current?: CmsEntity): CmsError | undefined {
  if (current && current.draftVersion.kind !== editor.kind) return error('kind', 'Không thể đổi loại nội dung.');
  if (current?.publishedVersion && current.publishedVersion.slug !== editor.slug) {
    return error('slug', 'Đường dẫn đã xuất bản được khóa.');
  }
  if (!editor.title.trim()) return error('title', 'Nhập tiêu đề.');
  if (editor.kind === 'article') {
    if (editor.title.trim().length < 5) return error('title', 'Tiêu đề cần ít nhất 5 ký tự.');
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(editor.slug)) return error('slug', 'Kiểm tra đường dẫn chữ thường, số và dấu gạch ngang.');
    const duplicate = Object.values(snapshot.entities).some(item =>
      item.id !== current?.id && item.draftVersion.kind === 'article' && item.draftVersion.slug === editor.slug);
    if (duplicate) return error('slug', 'Đường dẫn này đã được sử dụng.');
    if (!categories.some(([id, name]) => id !== 'all' && name === editor.category)) return error('category', 'Chọn danh mục bài viết.');
    if (editor.excerpt.trim().length < 15) return error('excerpt', 'Tóm tắt cần ít nhất 15 ký tự.');
    if (!editor.sections.length || editor.sections.some(section => !section.heading.trim() || !section.paragraphs.some(p => p.trim()))) {
      return error('sections', 'Mỗi mục cần tiêu đề và ít nhất một đoạn văn.');
    }
    if (editor.image) {
      if (assetById(editor.image.assetId)?.src !== editor.image.src) return error('image', 'Chọn ảnh trong thư viện mẫu.');
      if (!editor.image.alt.trim()) return error('image.alt', 'Nhập văn bản thay thế cho ảnh.');
    }
  } else if (editor.kind === 'job') {
    if (!current || editor.id !== current.id) return error('id', 'Mã việc làm đã được khóa.');
    if (current.draftVersion.kind !== 'job' || Boolean(editor.internal) !== Boolean(current.draftVersion.internal)) {
      return error('internal', 'Phân loại tuyển lao động hoặc tuyển nội bộ đã được khóa.');
    }
    if (!editor.location.trim()) return error('location', 'Nhập địa điểm làm việc.');
    if (!editor.intro.trim()) return error('intro', 'Nhập mô tả công việc.');
    if (!['active', 'closed'].includes(editor.status)) return error('status', 'Chọn trạng thái tuyển dụng.');
  } else if (editor.kind === 'education') {
    if (!editor.description.trim()) return error('description', 'Nhập mô tả chương trình.');
    if (!editor.detail.trim()) return error('detail', 'Nhập nội dung chương trình.');
    if (!['open', 'closed'].includes(editor.status)) return error('status', 'Chọn trạng thái tuyển sinh.');
  } else if (!editor.excerpt.trim()) {
    return error('excerpt', 'Nhập mô tả khối nội dung.');
  }
  for (const [locale, translation] of Object.entries(editor.translations)) {
    if (translation?.status === 'approved' && (!translation.title.trim() || !translation.excerpt.trim())) {
      return error('translations.' + locale, 'Nhập tiêu đề và tóm tắt trước khi duyệt bản dịch.');
    }
  }
}

function write(
  id: string | null, input: CmsContent, status: CmsEntity['status'], sourceRef?: SourceRef,
): CmsResult<CmsEntity> {
  const current = id === null ? undefined : entityById(id);
  if (id !== null && !current) return error('id', 'Không tìm thấy nội dung.');
  if (!current && input.kind !== 'article') return error('kind', 'Chỉ được tạo thêm bài viết trong bản mẫu.');
  const editor = structuredClone(input);
  if (editor.kind === 'article' && !editor.slug && !current?.publishedVersion) editor.slug = articleSlug(editor.title);
  const invalid = validate(editor, current);
  if (invalid) return invalid;

  const entityId = current?.id ?? 'CMS-ARTICLE-' + (++articleSequence);
  let publishedVersion = current?.publishedVersion ?? null;
  let publishedSeq = snapshot.publishedSeq;
  if (status === 'published') {
    publishedSeq++;
    const revisionId = 'REV-' + String(publishedSeq).padStart(3, '0');
    const publishedAt = new Date().toISOString();
    if (editor.kind === 'article' && !editor.date) editor.date = publishedAt.slice(0, 10);
    publishedVersion = {...structuredClone(editor), revisionId, publishedSeq, publishedAt};
    let revisions = history.get(entityId);
    if (!revisions) {
      revisions = new Map();
      history.set(entityId, revisions);
    }
    revisions.set(revisionId, publishedVersion);
  }
  const entity: CmsEntity = {id: entityId, status, draftVersion: editor, publishedVersion};
  const provenance = sourceRef ?? current?.sourceRef;
  if (provenance) entity.sourceRef = structuredClone(provenance);
  emit({...snapshot, publishedSeq, entities: {...snapshot.entities, [entityId]: entity}},
    status === 'published' ? publishedVersion ?? undefined : undefined);
  return {ok: true, value: entity};
}

export function saveCmsDraft(id: string | null, editor: CmsContent, status: 'draft' | 'review' = 'draft') {
  return write(id, editor, status);
}

export function publishCms(id: string | null, editor: CmsContent) { return write(id, editor, 'published'); }

type PublishedArticle = Extract<PublishedVersion, {kind: 'article'}>;
const articleLists = new WeakMap<CmsSnapshot, readonly PublishedArticle[]>();

export function selectPublishedArticles(state = snapshot): readonly PublishedArticle[] {
  const cached = articleLists.get(state);
  if (cached) return cached;
  const articles = Object.values(state.entities).flatMap(({publishedVersion}) =>
    publishedVersion?.kind === 'article' ? [publishedVersion] : [],
  ).sort((a, b) => b.publishedSeq - a.publishedSeq);
  articleLists.set(state, Object.freeze(articles));
  return articles;
}

export function findEditorArticle(slug: string, state = snapshot) {
  return Object.values(state.entities).find(entity =>
    entity.draftVersion.kind === 'article' && entity.draftVersion.slug === slug);
}

export function canSubmitForm(form: string, target = '') {
  if (form === 'F06' && (!target || target === 'other')) return true;
  const version = entityById(target)?.publishedVersion;
  if (form === 'F03' || form === 'F04') {
    return version?.kind === 'job' && version.status === 'active' && Boolean(version.internal) === (form === 'F04');
  }
  if (form === 'F06') return version?.kind === 'education' && version.status === 'open';
  return true;
}

export function setMediaDefaults(id: string, alt: string, caption: string): CmsResult<MediaAsset> {
  const asset = assetById(id);
  if (!asset) return error('assetId', 'Không tìm thấy ảnh trong thư viện.');
  if (!alt.trim()) return error('defaultAlt', 'Nhập văn bản thay thế mặc định.');
  const updated = {...asset, defaultAlt: alt, defaultCaption: caption};
  emit({...snapshot, media: {...snapshot.media, [id]: updated}});
  return {ok: true, value: updated};
}

export function imageFromMedia(id: string): CmsImage | undefined {
  const asset = assetById(id);
  if (asset) return {assetId: id, src: asset.src, alt: asset.defaultAlt, caption: asset.defaultCaption};
}

function sourceText(version: CmsContent): TranslationContent {
  if (version.kind === 'article') return {title: version.title, excerpt: version.excerpt, sections: version.sections};
  if (version.kind === 'job') {
    const sections: ArticleSection[] = [
      {heading: 'Công việc', paragraphs: version.tasks}, {heading: 'Yêu cầu', paragraphs: version.requirements},
      {heading: 'Quyền lợi', paragraphs: version.benefits},
    ];
    return {title: version.title, excerpt: version.intro, sections};
  }
  return {
    title: version.title, excerpt: version.kind === 'education' ? version.description : version.excerpt,
    sections: [{heading: version.title, paragraphs: [version.detail]}],
  };
}

export function selectContentLocale(version: CmsContent, locale: CmsLocale | 'zh', mode: 'draft' | 'published') {
  const lang = locale === 'zh' ? 'zh-Hans' : locale;
  const translation = lang === 'vi' ? undefined : version.translations[lang];
  if (translation && (translation.status === 'approved' || (mode === 'draft' && translation.status === 'draft'))) {
    return {title: translation.title, excerpt: translation.excerpt, sections: translation.sections, lang, fallback: false};
  }
  return {...sourceText(version), lang: 'vi' as const, fallback: lang !== 'vi'};
}

export function getPublishedSource(id: string) {
  const version = entityById(id)?.publishedVersion;
  if (!version || version.kind === 'block') return null;
  const sourceRef: SourceRef = {
    sourceType: version.kind, sourceId: id, sourceTitle: version.title,
    revisionId: version.revisionId, publishedAt: version.publishedAt,
  };
  return {sourceRef, version};
}

export function resolveSourceRevision(ref: SourceRef): PublishedVersion | null {
  const version = ref.revisionId === 'REV-SEED'
    ? (Object.hasOwn(seed.entities, ref.sourceId) ? seed.entities[ref.sourceId].publishedVersion : null)
    : history.get(ref.sourceId)?.get(ref.revisionId);
  if (!version || version.kind !== ref.sourceType || version.title !== ref.sourceTitle || version.publishedAt !== ref.publishedAt) return null;
  return version;
}

export function saveWebsiteDraft(ref: SourceRef, editor: ArticleContent) {
  if (!resolveSourceRevision(ref)) return error('sourceRef', 'Không tìm thấy phiên bản nguồn đã dùng.');
  return write(null, editor, 'draft', ref);
}

export function saveSocialDraft(ref: SourceRef, channel: SocialDraft['channel'], text: string): CmsResult<SocialDraft> {
  if (!resolveSourceRevision(ref)) return error('sourceRef', 'Không tìm thấy phiên bản nguồn đã dùng.');
  if (!text.trim()) return error('text', 'Nhập nội dung bản nháp.');
  const draft = {id: 'SOCIAL-' + (snapshot.socialDrafts.length + 1), sourceRef: structuredClone(ref), channel, text};
  emit({...snapshot, socialDrafts: [...snapshot.socialDrafts, draft]});
  return {ok: true, value: draft};
}
