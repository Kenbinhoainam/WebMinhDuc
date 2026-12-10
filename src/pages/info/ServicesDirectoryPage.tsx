import {useState, useSyncExternalStore} from 'react';
import {Link} from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  GraduationCap,
  Network,
  Users,
} from 'lucide-react';
import {getCmsServerSnapshot, getCmsSnapshot, subscribeCms} from '../../cms-demo-store';
import {IndustrialSkyline} from '../../CorporateLayers';
import {LocaleProvider, useLocale, useTranslation, type Locale} from '../../i18n';
import {translate} from '../../i18n-runtime/catalog';
import {AnimatedNumber, AnimatedNumberGroup, RevealFrame} from '../../motion';
import {resolveCmsService} from '../../ServiceShowcase';
import {useContact} from '../../shared';
import {services, type Service} from './data';
import './services-directory.css';

export type ModelComparisonRow = {
  readonly criterion: string;
  readonly supply: string;
  readonly leasing: string;
};

const HERO_WIDTHS = [640, 768, 1024, 1376, 1920] as const;
const HERO_SIZES = '100vw';
const WORKING_SIZES = '(max-width: 767px) calc(100vw - 36px), (max-width: 1023px) calc(100vw - 56px), 560px';
const LEAD_CARD_SIZES = '(max-width: 767px) 420px, (max-width: 1023px) 490px, 720px';
const SPECIALIST_CARD_SIZES = '(max-width: 767px) 420px, (max-width: 1023px) 490px, 560px';

const directoryCardMedia: Record<
  string,
  {stem: string; widths: readonly number[]; fallbackWidth: number; width: number; height: number}
> = {
  'labor-supply': {stem: 'svc-supply-landscape', widths: [480, 720, 1200, 1672], fallbackWidth: 1200, width: 1200, height: 675},
  'labor-leasing': {stem: 'svc-leasing-campus', widths: [480, 720, 1200, 1600], fallbackWidth: 1200, width: 1200, height: 675},
  'recruitment': {stem: 'svc-recruit-landscape', widths: [480, 720, 1200, 1672], fallbackWidth: 1200, width: 1200, height: 675},
  'college-admissions': {stem: 'svc-edu-landscape', widths: [480, 720, 1200, 1672], fallbackWidth: 1200, width: 1200, height: 675},
  'hr-consulting': {stem: 'svc-hrconsult-card', widths: [480, 720, 1120], fallbackWidth: 1120, width: 1120, height: 630},
};

const breadcrumbLabel: Record<Locale, string> = {
  vi: 'Điều hướng trang',
  en: 'Breadcrumb',
  zh: '页面导航',
  ko: '페이지 경로',
  ja: 'ページナビゲーション',
};

const homeLabel: Record<Locale, string> = {
  vi: 'Trang chủ',
  en: 'Home',
  zh: '首页',
  ko: '홈',
  ja: 'ホーム',
};

function DirectoryServiceIcon({icon}: {icon: Service['card']['icon']}) {
  if (icon === 'sourcing') return <Users aria-hidden="true" />;
  if (icon === 'leasing') return <BriefcaseBusiness aria-hidden="true" />;
  if (icon === 'skills') return <Award aria-hidden="true" />;
  if (icon === 'admissions') return <GraduationCap aria-hidden="true" />;
  return <Network aria-hidden="true" />;
}

