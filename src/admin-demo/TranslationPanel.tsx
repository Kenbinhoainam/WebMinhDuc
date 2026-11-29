import {useId, useState} from 'react';
import {Globe} from 'lucide-react';
import type {ArticleSection} from '../editorial-data';
import type {CmsLocale, CmsTranslation, PublishedVersion, Translations} from '../cms-demo-types';

export type TargetLocale = Exclude<CmsLocale, 'vi'>;

export const CMS_LOCALES: readonly {code: CmsLocale; short: string; label: string}[] = [
  {code: 'vi', short: 'VI', label: 'Tiếng Việt (Bản gốc)'},
  {code: 'en', short: 'EN', label: 'Tiếng Anh'},
  {code: 'zh-Hans', short: 'ZH', label: 'Tiếng Trung (Giản thể)'},
  {code: 'ko', short: 'KO', label: 'Tiếng Hàn'},
  {code: 'ja', short: 'JA', label: 'Tiếng Nhật'},
];

const statusMeta: Record<CmsTranslation['status'], {label: string; className: string}> = {
  missing: {label: 'Chưa có bản dịch', className: 'ed-cms-badge ed-cms-badge--draft'},
  draft: {label: 'Bản nháp', className: 'ed-cms-badge ed-cms-badge--review'},
  approved: {label: 'Đã duyệt', className: 'ed-cms-badge ed-cms-badge--published'},
};

function emptySections(sourceSections: ArticleSection[]): ArticleSection[] {
  return sourceSections.length
    ? sourceSections.map(() => ({heading: '', paragraphs: ['']}))
    : [{heading: '', paragraphs: ['']}];
}

function hasAnyText(t: CmsTranslation): boolean {
  return Boolean(
    t.title.trim()
    || t.excerpt.trim()
    || t.sections.some(section => section.heading.trim() || section.paragraphs.some(p => p.trim())),
  );
}

