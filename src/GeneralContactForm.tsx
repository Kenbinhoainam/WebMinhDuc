import {useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type RefObject} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {Briefcase, Building2, CheckCircle2, ChevronDown, Mail, MessageSquare, Phone, Send, User} from 'lucide-react';
import {createDemoSubmission} from './demo-submissions';
import {canSubmitForm, getCmsServerSnapshot, getCmsSnapshot, subscribeCms} from './cms-demo-store';
import {useLocale} from './i18n';
import {translate} from './i18n-runtime/catalog';
import {identityFieldError} from './sharedformvalidation';
import './general-contact-form.css';

export interface GeneralServiceOption {
  id: string;
  label: string;
}

export const GENERAL_SERVICE_OPTIONS: readonly GeneralServiceOption[] = [
  {id: 'labor-supply', label: 'Cung ứng nhân lực'},
  {id: 'labor-leasing', label: 'Cho thuê lại lao động'},
  {id: 'recruitment', label: 'Tuyển dụng nhân sự cấp cao'},
  {id: 'hr-consulting', label: 'Tư vấn setup & vận hành doanh nghiệp'},
  {id: 'college-admissions', label: 'Tư vấn tuyển sinh Đại học / Cao đẳng'},
  {id: 'other', label: 'Khác'},
];

const SERVICE_ID_SET = new Set(GENERAL_SERVICE_OPTIONS.map(option => option.id));

export function resolveGeneralServiceId(raw?: string): string {
  const value = String(raw || '').trim();
  if (!value) return '';
  if (SERVICE_ID_SET.has(value)) return value;
  const normalized = value.toLowerCase();
  if (normalized.includes('tuyển sinh cao đẳng') || normalized.includes('đại học')) return 'college-admissions';
  if (normalized.includes('cung ứng')) return 'labor-supply';
  if (normalized.includes('cho thuê')) return 'labor-leasing';
  if (normalized.includes('headhunt') || normalized.includes('tay nghề') || normalized.includes('cấp cao')) return 'recruitment';
  if (normalized.includes('setup') || normalized.includes('phần mềm') || normalized.includes('tư vấn')) return 'hr-consulting';
  if (normalized === 'khác' || normalized === 'other') return 'other';
  return '';
}

type DemoRecord = ReturnType<typeof createDemoSubmission>;

export interface GeneralContactFormProps {
  source: 'home-business' | '/contact';
  variant: 'home' | 'contact';
  initialService?: string;
  focusTargetRef?: RefObject<HTMLElement | null>;
}

