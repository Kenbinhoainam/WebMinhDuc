import {useId, useState} from 'react';
import {Link} from 'react-router-dom';
import {Mail, Phone, MapPin} from 'lucide-react';
import {company} from './company';
import {navigation} from './navigation';
import {services} from './pages/info/data';
import {useTranslation} from './i18n';
import {Modal} from './shared';
import {FacebookIcon, ZaloIcon} from './CorporateLayers';
import './footer-reference.css';

export default function Footer() {
  const [subscribe, setSubscribe] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [emailError, setEmailError] = useState('');
  const t = useTranslation();
  const exploreHeadingId = useId();
  const servicesHeadingId = useId();

  const officesHeading = t({
    vi: 'Văn phòng',
    en: 'Offices',
    zh: '办事处',
    ko: '사무소',
    ja: 'オフィス',
  });

  return <footer className="site-footer reference-footer pub-footer pub-type pub-on-dark">
    <div className="footer-shell home-content-width">
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="footer-brand-head">
            <Link className="footer-logo" to="/" aria-label="Minh Đức — Trang chủ">
              <img src="/WebMinhDuc/assets/minh-duc-logo-transparent.webp" alt="Minh Đức Vina" width="384" height="274" loading="eager" decoding="async" fetchPriority="low"/>
            </Link>
            <div className="footer-brand-copy">
              <h2>CÔNG TY TNHH NHÂN LỰC MINH ĐỨC VINA</h2>
              <p className="footer-tax-id">Mã số thuế (MST): <strong>{company.taxId}</strong></p>
            </div>
          </div>
          <p className="footer-tagline">Cung ứng nhân lực · Tư vấn và giới thiệu việc làm</p>
          <div className="footer-social">
            <a href={company.facebook} target="_blank" rel="noreferrer" aria-label="Facebook Minh Đức"><FacebookIcon size={16}/><span>Facebook</span></a>
            <a href={company.zalo} target="_blank" rel="noreferrer" aria-label="Liên hệ Zalo"><ZaloIcon size={16}/><span>Zalo</span></a>
          </div>
        </div>

        <nav className="footer-menu" aria-labelledby={exploreHeadingId}>
          <h3 id={exploreHeadingId} className="pub-footer-heading">Khám phá</h3>
          <ul>
            {navigation.slice(1).map(([to, title]) => <li key={to}><Link to={to}>{title}</Link></li>)}
            <li><Link to="/events">Hoạt động của Minh Đức Vina</Link></li>
          </ul>
        </nav>

        <nav className="footer-services" aria-labelledby={servicesHeadingId}>
          <h3 id={servicesHeadingId} className="pub-footer-heading">Dịch vụ</h3>
          <ul>
            {services.map(service => <li key={service.slug}><Link to={`/services/${service.slug}`}>{service.title}</Link></li>)}
          </ul>
        </nav>

        <div className="footer-offices">
          <h3 className="pub-footer-heading">{officesHeading}</h3>
          <ul>
            {company.offices.map(office => <li key={office.name}>
              <a href={office.map} target="_blank" rel="noreferrer">
                <MapPin size={16} strokeWidth={1.75} aria-hidden="true"/>
                <span><strong>{office.name}</strong><span>{office.address}</span></span>
              </a>
            </li>)}
          </ul>
        </div>

        <div className="footer-direct">
          <h3 className="pub-footer-heading">Liên hệ</h3>
          <a className="footer-phone" href={`tel:${company.tel}`}><Phone size={16} strokeWidth={1.75} aria-hidden="true"/><span>{company.phone}</span></a>
          <a className="footer-email" href={`mailto:${company.email}`}><Mail size={16} strokeWidth={1.75} aria-hidden="true"/><span>{company.email}</span></a>
          <button className="btn footer-subscribe" type="button" aria-haspopup="dialog"
            onClick={() => {setRegistered(false); setEmailError(''); setSubscribe(true);}}>Đăng ký nhận bản tin</button>
        </div>
      </div>
    </div>

    <div className="footer-legal">
      <div className="footer-shell home-content-width footer-legal-inner">
        <p className="footer-legal-copy">© {new Date().getFullYear()} Công ty TNHH Nhân lực Minh Đức Vina · MST: {company.taxId}. <small>Prototype · Nội dung minh họa</small></p>
        <nav aria-label="Thông tin pháp lý">
          <Link to="/privacy-policy">Chính sách bảo mật</Link>
          <Link to="/terms-of-use">Điều khoản sử dụng</Link>
        </nav>
      </div>
    </div>

    {subscribe && <Modal title="Đón nhận cơ hội mới" onClose={() => setSubscribe(false)}>
      <form className="newsletter-dialog" noValidate onSubmit={event => {
        event.preventDefault();
        const form = event.currentTarget;
        const input = form.querySelector<HTMLInputElement>('input[type="email"]');
        const emailVal = String(input?.value ?? '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
          setRegistered(false);
          setEmailError(t({
            vi: 'Vui lòng nhập địa chỉ email hợp lệ.',
            en: 'Please enter a valid email address.',
            zh: '请输入有效的电子邮箱地址。',
            ko: '유효한 이메일 주소를 입력하세요.',
            ja: '有効なメールアドレスを入力してください。',
          }));
          input?.focus();
          return;
        }
        setEmailError('');
        form.reset();
        setRegistered(true);
      }}>
        <label>
          <span>Email</span>
          <input
            required
            type="email"
            autoComplete="email"
            aria-label="Email nhận bản tin"
            placeholder="Email của bạn"
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? 'newsletter-email-error' : undefined}
            onChange={() => { setRegistered(false); if (emailError) setEmailError(''); }}
          />
          {emailError && <small id="newsletter-email-error" className="newsletter-error" role="alert">{emailError}</small>}
        </label>
        <button className="btn" type="submit">Đăng ký nhận bản tin</button>
        <p role="status">{registered ? 'Đã đăng ký thử. Email chưa được gửi hoặc lưu.' : 'Biểu mẫu minh họa trong prototype.'}</p>
      </form>
    </Modal>}
  </footer>;
}
