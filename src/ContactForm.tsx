import {useEffect, useId, useRef, useState, type FormEvent} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {CheckCircle2} from 'lucide-react';
import {createDemoSubmission} from './demo-submissions';
import {identityFieldError} from './sharedformvalidation';
import {useTranslation} from './i18n';
import './form-experience-v16.css';

export type Mode = 'F01' | 'F02';
type Fields = Record<string, string>;
type FormProps = {
  initialService?: string;
  initialMode?: Mode;
  mode?: Mode;
  lockMode?: boolean;
  businessEntryKey?: string;
  source?: string;
  beforeSubmit?: () => boolean;
  onComplete?: (receiptId: string) => void;
  onNavigate?: () => void;
};

const services = [
  'Giới thiệu & cung ứng nhân lực', 'Cho thuê lao động', 'Headhunt & lao động tay nghề',
  'Tuyển sinh cao đẳng', 'Setup tổ chức & phần mềm doanh nghiệp',
];
const businessFields = ['company', 'email', 'location', 'jobrole', 'quantity', 'shift', 'needdate', 'service', 'notes'];

export function ModeSelector({mode, choose, generalFirst = false}: {mode: Mode; choose: (value: Mode) => void; generalFirst?: boolean}) {
  const modes: Mode[] = generalFirst ? ['F02', 'F01'] : ['F01', 'F02'];
  return <div className="form-mode" role="group" aria-label="Loại yêu cầu">
    {modes.map(value => <button key={value} type="button" data-contact-mode={value} aria-pressed={mode === value}
      onClick={() => choose(value)}>{value === 'F01' ? 'Gửi nhu cầu nhân lực' : 'Liên hệ chung'}</button>)}
  </div>;
}

export function ContactForm({initialMode = 'F01', mode: selectedMode, lockMode, businessEntryKey, ...props}: FormProps) {
  const [selection, setSelection] = useState({mode: initialMode, entryKey: businessEntryKey});
  const drafts = useRef<Record<Mode, Fields>>({F01: {}, F02: {}});
  if (businessEntryKey && businessEntryKey !== selection.entryKey) {
    // Restore the F01 draft only for an explicit workforce CTA, including a repeated visit after a receipt.
    setSelection({mode: 'F01', entryKey: businessEntryKey});
  }
  const mode = selectedMode ?? selection.mode;
  const fields = <ContactFields key={mode + ':' + (selection.entryKey ?? '')} {...props} mode={mode} draft={drafts.current[mode]}/>;
  if (lockMode || selectedMode !== undefined) return fields;
  return <div className="contact-form-switchable">
    <ModeSelector mode={mode} choose={next => setSelection(current => ({...current, mode: next}))}/>
    {fields}
  </div>;
}

