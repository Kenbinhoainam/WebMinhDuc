import {useEffect, useRef, useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {FileText, Mail, MapPin, Phone} from 'lucide-react';
import {company} from './company';
import {pickBridgeLocalized, useStructuredPreviewContent} from './cms-structured-content';
import {GeneralContactForm} from './GeneralContactForm';
import {useLocale} from './i18n';
import {RevealFrame} from './motion';
import './contact-home.css';

export function HomeContact() {
  const location = useLocation();
  const locale = useLocale();
  const {homePage} = useStructuredPreviewContent();
  const sectionRef = useRef<HTMLElement>(null);
  const [focusRequest, setFocusRequest] = useState(0);
  const [emailUser, emailDomain] = company.email.split('@');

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
    if (!focusRequest) return;
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      sectionRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus({preventScroll: true});
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [focusRequest]);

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
              srcSet="/WebMinhDuc/assets/minhduc-v6/home-contact-bg-640.avif 640w, /WebMinhDuc/assets/minhduc-v6/home-contact-bg-1024.avif 1024w, /WebMinhDuc/assets/minhduc-v6/home-contact-bg-1600.avif 1600w"
              sizes="(max-width: 1023px) min(720px, calc(100vw - 28px)), (max-width: 1235px) 58.3vw, 720px"
            />
            <source
              type="image/webp"
              srcSet="/WebMinhDuc/assets/minhduc-v6/home-contact-bg-640.webp 640w, /WebMinhDuc/assets/minhduc-v6/home-contact-bg-1024.webp 1024w, /WebMinhDuc/assets/minhduc-v6/home-contact-bg-1600.webp 1600w"
              sizes="(max-width: 1023px) min(720px, calc(100vw - 28px)), (max-width: 1235px) 58.3vw, 720px"
            />
            <img
              className="pub-contact-backdrop"
              src="/WebMinhDuc/assets/minhduc-v6/home-contact-bg-1024.webp"
              alt=""
              width={1024}
              height={576}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
            />
          </picture>

          <RevealFrame effect="up" className="pub-contact-info pub-on-dark">
            <span className="pub-eyebrow pub-contact-eyebrow">
              {homePage?.contactCta
                ? pickBridgeLocalized(homePage.contactCta.eyebrow, locale, 'Liên hệ với chúng tôi')
                : 'Liên hệ với chúng tôi'}
            </span>
            <h2 id="business-heading" className="pub-contact-heading">
              <span>
                {homePage?.contactCta
                  ? pickBridgeLocalized(homePage.contactCta.heading, locale, 'Chuyển đổi vấn đề nhân sự thành')
                  : 'Chuyển đổi vấn đề nhân sự thành'}
              </span>{' '}
              <span className="pub-contact-highlight">
                {homePage?.contactCta
                  ? pickBridgeLocalized(homePage.contactCta.highlight, locale, 'giải pháp')
                  : 'giải pháp'}
              </span>
            </h2>
            <p className="pub-contact-lead">
              {homePage?.contactCta
                ? pickBridgeLocalized(
                    homePage.contactCta.lead,
                    locale,
                    'Dù bạn đang tìm việc làm phù hợp hay cần tư vấn cung ứng nhân lực cho nhà máy, hãy để lại thông tin để Minh Đức Vina đồng hành và trao đổi phương án phù hợp.',
                  )
                : 'Dù bạn đang tìm việc làm phù hợp hay cần tư vấn cung ứng nhân lực cho nhà máy, hãy để lại thông tin để Minh Đức Vina đồng hành và trao đổi phương án phù hợp.'}
            </p>
          </RevealFrame>

          <RevealFrame effect="up" className="pub-contact-card-frame" contentClassName="pub-contact-card">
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

            <GeneralContactForm source="home-business" variant="home" focusTargetRef={sectionRef} />

            <Link className="pub-contact-privacy" to="/privacy-policy">
              Chính sách bảo mật
            </Link>
          </RevealFrame>

          <RevealFrame effect="up" className="pub-contact-list-frame">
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
          </RevealFrame>
        </div>
      </div>
    </section>
  );
}
