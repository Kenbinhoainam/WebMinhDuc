import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PageMasthead } from './PageMasthead';
import { learningSpace, learningAlt } from './pages/info/data';
import { responsiveImage } from './media';
import { RevealFrame } from './motion';
import {AttachmentPicker} from './AttachmentPicker';
import './education.css';
import { createDemoSubmission } from './demo-submissions';
import { validateDemoFiles,validDemoPhone,validOptionalEmail, type FileSummary } from './sharedformvalidation';
import {
  canSubmitForm, getCmsServerSnapshot, getCmsSnapshot, selectContentLocale, subscribeCms,
  type CmsLocale, type PublishedVersion,
} from './cms-demo-store';
import type { BridgeAdmissionSummary } from './cms-demo-bridge';
import { DemoPreviewBanner, useClientDemoBridge } from './DemoPreviewBanner';
import { LocaleProvider, useLocale, useTranslation, type Translation } from './i18n';
import { translate } from './i18n-runtime/catalog';
export { educationPrograms } from './education-data';

const closedLabel: Translation = {
  vi: 'Tạm đóng đăng ký',
  en: 'Registration temporarily closed',
  zh: '暂时停止报名',
  ko: '등록 일시 중단',
  ja: '募集一時停止',
};
const closedError: Translation = {
  vi: 'Chương trình đã tạm đóng đăng ký. Vui lòng chọn chương trình khác.',
  en: 'Registration for this program is temporarily closed. Please choose another program.',
  zh: '该课程暂时停止报名，请选择其他课程。',
  ko: '이 과정은 현재 등록이 중단되었습니다. 다른 과정을 선택해 주세요.',
  ja: 'このプログラムは現在、募集を一時停止しています。別のプログラムを選択してください。',
};
const fallbackLabel: Translation = {
  vi: 'Đang hiển thị bản gốc tiếng Việt vì bản dịch chưa có hoặc chưa được duyệt.',
  en: 'Showing the Vietnamese original because a translation is unavailable or unapproved.',
  zh: '译文尚未提供或审核，当前显示越南语原文。',
  ko: '번역이 없거나 승인되지 않아 베트남어 원문을 표시합니다.',
  ja: '翻訳が未提供または未承認のため、ベトナム語の原文を表示しています。',
};

const detailFallbackLabel: Translation = {
  vi: 'Phần mô tả chi tiết đang hiển thị bằng tiếng Việt.',
  en: 'The detailed description is shown in Vietnamese.',
  zh: '详细说明以越南语显示。',
  ko: '상세 설명은 베트남어로 표시됩니다.',
  ja: '詳細説明はベトナム語で表示しています。',
};

type PublishedProgram = Extract<PublishedVersion, {kind: 'education'}>;
type PublicProgram = PublishedProgram & {
  lang?: CmsLocale;
  fallback: boolean;
  body: {paragraphs: string[]; lang?: CmsLocale};
};

function mapBridgeAdmissionToProgram(adm: BridgeAdmissionSummary): PublicProgram {
  const mode: 'Từ xa' | 'Chính quy' = /từ xa|trực tuyến|online/i.test(adm.title) ? 'Từ xa' : 'Chính quy';
  const slug = adm.code.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  const detailText = `${adm.partnerOrUnit} · ${adm.location} · Đợt ${adm.intakeWindow} · ${adm.slots} chỉ tiêu dự kiến (dữ liệu CMS Demo).`;
  return {
    kind: 'education',
    slug,
    title: adm.title,
    mode,
    status: adm.status === 'ACTIVE' ? 'open' : 'closed',
    detail: detailText,
    description: detailText,
    seo: { title: adm.title, description: detailText },
    translations: {},
    revisionId: 'REV-BRIDGE',
    publishedSeq: 99,
    publishedAt: '2026-12-04T08:35:00+07:00',
    fallback: false,
    body: { paragraphs: [detailText], lang: 'vi' },
  };
}

