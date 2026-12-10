import {useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent} from 'react';
import {Link, useLocation, useParams} from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import {canSubmitForm, getCmsServerSnapshot, getCmsSnapshot, subscribeCms} from '../../cms-demo-store';
import {createDemoSubmission} from '../../demo-submissions';
import {company} from '../../company';
import {f01FieldError, identityFieldError} from '../../sharedformvalidation';
import {SectionHeading, useContact} from '../../shared';
import {PageMasthead} from '../../PageMasthead';
import {
  ArchBannerBackdrop,
  BrandFlowWave,
  BusinessSetupDiagram,
  ServiceProcessStepper,
} from '../../CorporateLayers';
import {responsiveImage} from '../../media';
import {RevealFrame} from '../../motion';
import {LocaleProvider, useLocale, useTranslation, type Translation} from '../../i18n';
import {useHomeCarousel, advanceHomeRail} from '../../useHomeCarousel';
import {subnavigation} from '../../navigation';
import PartnersStrip from '../../PartnersStrip';
import {
  serviceBlueprints,
  services,
  setupCapabilityProofs,
  setupPackages,
  type Service,
} from './data';
import {resolveCmsService, ServiceCards, serviceSlideDuration} from '../../ServiceShowcase';
export {ServiceCards};
import {FAQ} from './components';
import './services-reference.css';
import {ServicesDirectoryPage} from './ServicesDirectoryPage';

const benefitIcons = [CalendarClock, ClipboardCheck, Users, TrendingUp, SlidersHorizontal] as const;
const capabilityIcons = [Building2, CheckCircle2, MapPin, BriefcaseBusiness, ShieldCheck] as const;
const proofIcons = [ShieldCheck, Layers, SlidersHorizontal] as const;

export const modelComparison = [
  {
    criterion: 'Tình huống phù hợp',
    supply: 'Bổ sung nhân sự ổn định, mở rộng dây chuyền hoặc tuyển số lượng lớn theo đợt mà doanh nghiệp trực tiếp quản lý.',
    leasing: 'Đáp ứng nhu cầu nhân lực linh hoạt theo mùa vụ, đơn hàng tăng đột biến hoặc dự án có thời hạn xác định.',
  },
  {
    criterion: 'Trọng tâm triển khai',
    supply: 'Tìm nguồn, sàng lọc hồ sơ, sắp xếp phỏng vấn và phối hợp bàn giao nhân sự vào làm việc đúng kế hoạch.',
    leasing: 'Tổ chức nguồn lực theo ca/kíp, theo dõi tiếp nhận tại nơi làm việc và phối hợp bổ sung khi biến động nhân sự.',
  },
  {
    criterion: 'Quản lý & phối hợp',
    supply: 'Doanh nghiệp tiếp nhận trực tiếp ký hợp đồng, quản lý chuyên môn, chấm công và chế độ lao động.',
    leasing: 'Doanh nghiệp điều hành công việc trực tiếp; phạm vi điều phối, hồ sơ và trách nhiệm hai bên được thống nhất rõ trước khi triển khai.',
  },
  {
    criterion: 'Điều kiện cần thống nhất',
    supply: 'Làm rõ yêu cầu vị trí, lịch ca, địa điểm làm việc và thu nhập dự kiến để tư vấn minh bạch cho ứng viên.',
    leasing: 'Rà soát danh mục ngành nghề, thời hạn thuê lại và điều kiện pháp lý áp dụng cho từng nhà máy trước khi ký kết.',
  },
] as const;

export function ServicesPage() {
  return <ServicesDirectoryPage comparisonRows={modelComparison} />;
}

export function ServiceCustomers({logosAfter = false, hidePartners = false}: {logosAfter?: boolean; hidePartners?: boolean} = {}) {
  const track = useRef<HTMLDivElement>(null);
  const railId = useId();
  const [paused, setPaused] = useState(false);
  const t = useTranslation();
  useHomeCarousel(track, () => advanceHomeRail(track.current, track.current ? serviceSlideDuration(track.current) : 180), undefined, {paused});
  const stories = [
    {quote: 'Điều chúng tôi cần là một đối tác hiểu nhịp vận hành và có thể cùng trao đổi rõ ràng ngay từ đầu.', name: 'Chị Lan Anh', role: 'Quản lý nhân sự · Doanh nghiệp sản xuất giả định'},
    {quote: 'Tôi muốn biết rõ công việc và địa điểm trước khi quyết định. Một cuộc trao đổi tận tình giúp tôi tự tin hơn.', name: 'Anh Minh', role: 'Người lao động giả định'},
    {quote: 'Khi nhu cầu thay đổi, việc có người đồng hành và cùng tìm phương án khiến hành trình tuyển dụng nhẹ nhàng hơn.', name: 'Chị Thu Hà', role: 'Phụ trách tuyển dụng · Doanh nghiệp giả định'},
  ];
  const partners = (
    <>
      <SectionHeading title="Đối tác doanh nghiệp" />
      <PartnersStrip />
    </>
  );
  const playLabel = t({vi: 'Phát chuyển động', en: 'Play rotation', zh: '播放轮播', ko: '자동 이동 재생', ja: '自動スライドを再生'});
  const pauseLabel = t({vi: 'Tạm dừng chuyển động', en: 'Pause rotation', zh: '暂停轮播', ko: '자동 이동 일시 정지', ja: '自動スライドを一時停止'});
  return (
    <section className="section info-service-customers">
      <div className="container">
        {!hidePartners && !logosAfter && partners}
        <div className="service-stories-heading">
          <SectionHeading title={t({vi: 'Chia sẻ minh họa', en: 'Illustrative stories', zh: '示例分享', ko: '예시 이야기', ja: '参考事例'})} />
          <p>Tình huống minh họa · Nhân vật giả định</p>
        </div>
        <div className="info-testimonial-rail" id={railId} ref={track} data-auto-rail="" tabIndex={0} role="region" aria-label="Tình huống minh họa · Nhân vật giả định">
          {stories.map(story => (
            <blockquote key={story.quote}>
              <p>{story.quote}</p>
              <footer>
                <span>
                  <strong>{story.name}</strong>
                  <small>{story.role}</small>
                </span>
              </footer>
            </blockquote>
          ))}
        </div>
        <div className="service-stories-controls">
          <button className="btn btn-secondary" type="button" aria-controls={railId} aria-pressed={paused} onClick={() => setPaused(value => !value)}>
            {paused ? playLabel : pauseLabel}
          </button>
        </div>
        {!hidePartners && logosAfter && partners}
      </div>
    </section>
  );
}

