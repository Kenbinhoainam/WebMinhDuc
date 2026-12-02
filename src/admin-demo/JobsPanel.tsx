import {useEffect, useId, useRef, useState, useSyncExternalStore} from 'react';
import {useSearchParams} from 'react-router-dom';
import {
  getCmsServerSnapshot, getCmsSnapshot, publishCms, saveCmsDraft, subscribeCms,
  type CmsEntity, type CmsError, type CmsTranslation, type EducationContent, type JobContent,
  type Translations,
} from '../cms-demo-store';
import {GuardedLink, useEditorGuard} from './EditorGuard';
import {VietnameseReference} from './TranslationPanel';
import {adminUrl} from './Overview';
import './jobs-leads.css';

type EditableContent = JobContent | EducationContent;
type Tab = 'jobs' | 'education';
type TranslationLocale = keyof Translations;
type FieldProps = (name: string) => {name: string; 'aria-invalid'?: true; 'aria-describedby'?: string};

const workflowLabels = {published: 'Đã xuất bản mẫu', draft: 'Bản nháp', review: 'Chờ kiểm tra'};
const jobStatuses = {active: 'Đang tuyển', closed: 'Đã đóng'};
const programStatuses = {open: 'Đang mở đăng ký', closed: 'Tạm đóng đăng ký'};
const jobSections = [
  ['tasks', 'Công việc'],
  ['requirements', 'Yêu cầu'],
  ['benefits', 'Quyền lợi'],
] as const;
const languages = [
  {locale: 'en', name: 'Tiếng Anh', job: ['Duties', 'Requirements', 'Benefits'], program: 'Program details'},
  {locale: 'zh-Hans', name: 'Tiếng Trung giản thể', job: ['工作内容', '职位要求', '福利待遇'], program: '课程详情'},
  {locale: 'ko', name: 'Tiếng Hàn', job: ['업무', '지원 요건', '복리후생'], program: '과정 상세 안내'},
  {locale: 'ja', name: 'Tiếng Nhật', job: ['仕事内容', '応募資格', '待遇・福利厚生'], program: 'プログラム詳細'},
] as const;

function isEditable(content: CmsEntity['draftVersion']): content is EditableContent {
  return content.kind === 'job' || content.kind === 'education';
}

function intakeLabel(content: EditableContent) {
  return content.kind === 'job' ? jobStatuses[content.status] : programStatuses[content.status];
}

function queueLabel(job: JobContent) {
  return job.internal ? 'Tuyển nội bộ · F04' : 'Tuyển lao động · F03';
}

function TextField({label, value, onChange, field, multiline = false, required = false}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  field: ReturnType<FieldProps>;
  multiline?: boolean;
  required?: boolean;
}) {
  return <label>{label}{multiline
    ? <textarea {...field} rows={3} value={value} required={required} readOnly={!onChange} onChange={event => onChange?.(event.target.value)}/>
    : <input {...field} value={value} required={required} readOnly={!onChange} onChange={event => onChange?.(event.target.value)}/>}
  </label>;
}

function ChoiceField<Value extends string>({label, value, choices, onChange, field}: {
  label: string;
  value: string;
  choices: Record<Value, string>;
  onChange: (value: Value) => void;
  field: ReturnType<FieldProps>;
}) {
  return <label>{label}<select {...field} value={value}
    onChange={event => onChange(event.target.value as Value)}>
    {Object.entries(choices).map(([choice, text]) => <option key={choice} value={choice}>{String(text)}</option>)}
  </select></label>;
}

