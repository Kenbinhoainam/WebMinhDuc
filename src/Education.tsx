import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { PageMasthead } from './PageMasthead';
import { ArchBannerBackdrop, BrandFlowWave } from './CorporateLayers';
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
  'tu-xa-ke-toan': {src: '/WebMinhDuc/assets/minhduc-working-60s.webp', width: 1280, height: 720},
  'chinh-quy-cong-nghe': {src: learningSpace, width: 1600, height: 900},
};

type CompanionTrack = {
  slug: string;
  mode: 'Từ xa' | 'Chính quy';
  title: string;
  image: string;
  alt: string;
};

const EDU_TRACK_WIDTHS = [480, 720, 1024, 1200, 1448] as const;
const EDU_RECRUIT_WIDTHS = [480, 720, 1200, 1448] as const;
const EDU_CARD_SIZES =
  '(max-width: 767px) calc(100vw - 38px), (max-width: 1023px) calc((100vw - 68px) / 2), min(298px, calc((100vw - 98px) / 4))';

const EDU_APPROVED_STEMS: Record<string, string> = {
  'tu-xa-ke-toan': 'edu-track-accounting',
  'chinh-quy-ky-thuat-dien': 'edu-track-electrical',
  'tu-xa-thuong-mai-dien-tu': 'edu-track-ecommerce',
  'tu-xa-logistics': 'edu-track-logistics',
  'chinh-quy-quan-tri-san-xuat': 'edu-track-production-ops',
};

function ApprovedTrackPicture({
  stem,
  widths,
  sizes,
  alt,
  className = 'hr2b-zoom-media',
}: {
  stem: string;
  widths: readonly number[];
  sizes: string;
  alt: string;
  className?: string;
}) {
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={widths.map(w => `/WebMinhDuc/assets/minhduc-v6/${stem}-${w}.avif ${w}w`).join(', ')}
        sizes={sizes}
      />
      <source
        type="image/webp"
        srcSet={widths.map(w => `/WebMinhDuc/assets/minhduc-v6/${stem}-${w}.webp ${w}w`).join(', ')}
        sizes={sizes}
      />
      <img
        src={`/WebMinhDuc/assets/minhduc-v6/${stem}-1200.webp`}
        sizes={sizes}
        className={className}
        width={1200}
        height={900}
        alt={alt}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}

const companionTracks: readonly CompanionTrack[] = [
  {
    slug: 'chinh-quy-tieng-anh',
    mode: 'Chính quy',
    title: 'Ngôn ngữ & Giao tiếp doanh nghiệp',
    image: '/WebMinhDuc/assets/minhduc-v16/community.webp',
    alt: 'Hoạt động trao đổi nhóm và thực hành ngoại ngữ minh họa',
  },
  {
    slug: 'chinh-quy-ky-thuat-dien',
    mode: 'Chính quy',
    title: 'Kỹ thuật điện — tự động hóa',
    image: '/WebMinhDuc/assets/minhduc-v6/edu-track-electrical-1200.webp',
    alt: 'Hình minh họa phòng thực hành kỹ thuật điện và tủ điều khiển tự động hóa',
  },
  {
    slug: 'chinh-quy-quan-tri-san-xuat',
    mode: 'Chính quy',
    title: 'Quản lý vận hành sản xuất',
    image: '/WebMinhDuc/assets/minhduc-v6/edu-track-production-ops-1200.webp',
    alt: 'Hình minh họa kỹ thuật viên vận hành và kiểm tra quy trình sản xuất công nghiệp',
  },
  {
    slug: 'tu-xa-thuong-mai-dien-tu',
    mode: 'Từ xa',
    title: 'Thương mại điện tử',
    image: '/WebMinhDuc/assets/minhduc-v6/edu-track-ecommerce-1200.webp',
    alt: 'Hình minh họa không gian làm việc thương mại điện tử và phân tích số liệu trực tuyến',
  },
  {
    slug: 'tu-xa-logistics',
    mode: 'Từ xa',
    title: 'Logistics & Quản lý chuỗi cung ứng',
    image: '/WebMinhDuc/assets/minhduc-v6/edu-track-logistics-1200.webp',
    alt: 'Hình minh họa hoạt động quản lý kho vận hiện đại và điều phối chuỗi cung ứng',
  },
];