function CompactSetupContact({service}: {service: string}) {
  const {pathname} = useLocation();
  const t = useTranslation();
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const attempted = useRef(false);
  const submitted = useRef(false);
  const [errors, setErrors] = useState<Partial<Record<'name' | 'phone' | 'email' | 'location' | 'notes', string>>>({});
  const [sent, setSent] = useState<{id: string; name: string; service: string} | null>(null);

  useEffect(() => {
    if (sent) successRef.current?.focus();
  }, [sent]);

  function validateField(field: string, value: string): string {
    return f01FieldError(field, value, {requireLocation: true, requireNotes: true});
  }

  function recheckField(event: FormEvent<HTMLFormElement>) {
    const field = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    const {name, value} = field;
    if (!attempted.current || !['name', 'phone', 'email', 'location', 'notes'].includes(name)) return;
    const err = validateField(name, value) || undefined;
    setErrors(prev => prev[name as keyof typeof prev] === err ? prev : {...prev, [name]: err});
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const val = (key: string) => String(data.get(key) ?? '').trim();
    const nextErrors: Partial<Record<'name' | 'phone' | 'email' | 'location' | 'notes', string>> = {};
    attempted.current = true;
    for (const key of ['name', 'phone', 'email', 'location', 'notes'] as const) {
      const err = validateField(key, String(data.get(key) ?? ''));
      if (err) nextErrors[key] = err;
    }
    setErrors(nextErrors);
    const firstKey = Object.keys(nextErrors)[0];
    if (firstKey) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus());
      return;
    }
    submitted.current = true;
    const pickedService = val('service') || service;
    const record = createDemoSubmission({
      type: 'F01',
      name: val('name'),
      phone: val('phone'),
      source: pathname,
      linkId: 'hr-consulting',
      detail: val('notes') || pickedService,
      fields: {
        company: val('company'),
        email: val('email'),
        location: val('location'),
        service: pickedService,
        notes: val('notes'),
      },
    });
    setErrors({});
    setSent({id: record.id, name: val('name'), service: pickedService});
  }

  function errProps(key: keyof typeof errors) {
    const errorId = errors[key] ? `${id}-${key}-error` : undefined;
    return {'aria-invalid': Boolean(errors[key]), 'aria-describedby': errorId};
  }

  return (
    <section id="business-contact" className="section cb-setup-contact-band" aria-labelledby="setup-contact-heading">
      <div className="cb-container cb-setup-contact-grid">
        <div className="cb-setup-contact-copy">
          <p className="pub-eyebrow">LIÊN HỆ TƯ VẤN</p>
          <h2 id="setup-contact-heading">
            Trao đổi bài toán thiết lập{' '}
            <span className="cb-heading-accent">cùng Minh Đức Vina</span>
          </h2>
          <p>
            Chia sẻ hiện trạng tổ chức và mục tiêu vận hành của doanh nghiệp. Đội tư vấn sẽ sắp xếp buổi khảo sát thực tế để thống nhất phạm vi phù hợp.
          </p>
          <ul className="cb-setup-contact-meta">
            <li>
              <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
              <a href={`tel:${company.tel}`}>{company.phone}</a>
            </li>
            <li>
              <Mail size={18} strokeWidth={1.75} aria-hidden="true" />
              <a href={`mailto:${company.email}`}>{company.email}</a>
            </li>
          </ul>
        </div>
        <div className="cb-setup-contact-card">
          {sent ? (
            <div className="cb-setup-form-success form-success" role="status">
              <CheckCircle2 size={24} strokeWidth={1.75} aria-hidden="true" />
              <h3 ref={successRef} tabIndex={-1}><span>Đã ghi nhận yêu cầu khảo sát mẫu</span> ({sent.id})</h3>
              <p>
                {t({
                  vi: `Hồ sơ trao đổi của ${sent.name} cho nhóm ${sent.service} đã được lưu trong phiên demo (F01).`,
                  en: `Demo consultation inquiry for ${sent.name} (${sent.service}) has been recorded in this session (F01).`,
                  zh: `已在本次演示会话中记录 ${sent.name} 关于 ${sent.service} 的调研咨询（F01）。`,
                  ko: `${sent.name}님의 ${sent.service} 상담 요청이 데모 세션에 기록되었습니다 (F01).`,
                  ja: `${sent.name}様の ${sent.service} に関するご相談をデモセッションに記録しました (F01)。`,
                })}
              </p>
              <Link className="cb-btn-blue" to={`/admin-demo?type=F01&id=${sent.id}`}><span>Xem hồ sơ mẫu</span> F01</Link>
              <button
                type="button"
                className="cb-edu-outline-btn"
                onClick={() => {
                  submitted.current = false;
                  attempted.current = false;
                  setSent(null);
                  setErrors({});
                  requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus());
                }}
              >
                Gửi yêu cầu khác
              </button>
            </div>
          ) : (
            <form ref={formRef} className="cb-setup-compact-form" onInput={recheckField} onChange={recheckField} onSubmit={submit} aria-describedby={`${id}-requirements`} noValidate>
              <p id={`${id}-requirements`} className="form-requirements">Các trường có dấu * là bắt buộc.</p>
              <div className="cb-compact-row">
                <label className="cb-compact-field">
                  <span>Họ và tên <span className="mdv-required-star" aria-hidden="true">*</span></span>
                  <input name="name" type="text" required autoComplete="name" {...errProps('name')} />
                  {errors.name && <small id={`${id}-name-error`} className="cb-field-err" role="alert">{errors.name}</small>}
                </label>
                <label className="cb-compact-field">
                  <span>Số điện thoại <span className="mdv-required-star" aria-hidden="true">*</span></span>
                  <input name="phone" type="tel" required autoComplete="tel" {...errProps('phone')} />
                  {errors.phone && <small id={`${id}-phone-error`} className="cb-field-err" role="alert">{errors.phone}</small>}
                </label>
              </div>
              <div className="cb-compact-row">
                <label className="cb-compact-field">
                  <span>Email (không bắt buộc)</span>
                  <input name="email" type="email" autoComplete="email" {...errProps('email')} />
                  {errors.email && <small id={`${id}-email-error`} className="cb-field-err" role="alert">{errors.email}</small>}
                </label>
                <label className="cb-compact-field">
                  <span>Doanh nghiệp</span>
                  <input name="company" type="text" autoComplete="organization" />
                </label>
              </div>
              <div className="cb-compact-row">
                <label className="cb-compact-field">
                  <span>Địa điểm làm việc <span className="mdv-required-star" aria-hidden="true">*</span></span>
                  <input name="location" type="text" required placeholder="Tỉnh thành / KCN" {...errProps('location')} />
                  {errors.location && <small id={`${id}-location-error`} className="cb-field-err" role="alert">{errors.location}</small>}
                </label>
                <label className="cb-compact-field">
                  <span>Dịch vụ quan tâm</span>
                  <select name="service" defaultValue={service}>
                    {services.map(item => (
                      <option key={item.slug} value={item.title}>{item.title}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="cb-compact-field">
                <span>Nhu cầu cụ thể <span className="mdv-required-star" aria-hidden="true">*</span></span>
                <textarea name="notes" rows={3} required {...errProps('notes')} />
                {errors.notes && <small id={`${id}-notes-error`} className="cb-field-err" role="alert">{errors.notes}</small>}
              </label>
              <button type="submit" className="cb-btn-blue cb-setup-submit">
                <span>Gửi yêu cầu khảo sát</span>
                <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

const ADMISSIONS_PARTNER_TRACKS = new Set([
  'Liên kết tuyển sinh doanh nghiệp',
  'Hợp tác nhà trường (ĐH / CĐ / Trung cấp nghề)',
]);

function AdmissionsCoopBand() {
  const {pathname} = useLocation();
  const t = useTranslation();
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const attempted = useRef(false);
  const submitted = useRef(false);
  const [track, setTrack] = useState('Hệ Đào tạo từ xa');
  const [errors, setErrors] = useState<Partial<Record<'name' | 'phone' | 'location' | 'notes' | 'track', string>>>({});
  const [sent, setSent] = useState<{id: string; name: string; type: 'F01' | 'F05'} | null>(null);

  useEffect(() => {
    if (sent) successRef.current?.focus();
  }, [sent]);

  const isPartnership = ADMISSIONS_PARTNER_TRACKS.has(track);
  const resolvedType: 'F01' | 'F05' = isPartnership ? 'F01' : 'F05';

  function validateField(field: string, value: string, partnership: boolean): string {
    if (partnership) {
      return f01FieldError(field, value, {requireLocation: true, requireNotes: true});
    }
    return identityFieldError(field, value);
  }

  function recheckField(event: FormEvent<HTMLFormElement>) {
    const field = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    const {name, value} = field;
    if (!attempted.current || !['name', 'phone', 'location', 'notes'].includes(name)) return;
    const err = validateField(name, value, isPartnership) || undefined;
    setErrors(prev => prev[name as keyof typeof prev] === err ? prev : {...prev, [name]: err});
  }

  function submitCoop(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const val = (key: string) => String(data.get(key) ?? '').trim();
    const chosenTrack = val('track') || track;
    const partnership = ADMISSIONS_PARTNER_TRACKS.has(chosenTrack);
    const formType: 'F01' | 'F05' = partnership ? 'F01' : 'F05';
    const nextErrors: Partial<Record<'name' | 'phone' | 'location' | 'notes' | 'track', string>> = {};
    attempted.current = true;
    const fieldsToValidate: readonly ('name' | 'phone' | 'location' | 'notes')[] = partnership
      ? ['name', 'phone', 'location', 'notes']
      : ['name', 'phone'];
    for (const key of fieldsToValidate) {
      const err = validateField(key, String(data.get(key) ?? ''), partnership);
      if (err) nextErrors[key] = err;
    }
    if (!partnership) {
      if (!canSubmitForm('F05', '')) {
        nextErrors.track = 'Nhóm tư vấn tuyển sinh hiện tạm đóng.';
      }
    }
    setErrors(nextErrors);
    const firstKey = Object.keys(nextErrors)[0];
    if (firstKey) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus());
      return;
    }
    submitted.current = true;
    const record = partnership
      ? createDemoSubmission({
          type: 'F01',
          name: val('name'),
          phone: val('phone'),
          source: pathname,
          linkId: 'college-admissions',
          detail: val('notes') || chosenTrack,
          fields: {
            location: val('location'),
            service: 'Tuyển sinh cao đẳng',
            partnerTrack: chosenTrack,
            notes: val('notes'),
          },
        })
      : createDemoSubmission({
          type: 'F05',
          name: val('name'),
          phone: val('phone'),
          source: pathname,
          detail: val('notes') || chosenTrack,
          fields: {track: chosenTrack, program: '', question: val('notes')},
        });
    setErrors({});
    setSent({id: record.id, name: val('name'), type: formType});
  }

  function errProps(key: keyof typeof errors) {
    const errorId = errors[key] ? `${id}-coop-${key}-error` : undefined;
    return {'aria-invalid': Boolean(errors[key]), 'aria-describedby': errorId};
  }

  return (
    <section className="service-education-action cb-admissions-coop-band pub-on-dark">
      <div className="cb-container cb-admissions-coop-grid">
        <div className="cb-admissions-coop-copy pub-on-dark">
          <p className="cb-coop-eyebrow">ĐĂNG KÝ HỢP TÁC</p>
          <h2>Tuyển sinh cao đẳng &amp; đại học</h2>
          <p>
            Đồng hành tư vấn minh bạch theo thông báo của nhà trường và hỗ trợ chuẩn bị hồ sơ thuận tiện cho người học lẫn doanh nghiệp liên kết.
          </p>
          <div className="cb-edu-action-links">
            <Link className="cb-btn-white-blue" to="/education?form=F05#dang-ky">Tư vấn tuyển sinh (F05)</Link>
            <Link className="cb-svc-navy-link" to="/education?form=F06#dang-ky">Hồ sơ đăng ký (F06)</Link>
          </div>
        </div>
        <div className="cb-admissions-coop-card">
          {sent ? (
            <div className="cb-setup-form-success form-success" role="status">
              <CheckCircle2 size={24} strokeWidth={1.75} aria-hidden="true" />
              <h3 ref={successRef} tabIndex={-1}><span>Đã tiếp nhận yêu cầu mẫu</span> ({sent.id})</h3>
              <p>
                {t({
                  vi: `Thông tin của ${sent.name} đã được ghi nhận trong phiên demo (${sent.type}).`,
                  en: `Demo request from ${sent.name} has been recorded for this session (${sent.type}).`,
                  zh: `已在当前演示会话中记录 ${sent.name} 的申请（${sent.type}）。`,
                  ko: `${sent.name}님의 요청이 데모 세션에 기록되었습니다 (${sent.type}).`,
                  ja: `${sent.name}様のリクエストをデモセッションに記録しました (${sent.type})。`,
                })}
              </p>
              <Link className="cb-btn-blue" to={`/admin-demo?type=${sent.type}&id=${sent.id}`}><span>Xem hồ sơ mẫu</span> {sent.type}</Link>
              <button
                type="button"
                className="cb-edu-outline-btn"
                onClick={() => {
                  submitted.current = false;
                  attempted.current = false;
                  setSent(null);
                  setErrors({});
                  requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus());
                }}
              >
                Đăng ký tư vấn lại
              </button>
            </div>
          ) : (
            <form ref={formRef} className="cb-admissions-coop-form" onInput={recheckField} onChange={recheckField} onSubmit={submitCoop} aria-describedby={`${id}-coop-req`} noValidate>
              <h3>{isPartnership ? 'Đăng ký hợp tác & liên kết (F01)' : 'Đăng ký tư vấn tuyển sinh (F05)'}</h3>
              <p id={`${id}-coop-req`} className="form-requirements">Các trường có dấu * là bắt buộc.</p>
              <div className="cb-compact-row">
                <label className="cb-compact-field">
                  <span>Họ và tên <span className="mdv-required-star" aria-hidden="true">*</span></span>
                  <input name="name" type="text" required autoComplete="name" {...errProps('name')} />
                  {errors.name && <small id={`${id}-coop-name-error`} className="cb-field-err" role="alert">{errors.name}</small>}
                </label>
                <label className="cb-compact-field">
                  <span>Số điện thoại <span className="mdv-required-star" aria-hidden="true">*</span></span>
                  <input name="phone" type="tel" required autoComplete="tel" {...errProps('phone')} />
                  {errors.phone && <small id={`${id}-coop-phone-error`} className="cb-field-err" role="alert">{errors.phone}</small>}
                </label>
              </div>
              <label className="cb-compact-field">
                <span>Nhóm nhu cầu / Hệ đào tạo</span>
                <select
                  name="track"
                  value={track}
                  {...errProps('track')}
                  onChange={e => {
                    setTrack(e.currentTarget.value);
                    setErrors({});
                  }}
                >
                  <option value="Hệ Đào tạo từ xa">Hệ Đào tạo từ xa</option>
                  <option value="Cao đẳng & Đại học chính quy">Cao đẳng &amp; Đại học chính quy</option>
                  <option value="Liên kết tuyển sinh doanh nghiệp">Liên kết tuyển sinh doanh nghiệp</option>
                  <option value="Hợp tác nhà trường (ĐH / CĐ / Trung cấp nghề)">Hợp tác nhà trường (ĐH / CĐ / Trung cấp nghề)</option>
                </select>
                {errors.track && <small id={`${id}-coop-track-error`} className="cb-field-err" role="alert">{errors.track}</small>}
              </label>
              {isPartnership && (
                <label className="cb-compact-field">
                  <span>Đơn vị / Tỉnh thành <span className="mdv-required-star" aria-hidden="true">*</span></span>
                  <input name="location" type="text" required placeholder="Bắc Ninh / Trường đối tác / Doanh nghiệp" {...errProps('location')} />
                  {errors.location && <small id={`${id}-coop-location-error`} className="cb-field-err" role="alert">{errors.location}</small>}
                </label>
              )}
              <label className="cb-compact-field">
                <span>{isPartnership ? <>Nội dung hợp tác <span className="mdv-required-star" aria-hidden="true">*</span></> : 'Nội dung cần tư vấn'}</span>
                <textarea name="notes" rows={2} required={isPartnership} {...errProps('notes')} />
                {errors.notes && <small id={`${id}-coop-notes-error`} className="cb-field-err" role="alert">{errors.notes}</small>}
              </label>
              <button type="submit" className="cb-btn-blue cb-setup-submit" data-coop-type={resolvedType}>
                <span>{isPartnership ? 'Gửi đề xuất hợp tác' : 'Gửi đăng ký tư vấn'}</span>
                <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function ServiceDecision({service}: {service: Service}) {
  if (service.slug !== 'college-admissions') return null;
  return (
    <section className="section container service-decision md-ref-service-highlights service-study cb-admissions-frame" data-service-layout="college-admissions">
      <div className="cb-admissions-frame-card">
        <div className="cb-admissions-frame-media">
          <picture>
            <source
              type="image/avif"
              srcSet="/WebMinhDuc/assets/minhduc-v6/admissions-wide-480.avif 480w, /WebMinhDuc/assets/minhduc-v6/admissions-wide-768.avif 768w, /WebMinhDuc/assets/minhduc-v6/admissions-wide-1024.avif 1024w, /WebMinhDuc/assets/minhduc-v6/admissions-wide-1600.avif 1600w, /WebMinhDuc/assets/minhduc-v6/admissions-wide-1916.avif 1916w"
              sizes="(max-width: 575px) calc(100vw - 32px), (max-width: 800px) calc(100vw - 32px), (max-width: 1199px) calc(100vw - 32px), (max-width: 1279px) calc(100vw - 42px), 1238px"
            />
            <source
              type="image/webp"
              srcSet="/WebMinhDuc/assets/minhduc-v6/admissions-wide-480.webp 480w, /WebMinhDuc/assets/minhduc-v6/admissions-wide-768.webp 768w, /WebMinhDuc/assets/minhduc-v6/admissions-wide-1024.webp 1024w, /WebMinhDuc/assets/minhduc-v6/admissions-wide-1600.webp 1600w, /WebMinhDuc/assets/minhduc-v6/admissions-wide-1916.webp 1916w"
              sizes="(max-width: 575px) calc(100vw - 32px), (max-width: 800px) calc(100vw - 32px), (max-width: 1199px) calc(100vw - 32px), (max-width: 1279px) calc(100vw - 42px), 1238px"
            />
            <img
              src="/WebMinhDuc/assets/minhduc-v6/admissions-wide-1600.webp"
              className="hr2b-zoom-media"
              width={1600}
              height={686}
              alt="Cố vấn và người học đang trao đổi thông tin chương trình học minh họa"
              loading="eager"
              decoding="async"
            />
          </picture>
        </div>
        <div className="cb-admissions-frame-body">
          <h2>Đối tác nhà trường &amp; định hướng chương trình</h2>
          <p className="cb-admissions-subtitle">Đại học, Cao đẳng &amp; Hệ Đào tạo từ xa — lựa chọn lộ trình phù hợp lịch làm việc thực tế</p>
          <p className="cb-admissions-lead">Đồng hành giúp người lao động và học viên so sánh rõ hình thức học tập, điều kiện tham gia và hồ sơ cần đối chiếu trực tiếp với nhà trường.</p>
          <div className="service-study-modes">
            <article>
              <span className="cb-study-badge"><GraduationCap size={16} strokeWidth={1.75} aria-hidden="true" /> Từ xa</span>
              <h3>Đào tạo từ xa</h3>
              <p>{service.card.detail}</p>
            </article>
            <article>
              <span className="cb-study-badge"><Layers size={16} strokeWidth={1.75} aria-hidden="true" /> Chính quy</span>
              <h3>Hệ Chính quy</h3>
              <p>Hỏi trường về lịch học tại lớp, yêu cầu có mặt và điều kiện thực hành.</p>
            </article>
            <div className="cb-study-row">
              <strong>Hồ sơ minh bạch:</strong>
              <span>Đối chiếu học phí, điều kiện đầu vào và thời gian xét tuyển trực tiếp từ thông báo chính thức của trường.</span>
            </div>
            <div className="cb-study-row">
              <strong>Phù hợp người đi làm:</strong>
              <span>So sánh lịch học cuối tuần, trực tuyến và hỗ trợ chuyển đổi kế hoạch học tập linh hoạt theo ca làm việc.</span>
            </div>
          </div>
          <Link className="cb-admissions-inline-cta" to="/education">
            <span>Khám phá chương trình tuyển sinh</span>
            <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ServicePage() {
  const {slug} = useParams();
  const locale = useLocale();
  const t = useTranslation();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const currentIndex = services.findIndex(item => item.slug === slug);
  const baseService = currentIndex >= 0 ? services[currentIndex] : undefined;
  const openContact = useContact();

  if (!baseService) {
    return (
      <PageMasthead eyebrow="404" title="Dịch vụ không tồn tại">
        <Link className="btn" to="/services">Xem tất cả dịch vụ</Link>
      </PageMasthead>
    );
  }

  const {service, cmsEdited, lang} = resolveCmsService(baseService, cms, locale);
  const bp = serviceBlueprints[baseService.slug] ?? serviceBlueprints['labor-supply'];
  const education = slug === 'college-admissions';
  const consulting = slug === 'hr-consulting';
  const recruitment = slug === 'recruitment';
  const introText = cmsEdited ? service.short : service.intro;
  const titleNode = cmsEdited
    ? <LocaleProvider value="vi"><span lang={lang}>{service.title}</span></LocaleProvider>
    : service.title;
  const heroResponsive = responsiveImage(service.image, '(max-width: 767px) calc(100vw - 40px), 540px');
  const capPhotoResponsive = responsiveImage(bp.capabilitiesPhoto, '(max-width: 767px) calc(100vw - 40px), 720px');
  const heroSizes = '(max-width: 767px) 400px, 540px';
  const heroV6BySlug: Record<string, {stem: string; widths: readonly number[]; fallback: string; width: number; height: number; alt?: Translation}> = {
    'labor-supply': {
      stem: 'svc-supply-landscape',
      widths: [480, 720, 1200, 1672],
      fallback: '/WebMinhDuc/assets/minhduc-v6/svc-supply-landscape-1200.webp',
      width: 1200,
      height: 675,
      alt: {
        vi: 'Hình minh họa đội ngũ điều phối và nhân lực sản xuất tại nhà máy',
        en: 'Illustration of workforce coordination and factory production teams',
        zh: '工厂生产与人力协调团队示意图',
        ko: '공장 생산 및 인력 조율 팀 일러스트',
        ja: '工場の生産・人材調整チームのイラスト',
      },
    },
    'labor-leasing': {
      stem: 'svc-leasing-ops',
      widths: [480, 720, 1200, 1672],
      fallback: '/WebMinhDuc/assets/minhduc-v6/svc-leasing-ops-1200.webp',
      width: 1200,
      height: 675,
      alt: {
        vi: 'Hình minh họa giám sát ca kíp và đội ngũ lắp ráp điện tử theo phương án cho thuê lao động',
        en: 'Conceptual illustration of shift supervision and electronics assembly operations for flexible labor leasing',
        zh: '灵活劳务外包班组督导与电子装配作业示意图',
        ko: '유연 인력 파견용 교대 감독 및 전자 조립 공정 예시 이미지',
        ja: '柔軟な人材派遣に向けたシフト監督・電子組立作業のイメージ',
      },
    },
    'college-admissions': {
      stem: 'svc-edu-landscape',
      widths: [480, 720, 1200, 1672],
      fallback: '/WebMinhDuc/assets/minhduc-v6/svc-edu-landscape-1200.webp',
      width: 1200,
      height: 675,
    },
  };
  const heroV6 = heroV6BySlug[baseService.slug];

  const prevService = services[(currentIndex - 1 + services.length) % services.length];
  const nextService = services[(currentIndex + 1) % services.length];

  return (
    <div
      className={`service-detail cb-svc-page cb-svc--${baseService.slug}`}
      key={service.slug}
    >
      {/* 1. Corporate Blue V6 Split Hero preserving .md-photo-masthead, h1, img[alt], .service-overview-actions */}
      <section className={`md-page-masthead md-photo-masthead cb-svc-hero${education ? ' cb-svc-hero--navy pub-on-dark' : ''}`}>
        {!education && <ArchBannerBackdrop variant={consulting ? 'reception' : 'hero'} />}
        <div className="cb-container cb-svc-hero-wrap">
          <nav className="md-masthead-breadcrumb" aria-label="Điều hướng dịch vụ">
            <Link to="/">Trang chủ</Link>
            <span aria-hidden="true">/</span>
            <Link to="/services">Dịch vụ</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{titleNode}</span>
          </nav>

          <div className="cb-svc-hero-grid">
            <div className="cb-svc-hero-copy">
              <div className="cb-pill cb-svc-num-pill">
                <span className="cb-pill-num">{bp.badgeNum}</span>
                <span>Giải pháp Minh Đức Vina</span>
              </div>

              <h1>{titleNode}</h1>

              <p className="cb-svc-hero-tagline">
                {bp.heroTitleStart}{' '}
                <span className="cb-svc-hero-accent">{bp.heroTitleAccent}</span>
              </p>

              <p className="cb-svc-hero-lead">
                {cmsEdited ? <LocaleProvider value="vi"><span lang={lang}>{introText}</span></LocaleProvider> : introText}
              </p>
              {cmsEdited && service.card.detail && (
                <p className="cb-svc-hero-detail">
                  <LocaleProvider value="vi"><span lang={lang}>{service.card.detail}</span></LocaleProvider>
                </p>
              )}

              <div className={`service-overview-actions cb-svc-actions${education ? ' cb-svc-actions--stacked' : ''}`}>
                {education ? (
                  <>
                    <Link className="cb-btn-white-blue" to="/education?form=F05#dang-ky">
                      <span>Tư vấn tuyển sinh</span>
                      <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
                    </Link>
                    <Link className="cb-svc-navy-link" to="/education?form=F06#dang-ky">
                      Nộp hồ sơ tuyển sinh
                    </Link>
                  </>
                ) : (
                  <>
                    <button className="cb-btn-blue" type="button" onClick={() => openContact(baseService.title)}>
                      <span>Gửi nhu cầu nhân lực</span>
                      <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <a className="cb-btn-outline" href="#service-process">
                      Khám phá quy trình triển khai
                    </a>
                    {slug === 'labor-supply' && (
                      <Link className="service-inline-link" to={subnavigation['/jobs'][0][0]}>
                        Xem việc phổ thông
                      </Link>
                    )}
                    {slug === 'recruitment' && (
                      <Link className="service-inline-link" to={subnavigation['/jobs'][1][0]}>
                        Xem việc tay nghề
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>

            {consulting ? (
              <div className="cb-svc-pain-checklist" aria-label="Dấu hiệu doanh nghiệp cần chuẩn hóa">
                <figure className="md-masthead-figure cb-svc-setup-thumb">
                  <img
                    src={heroResponsive?.src ?? service.image}
                    srcSet={heroResponsive?.srcSet}
                    sizes={heroResponsive?.sizes}
                    width={heroResponsive?.width ?? 1280}
                    height={heroResponsive?.height ?? 720}
                    alt={service.alt}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                  />
                </figure>
                <ul>
                  {bp.painPoints.slice(0, 5).map(point => (
                    <li key={point.title}>
                      <XCircle size={18} strokeWidth={1.75} aria-hidden="true" />
                      <div>
                        <strong>{point.title}</strong>
                        <span>{point.text}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className={`cb-svc-hero-media${education ? ' cb-svc-hero-media--framed' : ''}`}>
                <figure className="md-masthead-figure cb-svc-hero-figure">
                  {heroV6 ? (
                    <picture>
                      <source
                        type="image/avif"
                        srcSet={heroV6.widths.map(w => `/WebMinhDuc/assets/minhduc-v6/${heroV6.stem}-${w}.avif ${w}w`).join(', ')}
                        sizes={heroSizes}
                      />
                      <source
                        type="image/webp"
                        srcSet={heroV6.widths.map(w => `/WebMinhDuc/assets/minhduc-v6/${heroV6.stem}-${w}.webp ${w}w`).join(', ')}
                        sizes={heroSizes}
                      />
                      <img
                        src={heroV6.fallback}
                        sizes={heroSizes}
                        width={heroV6.width}
                        height={heroV6.height}
                        alt={heroV6.alt ? t(heroV6.alt) : service.alt}
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                      />
                    </picture>
                  ) : (
                    <img
                      src={heroResponsive?.src ?? service.image}
                      srcSet={heroResponsive?.srcSet}
                      sizes={heroResponsive?.sizes}
                      width={heroResponsive?.width ?? 1280}
                      height={heroResponsive?.height ?? 720}
                      alt={service.alt}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                  )}
                </figure>
                {!education && (
                  <div className="cb-svc-float-badge">
                    <CheckCircle2 size={18} strokeWidth={1.75} aria-hidden="true" />
                    <span>{bp.heroBadge}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Variant Bodies strictly conforming to PO Refs 03-07 */}
      {consulting ? (
        <>
          <section className="section cb-svc-setup-meaning">
            <div className="cb-container">
              <p className="pub-eyebrow">THIẾT LẬP HỆ THỐNG BÀI BẢN</p>
              <h2>Chuyển từ quản trị theo thói quen sang vận hành chuẩn hóa</h2>
              <p>
                Khi doanh nghiệp mở rộng quy mô, cách làm việc phụ thuộc cá nhân dễ tạo ra điểm nghẽn giữa các phòng ban. Minh Đức Vina đồng hành khảo sát, thiết kế cấu trúc và chuyển giao quy trình để đội ngũ chủ động vận hành lâu dài.
              </p>
            </div>
          </section>

          <section className="section cb-svc-setup-intro">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--center">
                <p className="pub-eyebrow">GIẢI PHÁP TỔNG THỂ</p>
                <h2>
                  Giải pháp Thiết lập Hệ thống Quản trị{' '}
                  <span className="cb-heading-accent">Toàn diện</span>
                </h2>
                <p>Xây dựng đồng bộ cơ cấu tổ chức, luồng quy trình làm việc và công cụ quản trị phù hợp quy mô từng doanh nghiệp.</p>
                <ul className="cb-setup-pillar-dots" aria-label="4 khối thiết lập trọng tâm">
                  <li>Nhân sự</li>
                  <li>Marketing</li>
                  <li>Tài chính</li>
                  <li>Quy trình vận hành &amp; sản xuất</li>
                </ul>
              </div>
              <BusinessSetupDiagram />
            </div>
          </section>

          <section id="service-process" className="section cb-svc-roadmap-band">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--center">
                <p className="pub-eyebrow">LỘ TRÌNH TRIỂN KHAI</p>
                <h2>
                  {bp.processHeading}{' '}
                  <span className="cb-heading-accent">{bp.processAccent}</span>
                </h2>
              </div>
              <ol className="cb-svc-roadmap-grid">
                {bp.processSteps.slice(0, 5).map((item, idx) => (
                  <li key={item.step}>
                    <RevealFrame delay={(idx % 3) as 0 | 1 | 2}>
                      <span className="cb-roadmap-num">{String(idx + 1).padStart(2, '0')}</span>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </RevealFrame>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="section cb-svc-target-band">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--center">
                <p className="pub-eyebrow">ĐỐI TƯỢNG PHÙ HỢP</p>
                <h2>
                  {bp.benefitsHeading}{' '}
                  <span className="cb-heading-accent">{bp.benefitsAccent}</span>
                </h2>
              </div>
              <div className="cb-setup-target-grid">
                <div className="cb-setup-target-col">
                  {bp.benefits.slice(0, 2).map(b => (
                    <article key={b.title} className="cb-setup-target-card">
                      <h3>{b.title}</h3>
                      <p>{b.text}</p>
                    </article>
                  ))}
                </div>
                <figure className="cb-setup-center-photo">
                  {consulting ? (
                    <picture>
                      <source
                        type="image/avif"
                        srcSet={[480, 720, 1200, 1600, 1672].map(w => `/WebMinhDuc/assets/minhduc-v6/svc-hrconsult-landscape-${w}.avif ${w}w`).join(', ')}
                        sizes="(max-width: 767px) calc(100vw - 58px), (max-width: 1023px) calc(100vw - 82px), 380px"
                      />
                      <source
                        type="image/webp"
                        srcSet={[480, 720, 1200, 1600, 1672].map(w => `/WebMinhDuc/assets/minhduc-v6/svc-hrconsult-landscape-${w}.webp ${w}w`).join(', ')}
                        sizes="(max-width: 767px) calc(100vw - 58px), (max-width: 1023px) calc(100vw - 82px), 380px"
                      />
                      <img
                        src="/WebMinhDuc/assets/minhduc-v6/svc-hrconsult-landscape-1200.webp"
                        sizes="(max-width: 767px) calc(100vw - 58px), (max-width: 1023px) calc(100vw - 82px), 380px"
                        className="hr2b-zoom-media"
                        width={1200}
                        height={675}
                        alt={bp.capabilitiesPhotoAlt}
                        loading="lazy"
                        decoding="async"
                      />
                    </picture>
                  ) : (
                    <img
                      src={capPhotoResponsive?.src ?? bp.capabilitiesPhoto}
                      srcSet={capPhotoResponsive?.srcSet}
                      sizes={capPhotoResponsive?.sizes}
                      className="hr2b-zoom-media"
                      width={capPhotoResponsive?.width ?? 1280}
                      height={capPhotoResponsive?.height ?? 720}
                      alt={bp.capabilitiesPhotoAlt}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                </figure>
                <div className="cb-setup-target-col">
                  {bp.benefits.slice(2, 4).map(b => (
                    <article key={b.title} className="cb-setup-target-card">
                      <h3>{b.title}</h3>
                      <p>{b.text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="section cb-svc-packages-band">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--center">
                <p className="pub-eyebrow">PHẠM VI TRIỂN KHAI THAM KHẢO</p>
                <h2>
                  4 Nhóm gói hỗ trợ{' '}
                  <span className="cb-heading-accent">theo mục tiêu doanh nghiệp</span>
                </h2>
                <p>Phạm vi và chi phí cụ thể được thống nhất sau buổi khảo sát hiện trạng thực tế — không áp dụng mức giá cố định chung.</p>
              </div>
              <div className="cb-setup-packages-grid">
                {setupPackages.map(pkg => (
                  <article key={pkg.name} className="cb-setup-pkg-card">
                    <header className="cb-setup-pkg-head">
                      <h3>{pkg.name}</h3>
                      <p>{pkg.tagline}</p>
                    </header>
                    <ul>
                      {pkg.items.map(line => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                    <div className="cb-setup-pkg-foot">
                      <button type="button" className="cb-btn-blue" onClick={() => openContact(baseService.title)}>
                        Trao đổi khảo sát
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="section cb-setup-proof-band">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--center">
                <p className="pub-eyebrow">CAM KẾT ĐỒNG HÀNH THỰC TẾ</p>
                <h2>
                  Nguyên tắc triển khai{' '}
                  <span className="cb-heading-accent">bám sát thực tế doanh nghiệp</span>
                </h2>
              </div>
              <div className="cb-setup-proof-grid">
                {setupCapabilityProofs.map((proof, idx) => {
                  const Icon = proofIcons[idx % proofIcons.length];
                  return (
                    <article key={proof.title} className="cb-setup-proof-card pub-on-dark">
                      <span className="cb-setup-proof-avatar" aria-hidden="true">
                        <Icon size={24} strokeWidth={1.9} />
                      </span>
                      <h3>{proof.title}</h3>
                      <p className="cb-setup-proof-sub">{proof.subtitle}</p>
                      <p className="cb-setup-proof-copy">{proof.text}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          <CompactSetupContact service={baseService.title} />
        </>
      ) : education ? (
        <>
          <ServiceDecision service={service} />

          <section id="service-process" className="section cb-svc-roadmap-band">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--center">
                <p className="pub-eyebrow">QUY TRÌNH TÌM HIỂU</p>
                <h2>
                  {bp.processHeading}{' '}
                  <span className="cb-heading-accent">{bp.processAccent}</span>
                </h2>
              </div>
              <ol className="cb-svc-roadmap-grid cb-svc-roadmap-grid--4">
                {bp.processSteps.map((item, idx) => (
                  <li key={item.step}>
                    <span className="cb-roadmap-num">{String(idx + 1).padStart(2, '0')}</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </li>
                ))}
              </ol>
              <div className="cb-edu-process-cta">
                <Link className="cb-edu-outline-btn" to="/education">
                  <span>Xem các chương trình tuyển sinh</span>
                  <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          <AdmissionsCoopBand />
        </>
      ) : (
        <>
          <section className="section cb-svc-pain-band">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--inline">
                <p className="pub-eyebrow">{bp.painEyebrow}</p>
                <h2>
                  {bp.painHeading}{' '}
                  <span className="cb-heading-accent">{bp.painHeadingAccent}</span>
                </h2>
              </div>
              <div className="cb-svc-pain-grid">
                {bp.painPoints.map((point, index) => (
                  <RevealFrame key={point.title} delay={(index % 2) as 0 | 1}>
                    <article className="cb-pain-card">
                      <span className="cb-pain-icon" aria-hidden="true">
                        <AlertTriangle size={20} strokeWidth={1.9} />
                      </span>
                      <div>
                        <h3>{point.title}</h3>
                        <p>{point.text}</p>
                      </div>
                    </article>
                  </RevealFrame>
                ))}
              </div>
            </div>
          </section>

          <ServiceProcessStepper
            steps={bp.processSteps}
            eyebrow="QUY TRÌNH 6 BƯỚC"
            heading={bp.processHeading}
            accent={bp.processAccent}
          />

          <section className="section cb-svc-benefits-band">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--inline">
                <p className="pub-eyebrow">LỢI ÍCH CỐT LÕI</p>
                <h2>
                  {bp.benefitsHeading}{' '}
                  <span className="cb-heading-accent">{bp.benefitsAccent}</span>
                </h2>
              </div>
              <div className="cb-benefits-grid">
                {bp.benefits.map((item, idx) => {
                  const Icon = benefitIcons[idx % benefitIcons.length];
                  return (
                    <RevealFrame key={item.title} delay={(idx % 3) as 0 | 1 | 2}>
                      <article className="cb-benefit-card">
                        <div className="cb-benefit-head">
                          <span className="cb-benefit-icon" aria-hidden="true">
                            <Icon size={20} strokeWidth={1.9} />
                          </span>
                          <span className="cb-benefit-num" aria-hidden="true">
                            <svg viewBox="0 0 42 28" width="42" height="28" focusable="false" aria-hidden="true">
                              <text x="41" y="24" textAnchor="end" fill="rgba(23, 100, 199, 0.16)" fontSize="26" fontWeight="800" fontFamily="inherit">{`0${idx + 1}`}</text>
                            </svg>
                          </span>
                        </div>
                        <h3>{item.title}</h3>
                        <p>{item.text}</p>
                      </article>
                    </RevealFrame>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="section cb-svc-capabilities-band">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--inline">
                <p className="pub-eyebrow">NĂNG LỰC TRIỂN KHAI</p>
                <h2>
                  {bp.capabilitiesHeading}{' '}
                  <span className="cb-heading-accent">{bp.capabilitiesAccent}</span>
                </h2>
              </div>
              <div className="cb-capabilities-grid">
                <div className="cb-capabilities-copy">
                  <ul className="cb-capabilities-list">
                    {bp.capabilities.map((cap, idx) => {
                      const Icon = capabilityIcons[idx % capabilityIcons.length];
                      return (
                        <li key={cap.title} className="cb-cap-row">
                          <span className="cb-cap-icon" aria-hidden="true">
                            <Icon size={20} strokeWidth={1.85} />
                          </span>
                          <div>
                            <strong>{cap.title}</strong>
                            <span>{cap.text}</span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div className="cb-capabilities-media">
                  {recruitment ? (
                    <picture>
                      <source
                        type="image/avif"
                        srcSet="/WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-480.avif 480w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-720.avif 720w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-1200.avif 1200w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-1448.avif 1448w"
                        sizes="(max-width: 630px) calc(100vw - 42px), (max-width: 1023px) 589px, (max-width: 1244px) calc(42vw - 30px), (max-width: 1343px) calc(44vw - 55px), 537px"
                      />
                      <source
                        type="image/webp"
                        srcSet="/WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-480.webp 480w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-720.webp 720w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-1200.webp 1200w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-1448.webp 1448w"
                        sizes="(max-width: 630px) calc(100vw - 42px), (max-width: 1023px) 589px, (max-width: 1244px) calc(42vw - 30px), (max-width: 1343px) calc(44vw - 55px), 537px"
                      />
                      <img
                        src="/WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-1200.webp"
                        className="hr2b-zoom-media"
                        width={1200}
                        height={900}
                        alt={bp.capabilitiesPhotoAlt}
                        loading="lazy"
                        decoding="async"
                      />
                    </picture>
                  ) : (
                    <img
                      src={capPhotoResponsive?.src ?? bp.capabilitiesPhoto}
                      srcSet={capPhotoResponsive?.srcSet}
                      sizes={capPhotoResponsive?.sizes}
                      className="hr2b-zoom-media"
                      width={capPhotoResponsive?.width ?? 1280}
                      height={capPhotoResponsive?.height ?? 720}
                      alt={bp.capabilitiesPhotoAlt}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <ul className="cb-capabilities-overlay">
                    {bp.capabilityChecklist.map(line => (
                      <li key={line}>
                        <CheckCircle2 size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {recruitment && (
            <section className="section cb-svc-onboarding-band">
              <div className="cb-container">
                <div className="cb-svc-band-head cb-svc-band-head--inline">
                  <p className="pub-eyebrow">CÁCH BẮT ĐẦU HỢP TÁC</p>
                  <h2>
                    4 bước đơn giản{' '}
                    <span className="cb-heading-accent">để bắt đầu phối hợp tìm kiếm.</span>
                  </h2>
                </div>
                <div className="cb-onboarding-grid">
                  {[
                    ['01', 'Gửi yêu cầu vị trí', 'Chia sẻ tên vị trí, địa điểm và tiêu chí kỹ năng cơ bản qua biểu mẫu.'],
                    ['02', 'Xác nhận đầu mối', 'Đội tư vấn Minh Đức Vina liên hệ xác nhận thông tin và xếp lịch trao đổi.'],
                    ['03', 'Thống nhất chân dung', 'Làm rõ năng lực bắt buộc, kinh nghiệm mong muốn và quy trình đánh giá.'],
                    ['04', 'Triển khai sàng lọc', 'Bắt đầu tìm kiếm, cập nhật hồ sơ ứng viên và phối hợp phỏng vấn.'],
                  ].map(([num, head, desc]) => (
                    <article key={num} className="cb-onboarding-card">
                      <span>{num}</span>
                      <h3>{head}</h3>
                      <p>{desc}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}

          <section className="section container info-faq-section service-faq">
            <div className="cb-svc-band-head cb-svc-band-head--inline cb-svc-faq-head">
              <p className="pub-eyebrow">CÂU HỎI THƯỜNG GẶP</p>
              <h2>Những điều doanh nghiệp thường hỏi trước khi hợp tác</h2>
            </div>
            <FAQ questions={service.questions} />
          </section>

          <section className="cb-service-cta-band pub-on-dark">
            <BrandFlowWave />
            <div className="cb-container cb-service-cta-row">
              <div className="cb-service-cta-copy">
                <h2>{bp.ctaHeading}</h2>
                <p>{bp.ctaText}</p>
              </div>
              <div className="cb-service-cta-actions">
                <button className="cb-btn-white-blue" type="button" onClick={() => openContact(baseService.title)}>
                  <span>{bp.ctaButton}</span>
                  <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        </>
      )}

      <nav className="cb-service-pager" aria-label="Điều hướng giữa các dịch vụ">
        <div className="cb-container cb-service-pager-grid">
          <Link className="cb-pager-link" to={`/services/${prevService.slug}`}>
            <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>
              <small>DỊCH VỤ TRƯỚC</small>
              <strong>{prevService.title}</strong>
            </span>
          </Link>
          <Link className="cb-pager-all" to="/services">Tất cả dịch vụ</Link>
          <Link className="cb-pager-link cb-pager-link--next" to={`/services/${nextService.slug}`}>
            <span>
              <small>XEM TIẾP DỊCH VỤ</small>
              <strong>{nextService.title}</strong>
            </span>
            <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </nav>
    </div>
  );
}