export function TranslationPanel({
  sourceTitle,
  sourceExcerpt,
  sourceSections,
  translations,
  publishedTranslations,
  errorField,
  errorMessage,
  onChange,
}: {
  sourceTitle: string;
  sourceExcerpt: string;
  sourceSections: ArticleSection[];
  translations: Translations;
  publishedTranslations?: Translations;
  errorField?: string;
  errorMessage?: string;
  onChange: (next: Translations) => void;
}) {
  const [active, setActive] = useState<CmsLocale>('en');
  const errorId = useId();

  const current: CmsTranslation = active === 'vi'
    ? {title: sourceTitle, excerpt: sourceExcerpt, sections: sourceSections, status: 'approved'}
    : translations[active] ?? {title: '', excerpt: '', sections: emptySections(sourceSections), status: 'missing'};

  const publishedEntry = active !== 'vi' ? publishedTranslations?.[active] : undefined;
  const isErrorHere = active !== 'vi' && errorField === 'translations.' + active;

  function patchLocale(locale: TargetLocale, next: CmsTranslation) {
    const normalized: CmsTranslation = {
      ...next,
      status: next.status === 'approved'
        ? 'approved'
        : hasAnyText(next) ? 'draft' : 'missing',
    };
    onChange({...translations, [locale]: normalized});
  }

  function updateSection(locale: TargetLocale, index: number, patch: Partial<ArticleSection>) {
    const base = current.sections.length ? [...current.sections] : emptySections(sourceSections);
    while (base.length <= index) base.push({heading: '', paragraphs: ['']});
    base[index] = {...base[index], ...patch};
    patchLocale(locale, {...current, sections: base});
  }

  return <section className="ed-cms-panel" aria-label="Quản lý bản dịch 5 ngôn ngữ">
    <div className="admin-card-head">
      <h3><Globe size={17} aria-hidden="true"/> Ngôn ngữ (5)</h3>
    </div>
    <p className="ed-cms-hint">
      Tiếng Việt là bản gốc bắt buộc. Không có dịch AI tự động. Mọi thay đổi bản dịch hoặc tích duyệt chỉ lưu vào bản nháp và chỉ áp dụng lên website sau khi bấm <strong>Xuất bản mẫu</strong>.
    </p>

    <div className="ed-cms-locale-tabs" role="group" aria-label="Chọn ngôn ngữ biên tập bản dịch">
      {CMS_LOCALES.map(({code, short, label}) => {
        const st: CmsTranslation['status'] = code === 'vi' ? 'approved' : (translations[code]?.status ?? 'missing');
        return <button key={code} type="button" aria-pressed={active === code}
          aria-label={`${label} — ${code === 'vi' ? 'Bản gốc' : statusMeta[st].label}`}
          onClick={() => setActive(code)}>
          {short}
        </button>;
      })}
    </div>

    {active === 'vi' ? <div className="ed-cms-section-card">
      <div className="ed-cms-list-meta">
        <strong>Tiếng Việt (Bản gốc)</strong>
        <span className="ed-cms-badge ed-cms-badge--published">Nguồn gốc bắt buộc</span>
      </div>
      <p className="ed-cms-hint">Tiêu đề: {sourceTitle || '(Chưa nhập)'}</p>
      <p className="ed-cms-hint">Tóm tắt: {sourceExcerpt || '(Chưa nhập)'}</p>
      <p className="ed-cms-hint">Chỉnh sửa trực tiếp nội dung tiếng Việt ở phần biểu mẫu chính.</p>
    </div> : <div className="ed-cms-editor-main" data-translation-locale={active}>
      <div className="ed-cms-list-meta">
        <strong>{CMS_LOCALES.find(l => l.code === active)?.label}</strong>
        <span className={statusMeta[current.status].className}>{statusMeta[current.status].label}</span>
        {publishedEntry && <span className="ed-cms-badge ed-cms-badge--info">
          Đang xuất bản: {statusMeta[publishedEntry.status].label}
        </span>}
      </div>

      <div className="ed-cms-field">
        <label>
          Tiêu đề ({active})
          <input name={`translations.${active}`} value={current.title}
            placeholder={sourceTitle ? `Bản gốc VI: ${sourceTitle}` : 'Nhập tiêu đề đã dịch'}
            aria-invalid={isErrorHere} aria-describedby={isErrorHere ? errorId : undefined}
            onChange={event => patchLocale(active, {...current, title: event.target.value})}/>
        </label>
      </div>

      <div className="ed-cms-field">
        <label>
          Tóm tắt ({active})
          <textarea rows={3} value={current.excerpt}
            placeholder={sourceExcerpt ? `Bản gốc VI: ${sourceExcerpt}` : 'Nhập tóm tắt đã dịch'}
            aria-invalid={isErrorHere} aria-describedby={isErrorHere ? errorId : undefined}
            onChange={event => patchLocale(active, {...current, excerpt: event.target.value})}/>
        </label>
      </div>

      {sourceSections.map((srcSection, index) => {
        const translated = current.sections[index] ?? {heading: '', paragraphs: ['']};
        return <div key={index} className="ed-cms-section-card">
          <div className="ed-cms-field">
            <label>
              Tiêu đề mục {index + 1} ({active})
              <input value={translated.heading}
                placeholder={srcSection.heading ? `VI: ${srcSection.heading}` : `Tiêu đề mục ${index + 1}`}
                onChange={event => updateSection(active, index, {heading: event.target.value})}/>
            </label>
          </div>
          <div className="ed-cms-field">
            <label>
              Nội dung mục {index + 1} ({active})
              <textarea rows={3} value={translated.paragraphs.join('\n\n')}
                placeholder={srcSection.paragraphs[0] ? `VI: ${srcSection.paragraphs[0]}` : 'Nhập đoạn văn đã dịch'}
                onChange={event => updateSection(active, index, {
                  paragraphs: event.target.value.split(/\n{2,}/),
                })}/>
            </label>
          </div>
        </div>;
      })}

      <label className="ed-cms-checkbox">
        <input type="checkbox" checked={current.status === 'approved'}
          onChange={event => patchLocale(active, {
            ...current,
            status: event.target.checked ? 'approved' : (hasAnyText(current) ? 'draft' : 'missing'),
          })}/>
        <span>Đánh dấu bản dịch này đã được kiểm duyệt</span>
      </label>

      {isErrorHere && errorMessage && <p id={errorId} className="ed-cms-error" role="alert">{errorMessage}</p>}
    </div>}
  </section>;
}

export function translationSummary(version: PublishedVersion | {translations: Translations}) {
  const approved = (['en', 'zh-Hans', 'ko', 'ja'] as const).filter(code => version.translations[code]?.status === 'approved').length;
  return `${approved + 1}/5 ngôn ngữ đã duyệt`;
}
