import {useId, useRef, useState, useSyncExternalStore} from 'react';
import {Link, useParams} from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Layers,
  MapPin,
  SlidersHorizontal,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import {getCmsServerSnapshot, getCmsSnapshot, subscribeCms} from '../../cms-demo-store';
import {SectionHeading, useContact} from '../../shared';
import {PageMasthead} from '../../PageMasthead';
import {
  ArchBannerBackdrop,
  BusinessSetupDiagram,
  ServiceProcessStepper,
} from '../../CorporateLayers';
import {responsiveImage} from '../../media';
import {RevealFrame} from '../../motion';
import {LocaleProvider, useLocale, useTranslation} from '../../i18n';
import {useHomeCarousel, advanceHomeRail} from '../../useHomeCarousel';
import {subnavigation} from '../../navigation';
import PartnersStrip from '../../PartnersStrip';
import {
  campusAlt,
  consultingTopics,
  industrialCampus,
  serviceBlueprints,
  services,
  setupPackages,
  type Service,
} from './data';
import {resolveCmsService, ServiceCards, ServiceDirectory, serviceSlideDuration} from '../../ServiceShowcase';
import {InfoContact, FAQ} from './components';
import './services-reference.css';

const benefitIcons = [CalendarClock, ClipboardCheck, Users, TrendingUp, SlidersHorizontal] as const;
const capabilityIcons = [Building2, CheckCircle2, MapPin, BriefcaseBusiness] as const;

const modelComparison = [
  {
    criterion: 'Tình huống phù hợp',
    supply: 'Bổ sung nhân sự ổn định, mở rộng dây chuyền hoặc tuyển số lượng lớn theo đợt mà doanh nghiệp trực tiếp quản lý.',
    leasing: 'Đáp ứng nhu cầu nhân lực linh hoạt theo mùa vụ, đơn hàng tăng đột biến hoặc dự án có thời hạn xác định.',
  },
  {
    criterion: 'Trọng tâm triển khai',
    supply: 'Tìm nguồn, sàng lọc hồ sơ, sắp xếp phỏng vấn và phối hợp bàn giao nhân sự vào làm việc đúng kế hoạch.',
    leasing: 'Tổ chức nguồn lực theo ca/kíp, theo dõi tiếp nhận tại nơi làm việc và phối hợp bổ sung khi biến động nhân sự.',
  },
  {
    criterion: 'Quản lý & phối hợp',
    supply: 'Doanh nghiệp tiếp nhận trực tiếp ký hợp đồng, quản lý chuyên môn, chấm công và chế độ lao động.',
    leasing: 'Doanh nghiệp điều hành công việc trực tiếp; phạm vi điều phối, hồ sơ và trách nhiệm hai bên được thống nhất rõ trước khi triển khai.',
  },
  {
    criterion: 'Điều kiện cần thống nhất',
    supply: 'Làm rõ yêu cầu vị trí, lịch ca, địa điểm làm việc và thu nhập dự kiến để tư vấn minh bạch cho ứng viên.',
    leasing: 'Rà soát danh mục ngành nghề, thời hạn thuê lại và điều kiện pháp lý áp dụng cho từng nhà máy trước khi ký kết.',
  },
] as const;