function usePrograms(): { programs: PublicProgram[]; demoPreview: boolean } {
  const locale = useLocale();
  const {entities} = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const {demoPreview, bridge} = useClientDemoBridge();
  const basePrograms = Object.values(entities).flatMap(({publishedVersion: program}): PublicProgram[] => {
    if (program?.kind !== 'education') return [];
    if (program.revisionId === 'REV-SEED') {
      return [{...program, fallback: false, body: {paragraphs: [program.detail]}}];
    }
    const {title, excerpt, sections, lang, fallback} = selectContentLocale(program, locale, 'published');
    const paragraphs = sections.flatMap(section => section.paragraphs).filter(paragraph => paragraph.trim());
    const body = paragraphs.length ? {paragraphs, lang} : {paragraphs: [program.detail], lang: 'vi' as const};
    return [{...program, title, description: excerpt, lang, fallback, body}];
  });
  if (demoPreview && bridge?.admissions?.length) {
    const bridged = bridge.admissions.map(mapBridgeAdmissionToProgram);
    const merged = [
      ...bridged,
      ...basePrograms.filter((b) => !bridged.some((m) => m.slug === b.slug)),
    ];
    return { programs: merged, demoPreview };
  }
  return { programs: basePrograms, demoPreview };
}

function programText(text: string, lang?: CmsLocale) {
  return lang ? <LocaleProvider value="vi"><span lang={lang}>{text}</span></LocaleProvider> : text;
}

function ProgramOption({program}: {program: PublicProgram}) {
  const locale = useLocale();
  const t = useTranslation();
  const title = program.lang ? program.title : translate(program.title, locale);
  const mode = translate(program.mode, locale);
  const example = translate(' (minh họa)', locale);
  const status = program.status === 'closed' ? ` · ${t(closedLabel)}` : '';
  return <LocaleProvider value="vi">
    <option value={program.slug} lang={program.lang}>{title} · {mode}{example}{status}</option>
  </LocaleProvider>;
}

const programPhotos: Record<string, {src: string; width: number; height: number}> = {
  'tu-xa-quan-tri': {src: '/WebMinhDuc/assets/editorial/business-team.webp', width: 960, height: 780},
  'tu-xa-ke-toan': {src: '/WebMinhDuc/assets/minhduc-working-60s.webp', width: 1280, height: 720},
  'chinh-quy-cong-nghe': {src: learningSpace, width: 1600, height: 900},
};

function ProgramDirectory({programs, demoPreview}: {programs: PublicProgram[]; demoPreview?: boolean}) {
  const t = useTranslation();
  return <section id="programs" tabIndex={-1} className="section container education-directory">
    <header className="education-directory-head">
      <div className="education-directory-copy">
        <p className="pub-eyebrow">CHƯƠNG TRÌNH ĐÀO TẠO</p>
        <h2>Chương trình theo hình thức học</h2>
        <p>Các chương trình dưới đây là dữ liệu giả định để trải nghiệm giao diện, chưa đại diện cho trường hoặc đợt tuyển sinh có thật. Điều kiện, học phí và văn bằng cần được xác nhận trước khi đăng ký.</p>
        <nav className="education-mode-links" aria-label="Chương trình theo hình thức học">
          <a className="education-link" href="#distance-learning">Từ xa</a>
          <a className="education-link" href="#full-time-learning">Chính quy</a>
        </nav>
      </div>
      <div className="education-directory-photo">
        <img
          src="/WebMinhDuc/assets/minhduc-v6/hero-arch-1024.webp"
          srcSet="/WebMinhDuc/assets/minhduc-v6/hero-arch-640.webp 640w, /WebMinhDuc/assets/minhduc-v6/hero-arch-1024.webp 1024w"
          sizes="(max-width: 767px) calc(100vw - 40px), 460px"
          width={1024}
          height={572}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>
    </header>
    <div className="education-program-groups">{(['Từ xa', 'Chính quy'] as const).map(mode =>
      <section key={mode} id={mode === 'Từ xa' ? 'distance-learning' : 'full-time-learning'} tabIndex={-1}><h3>{mode}</h3><ul>{programs.filter(program => program.mode === mode).map(program => {
        const photo = programPhotos[program.slug] ?? {src: learningSpace, width: 1600, height: 900};
        const responsive = responsiveImage(photo.src, '(max-width: 767px) calc(100vw - 40px), 440px');
        return <li key={program.slug}><Link to={`/education/${program.slug}${demoPreview ? '?demoPreview=1' : ''}`}>
          <div className="education-program-media">
            <img
              src={responsive?.src ?? photo.src}
              srcSet={responsive?.srcSet}
              sizes={responsive?.sizes}
              width={responsive?.width ?? photo.width}
              height={responsive?.height ?? photo.height}
              alt=""
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="education-program-body">
            <strong>{programText(program.title, program.lang)}</strong>
            <span>{programText(program.description, program.lang)}
              {program.status === 'closed' && <> · {t(closedLabel)}</>}
              {program.fallback && <> · {t(fallbackLabel)}</>}
            </span>
            <ArrowUpRight size={22} strokeWidth={1.6} aria-hidden="true"/>
          </div>
        </Link></li>;
      })}</ul></section>)}
    </div>
  </section>;
}
type EducationMode = 'F05' | 'F06';
type EducationDraft = {fields: Record<string, string>; files: FileSummary[]};

