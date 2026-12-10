import {useEffect, useRef, useState, type FormEvent, type ReactNode} from 'react';
import {
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  GraduationCap,
  HeartHandshake,
  Mail,
  Phone,
  SlidersHorizontal,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import {Link, useLocation} from 'react-router-dom';
import {LocaleProvider, useLocale} from './i18n';
import {translate} from './i18n-runtime/catalog';
import {jobs} from './jobs-data';
import type {PublicJob} from './JobsPages';
import {ArchBannerBackdrop} from './CorporateLayers';
import {responsiveImage} from './media';
import {RevealFrame} from './motion';
import {createDemoSubmission} from './demo-submissions';
import {canSubmitForm} from './cms-demo-store';
import {type FileSummary, identityFieldError, validateDemoFiles} from './sharedformvalidation';
import {AttachmentPicker} from './AttachmentPicker';
import './Careers.css';

const EVENT_IMAGE = '/WebMinhDuc/assets/editorial/business-team.webp';
const EVENT_ALT = 'Hình minh họa nhóm nhân sự văn phòng trao đổi công việc bên bàn họp';

export function JobTitle({job}: {job: PublicJob}) {
  return job.localized ? <LocaleProvider value="vi">
    <span lang={job.localized.lang}>{job.localized.title}</span>
  </LocaleProvider> : <span>{job.title}</span>;
}

export function JobLanguageNotice({job, includeBody = false}: {job: PublicJob; includeBody?: boolean}) {
  if (job.localized?.fallback) {
    return (
      <p className="jobs-data-note">
        Đang hiển thị bản gốc tiếng Việt vì bản dịch chưa có hoặc chưa được duyệt.
      </p>
    );
  }
  if (includeBody && job.localized?.partialFallback) {
    return (
      <p className="jobs-data-note">
        Một số phần chưa được dịch và hiển thị bằng tiếng Việt.
      </p>
    );
  }
  return null;
}

const whyJoinCards = [
  {
    icon: BriefcaseBusiness,
    title: 'Môi trường chuyên nghiệp',
    text: 'Làm việc trong đội ngũ gắn kết, chuẩn hóa quy trình phối hợp cùng nhà máy FDI.',
  },
  {
    icon: TrendingUp,
    title: 'Thu nhập cạnh tranh',
    text: 'Cơ chế thu nhập, phụ cấp và thưởng theo kết quả triển khai rõ ràng, minh bạch.',
  },
  {
    icon: GraduationCap,
    title: 'Cơ hội phát triển',
    text: 'Được hướng dẫn nghiệp vụ từ đầu và mở rộng chuyên môn tư vấn, điều phối nhân sự.',
  },
  {
    icon: HeartHandshake,
    title: 'Chế độ phúc lợi tốt',
    text: 'Đầy đủ chế độ theo quy định hiện hành cùng các hoạt động gắn kết tập thể.',
  },
] as const;

const processSteps = [
  {
    icon: FileText,
    title: 'Nộp hồ sơ',
    text: 'Điền họ tên, số điện thoại và chọn vị trí. Đính kèm CV không bắt buộc (tối đa 3 tệp PDF, DOC, DOCX hoặc JPG/PNG, 5 MB mỗi tệp, tổng 15 MB).',
  },
  {
    icon: SlidersHorizontal,
    title: 'Sàng lọc hồ sơ',
    text: 'Bộ phận Nhân sự rà soát kinh nghiệm, địa bàn mong muốn và hẹn lịch trao đổi.',
  },
  {
    icon: Users,
    title: 'Phỏng vấn',
    text: 'Trao đổi trực tiếp về nghiệp vụ tuyển dụng, tư vấn hoặc điều phối tại chi nhánh.',
  },
  {
    icon: Award,
    title: 'Nhận việc',
    text: 'Hoàn thiện hồ sơ tiếp nhận, tham gia định hướng và gia nhập đội ngũ Minh Đức Vina.',
  },
] as const;

type CareerErrors = Partial<Record<'name' | 'phone' | 'email' | 'cv' | 'position', string>>;
const OTHER_POSITION_ID = 'CAREER-OPEN';
const OTHER_POSITION_LABEL = 'Ứng tuyển vị trí mở rộng khác';

function CareerInlineForm({openPositions}: {openPositions: readonly PublicJob[]}) {
  const [errors, setErrors] = useState<CareerErrors>({});
  const [receipt, setReceipt] = useState('');
  const [files, setFiles] = useState<FileSummary[]>([]);
  const [selectedId, setSelectedId] = useState(
    openPositions[0]?.id ?? OTHER_POSITION_ID,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const attempted = useRef(false);
  const submitted = useRef(false);
  const location = useLocation();
  const locale = useLocale();

  useEffect(() => {
    if (receipt) successRef.current?.focus();
  }, [receipt]);

  useEffect(() => {
    if (selectedId === OTHER_POSITION_ID) return;
    if (!openPositions.some(p => p.id === selectedId)) {
      setSelectedId(openPositions[0]?.id ?? OTHER_POSITION_ID);
    }
  }, [openPositions, selectedId]);

  function recheckField(event: FormEvent<HTMLFormElement>) {
    const {name, value} = event.target as HTMLInputElement | HTMLSelectElement;
    if (!attempted.current) return;
    if (name === 'name' || name === 'phone' || name === 'email') {
      const err = identityFieldError(name, value) || undefined;
      setErrors(prev => prev[name] === err ? prev : {...prev, [name]: err});
    } else if (name === 'position') {
      const err = validatePosition(value) || undefined;
      setErrors(prev => prev.position === err ? prev : {...prev, position: err});
    }
  }

  function validatePosition(value: string): string {
    if (value === OTHER_POSITION_ID) return '';
    const matched = openPositions.find(p => p.id === value);
    if (!matched) return 'Vị trí ứng tuyển không còn mở hoặc không hợp lệ.';
    if (!matched.fromBridge && !canSubmitForm('F04', matched.id)) {
      return 'Vị trí này đã đóng nhận hồ sơ.';
    }
    return '';
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted.current) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '');
    const phone = String(data.get('phone') || '');
    const email = String(data.get('email') || '');
    const chosenId = String(data.get('position') || selectedId || OTHER_POSITION_ID);
    const next: CareerErrors = {};
    attempted.current = true;
    for (const key of ['name', 'phone', 'email'] as const) {
      const err = identityFieldError(key, String(data.get(key) ?? ''));
      if (err) next[key] = err;
    }
    const posErr = validatePosition(chosenId);
    if (posErr) next.position = posErr;
    const fileErr = validateDemoFiles(files);
    if (fileErr) next.cv = fileErr;
    setErrors(next);
    if (Object.keys(next).length) {
      const firstKey = Object.keys(next)[0];
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus());
      return;
    }
    submitted.current = true;
    const isOther = chosenId === OTHER_POSITION_ID;
    const matched = isOther ? undefined : openPositions.find(p => p.id === chosenId);
    const displayPosition = matched
      ? (matched.localized?.title ?? String(translate(matched.title, locale)))
      : OTHER_POSITION_LABEL;
    const record = createDemoSubmission({
      type: 'F04',
      name,
      phone,
      source: location.pathname,
      linkId: matched ? matched.id : OTHER_POSITION_ID,
      detail: displayPosition,
      fields: {position: displayPosition, email},
    });
    setReceipt(record.id);
  }

  return (
    <div className="career-inline-card">
      <div className="career-inline-head">
        <h2>Đăng ký ứng tuyển</h2>
        <p>Đăng ký ngay để không bỏ lỡ cơ hội làm việc tại Minh Đức Vina. Hồ sơ CV không bắt buộc; tối đa 3 tệp PDF, DOC/DOCX hoặc ảnh, mỗi tệp 5 MB.</p>
      </div>

      {receipt ? (
        <div className="career-inline-success form-success" role="status">
          <CheckCircle2 size={28} aria-hidden="true" />
          <div>
            <h3 ref={successRef} tabIndex={-1}><span>Bạn đã gửi hồ sơ mô phỏng</span> ({receipt})</h3>
            <p>
              Dữ liệu chỉ giữ tạm trong bộ nhớ phiên trên trình duyệt (F04), không gửi ra ngoài.{' '}
              <Link to={`/admin-demo?type=F04&id=${receipt}`}>Xem hồ sơ tại ADMIN Demo</Link>
            </p>
          </div>
          <button
            type="button"
            className="jobs-quiet-button"
            onClick={() => {
              submitted.current = false;
              attempted.current = false;
              setReceipt('');
              setFiles([]);
              setErrors({});
              requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus());
            }}
          >
            Tạo đơn mới
          </button>
        </div>
      ) : (
        <form className="career-inline-form" ref={formRef} onInput={recheckField} onChange={recheckField} onSubmit={onSubmit} aria-describedby="career-inline-requirements" noValidate>
          <p id="career-inline-requirements" className="form-requirements">Các trường có dấu * là bắt buộc.</p>
          <div className="career-inline-grid">
            <div className="career-field">
              <label htmlFor="career-name">Họ và tên <span className="mdv-required-star" aria-hidden="true">*</span></label>
              <div className="career-input-wrap">
                <User size={16} aria-hidden="true" />
                <input
                  id="career-name"
                  name="name"
                  required
                  placeholder="Nhập họ và tên"
                  autoComplete="name"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'career-name-error' : undefined}
                />
              </div>
              {errors.name && <span id="career-name-error" className="career-field-error" role="alert">{errors.name}</span>}
            </div>
            <div className="career-field">
              <label htmlFor="career-phone">Số điện thoại <span className="mdv-required-star" aria-hidden="true">*</span></label>
              <div className="career-input-wrap">
                <Phone size={16} aria-hidden="true" />
                <input
                  id="career-phone"
                  name="phone"
                  type="tel"
                  required
                  placeholder="Nhập số điện thoại"
                  autoComplete="tel"
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? 'career-phone-error' : undefined}
                />
              </div>
              {errors.phone && <span id="career-phone-error" className="career-field-error" role="alert">{errors.phone}</span>}
            </div>
            <div className="career-field">
              <label htmlFor="career-position">Vị trí ứng tuyển</label>
              <div className="career-input-wrap">
                <BriefcaseBusiness size={16} aria-hidden="true" />
                <select
                  id="career-position"
                  name="position"
                  value={selectedId}
                  aria-invalid={!!errors.position}
                  aria-describedby={errors.position ? 'career-position-error' : undefined}
                  onChange={e => setSelectedId(e.currentTarget.value)}
                >
                  {openPositions.map(pos => (
                    <option key={pos.id} value={pos.id}>
                      {pos.localized?.title ?? String(translate(pos.title, locale))}
                    </option>
                  ))}
                  <option value={OTHER_POSITION_ID}>{OTHER_POSITION_LABEL}</option>
                </select>
              </div>
              {errors.position && <span id="career-position-error" className="career-field-error" role="alert">{errors.position}</span>}
            </div>
            <div className="career-field">
              <label htmlFor="career-email">Email (không bắt buộc)</label>
              <div className="career-input-wrap">
                <Mail size={16} aria-hidden="true" />
                <input
                  id="career-email"
                  name="email"
                  type="email"
                  placeholder="Email (không bắt buộc)"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'career-email-error' : undefined}
                />
              </div>
              {errors.email && <span id="career-email-error" className="career-field-error" role="alert">{errors.email}</span>}
            </div>
            <div className="career-field career-field--full">
              <AttachmentPicker
                id="career-cv"
                name="cv"
                label="Đính kèm CV (PDF, DOC/DOCX hoặc ảnh, tối đa 5 MB — không bắt buộc)"
                helpId="career-cv-help"
                errorId={errors.cv ? 'career-cv-error' : undefined}
                files={files}
                onChange={next => {
                  setFiles(next);
                  setErrors(prev => ({...prev, cv: validateDemoFiles(next) || undefined}));
                }}
              />
              {errors.cv && <span id="career-cv-error" className="career-field-error" role="alert">{errors.cv}</span>}
            </div>
          </div>
          <button type="submit" className="btn career-inline-submit">Gửi hồ sơ</button>
        </form>
      )}
    </div>
  );
}

