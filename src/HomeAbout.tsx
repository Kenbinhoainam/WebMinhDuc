import {useSyncExternalStore} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight, ArrowUpRight, BadgeCheck, ShieldCheck, Workflow} from 'lucide-react';
import {getCmsServerSnapshot, getCmsSnapshot, selectContentLocale, subscribeCms} from './cms-demo-store';
import {AnimatedNumber, AnimatedNumberGroup, RevealFrame} from './motion';
import {LocaleProvider, useLocale, useTranslation, type Translation} from './i18n';
import {translate} from './i18n-runtime/catalog';
import './home-about.css';

type StatPhoto = 'meeting-10s' | 'field-team' | 'about-team' | 'team-yearend';

export type HomeStat = {
  id: string;
  value: number;
  suffix?: string;
  pad?: number;
  label: string | Translation;
  to: string;
  claimStatus: 'unverified';
  image: StatPhoto;
  mediaClass?: string;
};

// Illustrative reference metrics; claimStatus="unverified" until PO verification before production release.
export const homeStats: readonly HomeStat[] = [
  {id: 'experience', value: 10, suffix: '+', label: 'Năm kinh nghiệm', to: '/about-us', claimStatus: 'unverified', image: 'meeting-10s'},
  {id: 'clients', value: 500, suffix: '+', label: 'Doanh nghiệp đồng hành', to: '/partners', claimStatus: 'unverified', image: 'field-team'},
  {
    id: 'branches',
    value: 3,
    pad: 2,
    label: {vi: 'Chi nhánh', en: 'Branches', zh: '分支机构', ko: '지사', ja: '拠点'},
    to: '/contact',
    claimStatus: 'unverified',
    image: 'about-team',
    mediaClass: 'pub-stat-media--signage',
  },
  {id: 'partners', value: 10000, suffix: '+', label: 'Đối tác & khách hàng', to: '/partners', claimStatus: 'unverified', image: 'team-yearend'},
];

const proofItems = [
  {icon: ShieldCheck, text: 'Giấy phép cho thuê lại lao động'},
  {icon: BadgeCheck, text: 'Giấy phép dịch vụ việc làm'},
  {icon: Workflow, text: 'Tuyển chọn – Đào tạo – Quản lý – Báo cáo'},
] as const;

const DEFAULT_HEADING = 'Cung ứng nhân lực Nhanh – Đủ – Đúng cho nhà máy miền Bắc';
const DEFAULT_LEAD = 'Công ty TNHH Nhân lực Minh Đức Vina cung ứng và quản lý nguồn lao động cho nhà máy, doanh nghiệp FDI tại các khu công nghiệp phía Bắc — hoạt động theo giấy phép cho thuê lại lao động và giấy phép dịch vụ việc làm.';
const DEFAULT_DETAIL = 'Mỗi đợt nhân lực đi qua quy trình Tuyển chọn → Đào tạo → Quản lý → Báo cáo, với đầu mối theo dõi riêng — để doanh nghiệp yên tâm vận hành, người lao động yên tâm gắn bó.';

const panoramaSizes = '(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) calc(100vw - 64px), (max-width: 1480px) 90vw, 1320px';

function PanoramaPicture({alt}: {alt: string}) {
  const base = '/WebMinhDuc/assets/minhduc-pub/about-team';
  return <picture>
    <source
      type="image/avif"
      srcSet={`${base}-640.avif 640w, ${base}-1024.avif 1024w, ${base}-1320.avif 1320w, ${base}-1600.avif 1600w`}
      sizes={panoramaSizes}
    />
    <source
      type="image/webp"
      srcSet={`${base}-640.webp 640w, ${base}-1024.webp 1024w, ${base}-1320.webp 1320w, ${base}-1600.webp 1600w`}
      sizes={panoramaSizes}
    />
    <img
      src={`${base}-1024.webp`}
      alt={alt}
      width={1600}
      height={747}
      loading="lazy"
      decoding="async"
    />
  </picture>;
}