function EducationForm({program, programs}: {program?: string; programs: PublicProgram[]}) {
  const location = useLocation();
  const navigate = useNavigate();
  const type = new URLSearchParams(location.search).get('form') === 'F06' ? 'F06' : 'F05';
  const queryMode = (next: EducationMode) => {
    if (next === type) return;
    const query = new URLSearchParams(location.search);
    query.set('form', next);
    navigate({pathname: location.pathname, search: query.toString(), hash:'#dang-ky'});
  };
  const drafts = useRef<Record<EducationMode, EducationDraft>>({
    F05:{fields:{program:program ?? ''}, files:[]}, F06:{fields:{program:program ?? ''}, files:[]},
  });
  return <section className="section education-form-section pub-on-dark" id="dang-ky" tabIndex={-1}><div className="container education-form-layout">
    <div>
      <p className="pub-eyebrow">ĐĂNG KÝ &amp; TƯ VẤN</p>
      <h2>Tư vấn hoặc nộp hồ sơ</h2>
      <p>Chọn tư vấn nếu bạn muốn tìm hiểu thêm, hoặc chọn hồ sơ để trải nghiệm bước đăng ký.</p>
      <div className="education-intake-visual">
        <div className="education-emblem" aria-hidden="true">
          <img
            src="/WebMinhDuc/assets/minhduc-v6/hero-arch-640.webp"
            width={640}
            height={360}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </div>
        <p className="education-note">Chỉ dùng dữ liệu giả. Thông tin được giữ tạm trong bộ nhớ trang để xem ở ADMIN, không gửi ra ngoài. Không tải giấy tờ thật.</p>
      </div>
    </div>
    <div className="education-form-card">
      <div className="education-form-tabs" role="group" aria-label="Mục đích đăng ký">
        <button type="button" aria-pressed={type === 'F05'} onClick={() => queryMode('F05')}>Tư vấn tuyển sinh</button>
        <button type="button" aria-pressed={type === 'F06'} onClick={() => queryMode('F06')}>Hồ sơ đăng ký</button>
      </div>
      <EducationFields key={type} type={type} draft={drafts.current[type]} source={location.pathname} programs={programs}/>
    </div>
  </div></section>;
}

