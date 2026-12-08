import {useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  User,
} from 'lucide-react';
import {company} from './company';
import {createDemoSubmission} from './demo-submissions';
import {canSubmitForm, getCmsServerSnapshot, getCmsSnapshot, subscribeCms} from './cms-demo-store';
import {useLocale} from './i18n';
import {translate} from './i18n-runtime/catalog';
import {RevealFrame} from './motion';
import {identityFieldError} from './sharedformvalidation';
import './contact-home.css';

type DemoRecord = ReturnType<typeof createDemoSubmission>;

interface ServiceOption {
  id: string;
  label: string;
}

const HOME_SERVICE_OPTIONS: ServiceOption[] = [
  {id: 'labor-supply', label: 'Cung ứng nhân lực'},
  {id: 'labor-leasing', label: 'Cho thuê lại lao động'},
  {id: 'recruitment', label: 'Tuyển dụng nhân sự cấp cao'},
  {id: 'hr-consulting', label: 'Tư vấn setup & vận hành doanh nghiệp'},
  {id: 'college-admissions', label: 'Tư vấn tuyển sinh Đại học / Cao đẳng'},
  {id: 'other', label: 'Khác'},
];

const SERVICE_ID_SET = new Set(HOME_SERVICE_OPTIONS.map(option => option.id));