function ProgramDirectory({
  programs,
  demoPreview,
  onSelectTrack,
}: {
  programs: PublicProgram[];
  demoPreview?: boolean;
  onSelectTrack: (value: string, noteHint?: string) => void;
}) {
  const t = useTranslation();
  const modeMeta: Record<'Chính quy' | 'Từ xa', {id: string; heading: string}> = {
    'Chính quy': {id: 'full-time-learning', heading: 'Chương trình đại học & cao đẳng chính quy'},
    'Từ xa': {id: 'distance-learning', heading: 'Chương trình đào tạo từ xa'},
  };

  function jumpToForm(programValue: string, noteHint?: string) {
    onSelectTrack(programValue, noteHint);
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('dang-ky')?.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'});
  }

  return (
    <section id="programs" tabIndex={-1} className="section container education-directory">
      <header className="education-directory-head">
        <div className="education-directory-copy">
          <h2>Tư vấn tuyển sinh cùng Minh Đức Vina</h2>
          <p>
            Minh Đức Vina đồng hành cùng người học tìm hiểu hình thức đào tạo Chính quy và Từ xa, cung cấp thông tin minh họa và hỗ trợ chuẩn bị hồ sơ đối chiếu trực tiếp với nhà trường.
          </p>
        </div>
        <div className="education-directory-photo">
          <picture>
            <source
              type="image/avif"
              srcSet="/WebMinhDuc/assets/minhduc-v6/edu-facade-intro-640.avif 640w, /WebMinhDuc/assets/minhduc-v6/edu-facade-intro-1024.avif 1024w"
              sizes="(max-width: 767px) calc(100vw - 40px), 700px"
            />
            <source
              type="image/webp"
              srcSet="/WebMinhDuc/assets/minhduc-v6/edu-facade-intro-640.webp 640w, /WebMinhDuc/assets/minhduc-v6/edu-facade-intro-1024.webp 1024w"
              sizes="(max-width: 767px) calc(100vw - 40px), 700px"
            />
            <img
              src="/WebMinhDuc/assets/minhduc-v6/edu-facade-intro-1024.webp"
              sizes="(max-width: 767px) calc(100vw - 40px), 700px"
              width={1024}
              height={640}
              alt="Phối cảnh trụ sở Minh Đức Vina"
              loading="eager"
              decoding="async"
            />
          </picture>
        </div>
      </header>

      <div className="education-program-groups">
        {(['Chính quy', 'Từ xa'] as const).map(mode => {
          const linked = programs.filter(program => program.mode === mode);
          const companions = companionTracks.filter(track => track.mode === mode);
          return (
            <section key={mode} id={modeMeta[mode].id} tabIndex={-1}>
              <div className="education-group-header">
                <h3>{modeMeta[mode].heading}</h3>
                <button
                  type="button"
                  className="education-group-jump"
                  onClick={() => jumpToForm(linked[0]?.slug ?? 'other')}
                >
                  <span>Xem chi tiết tuyển sinh</span>
                  <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
              <ul>
                {linked.map(program => {
                  const isRecruitCard = program.slug === 'tu-xa-quan-tri';
                  const approvedStem = EDU_APPROVED_STEMS[program.slug];
                  const photo = programPhotos[program.slug] ?? {src: learningSpace, width: 1600, height: 900};
                  const responsive = isRecruitCard || approvedStem ? undefined : responsiveImage(photo.src, EDU_CARD_SIZES);
                  return (
                    <li key={program.slug} data-program={program.slug}>
                      <Link to={`/education/${program.slug}${demoPreview ? '?demoPreview=1' : ''}`}>
                        <div className="education-program-media">
                          {isRecruitCard ? (
                            <ApprovedTrackPicture
                              stem="svc-recruit-wide"
                              widths={EDU_RECRUIT_WIDTHS}
                              sizes={EDU_CARD_SIZES}
                              alt=""
                              className="hr2b-zoom-media education-program-photo--recruit"
                            />
                          ) : approvedStem ? (
                            <ApprovedTrackPicture
                              stem={approvedStem}
                              widths={EDU_TRACK_WIDTHS}
                              sizes={EDU_CARD_SIZES}
                              alt=""
                            />
                          ) : (
                            <img
                              src={responsive?.src ?? photo.src}
                              srcSet={responsive?.srcSet}
                              sizes={responsive?.sizes}
                              className="hr2b-zoom-media"
                              width={responsive?.width ?? photo.width}
                              height={responsive?.height ?? photo.height}
                              alt=""
                              loading="lazy"
                              decoding="async"
                            />
                          )}
                        </div>
                        <div className="education-program-body">
                          <strong>{programText(program.title, program.lang)}</strong>
                          <span>
                            {programText(program.description, program.lang)}
                            {program.status === 'closed' && <> · {t(closedLabel)}</>}
                            {program.fallback && <> · {t(fallbackLabel)}</>}
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
                {companions.map(track => {
                  const approvedStem = EDU_APPROVED_STEMS[track.slug];
                  const responsive = approvedStem ? undefined : responsiveImage(track.image, EDU_CARD_SIZES);
                  return (
                    <li key={track.slug}>
                      <button
                        type="button"
                        className="education-program-tile"
                        onClick={() => jumpToForm('other', `${track.title} (${track.mode})`)}
                      >
                        <div className="education-program-media">
                          {approvedStem ? (
                            <ApprovedTrackPicture
                              stem={approvedStem}
                              widths={EDU_TRACK_WIDTHS}
                              sizes={EDU_CARD_SIZES}
                              alt={track.alt}
                            />
                          ) : (
                            <img
                              src={responsive?.src ?? track.image}
                              srcSet={responsive?.srcSet}
                              sizes={responsive?.sizes}
                              className="hr2b-zoom-media"
                              width={responsive?.width ?? 960}
                              height={responsive?.height ?? 600}
                              alt={track.alt}
                              loading="lazy"
                              decoding="async"
                            />
                          )}
                        </div>
                        <div className="education-program-body">
                          <strong>{track.title}</strong>
                          <span>Ngành tham khảo định hướng · Trao đổi điều kiện thực tế qua biểu mẫu tư vấn.</span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
type EducationMode = 'F05' | 'F06';
type EducationDraft = {fields: Record<string, string>; files: FileSummary[]};

function EducationForm({program, noteHint, selectionSeq = 0, programs}: {
  program?: string;
  noteHint?: string;
  selectionSeq?: number;
  programs: PublicProgram[];
}) {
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
    F05:{fields:{program:program ?? '', question:noteHint ?? ''}, files:[]},
    F06:{fields:{program:program ?? ''}, files:[]},
  });
  const lastSeq = useRef(selectionSeq);
  if (selectionSeq !== lastSeq.current) {
    lastSeq.current = selectionSeq;
    if (program) {
      drafts.current.F05.fields.program = program;
      drafts.current.F06.fields.program = program;
    }
    if (noteHint) {
      drafts.current.F05.fields.question = noteHint;
    }
  }
  useEffect(() => {
    if (program && selectionSeq === 0) {
      drafts.current.F05.fields.program = program;
      drafts.current.F06.fields.program = program;
    }
  }, [program, selectionSeq]);
  return <section className="section education-form-section pub-on-dark" id="dang-ky" tabIndex={-1}>
    <BrandFlowWave className="education-form-wave" />
    <div className="container education-form-layout">
    <div className="education-intake-copy">
      <h2>TIẾP NHẬN HỒ SƠ &amp; TƯ VẤN LỘ TRÌNH HỌC</h2>
      <p className="education-intake-sub">THÔNG TIN TUYỂN SINH MINH HỌA CHO HỆ CHÍNH QUY &amp; ĐÀO TẠO TỪ XA</p>
      <div className="education-intake-visual">
        <picture className="education-facade-vignette" aria-hidden="true">
          <source type="image/avif" srcSet="/WebMinhDuc/assets/minhduc-v6/edu-facade-intro-640.avif" />
          <img
            src="/WebMinhDuc/assets/minhduc-v6/edu-facade-intro-640.webp"
            alt=""
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
          />
        </picture>
        <div className="education-emblem" aria-hidden="true">
          <img
            src="/WebMinhDuc/assets/minh-duc-logo-transparent.webp"
            alt=""
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="education-intake-badges" aria-label="4 trọng tâm tư vấn tuyển sinh">
          {[
            ['01', 'Chính quy'],
            ['02', 'Từ xa'],
            ['03', 'Hồ sơ'],
            ['04', 'Tư vấn'],
          ].map(([step, label]) => (
            <div key={step} className="education-amber-badge">
              <strong>{step}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="education-eligibility-box">
        <p><strong>Điều kiện tham khảo:</strong> Thí sinh tốt nghiệp THPT hoặc văn bằng tương đương; thời gian nhận hồ sơ, học phí và lịch học được xác nhận trực tiếp theo thông báo từng trường đối tác.</p>
        <p className="education-note">Prototype dùng dữ liệu mẫu trong bộ nhớ trình duyệt; không thu hồ sơ thật hoặc tạo cam kết tuyển sinh tự động.</p>
      </div>
    </div>
    <div className="education-form-card">
      <div className="education-form-tabs" role="group" aria-label="Mục đích đăng ký">
        <button type="button" aria-pressed={type === 'F05'} onClick={() => queryMode('F05')}>Tư vấn tuyển sinh</button>
        <button type="button" aria-pressed={type === 'F06'} onClick={() => queryMode('F06')}>Hồ sơ đăng ký</button>
      </div>
      <EducationFields key={`${type}-${program ?? ''}-${selectionSeq}`} type={type} draft={drafts.current[type]} source={location.pathname} programs={programs}/>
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

  return <form ref={formRef} onSubmit={submit} onInput={remember} onChange={remember} aria-describedby="education-requirements" noValidate>
    <h3>{type === 'F05' ? 'Đăng ký tư vấn tuyển sinh' : 'Hồ sơ đăng ký tuyển sinh'}</h3>
    {type === 'F05' && <p className="education-form-subcopy">Nhận thông tin chi tiết về học phí &amp; lộ trình học</p>}
    <p id="education-requirements" className="form-requirements">Các trường có dấu * là bắt buộc.</p>
    <label>Họ và tên <span className="mdv-required-star" aria-hidden="true">*</span><input name="name" defaultValue={draft.fields.name} required autoComplete="name" placeholder="Nhập họ và tên" {...invalid('name')}/>{fieldError('name')}</label>
    <label>Số điện thoại <span className="mdv-required-star" aria-hidden="true">*</span><input name="phone" defaultValue={draft.fields.phone} required type="tel" inputMode="tel" autoComplete="tel" placeholder="Nhập số điện thoại" {...invalid('phone')}/>{fieldError('phone')}</label>
    {type === 'F06' && <label>Email (không bắt buộc)<input name="email" defaultValue={draft.fields.email} type="email" autoComplete="email" placeholder="email@example.com" {...invalid('email')}/>{fieldError('email')}</label>}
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
  const [selection, setSelection] = useState<{program: string; noteHint?: string; seq: number}>({program: '', seq: 0});
  function handleSelectTrack(program: string, noteHint?: string) {
    setSelection(prev => ({program, noteHint, seq: prev.seq + 1}));
  }
  return <div className="education-pages">
    {demoPreview && <DemoPreviewBanner cmsSection="jobs&tab=education"/>}
    <section className="md-page-masthead md-photo-masthead education-arch-banner pub-on-dark">
      <ArchBannerBackdrop variant="edu-facade" scrim="clean" />
      <div className="education-banner-strip">
        <div className="container education-banner-strip-row">
          <h1>Tuyển sinh</h1>
          <div className="md-masthead-actions">
            <Link to={demoPreview ? '?demoPreview=1&form=F05#dang-ky' : '?form=F05#dang-ky'} className="cb-btn-outline education-banner-cta">
              <span>Tư vấn tuyển sinh</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
    <ProgramDirectory programs={programs} demoPreview={demoPreview} onSelectTrack={handleSelectTrack}/>
    <EducationForm program={selection.program || undefined} noteHint={selection.noteHint} selectionSeq={selection.seq} programs={programs}/>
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