function JobFields({content, change, field}: {
  content: JobContent;
  change: (patch: Partial<JobContent>) => void;
  field: FieldProps;
}) {
  return <>
    <fieldset>
      <legend>Thông tin việc làm</legend>
      <div className="f-cms-field-grid">
        <TextField label="Mã việc làm" value={content.id} field={field('id')}/>
        <TextField label="Đường dẫn (slug)" value={content.slug} field={field('slug')}/>
        <TextField label="Nhóm hồ sơ" value={queueLabel(content)} field={field('internal')}/>
        <ChoiceField label="Trạng thái tuyển dụng" value={content.status} choices={jobStatuses}
          field={field('status')} onChange={status => change({status})}/>
        <TextField label="Tiêu đề vị trí" value={content.title} field={field('title')} required
          onChange={title => change({title})}/>
        <TextField label="Khu công nghiệp" value={content.industrialPark ?? ''} field={field('industrialPark')}
          onChange={industrialPark => change({industrialPark})}/>
        <TextField label="Địa điểm" value={content.location} field={field('location')} required
          onChange={location => change({location})}/>
        <TextField label="Mức lương minh họa" value={content.salary} field={field('salary')}
          onChange={salary => change({salary})}/>
        <ChoiceField label="Hình thức tuyển" value={content.employmentType ?? ''}
          choices={{'': 'Chưa chọn', 'Chính thức': 'Chính thức', 'Thời vụ': 'Thời vụ'}}
          field={field('employmentType')} onChange={value => change({employmentType: value || undefined})}/>
        <ChoiceField label="Tay nghề" value={content.skillLevel ?? ''}
          choices={{'': 'Chưa chọn', 'Phổ thông': 'Phổ thông', 'Tay nghề': 'Tay nghề'}}
          field={field('skillLevel')} onChange={value => change({skillLevel: value || undefined})}/>
        <ChoiceField label="Ca làm việc" value={content.shift ?? ''}
          choices={{'': 'Chưa chọn', 'Ngày': 'Ngày', 'Đêm': 'Đêm'}}
          field={field('shift')} onChange={value => change({shift: value || undefined})}/>
        <ChoiceField label="Lịch làm việc" value={content.schedule ?? ''}
          choices={{'': 'Chưa chọn', 'Xoay ca': 'Xoay ca', 'Cố định': 'Cố định'}}
          field={field('schedule')} onChange={value => change({schedule: value || undefined})}/>
      </div>
    </fieldset>
    <fieldset>
      <legend>Nội dung tiếng Việt</legend>
      <TextField label="Mô tả ngắn" value={content.intro} field={field('intro')} multiline required
        onChange={intro => change({intro})}/>
      {jobSections.map(([name, label]) => <TextField key={name} label={label} value={content[name].join('\n')}
        field={field(name)} multiline onChange={value => change({[name]: value.split('\n')})}/>)}
    </fieldset>
  </>;
}

function EducationFields({content, change, field}: {
  content: EducationContent;
  change: (patch: Partial<EducationContent>) => void;
  field: FieldProps;
}) {
  return <>
    <fieldset>
      <legend>Thông tin chương trình tiếng Việt</legend>
      <div className="f-cms-field-grid">
        <TextField label="Đường dẫn (slug)" value={content.slug} field={field('slug')}/>
        <ChoiceField label="Trạng thái tuyển sinh" value={content.status} choices={programStatuses}
          field={field('status')} onChange={status => change({status})}/>
        <TextField label="Tên chương trình" value={content.title} field={field('title')} required
          onChange={title => change({title})}/>
        <ChoiceField label="Hình thức đào tạo" value={content.mode}
          choices={{'Từ xa': 'Từ xa', 'Chính quy': 'Chính quy'}} field={field('mode')} onChange={mode => change({mode})}/>
      </div>
      <TextField label="Mô tả ngắn" value={content.description} field={field('description')} multiline required
        onChange={description => change({description})}/>
      <TextField label="Nội dung chi tiết" value={content.detail} field={field('detail')} multiline required
        onChange={detail => change({detail})}/>
    </fieldset>
    <fieldset>
      <legend>SEO cơ bản</legend>
      <TextField label="Tiêu đề SEO" value={content.seo.title} field={field('seo.title')}
        onChange={title => change({seo: {...content.seo, title}})}/>
      <TextField label="Mô tả SEO" value={content.seo.description} field={field('seo.description')} multiline
        onChange={description => change({seo: {...content.seo, description}})}/>
    </fieldset>
  </>;
}

const translationLabels = {missing: 'Chưa có bản dịch', draft: 'Bản nháp', approved: 'Đã duyệt'};