function StatHoverPicture({slug}: {slug: StatPhoto}) {
  const base = `/WebMinhDuc/assets/minhduc-pub/${slug}`;
  return <picture>
    <source
      type="image/avif"
      srcSet={`${base}-420.avif 420w, ${base}-640.avif 640w, ${base}-1024.avif 1024w`}
      sizes="(max-width: 1023px) 80vw, 300px"
    />
    <source
      type="image/webp"
      srcSet={`${base}-420.webp 420w, ${base}-640.webp 640w, ${base}-1024.webp 1024w`}
      sizes="(max-width: 1023px) 80vw, 300px"
    />
    <img
      src={`${base}-640.webp`}
      alt=""
      width={640}
      height={360}
      loading="lazy"
      decoding="async"
    />
  </picture>;
}

export function HomeAbout() {
  const locale = useLocale();
  const t = useTranslation();

  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const block = cms.entities['home-intro']?.publishedVersion;
  const isCmsBlock = block?.kind === 'block';
  const isEdited = isCmsBlock && block.publishedSeq > 0;
  const localized = isCmsBlock ? selectContentLocale(block, locale, 'published') : null;

  const heading = isEdited && localized ? localized.title : DEFAULT_HEADING;
  const lead = isEdited && localized ? localized.excerpt : DEFAULT_LEAD;
  const detail = isEdited && localized ? (localized.sections[0]?.paragraphs[0] ?? block.detail) : DEFAULT_DETAIL;

  const titleContent = <>
    <p className="pub-eyebrow">Về Minh Đức Vina</p>
    <h2 id="home-about-title" className="pub-about-heading">{heading}</h2>
  </>;

  const copyContent = <>
    <p className="pub-about-lead">{lead}</p>
    {detail && <p className="pub-about-body">{detail}</p>}
  </>;

  return <section id="about" className="section-home-about pub-about pub-type" aria-labelledby="home-about-title">
    <div className="home-content-width">
      <div className="pub-about-head">
        <RevealFrame effect="left" className="pub-about-head-title">
          {isEdited ? <LocaleProvider value="vi"><div lang={localized?.lang}>{titleContent}</div></LocaleProvider> : titleContent}
        </RevealFrame>
        <RevealFrame effect="right" delay={2} className="pub-about-head-copy">
          {isEdited ? <LocaleProvider value="vi"><div lang={localized?.lang}>{copyContent}</div></LocaleProvider> : copyContent}
          <ul className="pub-about-proof">
            {proofItems.map(({icon: Icon, text}) => (
              <li key={text}>
                <Icon size={17} aria-hidden="true"/>
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <div className="pub-about-actions">
            <Link className="home-about-action" to="/about-us#profile">
              Xem hồ sơ năng lực <ArrowRight size={18} aria-hidden="true"/>
            </Link>
            <Link className="pub-text-link" to="/services">
              Dịch vụ của chúng tôi <ArrowRight size={18} aria-hidden="true"/>
            </Link>
          </div>
        </RevealFrame>
      </div>

      <RevealFrame effect="media" className="pub-about-panorama-frame">
        <figure className="pub-about-panorama">
          <PanoramaPicture alt="Đội ngũ nhân viên Minh Đức Vina trước văn phòng công ty"/>
          <figcaption className="pub-about-caption">Đội ngũ Minh Đức Vina</figcaption>
        </figure>
      </RevealFrame>

      <RevealFrame effect="up" className="pub-stats-frame">
        <AnimatedNumberGroup
          className="home-figures pub-stats"
          duration={4000}
          easing="expo-out"
          staggerMs={180}
          trigger="bottom"
          aria-label={translate('Các chỉ số Minh Đức Vina', locale)}
        >
          {homeStats.map(stat => (
            <Link
              key={stat.id}
              to={stat.to}
              className="home-figure pub-stat"
              data-claim={stat.claimStatus}
            >
              <span className="pub-stat-label">{typeof stat.label === 'string' ? stat.label : t(stat.label)}</span>
              <span className="pub-stat-foot">
                <strong className="pub-stat-num">
                  <AnimatedNumber value={stat.value} suffix={stat.suffix} pad={stat.pad} superscriptSuffix/>
                </strong>
                <ArrowUpRight className="pub-stat-arrow" size={22} aria-hidden="true"/>
              </span>
              <span className={['pub-stat-media', stat.mediaClass].filter(Boolean).join(' ')} aria-hidden="true">
                <StatHoverPicture slug={stat.image}/>
              </span>
            </Link>
          ))}
        </AnimatedNumberGroup>
      </RevealFrame>

      <p className="pub-stats-note">Số liệu tham chiếu minh họa — đang trong quá trình xác minh trước khi công bố chính thức.</p>
    </div>
  </section>;
}