export default function CareersSections({
  openings,
  heroSearch,
  positions = jobs,
}: {
  openings: ReactNode;
  heroSearch?: ReactNode;
  positions?: readonly PublicJob[];
}) {
  const openPositions = positions.filter(job => job.internal && job.status === 'active');
  const [photoHidden, setPhotoHidden] = useState(false);
  const careerPhotoSizes = '(max-width: 640px) calc(100vw - 28px), (max-width: 1023px) min(960px, calc(100vw - 48px)), 528px';
  const eventPhotoMedia = responsiveImage(EVENT_IMAGE, careerPhotoSizes);

  return (
    <div className="careers-page">
      {/* 1. Architectural Facade Masthead (PO Ref 11) */}
      <section className="md-page-masthead md-photo-masthead career-hero-masthead">
        <ArchBannerBackdrop variant="hq-front" />
        <div className="container career-hero-shell">
          <div className="career-hero-copy">
            <h1>Cơ hội việc làm tại Minh Đức Vina</h1>
            <span className="career-hero-rule" aria-hidden="true" />
          </div>
          {heroSearch}
        </div>
      </section>

      {/* 2. Open Positions 3-Column Internal Directory */}
      <section className="career-openings">
        <div className="container" id="open-positions" tabIndex={-1}>
          <div className="career-section-head">
            <h2>Vị trí tuyển dụng</h2>
          </div>
          {openings}
        </div>
      </section>

      {/* 3. Why Join Minh Đức Vina? (Split Workplace Photo w/ Fallback + 2x2 Benefits Grid) */}
      <section id="position-benefits" tabIndex={-1} className="career-block career-benefits-band">
        <div className="container career-benefits-split">
          {!photoHidden && (
            <figure className="jobs-event-photo career-workplace-photo">
              <img
                src={eventPhotoMedia?.src ?? EVENT_IMAGE}
                srcSet={eventPhotoMedia?.srcSet}
                sizes={eventPhotoMedia?.sizes ?? careerPhotoSizes}
                width={eventPhotoMedia?.width ?? 960}
                height={eventPhotoMedia?.height ?? 780}
                alt={EVENT_ALT}
                className="hr2b-zoom-media"
                loading="lazy"
                decoding="async"
                onError={() => setPhotoHidden(true)}
              />
            </figure>
          )}
          <div className="career-benefits-copy">
            <h2>Vì sao nên gia nhập Minh Đức Vina?</h2>
            <p className="career-benefits-lead">Gia nhập Minh Đức Vina để phát triển sự nghiệp bền vững trong môi trường chuyên nghiệp, thân thiện và nhiều cơ hội thăng tiến.</p>
            <div className="career-benefits-grid">
              {whyJoinCards.map((item) => {
                const Icon = item.icon;
                return (
                  <article key={item.title} className="career-benefit-card">
                    <span className="career-benefit-badge" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.85} />
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. 4-Step Horizontal Recruitment Process */}
      <section id="cv-requirements" tabIndex={-1} className="career-block career-process">
        <div className="container career-process-layout">
          <div className="career-process-head">
            <h2>Quy trình ứng tuyển</h2>
            <p className="career-process-sub">Quy trình đơn giản, minh bạch giúp bạn dễ dàng gia nhập đội ngũ Minh Đức Vina.</p>
          </div>
          <RevealFrame effect="up">
            <ol className="career-process-grid">
              {processSteps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.title}>
                    <article className="career-step">
                      <div className="career-step-top" aria-hidden="true">
                        <span className={`career-step-medallion${index === 0 ? ' is-first' : ''}`}>
                          <Icon size={22} strokeWidth={1.85} />
                        </span>
                      </div>
                      <h3>{step.title}</h3>
                      <p>{step.text}</p>
                    </article>
                  </li>
                );
              })}
            </ol>
          </RevealFrame>
        </div>
      </section>

      {/* 5. Horizontal Inline F04 Application Form */}
      <section id="career-contact" tabIndex={-1} className="career-block career-contact-band">
        <div className="container">
          <CareerInlineForm openPositions={openPositions} />
        </div>
      </section>
    </div>
  );
}
