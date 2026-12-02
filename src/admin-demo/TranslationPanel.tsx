import {useEffect, useId, useState} from 'react';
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

export function focusEditorError(form: HTMLFormElement | null, field: string) {
  if (!form) return;
  const locale = CMS_LOCALES.find(item => field === 'translations.' + item.code);
  const focusField = () => {
    const input = locale
      ? form.querySelector<HTMLElement>('[data-translation-locale="' + locale.code + '"] [aria-invalid="true"]')
      : form.elements.namedItem(field) ?? form.elements.namedItem(field.split('.')[0]);
    if (input instanceof HTMLElement) {
      input.closest('details')?.setAttribute('open', '');
      input.focus();
    } else form.querySelector<HTMLElement>('[role="alert"]')?.focus();
  };
  if (locale) {
    const trigger = form.querySelector<HTMLButtonElement>('[data-edit-locale="' + locale.code + '"]');
    if (trigger?.getAttribute('aria-pressed') === 'false') trigger.click();
    requestAnimationFrame(focusField);
  } else focusField();
}

export function VietnameseReference({title, excerpt, sections}: {
  title: string; excerpt: string; sections: ArticleSection[];
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const wide = window.matchMedia?.('(min-width: 1024px)');
    if (!wide) return;
    const sync = () => setOpen(wide.matches);
    sync();
    wide.addEventListener?.('change', sync);
    return () => wide.removeEventListener?.('change', sync);
  }, []);
  return <details className="ed-cms-reference" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Tham chiếu tiếng Việt</summary>
    <div lang="vi">
      <strong>{title || 'Chưa có tiêu đề'}</strong><p>{excerpt || 'Chưa có tóm tắt'}</p>
      {sections.map((section, index) => <div key={index}>
        {section.heading && <strong>{section.heading}</strong>}
        {section.paragraphs.filter(Boolean).map((line, row) => <p key={row}>{line}</p>)}
        {!!section.bullets?.length && <ul>{section.bullets.map((line, row) => <li key={row}>{line}</li>)}</ul>}
      </div>)}
    </div>
  </details>;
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

  const invalidTitle = !current.title.trim();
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

    <div className="ed-cms-locale-tabs ed-cms-translation-status" role="group" aria-label="Chọn ngôn ngữ biên tập bản dịch">
      {CMS_LOCALES.map(({code, short, label}) => {
        const st: CmsTranslation['status'] = code === 'vi' ? 'approved' : (translations[code]?.status ?? 'missing');
        const liveLabel = !publishedTranslations ? 'Chưa xuất bản'
          : code === 'vi' ? 'Bản gốc VI'
          : publishedTranslations[code]?.status === 'approved' ? 'Bản dịch đã duyệt' : 'Dùng tiếng Việt';
        return <button key={code} type="button" data-edit-locale={code} aria-pressed={active === code}
          aria-label={`${label} · Bản đang chỉnh: ${code === 'vi' ? 'Bản gốc' : statusMeta[st].label}. Website: ${liveLabel}`}
          onClick={() => setActive(code)}>
          <strong>{short}</strong>
          <span>Nháp · {code === 'vi' ? 'Bản gốc' : statusMeta[st].label}</span>
          <span>Website · {liveLabel}</span>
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
      </div>

      <VietnameseReference title={sourceTitle} excerpt={sourceExcerpt} sections={sourceSections}/>
      <div className="ed-cms-field">
        <label>
          Tiêu đề ({active})
          <input name={`translations.${active}`} value={current.title}
            placeholder={sourceTitle ? `Bản gốc VI: ${sourceTitle}` : 'Nhập tiêu đề đã dịch'}
            aria-invalid={isErrorHere && invalidTitle} aria-describedby={isErrorHere && invalidTitle ? errorId : undefined}
            onChange={event => patchLocale(active, {...current, title: event.target.value})}/>
        </label>
      </div>

      <div className="ed-cms-field">
        <label>
          Tóm tắt ({active})
          <textarea rows={3} value={current.excerpt}
            placeholder={sourceExcerpt ? `Bản gốc VI: ${sourceExcerpt}` : 'Nhập tóm tắt đã dịch'}
            aria-invalid={isErrorHere && !invalidTitle} aria-describedby={isErrorHere && !invalidTitle ? errorId : undefined}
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

      {isErrorHere && errorMessage && <p id={errorId} className="ed-cms-error" role="alert" tabIndex={-1}>{CMS_LOCALES.find(item => item.code === active)?.label} · {errorMessage}</p>}
    </div>}
  </section>;
}

export function translationSummary(version: PublishedVersion | {translations: Translations}) {
  const approved = (['en', 'zh-Hans', 'ko', 'ja'] as const).filter(code => version.translations[code]?.status === 'approved').length;
  return `${approved + 1}/5 ngôn ngữ đã duyệt`;
}
