import {useRef, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {CalendarDays, Mail, MapPin, MessageCircle, Phone} from 'lucide-react';
import {company} from './company';
import {pickBridgeLocalized, useStructuredPreviewContent} from './cms-structured-content';
import {DemoPreviewBanner} from './DemoPreviewBanner';
import {translate} from './i18n-runtime/catalog';
import {useLocale, useTranslation} from './i18n';
import {PageMasthead} from './PageMasthead';
import {ContactForm, type Mode} from './ContactForm';
import {GeneralContactForm} from './GeneralContactForm';
import './contact-sprint.css';
import './contact-reference.css';

export {ContactForm, ModeSelector} from './ContactForm';

// Map CIDs resolved from the three Google Maps links supplied in company.ts, 26 November 2026.
// Keep the original directions links as a permanent fallback to the embedded map.
const officeMapIds = ['10667900336702973064', '16104762975771422561', '1203083160994188547'] as const;

export function ContactPage() {
  const t = useTranslation(), locale = useLocale();
  const {demoPreview, contactPage: previewContact} = useStructuredPreviewContent();
  const [params] = useSearchParams();
  const mode: Mode = params.get('form') === 'F01' ? 'F01' : 'F02';
  const initialService = params.get('service') ?? undefined;
  const [officeIndex, setOfficeIndex] = useState(0);
  const formTitle = useRef<HTMLHeadingElement>(null);
  const resolvedOffices = company.offices.map((item, idx) => {
    const ov = previewContact?.offices[idx];
    return ov
      ? { ...item, name: ov.name || item.name, address: pickBridgeLocalized(ov.address, locale, item.address) }
      : item;
  });
  const office = resolvedOffices[officeIndex];
  const officeName = translate(office.name, locale);
  const mapTitle = t({
    vi: `Bản đồ ${officeName}`, en: `Map of ${officeName}`, zh: `${officeName}地图`,
    ko: `${officeName} 지도`, ja: `${officeName}の地図`,
  });
  const mapUrl = `https://maps.google.com/maps?cid=${officeMapIds[officeIndex]}&output=embed&hl=${locale === 'zh' ? 'zh-CN' : locale}`;

  function selectOffice(index: number) {setOfficeIndex(index);}

  return <div className="contact-page-v18 contact-page-reference">
    {demoPreview && <DemoPreviewBanner cmsSection="pages" />}
    <PageMasthead
      title={previewContact ? pickBridgeLocalized(previewContact.mastheadTitle, locale, 'Liên hệ Minh Đức') : 'Liên hệ Minh Đức'}
      description={previewContact ? pickBridgeLocalized(previewContact.mastheadDescription, locale, 'Chúng tôi luôn sẵn sàng lắng nghe và kết nối cùng bạn.') : 'Chúng tôi luôn sẵn sàng lắng nghe và kết nối cùng bạn.'}
    />
    <div className="contact-reference-surface"><div className="container contact-reference-layout">
      <section id="contact-offices" tabIndex={-1} className="contact-reference-info" aria-labelledby="contact-offices-heading">
        <p className="contact-company-kicker">CÔNG TY TNHH NHÂN LỰC</p>
        <h2 id="contact-offices-heading" className="contact-company-name">MINH ĐỨC <span>VINA</span></h2>
        <p className="contact-company-tax">Mã số thuế (MST): <strong>{company.taxId}</strong></p>
        <div className="contact-office-list">{resolvedOffices.map((item, index) => <article className="contact-office" key={item.name}>
          <MapPin size={20} aria-hidden="true"/>
          <div><h3>{item.name}</h3><p>{item.address}</p>
            <div className="contact-office-actions">
              <a href="#contact-map" onClick={() => selectOffice(index)}>{t({vi:'Xem bản đồ', en:'View map', zh:'查看地图', ko:'지도 보기', ja:'地図を見る'})}</a>
              <a href={item.map} target="_blank" rel="noreferrer">{t({vi:'Chỉ đường',en:'Directions',zh:'路线',ko:'길찾기',ja:'経路'})}</a>
            </div>
          </div>
        </article>)}</div>
        <div className="contact-direct-links">
          <a className="contact-hotline" href={'tel:' + company.tel}><Phone size={20} aria-hidden="true"/><span><span>Hotline</span><strong>{company.phone}</strong></span></a>
          <a className="contact-email" href={'mailto:' + company.email}><Mail size={20} aria-hidden="true"/><span><span>Email</span><strong>{company.email}</strong></span></a>
        </div>
        <div className="contact-social-links">
          <a href={company.zalo} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true"/>Zalo Minh Đức</a>
          <a href={company.facebook} target="_blank" rel="noreferrer">Facebook Minh Đức</a>
          <Link to="/consultation"><CalendarDays size={18} aria-hidden="true"/>Chọn giờ tư vấn</Link>
        </div>
        <a className="contact-map-jump" href="#contact-map"><MapPin size={18} aria-hidden="true"/>Tìm điểm liên hệ</a>
      </section>
      <section id="consultation" tabIndex={-1} className="contact-reference-form" aria-labelledby="contact-form-heading">
        <h2 id="contact-form-heading" ref={formTitle} tabIndex={-1}>
          {mode === 'F01'
            ? (previewContact ? pickBridgeLocalized(previewContact.f01FormHeading, locale, 'Nhu cầu nhân lực') : 'Nhu cầu nhân lực')
            : (previewContact ? pickBridgeLocalized(previewContact.generalFormHeading, locale, 'Gửi lời nhắn đến Minh Đức') : 'Gửi lời nhắn đến Minh Đức')}
        </h2>
        <p className="contact-form-lead">
          {previewContact
            ? pickBridgeLocalized(previewContact.formLead, locale, 'Để lại thông tin và nội dung bạn quan tâm để bắt đầu cuộc trao đổi.')
            : 'Để lại thông tin và nội dung bạn quan tâm để bắt đầu cuộc trao đổi.'}
        </p>
        {mode === 'F01' ? (
          <ContactForm mode="F01" lockMode source="/contact?form=F01" initialService={initialService}/>
        ) : (
          <GeneralContactForm source="/contact" variant="contact" initialService={initialService}/>
        )}
        <div className="contact-form-footer-links">
          <Link className="contact-privacy-link" to="/privacy-policy">Chính sách bảo mật</Link>
          {mode === 'F01' ? (
            <Link className="contact-workflow-switch" to="/contact#consultation">Quay lại biểu mẫu liên hệ chung</Link>
          ) : (
            <Link className="contact-workflow-switch" to="/contact?form=F01#consultation">Gửi nhu cầu nhân lực chi tiết cho doanh nghiệp</Link>
          )}
        </div>
      </section>
      <section id="contact-map" tabIndex={-1} className="contact-map" aria-labelledby="contact-map-heading">
        <div className="contact-map-heading"><h2 id="contact-map-heading">Tìm điểm liên hệ</h2>
          <div className="contact-map-tabs" role="group" aria-label={t({vi:'Chọn điểm liên hệ',en:'Choose an office',zh:'选择联系地点',ko:'연락처 선택',ja:'窓口を選ぶ'})}>
            {resolvedOffices.map((item,index) => <button key={item.name} type="button" aria-pressed={officeIndex === index} onClick={() => selectOffice(index)}>{item.name}</button>)}
          </div>
        </div>
        <div className="contact-map-canvas">
          <iframe key={mapUrl} title={mapTitle} src={mapUrl} referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>
        </div>
        <div className="contact-map-caption"><div><strong>{office.name}</strong><p>{office.address}</p></div>
          <a href={office.map} target="_blank" rel="noreferrer">{t({vi:'Mở chỉ đường',en:'Open directions',zh:'打开路线',ko:'길찾기 열기',ja:'経路を開く'})}</a>
          <p className="contact-map-fallback">Nếu bản đồ không hiển thị, hãy mở chỉ đường trong Google Maps.</p>
        </div>
        <div className="contact-map-summary">
          <a href={`tel:${company.tel}`}><Phone size={16} strokeWidth={1.75} aria-hidden="true"/><span>{company.phone}</span></a>
          <a href={`mailto:${company.email}`}><Mail size={16} strokeWidth={1.75} aria-hidden="true"/><span>{company.email}</span></a>
        </div>
      </section>
    </div></div>
  </div>;
}