export function GeneralContactForm({source, variant, initialService, focusTargetRef}: GeneralContactFormProps) {
  const location = useLocation();
  const locale = useLocale();
  const formRef = useRef<HTMLFormElement>(null);
  const receiptHeadingRef = useRef<HTMLHeadingElement>(null);
  const attemptedRef = useRef(false);
  const submittingRef = useRef(false);
  const formId = useId();

  const [selectedService, setSelectedService] = useState(() => resolveGeneralServiceId(initialService));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<DemoRecord | null>(null);

  useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const formEnabled = canSubmitForm('F02');
  const tr = (text: string) => translate(text, locale);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const paramService = resolveGeneralServiceId(params.get('service') ?? initialService);
    if (paramService) {
      setSelectedService(paramService);
      setErrors(prev => (prev.service ? {...prev, service: ''} : prev));
    }
  }, [location.search, initialService]);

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
    const chosenService = GENERAL_SERVICE_OPTIONS.find(option => option.id === serviceId);
    const companyName = val('company');
    const notesText = val('notes');

    const record = createDemoSubmission({
      type: 'F02',
      name: val('name'),
      phone: val('phone'),
      source,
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
  };

  const handleReset = () => {
    submittingRef.current = false;
    attemptedRef.current = false;
    setErrors({});
    const params = new URLSearchParams(location.search);
    setSelectedService(resolveGeneralServiceId(params.get('service') ?? initialService));
    setReceipt(null);
    requestAnimationFrame(() => {
      const root = focusTargetRef?.current ?? formRef.current;
      root?.querySelector<HTMLElement>('[name="name"]')?.focus({preventScroll: true});
    });
  };

  const fieldErrorId = (fieldName: string) => (errors[fieldName] ? `${formId}-${fieldName}-error` : undefined);
  const serviceSummary = GENERAL_SERVICE_OPTIONS.find(option => option.id === (receipt?.fields?.serviceId ?? ''))?.label
    ?? receipt?.fields?.service
    ?? '';

  if (receipt) {
    return (
      <div className="form-success" role="status">
        <CheckCircle2 size={36} aria-hidden="true" />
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
    );
  }

  return (
    <form
      ref={formRef}
      className={
        variant === 'home'
          ? 'contact-form mdv-general-form pub-home-contact-form'
          : 'contact-form mdv-general-form contact-general-form'
      }
      aria-describedby={`${formId}-requirements`}
      noValidate
      onInput={recheckField}
      onChange={recheckField}
      onSubmit={handleSubmit}
    >
      <div className="mdv-form-meta">
        <p className="form-disclaimer">
          Dữ liệu mẫu chỉ giữ trong bộ nhớ phiên trang; không gửi ra ngoài. Không dùng thông tin thật.
        </p>
        <p id={`${formId}-requirements`} className="form-requirements">
          Các trường có dấu * là bắt buộc.
        </p>
      </div>

      <div className="form-grid">
        <label>
          <span className="mdv-field-label">
            Họ và tên <span className="mdv-required-star" aria-hidden="true">*</span>
          </span>
          <span className="pub-input-wrap">
            <User className="pub-input-icon" size={16} strokeWidth={1.75} aria-hidden="true" />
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
          <span className="mdv-field-label">
            Số điện thoại <span className="mdv-required-star" aria-hidden="true">*</span>
          </span>
          <span className="pub-input-wrap">
            <Phone className="pub-input-icon" size={16} strokeWidth={1.75} aria-hidden="true" />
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
          <span className="mdv-field-label">Email</span>
          <span className="pub-input-wrap">
            <Mail className="pub-input-icon" size={16} strokeWidth={1.75} aria-hidden="true" />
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
          <span className="mdv-field-label">Tên công ty</span>
          <span className="pub-input-wrap">
            <Building2 className="pub-input-icon" size={16} strokeWidth={1.75} aria-hidden="true" />
            <input
              name="company"
              type="text"
              autoComplete="organization"
              placeholder={tr('Tên công ty hoặc đơn vị')}
            />
          </span>
        </label>

        <label className="full-field">
          <span className="mdv-field-label">
            Chọn dịch vụ quan tâm <span className="mdv-required-star" aria-hidden="true">*</span>
          </span>
          <span className="pub-input-wrap">
            <Briefcase className="pub-input-icon" size={16} strokeWidth={1.75} aria-hidden="true" />
            <select
              name="service"
              required
              value={selectedService}
              data-empty={!selectedService ? 'true' : undefined}
              onChange={event => setSelectedService(event.target.value)}
              aria-invalid={!!errors.service}
              aria-describedby={fieldErrorId('service')}
            >
              <option value="">{tr('Chọn dịch vụ quan tâm')}</option>
              {GENERAL_SERVICE_OPTIONS.map(option => (
                <option key={option.id} value={option.id}>
                  {tr(option.label)}
                </option>
              ))}
            </select>
            <ChevronDown className="pub-select-chevron" size={16} strokeWidth={1.75} aria-hidden="true" />
          </span>
          {errors.service && (
            <span id={fieldErrorId('service')} className="field-error" role="alert">
              {tr(errors.service)}
            </span>
          )}
        </label>

        <label className="full-field">
          <span className="mdv-field-label">Ghi chú</span>
          <span className="pub-input-wrap pub-input-wrap--textarea">
            <MessageSquare className="pub-input-icon" size={16} strokeWidth={1.75} aria-hidden="true" />
            <textarea
              name="notes"
              rows={variant === 'home' ? 2 : 3}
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
        <Send size={16} strokeWidth={1.85} aria-hidden="true" />
        <span>Gửi yêu cầu tư vấn</span>
      </button>
    </form>
  );
}
