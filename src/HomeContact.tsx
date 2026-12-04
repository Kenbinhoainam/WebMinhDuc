import {useEffect, useRef, useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {FileText, Mail, MapPin, Phone} from 'lucide-react';
import {company} from './company';
import {RevealFrame} from './motion';
import {useTranslation} from './i18n';
import {ContactForm, ModeSelector} from './Contact';
import './contact-home.css';

export function HomeContact() {
  const t = useTranslation();
  const location = useLocation();
  const sectionRef = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<'F01' | 'F02'>('F02');
  const [focusRequest, setFocusRequest] = useState(0);

  useEffect(() => {
    const activateBusinessEntry = () => {
      setMode('F01');
      setFocusRequest(count => count + 1);
    };
    if (location.hash === '#business-contact') {
      activateBusinessEntry();
    }
    const onHashChange = () => {
      if (window.location.hash === '#business-contact') {
        activateBusinessEntry();
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [location.key, location.hash]);

  useEffect(() => {
    if (!focusRequest || mode !== 'F01') return;
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      sectionRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus({preventScroll: true});
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [focusRequest, mode]);

  const eyebrow = t({
    vi: 'Liên hệ',
    en: 'Get in touch',
    zh: '联系咨询',
    ko: '문의 안내',
    ja: 'お問い合わせ窓口',
  });
  const description = t({
    vi: 'Dù bạn đang tìm việc làm phù hợp hay cần tư vấn cung ứng nhân lực cho nhà máy, hãy để lại thông tin để Minh Đức Vina đồng hành và trao đổi phương án phù hợp.',
    en: 'Whether you are looking for a job or workforce support for your factory, share your details with Minh Đức Vina to discuss the right approach.',
    zh: '无论您正在寻找合适的工作，还是为工厂咨询人力供应方案，都欢迎留下信息，Minh Đức Vina 将与您探讨合适方案。',
    ko: '적합한 일자리를 찾고 계시든 공장 인력 지원이 필요하시든, 정보를 남겨 주시면 Minh Đức Vina가 적합한 방안을 함께 논의합니다.',
    ja: 'お仕事をお探しの方も、工場の人材活用をご相談されたい方も、詳細をお知らせいただければ Minh Đức Vina が適切な方法をご提案します。',
  });
  const officeLabel = t({vi: 'Văn phòng', en: 'Office', zh: '办公地址', ko: '사무소', ja: 'オフィス'});
  const cardEyebrow = mode === 'F01'
    ? t({vi: 'Dành cho doanh nghiệp', en: 'For businesses', zh: '面向企业', ko: '기업 고객', ja: '法人のお客様'})
    : t({vi: 'Tiếp nhận thông tin chung', en: 'General contact', zh: '一般联系', ko: '일반 문의', ja: '総合お問い合わせ'});
  const cardIntro = mode === 'F01'
    ? t({
      vi: 'Chia sẻ vị trí, số lượng, địa điểm và thời gian dự kiến cần nhân sự.',
      en: 'Share the role, headcount, workplace location and expected timeline.',
      zh: '请提供职位、人数、工作地点及预计需求时间。',
      ko: '필요한 직무, 인원, 근무지 및 예상 시기를 알려주세요.',
      ja: '募集職種、人数、勤務地、ご希望時期をお知らせください。',
    })
    : t({
      vi: 'Dành cho ứng viên, người lao động và doanh nghiệp cần trao đổi nhanh.',
      en: 'For candidates, workers and businesses starting a general conversation.',
      zh: '适用于求职者、劳动者及需要快速咨询的企业。',
      ko: '구직자, 근로자 및 빠른 상담이 필요한 기업을 위한 문의 창구입니다.',
      ja: '求職者・働く方・企業の方の一般的なお問い合わせ窓口です。',
    });

  return <section ref={sectionRef} id="business-contact" tabIndex={-1} aria-labelledby="business-heading" className="home-b2b-contact pub-contact pub-type">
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
          />
        </picture>
        <RevealFrame effect="up" className="pub-contact-info pub-on-dark">
          <span className="pub-eyebrow pub-contact-eyebrow">{eyebrow}</span>
          <h2 id="business-heading" className="pub-contact-heading">Liên hệ với chúng tôi</h2>
          <p className="pub-contact-lead">{description}</p>
          <ul className="pub-contact-list">
            <li>
              <a className="pub-contact-item pub-contact-link" href={`tel:${company.tel}`}>
                <span className="pub-contact-icon" aria-hidden="true"><Phone size={20}/></span>
                <span className="pub-contact-item-body">
                  <span className="pub-contact-item-label">Hotline</span>
                  <strong className="pub-contact-item-value pub-contact-num">{company.phone}</strong>
                </span>
              </a>
            </li>
            <li>
              <a className="pub-contact-item pub-contact-link" href={`mailto:${company.email}`}>
                <span className="pub-contact-icon" aria-hidden="true"><Mail size={20}/></span>
                <span className="pub-contact-item-body">
                  <span className="pub-contact-item-label">Email</span>
                  <strong className="pub-contact-item-value pub-contact-email">{company.email}</strong>
                </span>
              </a>
            </li>
            <li>
              <div className="pub-contact-item">
                <span className="pub-contact-icon" aria-hidden="true"><MapPin size={20}/></span>
                <span className="pub-contact-item-body">
                  <span className="pub-contact-item-label">{officeLabel}</span>
                  <strong className="pub-contact-item-value">{company.offices[0].address}</strong>
                </span>
              </div>
            </li>
          </ul>
        </RevealFrame>
        <RevealFrame effect="up" delayMs={400} className="pub-contact-card-frame" contentClassName="pub-contact-card">
          <div className="pub-contact-card-head">
            <p className="pub-contact-card-eyebrow">{cardEyebrow}</p>
            <h3 className="pub-contact-card-title">
              <FileText size={22} aria-hidden="true"/>
              <span>{mode === 'F01' ? 'Nhu cầu nhân lực' : 'Gửi lời nhắn đến Minh Đức'}</span>
            </h3>
            <p className="pub-contact-card-intro">{cardIntro}</p>
          </div>
          <ModeSelector mode={mode} choose={setMode} generalFirst/>
          <ContactForm initialMode="F02" mode={mode} source="home-business"/>
          <Link className="pub-contact-privacy" to="/privacy-policy">Chính sách bảo mật</Link>
        </RevealFrame>
      </div>
    </div>
  </section>;
}