function DirectoryServiceCard({
  service,
  cmsEdited,
  lang,
  isLead,
}: {
  service: Service;
  cmsEdited: boolean;
  lang?: string;
  isLead: boolean;
}) {
  const [pictureFallback, setPictureFallback] = useState(false);
  const {icon, photo} = service.card;
  const media = directoryCardMedia[service.slug];
  const cardSizes = isLead ? LEAD_CARD_SIZES : SPECIALIST_CARD_SIZES;
  const copy = (
    <div className="service-card-copy" lang={cmsEdited ? lang : undefined}>
      <h3 className="service-card-title">{service.title}</h3>
      <p className="service-card-summary">{service.short}</p>
      <p className="service-card-detail">{service.card.detail}</p>
    </div>
  );

  return (
    <article
      className={
        isLead
          ? 'service-gallery-card cb-svc-card cb-svc-card--lead'
          : 'service-gallery-card cb-svc-card cb-svc-card--specialist'
      }
      data-service-slug={service.slug}
    >
      <Link to={'/services/' + service.slug} draggable={false}>
        <picture className="service-card-media cb-svc-card-media hr2b-zoom-media" aria-hidden="true">
          {media && !pictureFallback && (
            <>
              <source
                type="image/avif"
                srcSet={media.widths.map(w => `/WebMinhDuc/assets/minhduc-v6/${media.stem}-${w}.avif ${w}w`).join(', ')}
                sizes={cardSizes}
              />
              <source
                type="image/webp"
                srcSet={media.widths.map(w => `/WebMinhDuc/assets/minhduc-v6/${media.stem}-${w}.webp ${w}w`).join(', ')}
                sizes={cardSizes}
              />
            </>
          )}
          <img
            className="service-card-photo"
            src={media && !pictureFallback ? `/WebMinhDuc/assets/minhduc-v6/${media.stem}-${media.fallbackWidth}.webp` : (photo?.src ?? service.image)}
            width={media && !pictureFallback ? media.width : photo?.width}
            height={media && !pictureFallback ? media.height : photo?.height}
            sizes={cardSizes}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            onLoad={event => {
              event.currentTarget.hidden = false;
            }}
            onError={event => {
              if (media && !pictureFallback) {
                setPictureFallback(true);
                return;
              }
              event.currentTarget.hidden = true;
            }}
          />
        </picture>
        <div className="cb-svc-card-body">
          <span className={'service-card-icon service-card-icon--' + icon} aria-hidden="true">
            <DirectoryServiceIcon icon={icon} />
          </span>
          {cmsEdited ? <LocaleProvider value="vi">{copy}</LocaleProvider> : copy}
          <span className="service-card-cta">
            Khám phá giải pháp <ArrowUpRight size={17} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}

export function ServicesDirectoryPage({comparisonRows}: {comparisonRows: readonly ModelComparisonRow[]}) {
  const openContact = useContact();
  const locale = useLocale();
  const t = useTranslation();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const metricsAriaLabel = String(translate('Năng lực triển khai Minh Đức Vina', locale));
  const branchesLabel = t({vi: 'Chi nhánh', en: 'Branches', zh: '分支机构', ko: '지사', ja: '拠点'});

  return (
    <div className="cb-services-index">
      <section className="md-page-masthead md-photo-masthead cb-svc-masthead">
        <div className="md-photo-stage">
          <figure className="md-masthead-figure">
            <picture>
              <source
                type="image/avif"
                srcSet={HERO_WIDTHS.map(w => `/WebMinhDuc/assets/minhduc-v6/hero-arch-${w}.avif ${w}w`).join(', ')}
                sizes={HERO_SIZES}
              />
              <source
                type="image/webp"
                srcSet={HERO_WIDTHS.map(w => `/WebMinhDuc/assets/minhduc-v6/hero-arch-${w}.webp ${w}w`).join(', ')}
                sizes={HERO_SIZES}
              />
              <img
                src="/WebMinhDuc/assets/minhduc-v6/hero-arch-1920.webp"
                width={1920}
                height={1072}
                sizes={HERO_SIZES}
                alt=""
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </figure>
          <div className="md-photo-copy">
            <div className="cb-svc-masthead-inner">
              <p className="md-masthead-eyebrow">HỆ SINH THÁI DỊCH VỤ MINH ĐỨC VINA</p>
              <h1>Giải pháp nhân sự</h1>
              <p className="md-masthead-description">
                Hệ thống 5 dịch vụ chuyên biệt từ cung ứng lao động phổ thông, cho thuê lại, headhunt tay nghề đến
                tuyển sinh và chuẩn hóa tổ chức doanh nghiệp.
              </p>
            </div>
          </div>
        </div>
        <div className="md-photo-meta">
          <nav className="md-masthead-breadcrumb" aria-label={breadcrumbLabel[locale]}>
            <Link to="/">{homeLabel[locale]}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Giải pháp nhân sự</span>
          </nav>
        </div>
      </section>

      <section className="service-directory cb-svc-directory" aria-labelledby="service-directory-heading">
        <div className="cb-svc-overview">
          <div className="cb-svc-overview-bg" aria-hidden="true">
            <IndustrialSkyline />
          </div>
          <div className="cb-svc-container cb-svc-overview-shell">
            <div className="cb-svc-overview-grid">
              <RevealFrame effect="left">
                <figure className="cb-svc-overview-media hr2b-zoom-media">
                  <img
                    src="/WebMinhDuc/assets/minhduc-working-60s.webp"
                    sizes={WORKING_SIZES}
                    width={1024}
                    height={576}
                    alt="Trao đổi công việc trong phim giới thiệu Minh Đức"
                    loading="eager"
                    decoding="async"
                  />
                </figure>
              </RevealFrame>

              <RevealFrame effect="right">
                <div className="cb-svc-overview-copy">
                  <p className="pub-eyebrow">DANH MỤC GIẢI PHÁP</p>
                  <h2 id="service-directory-heading">Giải pháp nhân lực cho nhà máy và doanh nghiệp</h2>
                  <p className="cb-svc-overview-lead">
                    Từ tuyển người theo ca đến tổ chức lại quy trình, chọn dịch vụ theo công việc bạn đang cần giải quyết.
                  </p>
                  <div className="service-index-actions">
                    <button className="cb-btn-blue" type="button" onClick={() => openContact(services[0].title)}>
                      <span>Gửi nhu cầu nhân lực</span>
                      <ArrowRight size={17} aria-hidden="true" />
                    </button>
                    <Link className="service-inline-link" to="/jobs">
                      Tôi đang tìm việc
                    </Link>
                  </div>
                </div>
              </RevealFrame>
            </div>

            <div className="md-ref-service-metrics cb-svc-metrics">
              <p className="cb-svc-metrics-caption">Năng lực triển khai Minh Đức Vina</p>
              <AnimatedNumberGroup
                className="cb-svc-metrics-grid"
                duration={1200}
                delayMs={150}
                easing="cubic-out"
                staggerMs={225}
                trigger="bottom"
                aria-label={metricsAriaLabel}
              >
                <article className="cb-svc-metric-item" data-claim="po_confirmed">
                  <strong className="cb-svc-metric-value">
                    <AnimatedNumber value={10} suffix="+" superscriptSuffix />
                  </strong>
                  <span className="cb-svc-metric-label">Năm kinh nghiệm</span>
                </article>
                <article className="cb-svc-metric-item" data-claim="po_confirmed">
                  <strong className="cb-svc-metric-value">
                    <AnimatedNumber value={500} suffix="+" superscriptSuffix />
                  </strong>
                  <span className="cb-svc-metric-label">Doanh nghiệp đồng hành</span>
                </article>
                <article className="cb-svc-metric-item" data-claim="po_confirmed">
                  <strong className="cb-svc-metric-value">
                    <AnimatedNumber value={3} pad={2} />
                  </strong>
                  <span className="cb-svc-metric-label">{branchesLabel}</span>
                </article>
                <article className="cb-svc-metric-item" data-claim="po_confirmed">
                  <strong className="cb-svc-metric-value">
                    <AnimatedNumber value={10000} suffix="+" superscriptSuffix />
                  </strong>
                  <span className="cb-svc-metric-label">Đối tác &amp; Khách hàng</span>
                </article>
              </AnimatedNumberGroup>
            </div>
          </div>
        </div>

        <div className="cb-svc-catalog">
          <div className="cb-svc-container">
            <div className="cb-svc-catalog-head">
              <p className="pub-eyebrow">GIẢI PHÁP CHO BẠN</p>
              <h2>Giải pháp nhân lực toàn diện</h2>
              <span className="cb-svc-catalog-divider" aria-hidden="true" />
            </div>

            <RevealFrame effect="up" className="cb-svc-grid-reveal">
              <nav className="service-card-grid cb-svc-grid" aria-label="Danh sách giải pháp">
                {services.map((item, index) => {
                  const resolved = resolveCmsService(item, cms, locale);
                  return (
                    <DirectoryServiceCard
                      key={item.slug}
                      service={resolved.service}
                      cmsEdited={resolved.cmsEdited}
                      lang={resolved.lang}
                      isLead={index < 2}
                    />
                  );
                })}
              </nav>
            </RevealFrame>
          </div>
        </div>
      </section>

      <section className="section service-comparison cb-svc-comparison" aria-labelledby="service-comparison-heading">
        <div className="cb-svc-container">
          <div className="service-comparison-head cb-svc-comparison-head">
            <p className="pub-eyebrow">SO SÁNH MÔ HÌNH</p>
            <h2 id="service-comparison-heading">Phân biệt Giới thiệu &amp; cung ứng nhân lực và Cho thuê lao động</h2>
            <p>
              Bảng tóm tắt nhanh giúp bộ phận nhân sự chọn đúng mô hình theo nhịp sản xuất và mức độ linh hoạt mong
              muốn.
            </p>
          </div>

          <div
            className="service-table-scroll cb-svc-table-scroll"
            tabIndex={0}
            role="region"
            aria-label="So sánh hai mô hình nhân lực chính"
          >
            <table className="service-comparison-table cb-svc-table" role="table">
              <caption>So sánh trọng tâm giữa hai mô hình nhân lực phổ biến tại nhà máy</caption>
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">
                    Tiêu chí
                  </th>
                  <th scope="col" role="columnheader">
                    Giới thiệu &amp; cung ứng nhân lực
                  </th>
                  <th scope="col" role="columnheader">
                    Cho thuê lao động
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {comparisonRows.map(row => (
                  <tr key={row.criterion} role="row">
                    <th scope="row" role="rowheader">
                      {row.criterion}
                    </th>
                    <td role="cell">
                      <span className="cb-svc-col-label" aria-hidden="true">
                        Giới thiệu &amp; cung ứng nhân lực
                      </span>
                      <span>{row.supply}</span>
                    </td>
                    <td role="cell">
                      <span className="cb-svc-col-label" aria-hidden="true">
                        Cho thuê lao động
                      </span>
                      <span>{row.leasing}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="service-comparison-actions cb-svc-closing-cta">
            <div className="cb-svc-closing-copy">
              <button className="cb-btn-blue" type="button" onClick={() => openContact(services[0].title)}>
                <span>Nhận tư vấn chọn mô hình phù hợp</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
            <div className="cb-svc-closing-links">
              <Link className="service-inline-link" to="/services/labor-supply">
                Chi tiết Cung ứng nhân lực
              </Link>
              <Link className="service-inline-link" to="/services/labor-leasing">
                Chi tiết Cho thuê lao động
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