function TranslationFields({content, published, change, field}: {
  content: EditableContent;
  published: EditableContent | null;
  change: (locale: TranslationLocale, translation: CmsTranslation) => void;
  field: FieldProps;
}) {
  return <fieldset>
    <legend>Bản dịch (5 ngôn ngữ)</legend>
    <VietnameseReference title={content.title}
      excerpt={content.kind === 'job' ? content.intro : content.description}
      sections={content.kind === 'job'
        ? jobSections.map(([key, heading]) => ({heading, paragraphs: content[key]}))
        : [{heading: 'Nội dung chi tiết', paragraphs: [content.detail]}]}/>
    {languages.map(language => {
      const {locale} = language;
      const current = content.translations[locale];
      const headings = content.kind === 'job' ? language.job : [language.program];
      const sections = headings.map((heading, index) => current?.sections[index] ?? {heading, paragraphs: []});
      const translation: CmsTranslation = {...(current ?? {title: '', excerpt: '', status: 'missing'}), sections};
      const prefix = 'translations.' + locale + '.';
      function update(patch: Partial<CmsTranslation>) {
        change(locale, {...translation, status: translation.status === 'missing' ? 'draft' : translation.status, ...patch});
      }
      return <details className="f-cms-language" key={locale}>
        <summary>{language.name} · Nháp: {translationLabels[translation.status]} · Website: {
          !published ? 'Chưa xuất bản' : published.translations[locale]?.status === 'approved'
            ? 'Bản dịch đã duyệt' : 'Dùng tiếng Việt'}</summary>
        <div>
          <ChoiceField label="Trạng thái bản dịch" value={translation.status} choices={translationLabels}
            field={field(prefix + 'status')} onChange={status => update({status})}/>
          <TextField label="Tiêu đề" value={translation.title} field={field(prefix + 'title')}
            required={translation.status === 'approved'} onChange={title => update({title})}/>
          <TextField label="Tóm tắt" value={translation.excerpt} field={field(prefix + 'excerpt')} multiline
            required={translation.status === 'approved'} onChange={excerpt => update({excerpt})}/>
          {sections.map((section, index) => <TextField key={section.heading}
            label={content.kind === 'job' ? jobSections[index][1] : 'Nội dung chi tiết'}
            value={section.paragraphs.join('\n')} field={field(prefix + 'sections.' + index)} multiline
            onChange={value => update({sections: sections.map((item, sectionIndex) =>
              index === sectionIndex ? {...item, paragraphs: value.split('\n')} : item)})}/>)}
        </div>
      </details>;
    })}
  </fieldset>;
}

function storeContent(content: EditableContent): EditableContent {
  const withoutBlankLines = (lines: string[]) => lines.filter(line => line.trim());
  const translations: Translations = {};
  for (const {locale} of languages) {
    const translation = content.translations[locale];
    if (translation) translations[locale] = {...translation, sections: translation.sections.map(section => ({
      ...section, paragraphs: withoutBlankLines(section.paragraphs),
    }))};
  }
  return content.kind === 'job' ? {...content, translations, tasks: withoutBlankLines(content.tasks),
    requirements: withoutBlankLines(content.requirements), benefits: withoutBlankLines(content.benefits)}
    : {...content, translations};
}