function ContactFields({mode, draft, initialService, source, onComplete, onNavigate, beforeSubmit}:
  FormProps & {mode: Mode; draft: Fields}) {
  const t = useTranslation();
  const id = useId(), location = useLocation();
  const form = useRef<HTMLFormElement>(null), receiptHeading = useRef<HTMLHeadingElement>(null);
  const attempted = useRef(false), submitted = useRef(false), restarting = useRef(false);
  const [errors, setErrors] = useState<Fields>({});
  const [receipt, setReceipt] = useState('');
  const [receiptService, setReceiptService] = useState('');
  const optionalLabel = t({vi:'Tùy chọn',en:'Optional',zh:'选填',ko:'선택 사항',ja:'任意'});
  const service = initialService?.startsWith('Tuyển sinh cao đẳng') ? services[3] : services.find(item => item === initialService) ?? services[0];

  useEffect(() => {
    if (receipt) receiptHeading.current?.focus();
    else if (restarting.current) {
      form.current?.querySelector<HTMLInputElement>('[name=name]')?.focus();
      restarting.current = false;
    }
  }, [receipt]);

  function fieldError(name: string, value: string) {
    const trimmed = value.trim();
    if (name === 'phone' && !trimmed) return 'Vui lòng nhập số điện thoại.';
    if (mode === 'F01') {
      if (name === 'location' && !trimmed) return 'Vui lòng nhập địa điểm.';
      if (name === 'notes' && !trimmed) return 'Vui lòng nhập ghi chú.';
      if (name === 'quantity' && trimmed && (!Number.isInteger(Number(trimmed)) || Number(trimmed) < 1)) {
        return 'Vui lòng nhập số lượng từ 1 trở lên.';
      }
    }
    return identityFieldError(name, value);
  }

  function remember(event: FormEvent<HTMLFormElement>) {
    const field = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    const {name, value} = field;
    if (!name) return;
    draft[name] = value;
    if (attempted.current) {
      const error = fieldError(name, value);
      setErrors(previous => (previous[name] ?? '') === error ? previous : {...previous, [name]: error});
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted.current || (beforeSubmit && !beforeSubmit())) return;
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? '');
    const invalid: Fields = {};
    attempted.current = true;
    for (const key of data.keys()) {
      const error = fieldError(key, value(key));
      if (error) invalid[key] = error;
    }
    setErrors(invalid);
    if (Object.keys(invalid).length) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus());
      return;
    }
    submitted.current = true;
    const record = createDemoSubmission({
      type: mode, name: value('name'), phone: value('phone'), source: source || location.pathname,
      detail: value(mode === 'F01' ? 'notes' : 'message'),
      fields: Object.fromEntries((mode === 'F01' ? businessFields : ['email', 'message']).map(name => [name, value(name)])),
    });
    for (const key of Object.keys(draft)) delete draft[key];
    setReceiptService(mode === 'F01' ? value('service') : '');
    setReceipt(record.id);
    onComplete?.(record.id);
  }

  function field(name: string, label: string, type = 'text', required = false, autoComplete?: string) {
    const errorId = errors[name] ? id + '-' + name + '-error' : undefined;
    return <label className={type === 'textarea' ? 'full-field' : undefined}>
      {label} {required ? <span aria-hidden="true">*</span> : <span className="form-optional">({optionalLabel})</span>}
      {type === 'textarea' ? <textarea name={name} rows={4} defaultValue={draft[name]} required={required}
        aria-invalid={!!errors[name]} aria-describedby={errorId}/> :
        <input name={name} type={type} defaultValue={draft[name]} required={required} autoComplete={autoComplete}
          min={type === 'number' ? 1 : undefined} aria-invalid={!!errors[name]} aria-describedby={errorId}/>}
      {errors[name] && <small id={errorId} className="field-error">{errors[name]}</small>}
    </label>;
  }

  if (receipt) return <div className="form-success" role="status">
    <CheckCircle2 size={36} aria-hidden="true"/><h3 ref={receiptHeading} tabIndex={-1}>Đã hoàn tất gửi thử</h3>
    <p>Mã mô phỏng: <strong>{receipt}</strong></p>
    <p className="form-context"><strong>{mode === 'F01' ? 'Gửi nhu cầu nhân lực' : 'Liên hệ chung'}</strong>{receiptService && <><br/><span>{receiptService}</span></>}</p>
    <p>Biên nhận mẫu được giữ đến khi tải lại trang; thông tin không gửi ra ngoài.</p>
    <Link className="btn" to={'/admin-demo?type=' + mode + '&id=' + receipt} onClick={onNavigate}>Xem hồ sơ mẫu {mode}</Link>
    <button type="button" className="text-link" onClick={() => {restarting.current = true; submitted.current = false; attempted.current = false; setErrors({}); setReceiptService(''); setReceipt('');}}>Tạo yêu cầu thử mới</button>
  </div>;

  return <form ref={form} className="contact-form" aria-describedby={id + '-requirements'} noValidate onSubmit={submit} onInput={remember} onChange={remember}>
    <p className="form-disclaimer">Chỉ nhập dữ liệu mẫu. Biểu mẫu tạo biên nhận trong phiên này và không gửi thông tin ra ngoài.</p>
    <p className="form-requirements" id={id + '-requirements'}>Các trường có dấu * là bắt buộc.</p>
    <fieldset className="contact-fieldset"><legend>Thông tin liên hệ</legend>
      <div className="form-grid">
        {field('name', 'Người liên hệ', 'text', true, 'name')}
        {field('phone', 'Số điện thoại', 'tel', true, 'tel')}
        {field('email', 'Email', 'email', false, 'email')}
        {mode === 'F01' && field('company', 'Doanh nghiệp', 'text', false, 'organization')}
        {mode === 'F02' && field('message', 'Nội dung liên hệ', 'textarea')}
      </div>
    </fieldset>
    {mode === 'F01' && <fieldset className="contact-fieldset"><legend>Nhu cầu nhân lực</legend>
      <div className="form-grid">
        {field('location', 'Địa điểm làm việc', 'text', true)}
        {field('jobrole', 'Vị trí cần tuyển')}
        {field('quantity', 'Số lượng', 'number')}
        <label>Ca làm việc <span className="form-optional">({optionalLabel})</span><select name="shift" defaultValue={draft.shift ?? ''}><option value="">Chọn ca</option>
          {['Ngày','Đêm','Xoay ca','Khác'].map(shift => <option key={shift} value={shift}>{shift}</option>)}</select></label>
        {field('needdate', 'Ngày cần người', 'date')}
        <label>Dịch vụ quan tâm<select name="service" defaultValue={draft.service ?? service}>
          {services.map(item => <option key={item} value={item}>{item === 'Tuyển sinh cao đẳng' ? 'Tuyển sinh cao đẳng & đại học' : item}</option>)}
        </select></label>
        {field('notes', 'Ghi chú', 'textarea', true)}
      </div>
    </fieldset>}
    <button className="btn" type="submit">{mode === 'F01' ? 'Gửi nhu cầu nhân lực' : 'Gửi câu hỏi'}</button>
  </form>;
}
