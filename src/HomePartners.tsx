import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {RevealFrame} from './motion';
import {PartnersGrid} from './PartnersGrid';
import './home-partners.css';

export function HomePartners() {
  return (
    <section className="section-home-partners pub-partners pub-type" aria-labelledby="home-partners-title">
      <div className="home-content-width">
        <RevealFrame effect="up" className="pub-partners-head-frame">
          <div className="pub-section-head pub-section-head--center">
            <p className="pub-eyebrow">Khách hàng &amp; Đối tác</p>
            <h2 id="home-partners-title">Đồng hành cùng doanh nghiệp sản xuất và FDI</h2>
            <p className="pub-lead pub-partners-desc">Các đối tác và doanh nghiệp sản xuất, FDI tiêu biểu đồng hành cùng Minh Đức Vina tại các khu công nghiệp phía Bắc.</p>
          </div>
        </RevealFrame>
        <RevealFrame effect="up" className="pub-partners-grid-frame">
          <PartnersGrid />
        </RevealFrame>
        <div className="pub-partners-actions">
          <Link className="pub-text-link pub-partners-link" to="/partners">
            Xem danh sách đối tác
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