function EducationFields({type, draft, source, programs}: {
  type: EducationMode; draft: EducationDraft; source: string; programs: PublicProgram[];
}) {
  const t = useTranslation();
  const submitted = useRef(false), attempted = useRef(false), restarting = useRef(false);
  const [receipt,setReceipt] = useState('');
  const [errors,setErrors] = useState<Record<string,string>>({});
  const [files,setFiles] = useState(draft.files);
  const formRef = useRef<HTMLFormElement>(null), receiptRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (receipt) receiptRef.current?.focus();
    else if (restarting.current) {
      formRef.current?.querySelector<HTMLInputElement>('[name=name]')?.focus();
      restarting.current = false;
    }
  },[receipt]);

  function validate(name: string, value: string) {
    if (name === 'name' && !value.trim()) return 'Vui lòng nhập họ tên.';
    if (name === 'phone' && !validDemoPhone(value)) return 'Vui lòng nhập số điện thoại Việt Nam hợp lệ.';
    if (name === 'email' && !validOptionalEmail(value)) return 'Email chưa đúng định dạng.';
    if (name === 'program' && !canSubmitForm(type, value)) return t(closedError);
    return '';
  }
  function setFieldError(name: string, message: string) {
    setErrors(previous => {
      if (message) return {...previous,[name]:message};
      const next = {...previous};
      delete next[name];
      return next;
    });
  }
  function remember(event: FormEvent<HTMLFormElement>) {
    const target = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    if (!target.name || target.name === 'document') return;
    draft.fields[target.name] = target.value;
    if (attempted.current) setFieldError(target.name,validate(target.name,target.value));
  }
  function updateFiles(next: FileSummary[]) {
    draft.files = next;
    setFiles(next);
    setFieldError('document',validateDemoFiles(next));
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted.current) return;
    attempted.current = true;
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? '');
    const fields = type === 'F06' ? ['name','phone','email','program'] : ['name','phone'];
    const next: Record<string,string> = {};
    for (const name of fields) {
      const message = validate(name,value(name));
      if (message) next[name] = message;
    }
    if (type === 'F06') {
      const message = validateDemoFiles(files);
      if (message) next.document = message;
    }
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
      return;
    }
    submitted.current = true;
    const program = value('program');
    const record = createDemoSubmission({type,name:value('name'),phone:value('phone'),source,linkId:program || undefined,
      fields:{program,email:type === 'F06' ? value('email') : '',question:type === 'F05' ? value('question') : ''}});
    draft.fields = {program};
    draft.files = [];
    setFiles([]);
    setReceipt(record.id);
  }
  function fieldError(name: string) {
    return errors[name] && <small id={'education-' + name + '-error'} className="education-error" role="alert">{errors[name]}</small>;
  }
  function invalid(name: string) {
    return {'aria-invalid':!!errors[name], 'aria-describedby':errors[name] ? 'education-' + name + '-error' : undefined};
  }
  if (receipt) return <div className="education-success" role="status">
    <h3 ref={receiptRef} tabIndex={-1}><span>Hoàn tất mô phỏng</span> {type}</h3>
    <p>Mã mô phỏng: <strong>{receipt}</strong></p>
    <p>Dữ liệu mẫu chỉ giữ trong bộ nhớ phiên trang; không gửi ra ngoài. Không dùng thông tin thật.</p>
    <Link to={`/admin-demo?type=${type}&id=${receipt}`} className="btn">Xem quản trị minh họa</Link>
    <button type="button" className="education-again" onClick={() => {
      submitted.current = false; attempted.current = false; restarting.current = true; setReceipt(''); setErrors({});
    }}>Thử lại biểu mẫu</button>
  </div>;

  return <form ref={formRef} onSubmit={submit} onInput={remember} onChange={remember} noValidate>
    <h3>{type === 'F05' ? 'Đăng ký tư vấn tuyển sinh' : 'Hồ sơ đăng ký tuyển sinh'}</h3>
    <label>Họ và tên <span aria-hidden="true">*</span><input name="name" defaultValue={draft.fields.name} required autoComplete="name" {...invalid('name')}/>{fieldError('name')}</label>
    <label>Số điện thoại <span aria-hidden="true">*</span><input name="phone" defaultValue={draft.fields.phone} required type="tel" inputMode="tel" autoComplete="tel" {...invalid('phone')}/>{fieldError('phone')}</label>
    {type === 'F06' && <label>Email (không bắt buộc)<input name="email" defaultValue={draft.fields.email} type="email" autoComplete="email" {...invalid('email')}/>{fieldError('email')}</label>}
    <label>Chương trình quan tâm <select name="program" defaultValue={draft.fields.program} {...invalid('program')}>
      <option value="">Chưa chọn</option><option value="other">Khác / Chưa rõ</option>
      {programs.map(item => <ProgramOption key={item.slug} program={item}/>)}
    </select>{fieldError('program')}</label>
    {type === 'F05' ? <label>Nội dung cần tư vấn<textarea name="question" rows={3} defaultValue={draft.fields.question}/></label> : <>
      <AttachmentPicker id="education-document" name="document" label="Tệp hồ sơ minh họa (không bắt buộc)"
        helpId="education-file-help" errorId={errors.document ? 'education-document-error' : undefined}
        files={files} onChange={updateFiles}/>
      {fieldError('document')}
    </>}
    <button className="btn" type="submit">{type === 'F05' ? 'Mô phỏng gửi tư vấn' : 'Mô phỏng gửi hồ sơ'}</button>
  </form>;
}