export function HomeContact() {
  const location = useLocation();
  const locale = useLocale();
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const receiptHeadingRef = useRef<HTMLHeadingElement>(null);
  const attemptedRef = useRef(false);
  const submittingRef = useRef(false);
  const formId = useId();
  const [emailUser, emailDomain] = company.email.split('@');

  const [selectedService, setSelectedService] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<DemoRecord | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);

  useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const formEnabled = canSubmitForm('F02');
  const tr = (text: string) => translate(text, locale);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const paramService = params.get('service') ?? '';
    if (SERVICE_ID_SET.has(paramService)) {
      setSelectedService(paramService);
      setErrors(prev => (prev.service ? {...prev, service: ''} : prev));
    }
  }, [location.search]);

  useEffect(() => {
    if (location.hash === '#business-contact') {
      setFocusRequest(count => count + 1);
    }
    const onHashChange = () => {
      if (window.location.hash === '#business-contact') {
        setFocusRequest(count => count + 1);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [location.key, location.hash]);

  useEffect(() => {
    if (!focusRequest || receipt) return;
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      sectionRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus({preventScroll: true});
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [focusRequest, receipt]);

  useEffect(() => {
    if (receipt) {
      receiptHeadingRef.current?.focus();
    }
  }, [receipt]);

  const validateSingle = (fieldName: string, value: string): string => {
    if (fieldName === 'service') {
      return value ? '' : 'Vui lòng chọn dịch vụ quan tâm.';
    }
    if (fieldName === 'name' || fieldName === 'phone' || fieldName === 'email') {
      return identityFieldError(fieldName, value);
    }
    return '';
  };

  const recheckField = (event: FormEvent<HTMLFormElement>) => {
    const target = event.target as {name?: unknown; value?: unknown} | null;
    if (!target || typeof target.name !== 'string' || typeof target.value !== 'string') {
      return;
    }
    const fieldName = target.name;
    if (!attemptedRef.current && !errors[fieldName]) return;
    const nextMessage = validateSingle(fieldName, target.value);
    setErrors(prev => {
      if ((prev[fieldName] ?? '') === nextMessage) return prev;
      return {...prev, [fieldName]: nextMessage};
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    if (!canSubmitForm('F02')) {
      setErrors({service: 'Biểu mẫu tiếp nhận thông tin đang tạm khóa.'});
      return;
    }

    const currentForm = formRef.current;
    if (!currentForm) return;
    const data = new FormData(currentForm);
    const val = (key: string) => String(data.get(key) ?? '').trim();

    const nextErrors: Record<string, string> = {};
    for (const key of ['name', 'phone', 'email', 'service']) {
      const msg = validateSingle(key, val(key));
      if (msg) nextErrors[key] = msg;
    }

    attemptedRef.current = true;
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      requestAnimationFrame(() => {
        currentForm.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    submittingRef.current = true;
    const serviceId = val('service');
    const chosenService = HOME_SERVICE_OPTIONS.find(option => option.id === serviceId);
    const companyName = val('company');
    const notesText = val('notes');

    const record = createDemoSubmission({
      type: 'F02',
      name: val('name'),
      phone: val('phone'),
      source: 'home-business',
      linkId: chosenService?.id ?? 'other',
      detail: notesText || chosenService?.label || undefined,
      fields: {
        email: val('email'),
        company: companyName,
        serviceId: chosenService?.id ?? 'other',
        service: chosenService?.label ?? '',
        notes: notesText,
        message: notesText,
      },
    });
    setReceipt(record);
    submittingRef.current = false;
  };

  const handleReset = () => {
    attemptedRef.current = false;
    setErrors({});
    const paramService = new URLSearchParams(location.search).get('service') ?? '';
    setSelectedService(SERVICE_ID_SET.has(paramService) ? paramService : '');
    setReceipt(null);
    requestAnimationFrame(() => {
      sectionRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus({preventScroll: true});
    });
  };

  const fieldErrorId = (fieldName: string) => (errors[fieldName] ? `${formId}-${fieldName}-error` : undefined);
  const serviceSummary = HOME_SERVICE_OPTIONS.find(option => option.id === (receipt?.fields?.serviceId ?? ''))?.label ?? receipt?.fields?.service ?? '';

  return (
    <section
      ref={sectionRef}
      id="business-contact"
      tabIndex={-1}
      aria-labelledby="business-heading"
      className="home-b2b-contact pub-contact pub-type"
    >
      <div className="home-content-width">
        <div className="pub-contact-panel">
          <picture className="pub-contact-media" aria-hidden="true">
            <source
              type="image/avif"
              srcSet="/WebMinhDuc/assets/minhduc-pub/industrial-campus-640.avif 640w, /WebMinhDuc/assets/minhduc-pub/industrial-campus-1024.avif 1024w"
              sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) calc(100vw - 64px), min(1320px, calc(100vw - 144px))"
            />
            <source
              type="image/webp"
              srcSet="/WebMinhDuc/assets/minhduc-pub/industrial-campus-640.webp 640w, /WebMinhDuc/assets/minhduc-pub/industrial-campus-1024.webp 1024w"
              sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) calc(100vw - 64px), min(1320px, calc(100vw - 144px))"
            />
            <img
              className="pub-contact-backdrop"
              src="/WebMinhDuc/assets/minhduc-pub/industrial-campus-1024.webp"
              alt=""
              width={1024}
              height={576}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
            />
          </picture>

          <RevealFrame effect="up" className="pub-contact-info pub-on-dark">
            <span className="pub-eyebrow pub-contact-eyebrow">Liên hệ với chúng tôi</span>
            <h2 id="business-heading" className="pub-contact-heading">
              <span>Chuyển đổi vấn đề nhân sự thành</span>{' '}
              <span className="pub-contact-highlight">giải pháp</span>
            </h2>
            <p className="pub-contact-lead">
              Dù bạn đang tìm việc làm phù hợp hay cần tư vấn cung ứng nhân lực cho nhà máy, hãy để lại thông tin để Minh Đức Vina đồng hành và trao đổi phương án phù hợp.
            </p>
          </RevealFrame>

          <RevealFrame effect="up" delayMs={240} className="pub-contact-card-frame" contentClassName="pub-contact-card">
            <div className="pub-contact-card-head">
              <p className="pub-contact-card-eyebrow">Tiếp nhận thông tin chung</p>
              <h3 className="pub-contact-card-title">
                <FileText size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>Để lại thông tin nhận tư vấn</span>
              </h3>
              <p className="pub-contact-card-intro">
                Dành cho ứng viên, người lao động và doanh nghiệp cần trao đổi nhanh.
              </p>
            </div>

            {receipt ? (
              <div className="form-success" role="status">
                <CheckCircle2 size={36} strokeWidth={1.75} aria-hidden="true" />
                <h4 ref={receiptHeadingRef} tabIndex={-1} className="pub-contact-receipt-heading">
                  Đã hoàn tất gửi thử
                </h4>
                <p>Dữ liệu mẫu chỉ giữ trong bộ nhớ phiên trang; không gửi ra ngoài. Không dùng thông tin thật.</p>
                <dl className="pub-contact-receipt-meta">
                  <div>
                    <dt>Mã tham chiếu demo</dt>
                    <dd>{receipt.id}</dd>
                  </div>
                  {receipt.fields?.company && (
                    <div>
                      <dt>Tên công ty</dt>
                      <dd>{receipt.fields.company}</dd>
                    </div>
                  )}
                  {serviceSummary && (
                    <div>
                      <dt>Chọn dịch vụ quan tâm</dt>
                      <dd>{tr(serviceSummary)}</dd>
                    </div>
                  )}
                </dl>
                <div className="pub-contact-receipt-actions">
                  <Link className="btn" to={`/admin-demo?type=F02&id=${receipt.id}`}>
                    <span>Xem hồ sơ mẫu</span> F02
                  </Link>
                  <button type="button" className="text-link" onClick={handleReset}>
                    Gửi yêu cầu mới
                  </button>
                </div>
              </div>
            ) : (
              <form
                ref={formRef}
                className="contact-form pub-home-contact-form"
                aria-describedby={`${formId}-requirements`}
                noValidate
                onInput={recheckField}
                onChange={recheckField}
                onSubmit={handleSubmit}
              >
                <p className="form-disclaimer">
                  Dữ liệu mẫu chỉ giữ trong bộ nhớ phiên trang; không gửi ra ngoài. Không dùng thông tin thật.
                </p>
                <p id={`${formId}-requirements`} className="form-requirements">
                  Các trường có dấu * là bắt buộc.
                </p>

                <div className="form-grid">
                  <label>
                    <span>
                      Họ và tên <span aria-hidden="true">*</span>
                    </span>
                    <span className="pub-input-wrap">
                      <User className="pub-input-icon" size={17} strokeWidth={1.75} aria-hidden="true" />
                      <input
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder={tr('Nhập họ và tên')}
                        aria-invalid={!!errors.name}
                        aria-describedby={fieldErrorId('name')}
                      />
                    </span>
                    {errors.name && (
                      <span id={fieldErrorId('name')} className="field-error" role="alert">
                        {tr(errors.name)}
                      </span>
                    )}
                  </label>

                  <label>
                    <span>
                      Số điện thoại <span aria-hidden="true">*</span>
                    </span>
                    <span className="pub-input-wrap">
                      <Phone className="pub-input-icon" size={17} strokeWidth={1.75} aria-hidden="true" />
                      <input
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        placeholder={tr('Số điện thoại liên hệ')}
                        aria-invalid={!!errors.phone}
                        aria-describedby={fieldErrorId('phone')}
                      />
                    </span>
                    {errors.phone && (
                      <span id={fieldErrorId('phone')} className="field-error" role="alert">
                        {tr(errors.phone)}
                      </span>
                    )}
                  </label>

                  <label>
                    <span>
                      Email <span className="form-optional">(không bắt buộc)</span>
                    </span>
                    <span className="pub-input-wrap">
                      <Mail className="pub-input-icon" size={17} strokeWidth={1.75} aria-hidden="true" />
                      <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="name@company.com"
                        aria-invalid={!!errors.email}
                        aria-describedby={fieldErrorId('email')}
                      />
                    </span>
                    {errors.email && (
                      <span id={fieldErrorId('email')} className="field-error" role="alert">
                        {tr(errors.email)}
                      </span>
                    )}
                  </label>

                  <label>
                    <span>
                      Tên công ty <span className="form-optional">(không bắt buộc)</span>
                    </span>
                    <span className="pub-input-wrap">
                      <Building2 className="pub-input-icon" size={17} strokeWidth={1.75} aria-hidden="true" />
                      <input
                        name="company"
                        type="text"
                        autoComplete="organization"
                        placeholder={tr('Tên công ty hoặc đơn vị')}
                      />
                    </span>
                  </label>

                  <label className="full-field">
                    <span>
                      Chọn dịch vụ quan tâm <span aria-hidden="true">*</span>
                    </span>
                    <span className="pub-input-wrap">
                      <Briefcase className="pub-input-icon" size={17} strokeWidth={1.75} aria-hidden="true" />
                      <select
                        name="service"
                        required
                        value={selectedService}
                        onChange={event => setSelectedService(event.target.value)}
                        aria-invalid={!!errors.service}
                        aria-describedby={fieldErrorId('service')}
                      >
                        <option value="">{tr('Chọn dịch vụ quan tâm')}</option>
                        {HOME_SERVICE_OPTIONS.map(option => (
                          <option key={option.id} value={option.id}>
                            {tr(option.label)}
                          </option>
                        ))}
                      </select>
                    </span>
                    {errors.service && (
                      <span id={fieldErrorId('service')} className="field-error" role="alert">
                        {tr(errors.service)}
                      </span>
                    )}
                  </label>

                  <label className="full-field">
                    <span>
                      Ghi chú <span className="form-optional">(không bắt buộc)</span>
                    </span>
                    <span className="pub-input-wrap pub-input-wrap--textarea">
                      <MessageSquare className="pub-input-icon" size={17} strokeWidth={1.75} aria-hidden="true" />
                      <textarea
                        name="notes"
                        rows={2}
                        placeholder={tr('Mô tả ngắn nhu cầu tuyển dụng hoặc câu hỏi của bạn')}
                      />
                    </span>
                  </label>
                </div>

                {!formEnabled && (
                  <p className="field-error" role="status">
                    Biểu mẫu tiếp nhận thông tin đang tạm khóa.
                  </p>
                )}

                <button className="btn" type="submit" disabled={!formEnabled}>
                  <Send size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Gửi yêu cầu tư vấn</span>
                </button>
              </form>
            )}

            <Link className="pub-contact-privacy" to="/privacy-policy">
              Chính sách bảo mật
            </Link>
          </RevealFrame>

          <ul className="pub-contact-list pub-on-dark">
            <li>
              <a className="pub-contact-item pub-contact-link" href={`tel:${company.tel}`}>
                <span className="pub-contact-icon" aria-hidden="true"><Phone size={19} strokeWidth={1.75} /></span>
                <span className="pub-contact-item-body">
                  <span className="pub-contact-item-label">Hotline</span>
                  <strong className="pub-contact-item-value pub-contact-num">{company.phone}</strong>
                </span>
              </a>
            </li>
            <li>
              <a className="pub-contact-item pub-contact-link" href={`mailto:${company.email}`}>
                <span className="pub-contact-icon" aria-hidden="true"><Mail size={19} strokeWidth={1.75} /></span>
                <span className="pub-contact-item-body">
                  <span className="pub-contact-item-label">Email</span>
                  <strong className="pub-contact-item-value pub-contact-email">
                    {emailDomain ? <>{emailUser}@<wbr />{emailDomain}</> : company.email}
                  </strong>
                </span>
              </a>
            </li>
            <li>
              <div className="pub-contact-item">
                <span className="pub-contact-icon" aria-hidden="true"><MapPin size={19} strokeWidth={1.75} /></span>
                <span className="pub-contact-item-body">
                  <span className="pub-contact-item-label">Văn phòng</span>
                  <strong className="pub-contact-item-value">{company.offices[0].address}</strong>
                </span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
