import {useId, useMemo, useRef, useState, useSyncExternalStore} from 'react';
import {useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import {
  AlertTriangle, CheckCircle2, Clock, ExternalLink, Eye, FileEdit,
  Image as ImageIcon, Lock, Plus, Sparkles, Trash2,
} from 'lucide-react';
import {
  articleSlug, blankArticle, getCmsServerSnapshot, getCmsSnapshot, imageFromMedia,
  publishCms, saveCmsDraft, subscribeCms,
  type ArticleContent, type BlockContent, type CmsEntity, type MediaAsset, type PublishedVersion,
} from '../cms-demo-store';
import {articleHref, categories, type ArticleSection} from '../editorial-data';
import {ORIGIN} from '../seo/routes';
import {GuardedLink, useEditorGuard} from './EditorGuard';
import {adminUrl, articleEditorUrl} from './Overview';
import {AI_ILLUSTRATION_NOTICE, MediaPickerModal} from './MediaPanel';
import {PreviewPanel} from './PreviewPanel';
import {TranslationPanel} from './TranslationPanel';
import './editorial.css';

const articleCategories = categories.filter(([id]) => id !== 'all');

function StatusBadge({status, hasPublished}: {status: CmsEntity['status']; hasPublished: boolean}) {
  const icon = status === 'published'
    ? <CheckCircle2 size={14} aria-hidden="true"/>
    : status === 'review'
      ? <Clock size={14} aria-hidden="true"/>
      : <FileEdit size={14} aria-hidden="true"/>;
  const label = status === 'published' ? 'Đã xuất bản mẫu' : status === 'review' ? 'Chờ kiểm tra' : 'Nháp';
  const cls = status === 'published'
    ? 'ed-cms-badge ed-cms-badge--published'
    : status === 'review'
      ? 'ed-cms-badge ed-cms-badge--review'
      : 'ed-cms-badge ed-cms-badge--draft';
  return <span className="ed-cms-list-meta">
    <span className={cls}>{icon} {label}</span>
    {hasPublished && status !== 'published' && <span className="ed-cms-badge ed-cms-badge--warn">
      Có bản nháp chưa xuất bản
    </span>}
  </span>;
}

function ArticleEditor({
  id,
  entity,
  initial,
  media,
}: {
  id: string | null;
  entity?: CmsEntity;
  initial: ArticleContent;
  media: Readonly<Record<string, MediaAsset>>;
}) {
  const [content, setContent] = useState<ArticleContent>(initial);
  const [baseline, setBaseline] = useState<ArticleContent>(initial);
  const [draftStatus, setDraftStatus] = useState<'draft' | 'review'>(
    entity?.status === 'review' ? 'review' : 'draft',
  );
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const [error, setError] = useState<{field: string; message: string} | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const activeId = useRef(id);
  const formRef = useRef<HTMLFormElement>(null);
  const errorFieldRef = useRef('');
  const errorId = useId();
  const location = useLocation();
  const navigate = useNavigate();
  const initialFlash = typeof (location.state as {flash?: unknown} | null)?.flash === 'string'
    ? (location.state as {flash: string}).flash
    : '';
  const [flashReady] = useState(initialFlash);
  const published = entity?.publishedVersion?.kind === 'article' ? entity.publishedVersion : null;
  const slugLocked = Boolean(published);
  const dirty = JSON.stringify(content) !== JSON.stringify(baseline);
  const effectiveStatus = statusMessage || (dirty ? 'Có thay đổi chưa lưu' : flashReady);

  function focusError() {
    const raw = errorFieldRef.current;
    const candidates = [raw, raw.split('.')[0]];
    for (const name of candidates) {
      if (!name) continue;
      const el = formRef.current?.elements.namedItem(name);
      if (el instanceof HTMLElement) { el.focus(); return; }
      if (el && 'length' in el && el[0] instanceof HTMLElement) { el[0].focus(); return; }
    }
    formRef.current?.querySelector<HTMLElement>('[role="alert"]')?.focus();
  }

  function fieldProps(name: string) {
    const invalid = error?.field === name || error?.field.split('.')[0] === name;
    return {'aria-invalid': invalid, 'aria-describedby': invalid ? errorId : undefined};
  }

  function change(patch: Partial<ArticleContent>) {
    setContent(prev => {
      const next = {...prev, ...patch};
      if (patch.title !== undefined && !slugLocked && !slugTouched) {
        next.slug = articleSlug(patch.title);
      }
      return next;
    });
    setError(null);
    setStatusMessage('');
  }

  function performSave(targetStatus: 'draft' | 'review' = draftStatus): {entity: CmsEntity; message: string} | null {
    const result = saveCmsDraft(activeId.current, content, targetStatus);
    if (!result.ok) {
      errorFieldRef.current = result.field;
      setError(result);
      setStatusMessage('');
      return null;
    }
    const savedDraft = result.value.draftVersion;
    if (savedDraft.kind !== 'article') return null;
    activeId.current = result.value.id;
    setContent(savedDraft);
    setBaseline(savedDraft);
    setError(null);
    const message = targetStatus === 'review'
      ? 'Đã lưu ở trạng thái Chờ kiểm tra — chưa thay đổi website xem trước.'
      : 'Đã lưu bản nháp mẫu — chưa thay đổi website xem trước.';
    setStatusMessage(message);
    return {entity: result.value, message};
  }

  function performPublish(): {entity: CmsEntity; message: string} | null {
    const result = publishCms(activeId.current, content);
    if (!result.ok) {
      errorFieldRef.current = result.field;
      setError(result);
      setStatusMessage('');
      return null;
    }
    const nextDraft = result.value.draftVersion;
    if (nextDraft.kind !== 'article') return null;
    activeId.current = result.value.id;
    setContent(nextDraft);
    setBaseline(nextDraft);
    setError(null);
    const rev = result.value.publishedVersion?.revisionId ?? '';
    const message = `Đã xuất bản mẫu (${rev}) — website xem trước đã cập nhật.`;
    setStatusMessage(message);
    return {entity: result.value, message};
  }

  function showSavedArticle({entity: saved, message}: {entity: CmsEntity; message: string}) {
    const url = articleEditorUrl(saved);
    if (url !== location.pathname + location.search) {
      void navigate(url, {replace: true, state: {flash: message}});
    }
  }

  useEditorGuard({
    dirty,
    saveDraft: () => performSave(draftStatus) !== null,
    discard: () => { setContent(baseline); setError(null); setStatusMessage(''); },
    focusError,
  });

  function updateSection(index: number, patch: Partial<ArticleSection>) {
    const next = content.sections.map((section, i) => i === index ? {...section, ...patch} : section);
    change({sections: next});
  }

  function addSection() {
    change({sections: [...content.sections, {heading: '', paragraphs: ['']}]});
  }

  function removeSection(index: number) {
    if (content.sections.length <= 1) return;
    change({sections: content.sections.filter((_, i) => i !== index)});
  }

  function handleSelectAsset(asset: MediaAsset) {
    const copied = imageFromMedia(asset.id);
    if (copied) change({image: copied});
  }

  const selectedAsset = content.image ? media[content.image.assetId] : undefined;
  const metaTitle = content.seo?.title ?? '';
  const metaDesc = content.seo?.description ?? '';
  const effectiveSeoTitle = metaTitle.trim() || content.title || '(Chưa có tiêu đề)';
  const effectiveSeoDesc = metaDesc.trim() || content.excerpt || '(Chưa có mô tả)';

  return <div className="ed-cms-editor-main">
    <div className="ed-cms-status-bar">
      <GuardedLink to={adminUrl('content', {tab: 'articles'})}>← Quay lại danh sách bài viết</GuardedLink>
      {entity && <StatusBadge status={entity.status} hasPublished={Boolean(published)}/>}
      {published && <span className="ed-cms-badge ed-cms-badge--info">
        {published.revisionId}{published.revisionId === 'REV-SEED' ? ' · Đã duyệt làm mẫu demo' : ''}
      </span>}
      {published && <GuardedLink to={articleHref(published.slug)}>
        Mở trang xem trước <ExternalLink size={15} aria-hidden="true"/>
      </GuardedLink>}
    </div>

    {entity?.sourceRef && <div className="ed-cms-provenance" role="note">
      <strong><Sparkles size={16} aria-hidden="true"/> Nguồn truy vết AI (CMS-P06)</strong>
      <span>Nguồn: {entity.sourceRef.sourceTitle} ({entity.sourceRef.sourceType} · {entity.sourceRef.sourceId})</span>
      <span>Phiên bản nguồn đã dùng: <strong>{entity.sourceRef.revisionId}</strong> · {entity.sourceRef.publishedAt}</span>
      {!published && <small>Bài viết từ Trợ lý AI đang ở trạng thái Nháp — chỉ hiển thị ra website sau khi bấm Xuất bản mẫu.</small>}
    </div>}

    <form ref={formRef} noValidate onSubmit={event => {
      event.preventDefault();
      const saved = performSave(draftStatus);
      if (!saved) requestAnimationFrame(focusError);
      else showSavedArticle(saved);
    }}>
      <div className="ed-cms-editor-shell">
        <div className="ed-cms-editor-main">
          <section className="ed-cms-panel">
            <h2>{id ? 'Chỉnh sửa bài viết' : 'Tạo bài viết mới'}</h2>

            <div className="ed-cms-field">
              <label>
                Tiêu đề bài viết (bắt buộc, tối thiểu 5 ký tự)
                <input name="title" value={content.title} required {...fieldProps('title')}
                  onChange={event => change({title: event.target.value})}/>
              </label>
              {error?.field === 'title' && <p id={errorId} className="ed-cms-error" role="alert" tabIndex={-1}>{error.message}</p>}
            </div>

            <div className="ed-cms-field">
              <label>
                <span>Đường dẫn (Slug) {slugLocked && <><Lock size={14} aria-hidden="true"/> (Đã khóa sau xuất bản)</>}</span>
                <input name="slug" value={content.slug} readOnly={slugLocked}
                  placeholder={articleSlug(content.title) || 'duong-dan-bai-viet'}
                  {...fieldProps('slug')}
                  onChange={event => {
                    if (slugLocked) return;
                    setSlugTouched(true);
                    change({slug: event.target.value.toLowerCase()});
                  }}/>
              </label>
              <p className="ed-cms-hint">
                {slugLocked
                  ? 'Slug của bài seed và bài đã xuất bản được khóa chỉ đọc để giữ liên kết ổn định.'
                  : 'Chỉ dùng chữ thường không dấu, số và dấu gạch ngang (-). Có thể chỉnh trước lần xuất bản đầu tiên.'}
              </p>
              {error?.field === 'slug' && <p id={errorId} className="ed-cms-error" role="alert" tabIndex={-1}>{error.message}</p>}
            </div>

            <div className="ed-cms-field">
              <label>
                Danh mục (bắt buộc)
                <select name="category" value={content.category} {...fieldProps('category')}
                  onChange={event => change({category: event.target.value as ArticleContent['category']})}>
                  {articleCategories.map(([, label]) => <option key={label} value={label}>{label}</option>)}
                </select>
              </label>
              {error?.field === 'category' && <p id={errorId} className="ed-cms-error" role="alert" tabIndex={-1}>{error.message}</p>}
            </div>

            <div className="ed-cms-field">
              <label>
                Tóm tắt (Excerpt — bắt buộc, tối thiểu 15 ký tự)
                <textarea name="excerpt" rows={3} value={content.excerpt} required {...fieldProps('excerpt')}
                  onChange={event => change({excerpt: event.target.value})}/>
              </label>
              {error?.field === 'excerpt' && <p id={errorId} className="ed-cms-error" role="alert" tabIndex={-1}>{error.message}</p>}
            </div>

            <div className="ed-cms-editor-main">
              <div className="ed-cms-section-head">
                <h3>Nội dung chính ({content.sections.length} mục)</h3>
                <button type="button" onClick={addSection}>
                  <Plus size={16} aria-hidden="true"/> Thêm mục
                </button>
              </div>
              {content.sections.map((section, index) => <div key={index} className="ed-cms-section-card">
                <div className="ed-cms-section-head">
                  <strong>Mục {index + 1}</strong>
                  {content.sections.length > 1 && <button type="button" className="ed-cms-btn-danger"
                    onClick={() => removeSection(index)}>
                    <Trash2 size={15} aria-hidden="true"/> Xóa mục
                  </button>}
                </div>
                <div className="ed-cms-field">
                  <label>
                    Tiêu đề mục {index + 1} (bắt buộc)
                    <input name={index === 0 ? 'sections' : undefined} value={section.heading}
                      {...(index === 0 ? fieldProps('sections') : {})}
                      onChange={event => updateSection(index, {heading: event.target.value})}/>
                  </label>
                </div>
                <div className="ed-cms-field">
                  <label>
                    Đoạn văn (bắt buộc; cách nhau bằng 1 dòng trống để tách đoạn)
                    <textarea rows={4} value={section.paragraphs.join('\n\n')}
                      onChange={event => updateSection(index, {paragraphs: event.target.value.split(/\n{2,}/)})}/>
                  </label>
                </div>
                <div className="ed-cms-field">
                  <label>
                    Gạch đầu dòng tùy chọn (mỗi dòng một ý)
                    <textarea rows={2} value={(section.bullets ?? []).join('\n')}
                      onChange={event => {
                        const lines = event.target.value.split('\n').map(l => l.trim()).filter(Boolean);
                        updateSection(index, {bullets: lines.length ? lines : undefined});
                      }}/>
                  </label>
                </div>
              </div>)}
              {error?.field === 'sections' && <p id={errorId} className="ed-cms-error" role="alert" tabIndex={-1}>{error.message}</p>}
            </div>

            <details className="ed-cms-seo-details">
              <summary>SEO cơ bản (Meta Title, Meta Description &amp; Google Snippet)</summary>
              <div className="ed-cms-seo-body">
                <div className="ed-cms-field">
                  <label>
                    Meta Title (gợi ý ≤ 60 ký tự · hiện {metaTitle.length} ký tự)
                    <input name="seo.title" value={metaTitle} placeholder={content.title || 'Tiêu đề hiển thị trên kết quả tìm kiếm'}
                      onChange={event => change({seo: {...content.seo, title: event.target.value, description: metaDesc}})}/>
                  </label>
                </div>
                <div className="ed-cms-field">
                  <label>
                    Meta Description (gợi ý ≤ 160 ký tự · hiện {metaDesc.length} ký tự)
                    <textarea name="seo.description" rows={3} value={metaDesc}
                      placeholder={content.excerpt || 'Mô tả ngắn hiển thị trên kết quả tìm kiếm'}
                      onChange={event => change({seo: {...content.seo, title: metaTitle, description: event.target.value}})}/>
                  </label>
                </div>
                <div className="ed-cms-snippet" aria-label="Xem trước Google snippet">
                  <small className="ed-cms-snippet-url">{ORIGIN + articleHref(content.slug || 'duong-dan-bai-viet')}</small>
                  <strong className="ed-cms-snippet-title">{effectiveSeoTitle}</strong>
                  <span className="ed-cms-snippet-desc">{effectiveSeoDesc}</span>
                </div>
              </div>
            </details>
          </section>

          <TranslationPanel
            sourceTitle={content.title}
            sourceExcerpt={content.excerpt}
            sourceSections={content.sections}
            translations={content.translations}
            publishedTranslations={published?.translations}
            errorField={error?.field}
            errorMessage={error?.message}
            onChange={translations => change({translations})}
          />
        </div>

        <aside className="ed-cms-editor-side">
          <section className="ed-cms-panel">
            <h3>Trạng thái &amp; Xuất bản</h3>
            <div className="ed-cms-field">
              <label>
                Trạng thái khi lưu nháp
                <select value={draftStatus} onChange={event => setDraftStatus(event.target.value as 'draft' | 'review')}>
                  <option value="draft">Nháp</option>
                  <option value="review">Chờ kiểm tra</option>
                </select>
              </label>
            </div>
            <div className="ed-cms-actions">
              <button type="submit">Lưu bản nháp</button>
              <button type="button" onClick={() => setPreviewOpen(true)}>
                <Eye size={16} aria-hidden="true"/> Xem trước
              </button>
              <button type="button" className="ed-cms-btn-primary" onClick={() => {
                const updated = performPublish();
                if (!updated) requestAnimationFrame(focusError);
                else showSavedArticle(updated);
              }}>
                Xuất bản mẫu
              </button>
            </div>
            {error && !['title', 'slug', 'category', 'excerpt', 'sections', 'image.alt'].includes(error.field)
              && !error.field.startsWith('translations.') && (
              <p id={errorId} className="ed-cms-error" role="alert" tabIndex={-1}>{error.message}</p>
            )}
            <p className="ed-cms-hint" role="status">
              {effectiveStatus}
            </p>
          </section>

          <section className="ed-cms-panel">
            <h3>Ảnh đại diện</h3>
            <div className="ed-cms-image-box">
              {content.image ? <>
                <img src={content.image.src} alt={content.image.alt || 'Ảnh xem trước'}/>
                <div className="ed-cms-list-meta">
                  <small>{content.image.assetId}</small>
                  {selectedAsset && <span className={selectedAsset.origin === 'company'
                    ? 'ed-cms-badge ed-cms-badge--published'
                    : 'ed-cms-badge ed-cms-badge--warn'}>
                    {selectedAsset.origin === 'company' ? 'Ảnh thật Minh Đức' : 'Ảnh minh họa AI'}
                  </span>}
                </div>
                {selectedAsset?.origin === 'illustration' && <p className="admin-warning" role="note">
                  <AlertTriangle size={15} aria-hidden="true"/> {AI_ILLUSTRATION_NOTICE}
                </p>}
                <div className="ed-cms-field">
                  <label>
                    Alt text riêng của bài viết (bắt buộc)
                    <input name="image.alt" value={content.image.alt} {...fieldProps('image.alt')}
                      onChange={event => change({image: {...content.image!, alt: event.target.value}})}/>
                  </label>
                  {error?.field === 'image.alt' && <p id={errorId} className="ed-cms-error" role="alert" tabIndex={-1}>{error.message}</p>}
                </div>
                <div className="ed-cms-field">
                  <label>
                    Chú thích riêng của bài viết (Caption)
                    <input name="image.caption" value={content.image.caption}
                      onChange={event => change({image: {...content.image!, caption: event.target.value}})}/>
                  </label>
                </div>
                <p className="ed-cms-hint">
                  Alt và chú thích lưu độc lập theo bài viết này; thay đổi không ảnh hưởng bài khác dùng cùng ảnh.
                </p>
                <div className="ed-cms-actions">
                  <button type="button" onClick={() => setPickerOpen(true)}>
                    <ImageIcon size={16} aria-hidden="true"/> Đổi ảnh từ Thư viện
                  </button>
                  <button type="button" className="ed-cms-btn-danger" onClick={() => change({image: undefined})}>
                    Gỡ ảnh
                  </button>
                </div>
              </> : <>
                <p className="ed-cms-hint">Chưa gắn ảnh đại diện. Chọn ảnh từ kho đã kiểm duyệt (21 ảnh thật + 4 ảnh minh họa).</p>
                <button type="button" onClick={() => setPickerOpen(true)}>
                  <ImageIcon size={16} aria-hidden="true"/> Chọn ảnh từ Thư viện
                </button>
              </>}
            </div>
          </section>
        </aside>
      </div>
    </form>

    {pickerOpen && <MediaPickerModal
      selectedAssetId={content.image?.assetId}
      onSelect={handleSelectAsset}
      onClose={() => setPickerOpen(false)}
    />}

    {previewOpen && <PreviewPanel
      draftVersion={content}
      publishedVersion={published}
      onClose={() => setPreviewOpen(false)}
    />}
  </div>;
}

function BlockEditor({
  entity,
  initial,
}: {
  entity: CmsEntity;
  initial: BlockContent;
}) {
  const [content, setContent] = useState<BlockContent>(initial);
  const [baseline, setBaseline] = useState<BlockContent>(initial);
  const [error, setError] = useState<{field: string; message: string} | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const errorFieldRef = useRef('');
  const errorId = useId();

  const published = entity.publishedVersion?.kind === 'block' ? entity.publishedVersion : null;
  const dirty = JSON.stringify(content) !== JSON.stringify(baseline);
  const isHomeIntro = entity.id === 'home-intro';
  const publicHref = isHomeIntro ? '/' : `/services/${content.slug}`;

  function focusError() {
    const raw = errorFieldRef.current;
    const el = formRef.current?.elements.namedItem(raw) ?? formRef.current?.elements.namedItem(raw.split('.')[0]);
    if (el instanceof HTMLElement) el.focus();
    else formRef.current?.querySelector<HTMLElement>('[role="alert"]')?.focus();
  }

  function performSave(): CmsEntity | null {
    const result = saveCmsDraft(entity.id, content, 'draft');
    if (!result.ok) {
      errorFieldRef.current = result.field;
      setError(result);
      setStatusMessage('');
      return null;
    }
    const saved = result.value.draftVersion;
    if (saved.kind !== 'block') return null;
    setContent(saved);
    setBaseline(saved);
    setError(null);
    setStatusMessage('Đã lưu bản nháp khối nội dung — chưa thay đổi website xem trước.');
    return result.value;
  }

  function performPublish(): CmsEntity | null {
    const result = publishCms(entity.id, content);
    if (!result.ok) {
      errorFieldRef.current = result.field;
      setError(result);
      setStatusMessage('');
      return null;
    }
    const saved = result.value.draftVersion;
    if (saved.kind !== 'block') return null;
    setContent(saved);
    setBaseline(saved);
    setError(null);
    const rev = result.value.publishedVersion?.revisionId ?? '';
    setStatusMessage(`Đã xuất bản mẫu (${rev}) — website xem trước đã cập nhật.`);
    return result.value;
  }

  useEditorGuard({
    dirty,
    saveDraft: () => performSave() !== null,
    discard: () => { setContent(baseline); setError(null); setStatusMessage(''); },
    focusError,
  });

  const blockSections: ArticleSection[] = [{heading: content.title, paragraphs: [content.detail]}];

  return <div className="ed-cms-editor-main">
    <div className="ed-cms-status-bar">
      <GuardedLink to={adminUrl('content', {tab: 'blocks'})}>← Quay lại danh sách khối nội dung</GuardedLink>
      <StatusBadge status={entity.status} hasPublished={Boolean(published)}/>
      {published && <span className="ed-cms-badge ed-cms-badge--info">{published.revisionId}</span>}
      <GuardedLink to={publicHref}>
        {isHomeIntro ? 'Mở Trang chủ' : 'Mở trang dịch vụ'} <ExternalLink size={15} aria-hidden="true"/>
      </GuardedLink>
    </div>

    <form ref={formRef} className="ed-cms-editor-main" noValidate onSubmit={event => {
      event.preventDefault();
      if (!performSave()) requestAnimationFrame(focusError);
    }}>
      <section className="ed-cms-panel">
        <h2>{isHomeIntro ? 'Thông điệp giới thiệu Trang chủ' : `Dịch vụ: ${content.title}`}</h2>
        <p className="ed-cms-hint">
          {isHomeIntro
            ? 'Hiển thị tại khối giới thiệu ngay dưới Hero trên Trang chủ (không tác động Video Hero hay 4 thẻ chỉ số).'
            : 'Hiển thị trên thẻ dịch vụ (ServiceShowcase) và trang chi tiết dịch vụ. Slug và cấu trúc 5 dịch vụ được cố định.'}
        </p>

        <div className="ed-cms-field">
          <label>
            Tiêu đề khối (bắt buộc)
            <input name="title" value={content.title} required
              aria-invalid={error?.field === 'title'} aria-describedby={error?.field === 'title' ? errorId : undefined}
              onChange={event => { setContent({...content, title: event.target.value}); setError(null); setStatusMessage(''); }}/>
          </label>
          {error?.field === 'title' && <p id={errorId} className="ed-cms-error" role="alert" tabIndex={-1}>{error.message}</p>}
        </div>

        <div className="ed-cms-field">
          <label>
            {isHomeIntro ? 'Đoạn giới thiệu chính (bắt buộc)' : 'Mô tả ngắn trên thẻ dịch vụ (bắt buộc)'}
            <textarea name="excerpt" rows={3} value={content.excerpt} required
              aria-invalid={error?.field === 'excerpt'} aria-describedby={error?.field === 'excerpt' ? errorId : undefined}
              onChange={event => { setContent({...content, excerpt: event.target.value}); setError(null); setStatusMessage(''); }}/>
          </label>
          {error?.field === 'excerpt' && <p id={errorId} className="ed-cms-error" role="alert" tabIndex={-1}>{error.message}</p>}
        </div>

        <div className="ed-cms-field">
          <label>
            {isHomeIntro ? 'Đoạn giới thiệu bổ sung' : 'Điểm nhấn / mô tả chi tiết dịch vụ'}
            <textarea name="detail" rows={3} value={content.detail}
              onChange={event => { setContent({...content, detail: event.target.value}); setError(null); setStatusMessage(''); }}/>
          </label>
        </div>

        <div className="ed-cms-actions">
          <button type="submit">Lưu bản nháp</button>
          <button type="button" onClick={() => setPreviewOpen(true)}>
            <Eye size={16} aria-hidden="true"/> Xem trước
          </button>
          <button type="button" className="ed-cms-btn-primary" onClick={() => {
            if (!performPublish()) requestAnimationFrame(focusError);
          }}>
            Xuất bản mẫu
          </button>
        </div>
        <p className="ed-cms-hint" role="status">{statusMessage || (dirty ? 'Có thay đổi chưa lưu' : '')}</p>
      </section>

      <TranslationPanel
        sourceTitle={content.title}
        sourceExcerpt={content.excerpt}
        sourceSections={blockSections}
        translations={content.translations}
        publishedTranslations={published?.translations}
        errorField={error?.field}
        errorMessage={error?.message}
        onChange={translations => { setContent({...content, translations}); setError(null); setStatusMessage(''); }}
      />
    </form>

    {previewOpen && <PreviewPanel
      draftVersion={content}
      publishedVersion={published}
      onClose={() => setPreviewOpen(false)}
    />}
  </div>;
}

function ArticlesSection({entities, media, params}: {
  entities: CmsEntity[];
  media: Readonly<Record<string, MediaAsset>>;
  params: URLSearchParams;
}) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | CmsEntity['status']>('all');
  const {key} = useLocation();
  const lastRef = useRef<{key: string; id: string} | null>(null);

  const edit = params.get('edit');
  const identity = edit === 'new' ? params.get('entity') : null;

  if (edit === 'new' && !identity) {
    return <ArticleEditor key="create-article" id={null} initial={blankArticle()} media={media}/>;
  }

  if (edit) {
    const entity = identity
      ? entities.find(row => row.id === identity)
      : entities.find(row => row.draftVersion.slug === edit)
        ?? entities.find(row => row.id === edit)
        ?? (lastRef.current?.key === key ? entities.find(row => row.id === lastRef.current?.id) : undefined);
    if (entity) lastRef.current = {key, id: entity.id};
    if (entity?.draftVersion.kind === 'article') {
      return <ArticleEditor key={entity.id} id={entity.id} entity={entity} initial={entity.draftVersion} media={media}/>;
    }
    return <section className="admin-card">
      <p role="status">Không tìm thấy bài viết trong phiên này.</p>
      <GuardedLink to={adminUrl('content', {tab: 'articles'})}>Quay lại danh sách bài viết</GuardedLink>
    </section>;
  }

  const needle = query.trim().toLowerCase();
  const filtered = entities.filter(entity => {
    if (entity.draftVersion.kind !== 'article') return false;
    if (categoryFilter !== 'all' && entity.draftVersion.category !== categoryFilter) return false;
    if (statusFilter !== 'all' && entity.status !== statusFilter) return false;
    if (!needle) return true;
    return entity.draftVersion.title.toLowerCase().includes(needle)
      || entity.draftVersion.slug.toLowerCase().includes(needle);
  }).sort((a, b) => {
    const seqDiff = (b.publishedVersion?.publishedSeq ?? -1) - (a.publishedVersion?.publishedSeq ?? -1);
    return seqDiff;
  });

  return <section className="admin-card ed-cms-editor-main">
    <div className="admin-card-head">
      <div>
        <h2>Bài viết Tin tức &amp; Cẩm nang ({entities.length})</h2>
        <p>Kế thừa 15 bài seed (REV-SEED · Đã duyệt làm mẫu demo) và hỗ trợ tạo bài mới.</p>
      </div>
      <GuardedLink to={adminUrl('content', {tab: 'articles', edit: 'new'})} className="ed-cms-btn-primary">
        <Plus size={16} aria-hidden="true"/> Tạo bài viết mới
      </GuardedLink>
    </div>

    <div className="ed-cms-toolbar">
      <div className="ed-cms-filters">
        <div className="ed-cms-field">
          <label>
            Tìm theo tiêu đề hoặc slug
            <input type="search" value={query} placeholder="Nhập từ khóa..."
              onChange={event => setQuery(event.target.value)}/>
          </label>
        </div>
        <div className="ed-cms-field">
          <label>
            Danh mục
            <select value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)}>
              <option value="all">Tất cả danh mục</option>
              {articleCategories.map(([, label]) => <option key={label} value={label}>{label}</option>)}
            </select>
          </label>
        </div>
        <div className="ed-cms-field">
          <label>
            Trạng thái
            <select value={statusFilter} onChange={event => setStatusFilter(event.target.value as 'all' | CmsEntity['status'])}>
              <option value="all">Tất cả trạng thái</option>
              <option value="published">Đã xuất bản mẫu</option>
              <option value="draft">Nháp</option>
              <option value="review">Chờ kiểm tra</option>
            </select>
          </label>
        </div>
      </div>
      {(query || categoryFilter !== 'all' || statusFilter !== 'all') && <button type="button"
        onClick={() => { setQuery(''); setCategoryFilter('all'); setStatusFilter('all'); }}>
        Xóa bộ lọc
      </button>}
    </div>

    <p className="admin-count" aria-live="polite">Hiển thị {filtered.length}/{entities.length} bài viết</p>

    {filtered.length === 0 ? <p className="admin-empty">Không có bài viết phù hợp bộ lọc.</p> :
      <ul className="admin-worklist">
        {filtered.map(entity => {
          const draft = entity.draftVersion as ArticleContent;
          const pub = entity.publishedVersion as PublishedVersion | null;
          return <li key={entity.id}>
            <GuardedLink to={articleEditorUrl(entity)}>
              <div className="ed-cms-list-row">
                <strong>{draft.title}</strong>
                <StatusBadge status={entity.status} hasPublished={Boolean(pub)}/>
              </div>
              <div className="ed-cms-list-meta">
                <small>{draft.category}</small>
                <small>/{draft.slug}</small>
                <small>{pub ? pub.revisionId : 'Chưa xuất bản'}</small>
                {entity.sourceRef && <span className="ed-cms-badge ed-cms-badge--info">Từ AI ({entity.sourceRef.revisionId})</span>}
              </div>
            </GuardedLink>
          </li>;
        })}
      </ul>}
  </section>;
}

