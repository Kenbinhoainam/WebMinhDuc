import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {RevealFrame} from './motion';
import PartnersStrip from './PartnersStrip';

export function HomePartners() {
  return <section className="section-home-partners" aria-labelledby="home-partners-title">
    <div className="home-content-width">
      <RevealFrame><h2 id="home-partners-title" className="home-heading">Đối tác tiêu biểu</h2></RevealFrame>
      <PartnersStrip/>
      <Link className="home-index-link" to="/partners">Xem danh sách đối tác <ArrowRight aria-hidden="true" size={18}/></Link>
    </div>
  </section>;
}
