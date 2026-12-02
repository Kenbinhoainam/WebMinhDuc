import {useState} from 'react';
import {selectContentLocale, type CmsContent, type CmsLocale, type PublishedVersion} from '../cms-demo-store';
import {articleHref} from '../editorial-data';
import {ORIGIN} from '../seo/routes';
import {Modal} from '../shared';
import {CMS_LOCALES} from './TranslationPanel';
import './editorial.css';

const localeDisplayNames: Record<CmsLocale, string> = {
  vi: 'Tiếng Việt',
  en: 'Tiếng Anh',
  'zh-Hans': 'Tiếng Trung (Giản thể)',
  ko: 'Tiếng Hàn',
  ja: 'Tiếng Nhật',
};

export function PreviewPanel({
  draftVersion,
  publishedVersion,
  initialMode = 'draft',
  initialLocale = 'vi',
  onClose,
}: {
  draftVersion: CmsContent;
  publishedVersion: PublishedVersion | null;
  initialMode?: 'draft' | 'published';
  initialLocale?: CmsLocale;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<'draft' | 'published'>(
    initialMode === 'published' && publishedVersion ? 'published' : 'draft',
  );
  const [previewLocale, setPreviewLocale] = useState<CmsLocale>(initialLocale);

  const effectiveMode = mode === 'published' && publishedVersion ? 'published' : 'draft';
  const activeVersion = effectiveMode === 'published' && publishedVersion ? publishedVersion : draftVersion;
  const localized = selectContentLocale(activeVersion, previewLocale, effectiveMode);

  const seoTitle = activeVersion.kind === 'article' && activeVersion.seo?.title?.trim()
    ? activeVersion.seo.title
    : localized.title;
  const seoDesc = activeVersion.kind === 'article' && activeVersion.seo?.description?.trim()
    ? activeVersion.seo.description
    : localized.excerpt;
  const previewUrl = activeVersion.kind === 'article'
    ? ORIGIN + articleHref(activeVersion.slug || 'duong-dan-bai-viet')
    : activeVersion.slug === 'home-intro'
      ? ORIGIN + '/'
      : ORIGIN + '/services/' + activeVersion.slug;

  return <Modal title="Xem trước nội dung" onClose={onClose}>
    <div className="ed-cms-preview-article">
      <strong className="ed-cms-preview-name">{activeVersion.title || 'Nội dung mới'}</strong>
      <div className="ed-cms-preview-bar">
        <div className="ed-cms-locale-tabs" role="group" aria-label="Chế độ xem trước">
          <button type="button" aria-pressed={effectiveMode === 'draft'} onClick={() => setMode('draft')}>
            Bản nháp hiện tại
          </button>
          <button type="button" aria-pressed={effectiveMode === 'published'} disabled={!publishedVersion}
            onClick={() => setMode('published')}>
            Bản đang xuất bản {publishedVersion ? `(${publishedVersion.revisionId})` : '(Chưa có)'}
          </button>
        </div>

        <div className="ed-cms-locale-tabs" role="group" aria-label="Ngôn ngữ xem trước nội dung">
          {CMS_LOCALES.map(({code, short, label}) => <button key={code} type="button"
            aria-pressed={previewLocale === code} aria-label={`Xem trước ${label}`}
            onClick={() => setPreviewLocale(code)}>
            {short}
          </button>)}
        </div>
      </div>

      {effectiveMode === 'draft' ? <p className="ed-cms-preview-banner ed-cms-preview-banner--draft" role="status">
        Bản xem trước NHÁP — chưa ảnh hưởng website mẫu
      </p> : <p className="ed-cms-preview-banner ed-cms-preview-banner--published" role="status">
        Bản đang xuất bản trên website mẫu · {publishedVersion?.revisionId}
      </p>}

      <p className="ed-cms-preview-language">Đã chọn <strong>{localeDisplayNames[previewLocale]}</strong>
        {' · '}Đang hiển thị <strong>{localeDisplayNames[localized.lang]}</strong></p>
      {localized.fallback && <p className="ed-cms-fallback-banner" role="note">
        Đang hiển thị bản gốc tiếng Việt — bản dịch {localeDisplayNames[previewLocale]} chưa có hoặc chưa được duyệt
      </p>}

      <article lang={localized.lang} className="ed-cms-panel">
        {activeVersion.kind === 'article' && <div className="ed-cms-list-meta">
          <span className="ed-cms-badge ed-cms-badge--info">{activeVersion.category}</span>
          {activeVersion.date && <small>{activeVersion.date}</small>}
        </div>}
        <h2>{localized.title || '(Chưa có tiêu đề)'}</h2>
        <p>{localized.excerpt || '(Chưa có tóm tắt)'}</p>

        {activeVersion.kind === 'article' && activeVersion.image && <figure>
          <img src={activeVersion.image.src} alt={activeVersion.image.alt}/>
          {activeVersion.image.caption && <figcaption>{activeVersion.image.caption}</figcaption>}
        </figure>}

        {localized.sections.map((section, index) => <section key={index}>
          {section.heading && <h3>{section.heading}</h3>}
          {section.paragraphs.filter(p => p.trim()).map((paragraph, pIndex) => <p key={pIndex}>{paragraph}</p>)}
          {section.bullets && section.bullets.length > 0 && <ul>
            {section.bullets.map((item, bIndex) => <li key={bIndex}>{item}</li>)}
          </ul>}
        </section>)}
      </article>

      <div className="ed-cms-snippet" aria-label="Xem trước hiển thị tìm kiếm SEO">
        <h3>Mẫu hiển thị SEO</h3>
        <small className="ed-cms-snippet-url">{previewUrl}</small>
        <strong className="ed-cms-snippet-title">{seoTitle || '(Chưa có tiêu đề SEO)'}</strong>
        <span className="ed-cms-snippet-desc">{seoDesc || '(Chưa có mô tả SEO)'}</span>
      </div>

      <div className="ed-cms-actions">
        <button type="button" onClick={onClose}>Đóng xem trước</button>
      </div>
    </div>
  </Modal>;
}