function BlocksSection({entities, edit}: {entities: CmsEntity[]; edit: string | null}) {
  const homeIntro = entities.find(entity => entity.id === 'home-intro');
  const serviceBlocks = entities.filter(entity => entity.id.startsWith('service-'));
  const selected = entities.find(entity => entity.id === edit);

  if (selected?.draftVersion.kind === 'block') {
    return <BlockEditor key={selected.id} entity={selected} initial={selected.draftVersion}/>;
  }
  if (edit) {
    return <section className="admin-card">
      <p role="status">Không tìm thấy khối nội dung trong phiên này.</p>
      <GuardedLink to={adminUrl('content', {tab: 'blocks'})}>Quay lại danh sách khối nội dung</GuardedLink>
    </section>;
  }

  return <div className="ed-cms-block-grid">
    {homeIntro && homeIntro.draftVersion.kind === 'block' && <section className="admin-card ed-cms-editor-main">
      <div className="admin-card-head">
        <div>
          <h2>Khối 1 — Thông điệp giới thiệu Trang chủ</h2>
          <p>Đoạn giới thiệu doanh nghiệp ngay dưới Hero trên Trang chủ (giữ nguyên Video Hero và 4 thẻ chỉ số).</p>
        </div>
        <StatusBadge status={homeIntro.status} hasPublished={Boolean(homeIntro.publishedVersion)}/>
      </div>
      <p><strong>{homeIntro.draftVersion.title}</strong></p>
      <p>{homeIntro.draftVersion.excerpt}</p>
      <div className="ed-cms-actions">
        <GuardedLink className="ed-cms-btn-primary" to={adminUrl('content', {tab: 'blocks', edit: homeIntro.id})}>
          Chỉnh sửa Thông điệp Trang chủ
        </GuardedLink>
      </div>
    </section>}

    <section className="admin-card ed-cms-editor-main">
      <div className="admin-card-head">
        <div>
          <h2>Khối 2 — Giới thiệu tóm tắt 5 Dịch vụ</h2>
          <p>Chọn 1 trong 5 dịch vụ cố định để chỉnh đoạn mô tả ngắn và điểm nhấn hiển thị trên ServiceShowcase và trang dịch vụ.</p>
        </div>
      </div>
      <ul className="admin-worklist">
        {serviceBlocks.map(entity => {
          const block = entity.draftVersion as BlockContent;
          return <li key={entity.id}>
            <div className="ed-cms-list-row">
              <div>
                <strong>{block.title}</strong>
                <small>{block.excerpt}</small>
              </div>
              <div className="ed-cms-actions">
                <StatusBadge status={entity.status} hasPublished={Boolean(entity.publishedVersion)}/>
                <GuardedLink to={adminUrl('content', {tab: 'blocks', edit: entity.id})}>Chỉnh sửa</GuardedLink>
              </div>
            </div>
          </li>;
        })}
      </ul>
    </section>
  </div>;
}

export function ContentPanel() {
  const [params] = useSearchParams();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const entities = useMemo(() => Object.values(cms.entities), [cms.entities]);
  const isBlocks = params.get('tab') === 'blocks';

  const articles = useMemo(() => entities.filter(row => row.draftVersion.kind === 'article'), [entities]);
  const blocks = useMemo(() => entities.filter(row => row.draftVersion.kind === 'block'), [entities]);

  return <div className="ed-cms-editor-main">
    <nav className="admin-tabs" aria-label="Loại nội dung">
      <GuardedLink aria-current={!isBlocks ? 'page' : undefined} to={adminUrl('content', {tab: 'articles'})}>
        Bài viết ({articles.length})
      </GuardedLink>
      <GuardedLink aria-current={isBlocks ? 'page' : undefined} to={adminUrl('content', {tab: 'blocks'})}>
        Khối nội dung trang ({blocks.length})
      </GuardedLink>
    </nav>
    {isBlocks
      ? <BlocksSection entities={blocks} edit={params.get('edit')}/>
      : <ArticlesSection entities={articles} media={cms.media} params={params}/>}
  </div>;
}
