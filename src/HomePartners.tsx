import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {RevealFrame} from './motion';
import {PartnersGrid} from './PartnersStrip';
import {useTranslation} from './i18n';
import './home-partners.css';

export function HomePartners() {
  const t = useTranslation();
  const eyebrow = t({
    vi: 'Khách hàng & Đối tác',
    en: 'Clients & Partners',
    zh: '客户与合作伙伴',
    ko: '고객 및 파트너',
    ja: 'お客様・パートナー',
  });
  const heading = t({
    vi: 'Đồng hành cùng doanh nghiệp sản xuất và FDI',
    en: 'Partnering with manufacturing and FDI enterprises',
    zh: '携手制造企业与外资企业同行',
    ko: '제조 및 외국인투자기업(FDI)과 함께합니다',
    ja: '製造業・外資系企業とともに歩む',
  });
  const description = t({
    vi: 'Mạng lưới minh họa các doanh nghiệp sản xuất và FDI tại các khu công nghiệp phía Bắc theo hồ sơ giới thiệu Minh Đức Vina.',
    en: 'Illustrative network of manufacturing and FDI enterprises across northern industrial parks from Minh Đức Vina’s profile.',
    zh: '按 Minh Đức Vina 企业资料展示的越南北部工业区制造与外资企业合作网络示例。',
    ko: 'Minh Đức Vina 소개 자료 기준 베트남 북부 산업단지 제조·FDI 기업 네트워크 예시입니다.',
    ja: 'Minh Đức Vinaの会社案内に基づくベトナム北部工業団地の製造・FDI企業ネットワークの例です。',
  });
  const viewAllLabel = t({
    vi: 'Xem danh sách đối tác',
    en: 'View the partner list',
    zh: '查看合作伙伴名单',
    ko: '파트너 목록 보기',
    ja: 'パートナー一覧を見る',
  });

  return (
    <section className="section-home-partners pub-partners pub-type" aria-labelledby="home-partners-title">
      <div className="home-content-width">
        <RevealFrame effect="up" className="pub-partners-head-frame">
          <div className="pub-section-head pub-section-head--center">
            <p className="pub-eyebrow">{eyebrow}</p>
            <h2 id="home-partners-title">{heading}</h2>
            <p className="pub-lead pub-partners-desc">{description}</p>
          </div>
        </RevealFrame>
        <RevealFrame effect="up" className="pub-partners-grid-frame">
          <PartnersGrid />
        </RevealFrame>
        <div className="pub-partners-actions">
          <Link className="pub-text-link pub-partners-link" to="/partners">
            {viewAllLabel}
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
