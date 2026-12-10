import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {RevealFrame} from './motion';
import {PartnersGrid} from './PartnersGrid';
import {IndustrialSkyline} from './CorporateLayers';
import './home-partners.css';

type PartnersShowcaseProps = {
  id?: string;
  headingId?: string;
  title?: string;
  subtitle?: string;
  sectionClassName?: string;
  containerClassName?: string;
};

/** Shared Corporate Blue V6 Partner Showcase used identically on Homepage and About Us. */
export function PartnersShowcase({
  id,
  headingId = 'home-partners-title',
  title = 'Đồng hành cùng doanh nghiệp sản xuất và FDI',
  subtitle = 'Các đối tác và doanh nghiệp sản xuất, FDI tiêu biểu đồng hành cùng Minh Đức Vina tại các khu công nghiệp phía Bắc.',
  sectionClassName = 'section-home-partners',
  containerClassName = 'home-content-width',
}: PartnersShowcaseProps) {
  return (
    <section id={id} className={`${sectionClassName} pub-partners pub-type`} aria-labelledby={headingId}>
      <picture
        className="pub-partners-panorama"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <source
          media="(max-width: 767px)"
          srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
        />
        <source
          type="image/avif"
          media="(min-width: 768px)"
          srcSet={[480, 720, 1024, 1200, 1600].map(w => `/WebMinhDuc/assets/minhduc-v6/bg-industrial-panorama-${w}.avif ${w}w`).join(', ')}
          sizes="100vw"
        />
        <source
          type="image/webp"
          media="(min-width: 768px)"
          srcSet={[480, 720, 1024, 1200, 1600].map(w => `/WebMinhDuc/assets/minhduc-v6/bg-industrial-panorama-${w}.webp ${w}w`).join(', ')}
          sizes="100vw"
        />
        <img
          src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
        />
      </picture>
      <div className={`${containerClassName} pub-partners-inner`}>
        <RevealFrame effect="zoom" delayMs={300} className="pub-partners-head-frame">
          <div className="pub-section-head pub-section-head--center">
            <p className="pub-eyebrow">Khách hàng &amp; Đối tác</p>
            <h2 id={headingId}>{title}</h2>
            <p className="pub-lead pub-partners-desc">{subtitle}</p>
          </div>
        </RevealFrame>
        <RevealFrame effect="up" delayMs={160} className="pub-partners-grid-frame">
          <PartnersGrid />
          <div className="pub-partners-actions">
            <Link className="pub-text-link pub-partners-link" to="/partners">
              <span>Xem danh sách đối tác</span>
              <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
        </RevealFrame>
      </div>
      <IndustrialSkyline />
    </section>
  );
}
