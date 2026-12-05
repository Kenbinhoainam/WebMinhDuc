import {useId, useState} from 'react';
import {Link} from 'react-router-dom';
import {Mail, Phone, MapPin, MessageCircle} from 'lucide-react';
import {company} from './company';
import {navigation} from './navigation';
import {services} from './pages/info/data';
import {useTranslation} from './i18n';
import {Modal} from './shared';
import './footer-reference.css';

function FacebookIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H8v3h2.3V21h3.2Z"/>
  </svg>;
}

export default function Footer() {
  const [subscribe, setSubscribe] = useState(false);
  const [registered, setRegistered] = useState(false);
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
  const [emailUser, emailDomain] = company.email.split('@');

  return <footer className="site-footer reference-footer pub-footer pub-type pub-on-dark">
    <div className="footer-shell home-content-width">
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="footer-brand-head">
            <Link className="footer-logo" to="/" aria-label="Minh Đức — Trang chủ">
              <img src="/WebMinhDuc/assets/minh-duc-logo-transparent.webp" alt="Minh Đức Vina" width="384" height="274" loading="lazy" decoding="async" fetchPriority="low"/>
            </Link>
            <div className="footer-brand-copy">
              <h2>CÔNG TY TNHH NHÂN LỰC MINH ĐỨC VINA</h2>
              <p className="footer-tax-id">Mã số thuế (MST): <strong>{company.taxId}</strong></p>
            </div>
          </div>
          <p className="footer-tagline">Cung ứng nhân lực · Tư vấn và giới thiệu việc làm</p>
          <div className="footer-social">
            <a href={company.facebook} target="_blank" rel="noreferrer" aria-label="Facebook Minh Đức"><FacebookIcon/><span>Facebook</span></a>
            <a href={company.zalo} target="_blank" rel="noreferrer" aria-label="Liên hệ Zalo"><MessageCircle size={16} aria-hidden="true"/><span>Zalo</span></a>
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
                <MapPin size={16} aria-hidden="true"/>
                <span><strong>{office.name}</strong><span>{office.address}</span></span>
              </a>
            </li>)}
          </ul>
        </div>

        <div className="footer-direct">
          <h3 className="pub-footer-heading">Liên hệ</h3>
          <a className="footer-phone" href={`tel:${company.tel}`}><Phone size={16} aria-hidden="true"/><span>{company.phone}</span></a>
          <a className="footer-email" href={`mailto:${company.email}`}><Mail size={16} aria-hidden="true"/><span>{emailDomain ? <>{emailUser}@<wbr/>{emailDomain}</> : company.email}</span></a>
          <button className="btn footer-subscribe" type="button" aria-haspopup="dialog"
            onClick={() => {setRegistered(false); setSubscribe(true);}}>Đăng ký nhận bản tin</button>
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
      <form className="newsletter-dialog" onSubmit={event => {event.preventDefault(); event.currentTarget.reset(); setRegistered(true);}}>
        <label>Email<input required type="email" autoComplete="email" aria-label="Email nhận bản tin" placeholder="Email của bạn" onChange={() => setRegistered(false)}/></label>
        <button className="btn" type="submit">Đăng ký nhận bản tin</button>
        <p role="status">{registered ? 'Đã đăng ký thử. Email chưa được gửi hoặc lưu.' : 'Biểu mẫu minh họa trong prototype.'}</p>
      </form>
    </Modal>}
  </footer>;
}
