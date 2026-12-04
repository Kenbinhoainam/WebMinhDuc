import {useSyncExternalStore} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {getCmsServerSnapshot, getCmsSnapshot, selectContentLocale, subscribeCms} from './cms-demo-store';
import {AnimatedNumber, AnimatedNumberGroup, RevealFrame} from './motion';
import {LocaleProvider, useLocale} from './i18n';

// Reference values are illustrative prototype content and require verification before production.
const metrics = [
  {number:1200, suffix:'+', label:'Kết nối việc làm'},
  {number:80, suffix:'+', label:'Nhu cầu doanh nghiệp'},
  {number:15, suffix:'+', label:'Khu vực kết nối'},
  {number:95, suffix:'%', label:'Mức độ hài lòng'},
];

export function HomeAbout() {
  const locale = useLocale();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const block = cms.entities['home-intro']?.publishedVersion;
  const isCmsBlock = block?.kind === 'block';
  const isEdited = isCmsBlock && block.publishedSeq > 0;
  const localized = isCmsBlock ? selectContentLocale(block, locale, 'published') : null;
  const heading = isEdited && localized ? localized.title : (isCmsBlock ? block.title : 'Giới thiệu Minh Đức Vina');
  const lead = isEdited && localized ? localized.excerpt : (isCmsBlock ? block.excerpt : 'Minh Đức kết nối nhà máy phía Bắc với người lao động, từ lúc làm rõ vị trí đến khi hai bên trao đổi về công việc.');
  const detail = isEdited && localized ? (localized.sections[0]?.paragraphs[0] ?? block.detail) : (isCmsBlock ? block.detail : 'Doanh nghiệp có thể trao đổi về nhân lực theo ca, lao động tay nghề và quy trình quản lý. Minh Đức cũng hỗ trợ người tìm việc và người học tìm hiểu các cơ hội phù hợp.');
  const copy = <>
    <h2 id="home-about-title" className="home-heading">{heading}</h2>
    <p>{lead}</p>
    {detail && <p>{detail}</p>}
  </>;
  return <section id="about" className="section-home-about" aria-labelledby="home-about-title">
    <div className="home-content-width">
      <div className="home-introduction">
        <RevealFrame effect="left" className="home-introduction-copy">
          {isEdited ? <LocaleProvider value="vi"><div lang={localized?.lang}>{copy}</div></LocaleProvider> : copy}
          <Link className="home-about-action" to="/about-us#profile">Xem hồ sơ năng lực <ArrowRight size={18} aria-hidden="true"/></Link>
        </RevealFrame>
        <RevealFrame effect="right" className="home-team-portrait">
          <img src="/WebMinhDuc/assets/minhduc-v16/recruitment-field.webp" sizes="(max-width: 639px) 72vw, (max-width: 1023px) 36vw, 460px" alt="Nhân viên Minh Đức cầm hồ sơ tuyển dụng tại hiện trường" loading="lazy" decoding="async"/>
        </RevealFrame>
      </div>
      <AnimatedNumberGroup className="home-figures" aria-label="Các chỉ số kết nối">
        {metrics.map(metric=><div className="home-figure" key={metric.label}>
          <strong><AnimatedNumber value={metric.number} suffix={metric.suffix}/></strong><span>{metric.label}</span>
        </div>)}
      </AnimatedNumberGroup>
    </div>
  </section>;
}