function ContentEditor({entity, initial, tab}: {entity: CmsEntity; initial: EditableContent; tab: Tab}) {
  const [content, setContent] = useState(initial);
  const [baseline, setBaseline] = useState(initial);
  const [error, setError] = useState<(CmsError & {control: string}) | null>(null);
  const [notice, setNotice] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorFocus = useRef('');
  const errorId = useId();
  useEffect(() => { heading.current?.focus(); }, []);
  const dirty = JSON.stringify(content) !== JSON.stringify(baseline);

  function change(next: EditableContent) {
    setContent(next);
    setError(null);
    setNotice('');
  }

  function focusError() {
    const input = form.current?.elements.namedItem(errorFocus.current);
    if (input instanceof HTMLElement) {
      input.closest('details')?.setAttribute('open', '');
      input.focus();
    } else form.current?.querySelector<HTMLElement>('[role="alert"]')?.focus();
  }

  function persist(publish = false) {
    const next = storeContent(content);
    const result = publish ? publishCms(entity.id, next) : saveCmsDraft(entity.id, next);
    if (!result.ok) {
      const language = languages.find(({locale}) => result.field === 'translations.' + locale);
      const control = language
        ? result.field + (content.translations[language.locale]?.title.trim() ? '.excerpt' : '.title')
        : result.field;
      errorFocus.current = control;
      setError({...result, control, message: language ? language.name + ' · ' + result.message : result.message});
      setNotice('');
      return false;
    }
    setContent(next);
    setBaseline(next);
    setError(null);
    setNotice(publish ? 'Đã xuất bản mẫu · ' + result.value.publishedVersion?.revisionId : 'Đã lưu bản nháp');
    return true;
  }

  useEditorGuard({dirty, saveDraft: persist, discard: () => change(baseline), focusError});

  const field: FieldProps = name => error?.control === name
    ? {name, 'aria-invalid': true, 'aria-describedby': errorId} : {name};
  const published = entity.publishedVersion && isEditable(entity.publishedVersion) ? entity.publishedVersion : null;
  const queue = content.kind === 'job' ? (content.internal ? 'F04' : 'F03') : 'F06';
  return <article className="admin-card admin-editor">
    <GuardedLink to={adminUrl('jobs', {tab})}>Quay lại danh sách</GuardedLink>
    <h2 ref={heading} tabIndex={-1}>{content.kind === 'job' ? 'Chỉnh sửa việc làm' : 'Chỉnh sửa chương trình'}</h2>
    <div className="f-cms-intake">
      <div><small>Bản đang chỉnh</small><strong>{workflowLabels[entity.status]}</strong>
        <span>Sau khi xuất bản · {intakeLabel(content)} ({queue})</span></div>
      <div><small>Website đang tiếp nhận</small><strong>{published ? intakeLabel(published) : 'Chưa xuất bản'}</strong>
        <span>{published?.revisionId ?? 'Chưa có phiên bản'} · {queue}</span></div>
    </div>
    {content.kind === 'education' && <p>F05 tiếp tục tiếp nhận nhu cầu tư vấn.</p>}
    <form ref={form} noValidate onSubmit={event => {
      event.preventDefault();
      if (!persist()) requestAnimationFrame(focusError);
    }}>
      <div className="admin-editor-actions">
        <button type="submit">Lưu bản nháp</button>
        <button type="button" className="btn" onClick={() => { if (!persist(true)) requestAnimationFrame(focusError); }}>
          Xuất bản mẫu
        </button>
        <span role="status">{dirty ? 'Có thay đổi chưa lưu' : notice}</span>
      </div>
      {content.kind === 'job'
        ? <JobFields content={content} field={field} change={patch => change({...content, ...patch})}/>
        : <EducationFields content={content} field={field} change={patch => change({...content, ...patch})}/>}
      <TranslationFields content={content} published={published} field={field}
        change={(locale, translation) => change({...content, translations: {...content.translations, [locale]: translation}})}/>
      {error && <p id={errorId} role="alert" tabIndex={-1}>{error.message}</p>}
    </form>
  </article>;
}

export function JobsPanel() {
  const [params] = useSearchParams();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const tab: Tab = params.get('tab') === 'education' ? 'education' : 'jobs';
  const kind = tab === 'education' ? 'education' : 'job';
  const edit = params.get('edit');
  const rows = Object.values(cms.entities).filter(entity => entity.draftVersion.kind === kind);
  const selected = rows.find(entity => entity.id === edit);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const previous = useRef({tab, edit});
  useEffect(() => {
    if (previous.current.tab !== tab || previous.current.edit !== edit) listHeading.current?.focus();
    previous.current = {tab, edit};
  }, [tab, edit]);
  return <div className="cms-jobs">
    <nav className="admin-tabs" aria-label="Nhóm việc làm và tuyển sinh">
      <GuardedLink aria-current={tab === 'jobs' ? 'page' : undefined}
        to={adminUrl('jobs', {tab: 'jobs'})}>Việc làm</GuardedLink>
      <GuardedLink aria-current={tab === 'education' ? 'page' : undefined}
        to={adminUrl('jobs', {tab: 'education'})}>Tuyển sinh</GuardedLink>
    </nav>
    {selected && isEditable(selected.draftVersion)
      ? <ContentEditor key={selected.id} entity={selected} initial={selected.draftVersion} tab={tab}/>
      : <section className="admin-card">
        <h2 ref={listHeading} tabIndex={-1}>{tab === 'jobs' ? 'Tin việc làm' : 'Chương trình tuyển sinh'}</h2>
        {edit && <p role="status">Không tìm thấy nội dung trong nhóm này.</p>}
        <ul className="admin-worklist">
          {rows.map(({id, draftVersion, publishedVersion, status}) => isEditable(draftVersion) &&
            <li key={id}>
              <GuardedLink to={adminUrl('jobs', {tab, edit: id})}>
                <strong>{draftVersion.title}</strong>
                <small>{id}{draftVersion.kind === 'job' && <> · {queueLabel(draftVersion)}</>} · Biên tập: {workflowLabels[status]}</small>
                <span className="f-cms-edit">Chỉnh sửa</span>
                {publishedVersion && isEditable(publishedVersion) &&
                  <small>Website: {intakeLabel(publishedVersion)} · {publishedVersion.revisionId}</small>}
              </GuardedLink>
            </li>)}
        </ul>
      </section>}
  </div>;
}
