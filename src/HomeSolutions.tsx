import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {RevealFrame} from './motion';
import {ServiceCards} from './ServiceShowcase';

export function HomeSolutions() {
  return (
    <section className="section-home-solution pub-solutions pub-type" aria-labelledby="home-services-title">
      <div className="home-content-width">
        <RevealFrame effect="zoom" delayMs={300}>
          <div className="pub-section-head pub-section-head--center pub-solutions-head">
            <h2 id="home-services-title">Giải pháp nhân lực toàn diện</h2>
            <span className="pub-solutions-divider" aria-hidden="true" />
          </div>
        </RevealFrame>
        <ServiceCards variant="home" />
        <Link to="/services" className="home-index-link pub-text-link">
          Xem tất cả dịch vụ <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>
    </section>
  );
}