export function ServicesPage() {
  const openContact = useContact();
  const locale = useLocale();
  const tenThousandPlus = `${new Intl.NumberFormat(locale === 'zh' ? 'zh-Hans' : locale).format(10000)}+`;
  return (
    <div className="cb-services-index">
      <PageMasthead
        variant="photo"
        eyebrow="HỆ SINH THÁI DỊCH VỤ MINH ĐỨC VINA"
        title="Giải pháp nhân sự"
        description="Hệ thống 5 dịch vụ chuyên biệt từ cung ứng lao động phổ thông, cho thuê lại, headhunt tay nghề đến tuyển sinh và chuẩn hóa tổ chức doanh nghiệp."
        image={industrialCampus}
        imageAlt={campusAlt}
      />
      <section className="section container service-directory" aria-labelledby="service-directory-heading">
        <RevealFrame effect="left">
          <p className="pub-eyebrow">DANH MỤC GIẢI PHÁP</p>
          <h2 id="service-directory-heading">Giải pháp nhân lực cho nhà máy và doanh nghiệp</h2>
          <p>Từ tuyển người theo ca đến tổ chức lại quy trình, chọn dịch vụ theo công việc bạn đang cần giải quyết.</p>
          <div className="service-index-actions">
            <button className="cb-btn-blue" type="button" onClick={() => openContact(services[0].title)}>
              <span>Gửi nhu cầu nhân lực</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <Link className="service-inline-link" to="/jobs">Tôi đang tìm việc</Link>
          </div>
        </RevealFrame>
        <ServiceDirectory />
      </section>
      <section className="section container service-comparison" aria-labelledby="service-comparison-heading">
        <div className="service-comparison-head">
          <p className="pub-eyebrow">SO SÁNH MÔ HÌNH</p>
          <h2 id="service-comparison-heading">Phân biệt Giới thiệu &amp; cung ứng nhân lực và Cho thuê lao động</h2>
          <p>Bảng tóm tắt nhanh giúp bộ phận nhân sự chọn đúng mô hình theo nhịp sản xuất và mức độ linh hoạt mong muốn.</p>
        </div>
        <div className="service-table-scroll" tabIndex={0} role="region" aria-label="So sánh hai mô hình nhân lực chính">
          <table className="service-comparison-table">
            <caption>So sánh trọng tâm giữa hai mô hình nhân lực phổ biến tại nhà máy</caption>
            <thead>
              <tr>
                <th scope="col">Tiêu chí</th>
                <th scope="col">Giới thiệu &amp; cung ứng nhân lực</th>
                <th scope="col">Cho thuê lao động</th>
              </tr>
            </thead>
            <tbody>
              {modelComparison.map(row => (
                <tr key={row.criterion}>
                  <th scope="row">{row.criterion}</th>
                  <td>{row.supply}</td>
                  <td>{row.leasing}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="service-comparison-actions">
          <button className="cb-btn-blue" type="button" onClick={() => openContact(services[0].title)}>
            <span>Nhận tư vấn chọn mô hình phù hợp</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <Link className="service-inline-link" to="/services/labor-supply">Chi tiết Cung ứng nhân lực</Link>
          <Link className="service-inline-link" to="/services/labor-leasing">Chi tiết Cho thuê lao động</Link>
        </div>
      </section>
      <section className="md-ref-service-metrics">
        <div className="container">
          <p>Năng lực triển khai Minh Đức Vina</p>
          <div>
            {[
              ['10+', 'Năm kinh nghiệm'],
              ['500+', 'Doanh nghiệp đồng hành'],
              ['03', 'Chi nhánh'],
              [tenThousandPlus, 'Đối tác & Khách hàng'],
            ].map(([value, label], i) => (
              <RevealFrame key={label} delay={(i % 4) as 0 | 1 | 2 | 3}>
                <article data-claim="po_confirmed">
                  <strong>{value}</strong>
                  <span>{label}</span>
                </article>
              </RevealFrame>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function ServiceCustomers({logosAfter = false, hidePartners = false}: {logosAfter?: boolean; hidePartners?: boolean} = {}) {
  const track = useRef<HTMLDivElement>(null);
  const railId = useId();
  const [paused, setPaused] = useState(false);
  const t = useTranslation();
  useHomeCarousel(track, () => advanceHomeRail(track.current, track.current ? serviceSlideDuration(track.current) : 180), undefined, {paused});
  const stories = [
    {quote: 'Điều chúng tôi cần là một đối tác hiểu nhịp vận hành và có thể cùng trao đổi rõ ràng ngay từ đầu.', name: 'Chị Lan Anh', role: 'Quản lý nhân sự · Doanh nghiệp sản xuất giả định'},
    {quote: 'Tôi muốn biết rõ công việc và địa điểm trước khi quyết định. Một cuộc trao đổi tận tình giúp tôi tự tin hơn.', name: 'Anh Minh', role: 'Người lao động giả định'},
    {quote: 'Khi nhu cầu thay đổi, việc có người đồng hành và cùng tìm phương án khiến hành trình tuyển dụng nhẹ nhàng hơn.', name: 'Chị Thu Hà', role: 'Phụ trách tuyển dụng · Doanh nghiệp giả định'},
  ];
  const partners = (
    <>
      <SectionHeading title="Đối tác doanh nghiệp" />
      <PartnersStrip />
    </>
  );
  const playLabel = t({vi: 'Phát chuyển động', en: 'Play rotation', zh: '播放轮播', ko: '자동 이동 재생', ja: '自動スライドを再生'});
  const pauseLabel = t({vi: 'Tạm dừng chuyển động', en: 'Pause rotation', zh: '暂停轮播', ko: '자동 이동 일시 정지', ja: '自動スライドを一時停止'});
  return (
    <section className="section info-service-customers">
      <div className="container">
        {!hidePartners && !logosAfter && partners}
        <div className="service-stories-heading">
          <SectionHeading title={t({vi: 'Chia sẻ minh họa', en: 'Illustrative stories', zh: '示例分享', ko: '예시 이야기', ja: '参考事例'})} />
          <p>Tình huống minh họa · Nhân vật giả định</p>
        </div>
        <div className="info-testimonial-rail" id={railId} ref={track} data-auto-rail="" tabIndex={0} role="region" aria-label="Tình huống minh họa · Nhân vật giả định">
          {stories.map(story => (
            <blockquote key={story.quote}>
              <p>{story.quote}</p>
              <footer>
                <span>
                  <strong>{story.name}</strong>
                  <small>{story.role}</small>
                </span>
              </footer>
            </blockquote>
          ))}
        </div>
        <div className="service-stories-controls">
          <button className="btn btn-secondary" type="button" aria-controls={railId} onClick={() => setPaused(value => !value)}>
            {paused ? playLabel : pauseLabel}
          </button>
        </div>
        {!hidePartners && logosAfter && partners}
      </div>
    </section>
  );
}

const feeRows: Record<string, string[][]> = {
  'labor-supply': [
    ['Tìm nguồn', 'Số lượng, vị trí và địa điểm', 'Kế hoạch theo đợt'],
    ['Tiếp nhận', 'Lịch phỏng vấn và nhận việc', 'Đầu mối phối hợp'],
  ],
  'labor-leasing': [
    ['Thời hạn', 'Ngày bắt đầu và kết thúc', 'Thời điểm rà soát'],
    ['Ca làm việc', 'Quy mô từng ca', 'Cách xử lý thay đổi'],
  ],
  'college-admissions': [
    ['Học phí', 'Đơn vị đào tạo', 'Mức thu và lịch đóng'],
    ['Hồ sơ đăng ký', 'Bộ phận tuyển sinh của trường', 'Các khoản phí liên quan'],
  ],
  'hr-consulting': [
    ['Tổ chức và quy trình', 'Các bộ phận tham gia', 'Phạm vi khảo sát'],
    ['Công cụ quản lý', 'Dữ liệu và phần mềm đang dùng', 'Phạm vi triển khai'],
  ],
};

function ServiceDecision({service}: {service: Service}) {
  const slug = service.slug;
  if (slug === 'labor-supply') {
    return (
      <section className="section container service-decision md-ref-service-highlights service-planning" data-service-layout="labor-supply">
        <div className="service-decision-copy">
          <p className="pub-eyebrow">MINH HỌA ĐIỀU PHỐI</p>
          <h2>Kế hoạch bổ sung theo đợt</h2>
          <div className="service-table-scroll" tabIndex={0} role="region" aria-label="Ví dụ kế hoạch tiếp nhận">
            <table>
              <caption>Ví dụ kế hoạch tiếp nhận</caption>
              <thead>
                <tr>
                  {['Đợt', 'Địa điểm', 'Ca làm việc', 'Số lượng', 'Ngày cần người'].map(label => (
                    <th scope="col" key={label}>{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row">A</th><td>Bắc Ninh</td><td>Ngày</td><td>12</td><td>02/03</td></tr>
                <tr><th scope="row">B</th><td>Bắc Ninh</td><td>Đêm</td><td>8</td><td>09/03</td></tr>
              </tbody>
            </table>
          </div>
          <p>{service.card.detail}</p>
        </div>
        <RevealFrame effect="media">
          <figure>
            <img
              src="/WebMinhDuc/assets/minhduc-v16/recruitment-field.webp"
              {...responsiveImage('/WebMinhDuc/assets/minhduc-v16/recruitment-field.webp', '(min-width: 768px) 320px, 82vw')}
              alt="Ghi nhận hoạt động tìm nguồn tại hiện trường"
              loading="lazy"
              decoding="async"
            />
            <figcaption>Hoạt động tìm nguồn</figcaption>
          </figure>
        </RevealFrame>
      </section>
    );
  }
  if (slug === 'labor-leasing') {
    const responsibilities = [
      ['Thời hạn', service.card.detail],
      ['Đầu mối phối hợp', 'Thống nhất người tiếp nhận tại nơi làm việc và người xử lý thay đổi ca.'],
      ['Điều kiện triển khai', 'Các bên cần xác minh ngành nghề, điều kiện pháp lý và trách nhiệm trước khi ký kết.'],
    ];
    return (
      <section className="section container service-decision md-ref-service-highlights service-responsibilities" data-service-layout="labor-leasing">
        <div>
          <p className="pub-eyebrow">NGUYÊN TẮC PHỐI HỢP</p>
          <h2>Thống nhất trách nhiệm trước khi triển khai</h2>
        </div>
        <dl>
          {responsibilities.map(([term, description]) => (
            <div key={term}><dt>{term}</dt><dd>{description}</dd></div>
          ))}
        </dl>
      </section>
    );
  }
  if (slug === 'recruitment') {
    return (
      <section className="section container service-decision md-ref-service-highlights service-role" data-service-layout="recruitment">
        <div>
          <p className="pub-eyebrow">TIÊU CHÍ ĐÁNH GIÁ</p>
          <h2>Tiêu chí tuyển kỹ thuật viên bảo trì</h2>
          <p>Mẫu mô tả vị trí để thống nhất cách tuyển chọn.</p>
        </div>
        <dl>
          {[
            ['Kỹ năng bắt buộc', 'Đọc sơ đồ và nhận diện lỗi thiết bị.'],
            ['Kinh nghiệm mong muốn', 'Mô tả thiết bị đã bảo trì và phần việc đã đảm nhiệm.'],
            ['Cách đánh giá', 'Trao đổi một tình huống xử lý sự cố với người phụ trách kỹ thuật.'],
          ].map(([term, description]) => (
            <div key={term}><dt>{term}</dt><dd>{description}</dd></div>
          ))}
        </dl>
      </section>
    );
  }
  if (slug === 'college-admissions') {
    return (
      <section className="section container service-decision md-ref-service-highlights service-study cb-admissions-frame" data-service-layout="college-admissions">
        <div className="cb-admissions-frame-card">
          <div className="cb-admissions-frame-media">
            <img
              src="/WebMinhDuc/assets/editorial/business-team.webp"
              width={960}
              height={780}
              sizes="(max-width: 767px) calc(100vw - 40px), 1160px"
              alt="Cố vấn và người học đang trao đổi thông tin chương trình học minh họa"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="cb-admissions-frame-body">
            <p className="pub-eyebrow">CHƯƠNG TRÌNH &amp; HÌNH THỨC HỌC</p>
            <h2>So sánh hình thức học</h2>
            <p className="cb-admissions-lead">Đồng hành giúp người lao động và học viên lựa chọn lộ trình Cao đẳng, Đại học phù hợp lịch làm việc thực tế.</p>
            <div className="service-study-modes">
              <article>
                <span className="cb-study-badge"><GraduationCap size={16} aria-hidden="true" /> Từ xa</span>
                <h3>Từ xa</h3>
                <p>{service.card.detail}</p>
              </article>
              <article>
                <span className="cb-study-badge"><Layers size={16} aria-hidden="true" /> Chính quy</span>
                <h3>Chính quy</h3>
                <p>Hỏi trường về lịch học tại lớp, yêu cầu có mặt và điều kiện thực hành.</p>
              </article>
            </div>
            <Link className="cb-btn-outline" to="/education">
              <span>Khám phá chương trình tuyển sinh</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="section container service-decision md-ref-service-highlights service-consulting" data-service-layout="hr-consulting">
      <p className="pub-eyebrow">TRỌNG TÂM TRAO ĐỔI</p>
      <h2>Nội dung cần thống nhất</h2>
      <div className="service-consulting-list">
        {consultingTopics.map(item => (
          <article key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function ServiceFees({service}: {service: Service}) {
  const education = service.slug === 'college-admissions';
  const headings = education
    ? ['Hạng mục', 'Nơi xác nhận', 'Thông tin cần xác nhận']
    : ['Hạng mục', 'Căn cứ tính phí', 'Điểm cần thống nhất'];
  return (
    <section className="section container md-ref-fee-section service-fees">
      <div>
        <p className="pub-eyebrow">MINH BẠCH PHẠM VI</p>
        <h2>{education ? 'Chi phí cần xác nhận với trường' : 'Cơ cấu chi phí tham khảo'}</h2>
      </div>
      {service.slug === 'recruitment' ? (
        <p className="md-ref-fee-highlight">{service.card.detail}</p>
      ) : (
        <div
          className="info-fee-table-wrap service-table-scroll"
          role="region"
          aria-label={education ? 'Chi phí cần xác nhận với trường' : 'Cơ cấu chi phí tham khảo'}
          tabIndex={0}
        >
          <table className="info-fee-table">
            <caption>{education ? 'Thông tin cần xác nhận' : 'Các yếu tố để trao đổi chi phí'}</caption>
            <thead>
              <tr>{headings.map(heading => <th scope="col" key={heading}>{heading}</th>)}</tr>
            </thead>
            <tbody>
              {feeRows[service.slug].map(([item, basis, scope]) => (
                <tr key={item}><th scope="row">{item}</th><td>{basis}</td><td>{scope}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function ServicePage() {
  const {slug} = useParams();
  const locale = useLocale();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const currentIndex = services.findIndex(item => item.slug === slug);
  const baseService = currentIndex >= 0 ? services[currentIndex] : undefined;
  const openContact = useContact();

  if (!baseService) {
    return (
      <PageMasthead eyebrow="404" title="Dịch vụ không tồn tại">
        <Link className="btn" to="/services">Xem tất cả dịch vụ</Link>
      </PageMasthead>
    );
  }

  const {service, cmsEdited, lang} = resolveCmsService(baseService, cms, locale);
  const bp = serviceBlueprints[baseService.slug] ?? serviceBlueprints['labor-supply'];
  const education = slug === 'college-admissions';
  const consulting = slug === 'hr-consulting';
  const recruitment = slug === 'recruitment';
  const introText = cmsEdited ? service.short : service.intro;
  const titleNode = cmsEdited
    ? <LocaleProvider value="vi"><span lang={lang}>{service.title}</span></LocaleProvider>
    : service.title;
  const heroResponsive = responsiveImage(service.image, '(max-width: 767px) calc(100vw - 40px), 540px');
  const capPhotoResponsive = responsiveImage(bp.capabilitiesPhoto, '(max-width: 767px) calc(100vw - 40px), 520px');

  const prevService = services[(currentIndex - 1 + services.length) % services.length];
  const nextService = services[(currentIndex + 1) % services.length];

  return (
    <div
      className={`service-detail cb-svc-page cb-svc--${baseService.slug}`}
      key={service.slug}
    >
      {/* 1. Corporate Blue V6 Split Hero preserving .md-photo-masthead, h1, img[alt], .service-overview-actions */}
      <section className={`md-page-masthead md-photo-masthead cb-svc-hero${education ? ' cb-svc-hero--navy pub-on-dark' : ''}`}>
        {!education && <ArchBannerBackdrop variant={consulting ? 'about' : 'hero'} />}
        <div className="cb-container cb-svc-hero-wrap">
          <nav className="md-masthead-breadcrumb" aria-label="Điều hướng dịch vụ">
            <Link to="/">Trang chủ</Link>
            <span aria-hidden="true">/</span>
            <Link to="/services">Dịch vụ</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{titleNode}</span>
          </nav>

          <div className="cb-svc-hero-grid">
            <div className="cb-svc-hero-copy">
              <div className="cb-pill cb-svc-num-pill">
                <span className="cb-pill-num">{bp.badgeNum}</span>
                <span>Giải pháp Minh Đức Vina</span>
              </div>

              <h1>{titleNode}</h1>

              <p className="cb-svc-hero-tagline">
                {bp.heroTitleStart}{' '}
                <span className="cb-svc-hero-accent">{bp.heroTitleAccent}</span>
              </p>

              <p className="cb-svc-hero-lead">
                {cmsEdited ? <LocaleProvider value="vi"><span lang={lang}>{introText}</span></LocaleProvider> : introText}
              </p>

              <p className="cb-svc-hero-sub">{service.prompt}</p>

              <div className="service-overview-actions cb-svc-actions">
                {education ? (
                  <>
                    <Link className="cb-btn-white-blue" to="/education?form=F05#dang-ky">
                      <span>Tư vấn tuyển sinh</span>
                      <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                    <Link className="cb-svc-navy-link" to="/education?form=F06#dang-ky">
                      Nộp hồ sơ tuyển sinh
                    </Link>
                  </>
                ) : (
                  <>
                    <button className="cb-btn-blue" type="button" onClick={() => openContact(baseService.title)}>
                      <span>Gửi nhu cầu nhân lực</span>
                      <ArrowRight size={17} aria-hidden="true" />
                    </button>
                    <a className="cb-btn-outline" href="#service-process">
                      Khám phá quy trình triển khai
                    </a>
                    {slug === 'labor-supply' && (
                      <Link className="service-inline-link" to={subnavigation['/jobs'][0][0]}>
                        Xem việc phổ thông
                      </Link>
                    )}
                    {slug === 'recruitment' && (
                      <Link className="service-inline-link" to={subnavigation['/jobs'][1][0]}>
                        Xem việc tay nghề
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>

            {consulting ? (
              <div className="cb-svc-pain-checklist" aria-label="Dấu hiệu doanh nghiệp cần chuẩn hóa">
                <figure className="md-masthead-figure cb-svc-setup-thumb">
                  <img
                    src={heroResponsive?.src ?? service.image}
                    srcSet={heroResponsive?.srcSet}
                    sizes={heroResponsive?.sizes}
                    width={heroResponsive?.width ?? 1280}
                    height={heroResponsive?.height ?? 720}
                    alt={service.alt}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                  />
                </figure>
                <ul>
                  {bp.painPoints.map(point => (
                    <li key={point.title}>
                      <XCircle size={18} aria-hidden="true" />
                      <div>
                        <strong>{point.title}</strong>
                        <span>{point.text}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="cb-svc-hero-media">
                <figure className="md-masthead-figure cb-svc-hero-figure">
                  <img
                    src={heroResponsive?.src ?? service.image}
                    srcSet={heroResponsive?.srcSet}
                    sizes={heroResponsive?.sizes}
                    width={heroResponsive?.width ?? 1280}
                    height={heroResponsive?.height ?? 720}
                    alt={service.alt}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                  />
                </figure>
                <div className="cb-svc-float-badge">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>{bp.heroBadge}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Problem / Pain Points Band (2x2 with soft red accent, or Setup Intro + 5-Pillar Architecture Diagram on hr-consulting) */}
      {consulting ? (
        <>
          <section className="section cb-svc-setup-intro">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--center">
                <p className="pub-eyebrow">GIẢI PHÁP TỔNG THỂ</p>
                <h2>
                  Giải pháp Thiết lập Hệ thống Quản trị{' '}
                  <span className="cb-heading-accent">Toàn diện</span>
                </h2>
                <p>Xây dựng đồng bộ cơ cấu tổ chức, luồng quy trình làm việc và công cụ quản trị phù hợp quy mô từng doanh nghiệp.</p>
              </div>
              <BusinessSetupDiagram />
            </div>
          </section>

          <section id="service-process" className="section cb-svc-roadmap-band">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--center">
                <p className="pub-eyebrow">LỘ TRÌNH TRIỂN KHAI</p>
                <h2>
                  {bp.processHeading}{' '}
                  <span className="cb-heading-accent">{bp.processAccent}</span>
                </h2>
              </div>
              <ol className="cb-svc-roadmap-grid">
                {bp.processSteps.slice(0, 5).map((item, idx) => (
                  <li key={item.step}>
                    <RevealFrame delay={(idx % 3) as 0 | 1 | 2}>
                      <span className="cb-roadmap-num">{String(idx + 1).padStart(2, '0')}</span>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </RevealFrame>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="section cb-svc-target-band">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--center">
                <p className="pub-eyebrow">ĐỐI TƯỢNG PHÙ HỢP</p>
                <h2>
                  {bp.benefitsHeading}{' '}
                  <span className="cb-heading-accent">{bp.benefitsAccent}</span>
                </h2>
              </div>
              <div className="cb-setup-target-grid">
                <div className="cb-setup-target-col">
                  {bp.benefits.slice(0, 2).map(b => (
                    <article key={b.title} className="cb-setup-target-card">
                      <h3>{b.title}</h3>
                      <p>{b.text}</p>
                    </article>
                  ))}
                </div>
                <figure className="cb-setup-center-photo">
                  <img
                    src={capPhotoResponsive?.src ?? bp.capabilitiesPhoto}
                    srcSet={capPhotoResponsive?.srcSet}
                    sizes={capPhotoResponsive?.sizes}
                    width={capPhotoResponsive?.width ?? 1280}
                    height={capPhotoResponsive?.height ?? 720}
                    alt={bp.capabilitiesPhotoAlt}
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
                <div className="cb-setup-target-col">
                  {bp.benefits.slice(2, 4).map(b => (
                    <article key={b.title} className="cb-setup-target-card">
                      <h3>{b.title}</h3>
                      <p>{b.text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="section cb-svc-packages-band">
            <div className="cb-container">
              <div className="cb-svc-band-head cb-svc-band-head--center">
                <p className="pub-eyebrow">PHẠM VI TRIỂN KHAI THAM KHẢO</p>
                <h2>
                  4 Nhóm gói hỗ trợ{' '}
                  <span className="cb-heading-accent">theo mục tiêu doanh nghiệp</span>
                </h2>
                <p>Phạm vi và chi phí cụ thể được thống nhất sau buổi khảo sát hiện trạng thực tế — không áp dụng mức giá cố định chung.</p>
              </div>
              <div className="cb-setup-packages-grid">
                {setupPackages.map(pkg => (
                  <article key={pkg.name} className="cb-setup-pkg-card">
                    <header className="cb-setup-pkg-head">
                      <h3>{pkg.name}</h3>
                      <p>{pkg.tagline}</p>
                    </header>
                    <ul>
                      {pkg.items.map(line => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                    <div className="cb-setup-pkg-foot">
                      <button type="button" className="cb-btn-blue" onClick={() => openContact(baseService.title)}>
                        Trao đổi khảo sát
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="section cb-svc-pain-band">
          <div className="cb-container">
            <div className="cb-svc-band-head">
              <p className="pub-eyebrow">{bp.painEyebrow}</p>
              <h2>
                {bp.painHeading}{' '}
                <span className="cb-heading-accent">{bp.painHeadingAccent}</span>
              </h2>
            </div>
            <div className="cb-svc-pain-grid">
              {bp.painPoints.map((point, index) => (
                <RevealFrame key={point.title} delay={(index % 2) as 0 | 1}>
                  <article className="cb-pain-card">
                    <span className="cb-pain-icon" aria-hidden="true">
                      <AlertTriangle size={20} strokeWidth={1.9} />
                    </span>
                    <div>
                      <h3>{point.title}</h3>
                      <p>{point.text}</p>
                    </div>
                  </article>
                </RevealFrame>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Variant-specific Ordering Guarded by tests/reference-structure.mjs */}
      {!consulting && !education && (
        <ServiceProcessStepper
          steps={bp.processSteps}
          eyebrow="QUY TRÌNH 6 BƯỚC"
          heading={bp.processHeading}
          accent={bp.processAccent}
        />
      )}

      {!consulting && <ServiceDecision service={service} />}

      {education && (
        <section id="service-process" className="section cb-svc-roadmap-band">
          <div className="cb-container">
            <div className="cb-svc-band-head cb-svc-band-head--center">
              <p className="pub-eyebrow">QUY TRÌNH TÌM HIỂU</p>
              <h2>
                {bp.processHeading}{' '}
                <span className="cb-heading-accent">{bp.processAccent}</span>
              </h2>
            </div>
            <ol className="cb-svc-roadmap-grid cb-svc-roadmap-grid--4">
              {bp.processSteps.map((item, idx) => (
                <li key={item.step}>
                  <span className="cb-roadmap-num">{String(idx + 1).padStart(2, '0')}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* 4. 5 Core Benefits Grid (01-05) */}
      {!consulting && (
        <section className="section cb-svc-benefits-band">
          <div className="cb-container">
            <div className="cb-svc-band-head">
              <p className="pub-eyebrow">LỢI ÍCH CỐT LÕI</p>
              <h2>
                {bp.benefitsHeading}{' '}
                <span className="cb-heading-accent">{bp.benefitsAccent}</span>
              </h2>
            </div>
            <div className="cb-benefits-grid">
              {bp.benefits.map((item, idx) => {
                const Icon = benefitIcons[idx % benefitIcons.length];
                return (
                  <RevealFrame key={item.title} delay={(idx % 3) as 0 | 1 | 2}>
                    <article className="cb-benefit-card">
                      <div className="cb-benefit-head">
                        <span className="cb-benefit-icon" aria-hidden="true">
                          <Icon size={20} strokeWidth={1.9} />
                        </span>
                        <span className="cb-benefit-num" aria-hidden="true">0{idx + 1}</span>
                      </div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </article>
                  </RevealFrame>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. Capabilities Split + Fee Reference Module */}
      <section className="section cb-svc-capabilities-band">
        <div className="cb-container cb-capabilities-grid">
          <div className="cb-capabilities-copy">
            <p className="pub-eyebrow">NĂNG LỰC TRIỂN KHAI</p>
            <h2>
              {bp.capabilitiesHeading}{' '}
              <span className="cb-heading-accent">{bp.capabilitiesAccent}</span>
            </h2>
            <ul className="cb-capabilities-list">
              {bp.capabilities.map((cap, idx) => {
                const Icon = capabilityIcons[idx % capabilityIcons.length];
                return (
                  <li key={cap.title} className="cb-cap-row">
                    <span className="cb-cap-icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.85} />
                    </span>
                    <div>
                      <strong>{cap.title}</strong>
                      <span>{cap.text}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="cb-capabilities-media">
            <img
              src={capPhotoResponsive?.src ?? bp.capabilitiesPhoto}
              srcSet={capPhotoResponsive?.srcSet}
              sizes={capPhotoResponsive?.sizes}
              width={capPhotoResponsive?.width ?? 1280}
              height={capPhotoResponsive?.height ?? 720}
              alt={bp.capabilitiesPhotoAlt}
              loading="lazy"
              decoding="async"
            />
            <ul className="cb-capabilities-overlay">
              {bp.capabilityChecklist.map(line => (
                <li key={line}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {recruitment && (
        <section className="section cb-svc-onboarding-band">
          <div className="cb-container">
            <div className="cb-svc-band-head">
              <p className="pub-eyebrow">CÁCH BẮT ĐẦU HỢP TÁC</p>
              <h2>
                4 bước đơn giản{' '}
                <span className="cb-heading-accent">để bắt đầu phối hợp tìm kiếm.</span>
              </h2>
            </div>
            <div className="cb-onboarding-grid">
              {[
                ['01', 'Gửi yêu cầu vị trí', 'Chia sẻ tên vị trí, địa điểm và tiêu chí kỹ năng cơ bản qua biểu mẫu.'],
                ['02', 'Xác nhận đầu mối', 'Đội tư vấn Minh Đức Vina liên hệ xác nhận thông tin và xếp lịch trao đổi.'],
                ['03', 'Thống nhất chân dung', 'Làm rõ năng lực bắt buộc, kinh nghiệm mong muốn và quy trình đánh giá.'],
                ['04', 'Triển khai sàng lọc', 'Bắt đầu tìm kiếm, cập nhật hồ sơ ứng viên và phối hợp phỏng vấn.'],
              ].map(([num, head, desc]) => (
                <article key={num} className="cb-onboarding-card">
                  <span>{num}</span>
                  <h3>{head}</h3>
                  <p>{desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* .md-ref-fee-section MUST precede [data-service-layout="hr-consulting"] and follow others */}
      <ServiceFees service={service} />
      {consulting && <ServiceDecision service={service} />}

      {/* 6. 2-Column Corporate Blue FAQ Accordion (.info-faq-section) */}
      <section className="section container info-faq-section service-faq">
        <div className="cb-svc-faq-head">
          <p className="pub-eyebrow">CÂU HỎI THƯỜNG GẶP</p>
          <h2>Những điều doanh nghiệp &amp; người học thường hỏi</h2>
        </div>
        <FAQ questions={service.questions} />
      </section>

      {/* 7. Partner Showcase (omitted on recruitment per ref 03 & tests) */}
      {!recruitment && <ServiceCustomers />}

      {/* 8. Related Services Rail */}
      <section className="section container service-explore">
        <p className="pub-eyebrow">HỆ SINH THÁI LIÊN QUAN</p>
        <h2>Khám phá dịch vụ khác</h2>
        <ServiceCards exclude={service.slug} />
      </section>

      {/* 9. Bottom Corporate Blue CTA Banner (enterprise services; education uses bottom .cb-edu-action-band) + Prev/All/Next Pager */}
      {!education && (
        <section className="cb-service-cta-band pub-on-dark">
          <div className="cb-container cb-service-cta-row">
            <div className="cb-service-cta-copy">
              <h2>{bp.ctaHeading}</h2>
              <p>{bp.ctaText}</p>
            </div>
            <div className="cb-service-cta-actions">
              <a className="cb-btn-white-blue" href="#business-contact">
                <span>{bp.ctaButton}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      )}

      <nav className="cb-service-pager" aria-label="Điều hướng giữa các dịch vụ">
        <div className="cb-container cb-service-pager-grid">
          <Link className="cb-pager-link" to={`/services/${prevService.slug}`}>
            <ArrowLeft size={18} aria-hidden="true" />
            <span>
              <small>DỊCH VỤ TRƯỚC</small>
              <strong>{prevService.title}</strong>
            </span>
          </Link>
          <Link className="cb-pager-all" to="/services">Tất cả dịch vụ</Link>
          <Link className="cb-pager-link cb-pager-link--next" to={`/services/${nextService.slug}`}>
            <span>
              <small>XEM TIẾP DỊCH VỤ</small>
              <strong>{nextService.title}</strong>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </nav>

      {education ? (
        <section className="service-education-action cb-edu-action-band pub-on-dark">
          <div className="container cb-edu-action-grid">
            <div>
              <p className="cb-process-eyebrow">ĐĂNG KÝ TUYỂN SINH</p>
              <h2>Tuyển sinh cao đẳng &amp; đại học</h2>
              <p>Chọn biểu mẫu Tư vấn tuyển sinh (F05) hoặc Hồ sơ đăng ký (F06) để trải nghiệm đầy đủ quy trình trên prototype.</p>
            </div>
            <div className="cb-edu-action-links">
              <Link className="cb-btn-white-blue" to="/education?form=F05#dang-ky">Tư vấn tuyển sinh (F05)</Link>
              <Link className="cb-svc-navy-link" to="/education?form=F06#dang-ky">Hồ sơ đăng ký (F06)</Link>
              <Link className="cb-svc-navy-link" to="/education">Xem tất cả chương trình</Link>
            </div>
          </div>
        </section>
      ) : (
        <InfoContact service={baseService.title} />
      )}
    </div>
  );
}