export function EducationPage() {
  const {programs, demoPreview} = usePrograms();
  return <div className="education-pages">
    {demoPreview && <DemoPreviewBanner cmsSection="jobs&tab=education"/>}
    <PageMasthead eyebrow="Tuyển sinh" title="Tuyển sinh cao đẳng & đại học" description="Tìm hiểu hình thức học từ xa hoặc chính quy và chọn chương trình bạn muốn trao đổi." image={learningSpace} imageAlt={learningAlt}>
      <a href="#programs" className="btn">Xem chương trình</a>
      <Link to={demoPreview ? '?demoPreview=1&form=F05#dang-ky' : '?form=F05#dang-ky'} className="education-link">Tư vấn tuyển sinh</Link>
    </PageMasthead>
    <ProgramDirectory programs={programs} demoPreview={demoPreview}/><EducationForm programs={programs}/>
  </div>;
}

export function EducationDetailPage() {
  const {slug} = useParams();
  const {programs, demoPreview} = usePrograms();
  const t = useTranslation();
  const program = programs.find(item => item.slug === slug);
  if (!program) return <PageMasthead title="Không tìm thấy chương trình" eyebrow="404"><Link className="btn" to={demoPreview ? '/education?demoPreview=1' : '/education'}>Xem tuyển sinh</Link></PageMasthead>;
  const questions = program.mode === 'Từ xa'
    ? ['Học trực tuyến vào khung giờ nào?', 'Thi trực tuyến hay tại điểm thi?']
    : ['Lịch học tại lớp được sắp xếp thế nào?', 'Điều kiện thực hành của chương trình là gì?'];
  return <div className="education-pages">
    {demoPreview && <DemoPreviewBanner cmsSection="jobs&tab=education"/>}
    <PageMasthead eyebrow={program.mode} title={programText(program.title, program.lang)}
      description={programText(program.description, program.lang)}
      image={program.mode === 'Chính quy' ? learningSpace : undefined} imageAlt={learningAlt}>
      <Link to={demoPreview ? '?demoPreview=1&form=F05#dang-ky' : '?form=F05#dang-ky'} className="btn">Tư vấn tuyển sinh</Link>
      <Link to={demoPreview ? '?demoPreview=1&form=F06#dang-ky' : '?form=F06#dang-ky'} className="education-link">Nộp hồ sơ tuyển sinh</Link>
    </PageMasthead>
    <section className="section container education-program-detail">
      <div><h2>Thông tin cần xác nhận</h2>
        {program.status === 'closed' && <p><strong>{t(closedLabel)}</strong></p>}
        {program.fallback && <p>{t(fallbackLabel)}</p>}
        {program.body.lang !== program.lang && <p>{t(detailFallbackLabel)}</p>}
        {program.body.paragraphs.map((paragraph, index) =>
          <p key={index}>{programText(paragraph, program.body.lang)}</p>)}
        <p>Đây là chương trình giả định, không gắn với trường cụ thể. Vui lòng xác nhận thông tin tuyển sinh trước khi đưa ra quyết định.</p>
        <Link to={demoPreview ? '/education?demoPreview=1#programs' : '/education#programs'} className="education-link">Xem tất cả chương trình</Link></div>
      <RevealFrame><ul>{[...questions, 'Điều kiện tuyển sinh, học phí và văn bằng do đơn vị nào xác nhận?'].map(question => <li key={question}>{question}</li>)}</ul></RevealFrame>
    </section>
    <EducationForm key={program.slug} program={program.slug} programs={programs}/>
  </div>;
}
