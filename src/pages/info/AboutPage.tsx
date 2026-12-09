import {useEffect, useRef, useState, type CSSProperties, type KeyboardEvent} from 'react';
import {Link, useLocation, useNavigationType} from 'react-router-dom';
import {ArrowRight, Building2, ChevronLeft, ChevronRight, Factory, Layers, MapPin, Network, Pause, Play} from 'lucide-react';
import {CoreValueIcon, IndustrialSkyline, WorldMapDots, type CoreValueIconKind} from '../../CorporateLayers';
import {homeStats} from '../../HomeAbout';
import {PartnersShowcase} from '../../PartnersShowcase';
import {
  resolveBridgeStructuredAssetSrc,
  type BridgeAboutCorporateData,
  type BridgeHistoryTimelineData,
} from '../../cms-demo-bridge';
import {pickBridgeLocalized, useStructuredPreviewContent} from '../../cms-structured-content';
import {DemoPreviewBanner, useClientDemoBridge} from '../../DemoPreviewBanner';
import {useLocale, useTranslation} from '../../i18n';
import {AnimatedNumber, AnimatedNumberGroup, RevealFrame} from '../../motion';
import {Modal} from '../../shared';
import {advanceHomeRail, useHomeCarousel} from '../../useHomeCarousel';
import './about-reference.css';

type LeaderProfile = {
  name: string;
  role: string;
  branch: string;
  image: string;
  alt: string;
  bio: string;
};

const leadership: readonly LeaderProfile[] = [
  {
    name: 'Ông Hà Ngọc Trung',
    role: 'Chủ tịch HĐTV kiêm Tổng Giám đốc',
    branch: 'Trụ sở chính · Bắc Ninh',
    image: '/WebMinhDuc/assets/minhduc-v6/leader-ha-ngoc-trung-cutout.webp',
    alt: 'Chân dung ông Hà Ngọc Trung — Chủ tịch HĐTV kiêm Tổng Giám đốc Minh Đức Vina',
    bio: 'Định hướng chiến lược hợp tác dài hạn cùng các doanh nghiệp sản xuất và FDI, luôn lắng nghe nhu cầu vận hành thực tế của nhà máy để đề xuất phương án nhân lực phù hợp.',
  },
  {
    name: 'Bà Dương Thị Luyên',
    role: 'Giám đốc Chi nhánh Bắc Ninh (Bắc Giang cũ)',
    branch: 'Chi nhánh Bắc Ninh',
    image: '/WebMinhDuc/assets/minhduc-v6/leader-duong-thi-luyen-cutout.webp',
    alt: 'Chân dung bà Dương Thị Luyên — Giám đốc Chi nhánh Bắc Ninh (Bắc Giang cũ)',
    bio: 'Điều phối trực tiếp hoạt động tuyển dụng, sàng lọc và đồng hành cùng người lao động tại các khu công nghiệp khu vực Bắc Ninh và vùng lân cận.',
  },
  {
    name: 'Bà Đỗ Thị Thu',
    role: 'Giám đốc Chi nhánh Hải Phòng (Hải Dương cũ)',
    branch: 'Chi nhánh Hải Phòng',
    image: '/WebMinhDuc/assets/minhduc-v6/leader-do-thi-thu-cutout.webp',
    alt: 'Chân dung bà Đỗ Thị Thu — Giám đốc Chi nhánh Hải Phòng (Hải Dương cũ)',
    bio: 'Phụ trách kết nối doanh nghiệp và mở rộng mạng lưới cung ứng nhân lực chất lượng cho các khu công nghiệp trục Hải Phòng – Quảng Ninh.',
  },
];

const phases = [
  {
    stage: '2016',
    label: 'Thành lập Minh Đức Vina',
    title: 'Khởi đầu từ kết nối trực tiếp',
    text: 'Tiếp nhận nhu cầu tuyển dụng và kết nối việc làm tại Bắc Ninh với sự minh bạch, tận tâm.',
    detail: 'Doanh nghiệp mô tả vị trí, ca làm và nơi làm việc. Người lao động có thể hỏi kỹ về từng điều kiện trước khi quyết định nhận việc.',
    image: '/WebMinhDuc/assets/minhduc-meeting-10s.webp',
    alt: 'Nhóm Minh Đức trao đổi trong phòng họp',
  },
  {
    stage: 'Giai đoạn 02',
    label: 'Chuẩn hóa quy trình',
    title: 'Chuẩn hóa quy trình đồng hành',
    text: 'Hướng dẫn người lao động chuẩn bị hồ sơ, kiểm tra thông tin công việc và đồng hành nhận ca.',
    detail: 'Đội ngũ tư vấn cùng người tìm việc rà soát quy trình tiếp nhận, lịch đào tạo an toàn và các bước phối hợp tại xưởng.',
    image: '/WebMinhDuc/assets/minhduc-working-60s.webp',
    alt: 'Nhân sự Minh Đức trao đổi và ghi chép trong buổi làm việc',
  },
  {
    stage: 'Giai đoạn 03',
    label: 'Mở rộng khu công nghiệp',
    title: 'Mở rộng mạng lưới chi nhánh',
    text: 'Phát triển điều phối nhân lực tại Hải Phòng và Quảng Ninh, phục vụ nhiều nhà máy FDI.',
    detail: 'Các chi nhánh địa bàn chủ động khảo sát hiện trường, phối hợp tuyển dụng theo đợt và duy trì đầu mối hỗ trợ ngay gần khu công nghiệp.',
    image: '/WebMinhDuc/assets/minhduc-v16/recruitment-event.webp',
    alt: 'Nhóm người giữa hai bảng thông tin tuyển dụng tại hội trường',
  },
  {
    stage: 'Hiện tại',
    label: 'Hệ sinh thái nhân lực',
    title: 'Hệ sinh thái nhân lực toàn diện',
    text: 'Kết nối cung ứng, cho thuê lại lao động, headhunt kỹ thuật, tuyển sinh và tư vấn doanh nghiệp.',
    detail: 'Khi bài toán nhân lực thay đổi theo mùa vụ hoặc kế hoạch mở rộng dây chuyền, doanh nghiệp có thể lựa chọn phương án phù hợp trên cùng một đầu mối.',
    image: '/WebMinhDuc/assets/minhduc-v18/field-team.webp',
    alt: 'Đội ngũ Minh Đức Vina trao đổi triển khai giải pháp nhân lực',
  },
] as const;

const missionPillars = [
  {
    title: 'Với khách hàng',
    text: 'Cung ứng lao động chất lượng, kịp thời và đề xuất giải pháp nhân sự linh hoạt để doanh nghiệp an tâm phát triển.',
  },
  {
    title: 'Với người lao động',
    text: 'Kết nối việc làm, đào tạo nghề và đồng hành cùng người lao động cải thiện đời sống.',
  },
  {
    title: 'Với xã hội',
    text: 'Góp phần xây dựng thị trường lao động văn minh, hiện đại thông qua việc làm và tư vấn hướng nghiệp.',
  },
] as const;

const coreValues: readonly {kind: CoreValueIconKind; vi: string; en: string; text: string}[] = [
  {kind: 'dedication', vi: 'Tận tâm', en: 'Dedication', text: 'Lắng nghe thấu đáo, trách nhiệm trong từng kết nối'},
  {kind: 'professional', vi: 'Chuyên nghiệp', en: 'Professionalism', text: 'Quy trình rõ ràng, chuẩn mực và đúng cam kết'},
  {kind: 'dynamic', vi: 'Năng động', en: 'Dynamism', text: 'Phản hồi linh hoạt theo nhịp sản xuất công nghiệp'},
  {kind: 'companion', vi: 'Đồng hành', en: 'Companionship', text: 'Sát cánh cùng doanh nghiệp và người lao động dài lâu'},
  {kind: 'sustainable', vi: 'Bền vững', en: 'Sustainability', text: 'Hướng tới giá trị ổn định và phát triển thực chất'},
];

type LegalCredential = {
  code: string;
  title: string;
  meta: string;
  status: string;
  image: string;
  width: number;
  height: number;
  alt: string;
};

const credentials: readonly LegalCredential[] = [
  {
    code: 'GP-CLLĐ',
    title: 'Giấy phép hoạt động cho thuê lại lao động',
    meta: 'UBND tỉnh Bắc Ninh · Mã số 02/2026/SBN · Hiệu lực 36 tháng (từ 01/2026)',
    status: 'Đã cấp phép hoạt động',
    image: '/WebMinhDuc/assets/minhduc-v6/cert-labor-leasing.webp',
    width: 569,
    height: 805,
    alt: 'Giấy phép hoạt động cho thuê lại lao động số 02/2026/SBN do UBND tỉnh Bắc Ninh cấp (đã che thông tin cá nhân)',
  },
  {
    code: 'GCN-ĐKDN',
    title: 'Giấy chứng nhận đăng ký doanh nghiệp',
    meta: 'Sở Tài chính tỉnh Bắc Giang · MST 2400877085 · Thay đổi lần 4 (05/2025)',
    status: 'Thông tin doanh nghiệp đã xác minh',
    image: '/WebMinhDuc/assets/minhduc-v6/cert-business-registration.webp',
    width: 596,
    height: 842,
    alt: 'Giấy chứng nhận đăng ký doanh nghiệp Công ty TNHH Nhân lực Minh Đức Vina MST 2400877085 (đã che thông tin cá nhân)',
  },
  {
    code: 'GCN-KQ',
    title: 'Giấy chứng nhận ký quỹ hoạt động dịch vụ việc làm',
    meta: 'Vietcombank CN Bắc Giang · Ký quỹ 300.000.000 VNĐ theo Nghị định 23/2021/NĐ-CP',
    status: 'Đã xác nhận tiền ký quỹ',
    image: '/WebMinhDuc/assets/minhduc-v6/cert-escrow-deposit.webp',
    width: 596,
    height: 843,
    alt: 'Giấy chứng nhận tiền ký quỹ hoạt động dịch vụ việc làm 300.000.000 VNĐ tại Vietcombank CN Bắc Giang (đã che số tài khoản)',
  },
];

const DEFAULT_VISION_BODY =
  'Trở thành đối tác chiến lược tin cậy của doanh nghiệp trên cả nước, được người lao động tin tưởng và xã hội ghi nhận; dẫn đầu thị trường cung ứng lao động chất lượng cao, tạo giá trị bền vững cho doanh nghiệp và xã hội.';
const DEFAULT_SPOTLIGHT_NOTE =
  'Các mốc năm chi tiết được đối chiếu theo hồ sơ doanh nghiệp chính thức.';

function OpenLetterSection({preview}: {preview?: BridgeAboutCorporateData['openLetter'] | null}) {
  const locale = useLocale();
  const heading = preview ? pickBridgeLocalized(preview.heading, locale, 'THƯ NGỎ') : 'THƯ NGỎ';
  const salutation = preview
    ? pickBridgeLocalized(preview.salutation, locale, 'Kính gửi Quý Khách hàng và Quý Đối tác,')
    : 'Kính gửi Quý Khách hàng và Quý Đối tác,';
  const paragraphs = preview
    ? preview.paragraphs.map(item => pickBridgeLocalized(item, locale, '')).filter(Boolean)
    : [];
  const signoff = preview ? pickBridgeLocalized(preview.signoff, locale, 'Trân trọng,') : 'Trân trọng,';
  const signature = preview
    ? pickBridgeLocalized(preview.signature, locale, 'Công ty TNHH Nhân lực Minh Đức Vina')
    : 'Công ty TNHH Nhân lực Minh Đức Vina';

  return (
    <section id="open-letter" className="section about-openletter" aria-labelledby="open-letter-heading">
      <WorldMapDots className="about-openletter-watermark" />
      <div className="container about-openletter-grid">
        <RevealFrame effect="left" delayMs={300} className="about-openletter-copy">
          <div className="about-heading-bar-row">
            <span className="about-accent-bar" aria-hidden="true" />
            <h2 id="open-letter-heading">{heading}</h2>
          </div>
          <p className="about-letter-salutation">{salutation}</p>
          {paragraphs.length > 0 ? (
            paragraphs.map((paragraph, idx) => <p key={idx}>{paragraph}</p>)
          ) : (
            <>
              <p>
                Lời đầu tiên, thay mặt Công ty TNHH Nhân lực Minh Đức Vina, chúng tôi xin gửi tới Quý Khách hàng và Quý Đối tác lời chào trân trọng cùng lời chúc sức khỏe, an khang và thịnh vượng.
              </p>
              <p>
                Với vai trò là cầu nối tin cậy giữa doanh nghiệp sản xuất, doanh nghiệp FDI và người lao động tại Bắc Ninh, Hải Phòng, Quảng Ninh cùng các khu công nghiệp phía Bắc, Minh Đức Vina luôn lắng nghe bài toán vận hành thực tế của từng nhà máy để đề xuất phương án nhân sự phù hợp.
              </p>
              <p>
                Thấu hiểu rằng nhân sự là nguồn lực cốt lõi quyết định sự ổn định của dây chuyền sản xuất, chúng tôi kiên định với triết lý <strong>“Nhân lực là tài sản”</strong> — giữ vững sự minh bạch, tận tâm trong hỗ trợ và trách nhiệm trong từng kết nối.
              </p>
              <p>
                Rất hân hạnh được đồng hành và kiến tạo những giá trị thịnh vượng cùng Quý Khách hàng và Quý Đối tác.
              </p>
            </>
          )}
          <p className="about-letter-signoff">{signoff}</p>
          <div className="about-letter-signature">
            <strong>{signature}</strong>
          </div>
        </RevealFrame>

        <RevealFrame effect="right" delayMs={300} className="about-openletter-aside">
          <figure className="about-letter-portrait">
            <img
              src="/WebMinhDuc/assets/minhduc-v6/openletter-leader-duong-thi-luyen-cutout.webp"
              width={400}
              height={580}
              alt="Chân dung đại diện ban lãnh đạo Công ty TNHH Nhân lực Minh Đức Vina"
              loading="lazy"
              decoding="async"
            />
          </figure>
        </RevealFrame>
      </div>
    </section>
  );
}

type RenderedHistoryPhase = {
  key: string;
  stage: string;
  label: string;
  title: string;
  text: string;
  detail: string;
  image: string;
  alt: string;
  featured: boolean;
};

function HistorySection({preview}: {preview?: BridgeHistoryTimelineData | null}) {
  const locale = useLocale();
  const [phase, setPhase] = useState(0);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [detail, setDetail] = useState(false);
  const phaseIcons = [Factory, Building2, Network, Layers] as const;

  const activePhases: RenderedHistoryPhase[] = (() => {
    if (preview?.items?.length) {
      const visible = [...preview.items]
        .filter(item => item.visible !== false)
        .sort((a, b) => a.order - b.order);
      if (visible.length > 0) {
        return visible.map((item, idx) => {
          const fallback = phases[idx] ?? phases[phases.length - 1];
          return {
            key: item.id,
            stage: item.yearOrStage || fallback.stage,
            label: pickBridgeLocalized(item.badge, locale, item.yearOrStage || fallback.label),
            title: pickBridgeLocalized(item.title, locale, fallback.title),
            text: pickBridgeLocalized(item.summary, locale, fallback.text),
            detail: pickBridgeLocalized(item.detail, locale, pickBridgeLocalized(item.summary, locale, fallback.detail)),
            image: resolveBridgeStructuredAssetSrc(item.image, fallback.image),
            alt: pickBridgeLocalized(item.imageAlt, locale, fallback.alt),
            featured: Boolean(item.featured),
          };
        });
      }
    }
    return phases.map((item, idx) => ({
      key: item.stage,
      stage: item.stage,
      label: item.label,
      title: item.title,
      text: item.text,
      detail: item.detail,
      image: item.image,
      alt: item.alt,
      featured: idx === phases.length - 1,
    }));
  })();

  const safePhase = Math.max(0, Math.min(phase, activePhases.length - 1));
  const sectionHeading = preview
    ? pickBridgeLocalized(preview.sectionHeading, locale, 'LỊCH SỬ HÌNH THÀNH')
    : 'LỊCH SỬ HÌNH THÀNH';
  const spotlightNote = preview
    ? pickBridgeLocalized(preview.spotlightNote, locale, DEFAULT_SPOTLIGHT_NOTE)
    : DEFAULT_SPOTLIGHT_NOTE;

  const keyboard = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setPhase(index);
      setSpotlightOpen(true);
      return;
    }
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % activePhases.length,
      ArrowLeft: (index + activePhases.length - 1) % activePhases.length,
      Home: 0,
      End: activePhases.length - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setPhase(next);
    setSpotlightOpen(true);
    document.getElementById('history-tab-' + next)?.focus();
  };

  const activePhase = activePhases[safePhase];

  return (
    <section
      id="history"
      className="section info-history about-history"
      aria-labelledby="history-heading"
      onKeyDown={event => {
        if (event.key === 'Escape' && spotlightOpen && !detail) {
          setSpotlightOpen(false);
          document.getElementById('history-tab-' + safePhase)?.focus();
        }
      }}
    >
      <WorldMapDots className="about-history-watermark" />
      <div className="container about-history-inner">
        <RevealFrame effect="zoom" delayMs={300}>
          <div className="pub-section-head pub-section-head--center about-history-head">
            <h2 id="history-heading">{sectionHeading}</h2>
          </div>
        </RevealFrame>

        <RevealFrame effect="up" delayMs={300}>
          <div
            className="about-timeline-track"
            role="tablist"
            aria-label="Các giai đoạn phát triển"
            style={
              activePhases.length !== 4
                ? ({'--timeline-count': Math.min(6, activePhases.length)} as CSSProperties)
                : undefined
            }
          >
            {activePhases.map((item, index) => {
              const selected = safePhase === index;
              const MilestoneIcon = phaseIcons[index % phaseIcons.length];
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  id={'history-tab-' + index}
                  className={selected ? 'about-timeline-node is-selected' : 'about-timeline-node'}
                  aria-selected={selected}
                  aria-controls="history-panel"
                  tabIndex={selected ? 0 : -1}
                  onKeyDown={event => keyboard(event, index)}
                  onClick={() => {
                    setPhase(index);
                    setSpotlightOpen(true);
                  }}
                >
                  <span className="about-timeline-ring">
                    <span className="about-timeline-disc">{item.stage}</span>
                  </span>
                  <span className="about-timeline-stem" aria-hidden="true" />
                  <span className="about-timeline-title">{item.label}</span>
                  <span className="about-timeline-desc">{item.text}</span>
                  <span className="about-timeline-icon" aria-hidden="true">
                    <MilestoneIcon size={24} strokeWidth={1.75} />
                  </span>
                </button>
              );
            })}
          </div>
        </RevealFrame>

        <article
          id="history-panel"
          role="tabpanel"
          aria-labelledby={'history-tab-' + safePhase}
          className={`about-history-spotlight${spotlightOpen ? ' is-expanded' : ' is-compact'}`}
        >
          <div className="about-history-spotlight-copy">
            <div className="about-history-spotlight-header">
              <span className="about-history-stage-badge">{activePhase.stage}</span>
              {preview && activePhase.featured && <span className="demo-preview-badge">Dấu mốc nổi bật</span>}
              <h3>{activePhase.title}</h3>
            </div>
            <p>{activePhase.detail}</p>
            <div className="about-history-spotlight-actions">
              <button
                type="button"
                className="about-text-action"
                aria-haspopup="dialog"
                onClick={() => setDetail(true)}
              >
                <span>Xem chi tiết giai đoạn</span>
                <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="about-history-toggle"
                aria-expanded={spotlightOpen}
                onClick={() => setSpotlightOpen(prev => !prev)}
              >
                {spotlightOpen ? 'Thu gọn' : 'Mở rộng'}
              </button>
              {spotlightOpen && <span className="about-history-note">{spotlightNote}</span>}
            </div>
          </div>
        </article>
      </div>

      {detail && (
        <Modal title={activePhase.title} onClose={() => setDetail(false)}>
          <p className="about-history-stage-badge">{activePhase.stage}</p>
          <img className="md-history-dialog-image" src={activePhase.image} alt={activePhase.alt} />
          <p>{activePhase.detail}</p>
        </Modal>
      )}
    </section>
  );
}

function VisionMissionSection({preview}: {preview?: BridgeAboutCorporateData | null}) {
  const locale = useLocale();
  const visionHeading = preview ? pickBridgeLocalized(preview.vision.heading, locale, 'TẦM NHÌN') : 'TẦM NHÌN';
  const visionBody = preview ? pickBridgeLocalized(preview.vision.body, locale, DEFAULT_VISION_BODY) : DEFAULT_VISION_BODY;
  const missionHeading = preview ? pickBridgeLocalized(preview.mission.heading, locale, 'SỨ MỆNH') : 'SỨ MỆNH';
  const pillars = preview?.mission.pillars?.length
    ? preview.mission.pillars.map((item, idx) => ({
        id: item.id,
        title: pickBridgeLocalized(item.title, locale, missionPillars[idx]?.title ?? ''),
        text: pickBridgeLocalized(item.text, locale, missionPillars[idx]?.text ?? ''),
      }))
    : missionPillars.map((item, idx) => ({id: `pillar-${idx}`, title: item.title, text: item.text}));

  return (
    <section id="vision-mission" className="section about-vm" aria-labelledby="vision-mission-heading">
      <div className="container">
        <RevealFrame effect="up" delayMs={300}>
          <div className="about-vm-panel">
            <article className="about-vm-card about-vm-card--vision">
              <span className="about-vm-bar" aria-hidden="true" />
              <div className="about-vm-card-content">
                <h2 id="vision-mission-heading">{visionHeading}</h2>
                <p>{visionBody}</p>
              </div>
            </article>

            <div className="about-vm-photo about-vm-photo--vision hr2b-zoom-media">
              <picture>
                <source
                  type="image/avif"
                  srcSet="/WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-480.avif 480w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-720.avif 720w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-1200.avif 1200w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-1448.avif 1448w"
                  sizes="(max-width: 767px) calc(100vw - 78px), (max-width: 820px) calc(94.4vw - 58px), (max-width: 1023px) calc(47.2vw - 39px), (max-width: 1362px) calc(44.2vw - 11px), 589px"
                />
                <source
                  type="image/webp"
                  srcSet="/WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-480.webp 480w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-720.webp 720w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-1200.webp 1200w, /WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-1448.webp 1448w"
                  sizes="(max-width: 767px) calc(100vw - 78px), (max-width: 820px) calc(94.4vw - 58px), (max-width: 1023px) calc(47.2vw - 39px), (max-width: 1362px) calc(44.2vw - 11px), 589px"
                />
                <img
                  src="/WebMinhDuc/assets/minhduc-v6/svc-recruit-wide-1200.webp"
                  alt="Đội ngũ tư vấn Minh Đức Vina trao đổi phương án nhân sự cùng doanh nghiệp"
                  width={1200}
                  height={900}
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </div>

            <div className="about-vm-photo about-vm-photo--mission hr2b-zoom-media">
              <img
                src="/WebMinhDuc/assets/minhduc-working-60s.webp"
                alt="Nhân sự Minh Đức trao đổi và rà soát tài liệu hỗ trợ tại văn phòng"
                width={1280}
                height={720}
                loading="lazy"
                decoding="async"
              />
            </div>

            <article className="about-vm-card about-vm-card--mission">
              <span className="about-vm-bar" aria-hidden="true" />
              <div className="about-vm-card-content">
                <h3>{missionHeading}</h3>
                <ul className="about-mission-list">
                  {pillars.map(item => (
                    <li key={item.id}>
                      <strong>{item.title} — </strong>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>
        </RevealFrame>
      </div>
    </section>
  );
}

function CoreValuesSection({preview}: {preview?: BridgeAboutCorporateData['coreValues'] | null}) {
  const locale = useLocale();
  const heading = preview ? pickBridgeLocalized(preview.heading, locale, 'GIÁ TRỊ CỐT LÕI') : 'GIÁ TRỊ CỐT LÕI';
  const values = coreValues.map(value => {
    const override = preview?.items?.find(item => item.kind === value.kind);
    if (!override) return value;
    return {
      kind: value.kind,
      vi: override.vi.trim() || value.vi,
      en: override.en.trim() || value.en,
      text: pickBridgeLocalized(override.text, locale, value.text),
    };
  });

  return (
    <section id="core-values" className="section about-values-band" aria-labelledby="core-values-heading">
      <div className="container">
        <RevealFrame effect="up">
          <div className="about-values-panel">
            <IndustrialSkyline />
            <div className="pub-section-head pub-section-head--center about-values-head">
              <h2 id="core-values-heading">{heading}</h2>
              <span className="about-red-rule" aria-hidden="true" />
            </div>
            <div className="about-values-row">
              {values.map(value => (
                <div key={value.kind} className="about-value-item">
                  <article className="about-value-card">
                    <div className="about-value-sphere">
                      <div className="about-value-icon" aria-hidden="true">
                        <CoreValueIcon kind={value.kind} />
                      </div>
                      <h3>{value.vi}</h3>
                      {locale !== 'en' && <span className="about-value-en">({value.en})</span>}
                      <span className="motion-sr-only">{value.text}</span>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </RevealFrame>
      </div>
    </section>
  );
}

function AboutLeadership({preview}: {preview?: BridgeAboutCorporateData['leadership'] | null}) {
  const locale = useLocale();
  const [activeLeader, setActiveLeader] = useState<LeaderProfile | null>(null);
  const heading = preview ? pickBridgeLocalized(preview.heading, locale, 'ĐỘI NGŨ LÃNH ĐẠO') : 'ĐỘI NGŨ LÃNH ĐẠO';
  const members: LeaderProfile[] = leadership.map((leader, idx) => {
    const match = preview?.members?.find(member => member.name === leader.name) ?? preview?.members?.[idx];
    if (!match) return leader;
    return {
      name: leader.name,
      image: leader.image,
      role: pickBridgeLocalized(match.role, locale, leader.role),
      branch: pickBridgeLocalized(match.branch, locale, leader.branch),
      alt: pickBridgeLocalized(match.alt, locale, leader.alt),
      bio: pickBridgeLocalized(match.bio, locale, leader.bio),
    };
  });

  return (
    <section id="leadership" className="section about-leadership" aria-labelledby="about-leadership-heading">
      <div className="container">
        <RevealFrame effect="up">
          <div className="about-leadership-panel">
            <div className="pub-section-head pub-section-head--center about-leadership-head">
              <h2 id="about-leadership-heading">{heading}</h2>
              <span className="about-red-rule" aria-hidden="true" />
            </div>
            <div className="about-leadership-grid">
              {members.map(leader => (
                <div key={leader.name}>
                  <button
                    type="button"
                    className="leader-card info-team-card"
                    aria-haspopup="dialog"
                    onClick={() => setActiveLeader(leader)}
                  >
                    <div className="leader-card-media hr2b-zoom-media">
                      <img
                        src={leader.image}
                        width={480}
                        height={600}
                        alt={leader.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="leader-card-scrim" aria-hidden="true" />
                    <div className="leader-card-body">
                      <h3>{leader.name}</h3>
                      <p className="leader-card-role">{leader.role}</p>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </RevealFrame>
      </div>
      {activeLeader && (
        <Modal title={activeLeader.name} onClose={() => setActiveLeader(null)}>
          <p className="about-history-stage-badge">{activeLeader.role}</p>
          <p className="about-leader-modal-branch">
            <MapPin size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{activeLeader.branch}</span>
          </p>
          <p>{activeLeader.bio}</p>
        </Modal>
      )}
    </section>
  );
}

function AboutCertifications() {
  const t = useTranslation();
  const area = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [paused, setPaused] = useState(false);
  const [activeCert, setActiveCert] = useState<LegalCredential | null>(null);

  useEffect(() => {
    const track = rail.current;
    if (!track) return;
    const measure = () => setOverflow(track.scrollWidth > track.clientWidth + 2);
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(track);
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useHomeCarousel(area, () => advanceHomeRail(rail.current), '.about-cert-interaction', {
    intervalMs: 6000,
    disabled: !overflow,
    paused,
  });

  const stepBy = (direction: -1 | 1) => {
    const track = rail.current;
    if (!track) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = Math.max(track.clientWidth * 0.72, 280) * direction;
    track.scrollBy({left: step, behavior: reduce ? 'instant' : 'smooth'});
  };

  const playLabel = t({vi: 'Phát chuyển động', en: 'Play rotation', zh: '播放轮播', ko: '자동 이동 재생', ja: '自動スライドを再生'});
  const pauseLabel = t({vi: 'Tạm dừng chuyển động', en: 'Pause rotation', zh: '暂停轮播', ko: '자동 이동 일시 정지', ja: '自動スライドを一時停止'});

  return (
    <section id="achievements" ref={area} className="section info-documentation about-achievements" aria-labelledby="achievements-heading">
      <div className="container">
        <RevealFrame effect="zoom">
          <div className="pub-section-head pub-section-head--center about-achievements-head">
            <p className="pub-eyebrow">ĐỐI TÁC TIN CẬY CỦA DOANH NGHIỆP</p>
            <h2 id="achievements-heading">
              Những chứng nhận, giấy phép và thành tựu{' '}
              <span className="about-cert-headline-accent">là minh chứng cho năng lực và cam kết của Minh Đức Vina</span>
            </h2>
            <p className="pub-lead about-intro-line">
              (trong lĩnh vực nhân sự)
            </p>
          </div>
        </RevealFrame>

        <div className="about-cert-interaction">
          {overflow && (
            <div className="about-cert-controls">
              <button
                type="button"
                className="about-cert-arrow"
                aria-label="Chứng nhận trước"
                onClick={() => stepBy(-1)}
              >
                <ChevronLeft size={19} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="about-cert-arrow"
                aria-label="Chứng nhận tiếp theo"
                onClick={() => stepBy(1)}
              >
                <ChevronRight size={19} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                className="about-rail-pause"
                type="button"
                aria-controls="about-cert-track"
                aria-pressed={paused}
                onClick={() => setPaused(value => !value)}
              >
                {paused ? <Play size={16} strokeWidth={1.75} aria-hidden="true" /> : <Pause size={16} strokeWidth={1.75} aria-hidden="true" />}
                <span>{paused ? playLabel : pauseLabel}</span>
              </button>
            </div>
          )}

          <RevealFrame effect="up" delayMs={300}>
            <div
              id="about-cert-track"
              ref={rail}
              className="about-cert-grid info-document-grid"
              data-auto-rail
              role="region"
              tabIndex={overflow ? 0 : undefined}
              aria-label="Chứng nhận và giấy phép doanh nghiệp"
            >
              {credentials.map(cert => (
                <article key={cert.code} className="about-cert-card">
                  <div className="about-cert-preview hr2b-zoom-media">
                    <img
                      src={cert.image}
                      width={cert.width}
                      height={cert.height}
                      alt={cert.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <h3>{cert.title}</h3>
                  <button
                    type="button"
                    className="about-cert-view-btn"
                    aria-haspopup="dialog"
                    onClick={() => setActiveCert(cert)}
                  >
                    <span>Xem tài liệu</span>
                    <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </RevealFrame>
        </div>
      </div>

      {activeCert && (
        <Modal title={activeCert.title} onClose={() => setActiveCert(null)}>
          <p className="about-cert-modal-meta">{activeCert.meta} · {activeCert.status}</p>
          <figure className="about-cert-modal-figure">
            <img
              src={activeCert.image}
              width={activeCert.width}
              height={activeCert.height}
              alt={activeCert.alt}
            />
            <figcaption>Thông tin cá nhân và số tài khoản đã được che để bảo vệ quyền riêng tư khi công bố.</figcaption>
          </figure>
        </Modal>
      )}
    </section>
  );
}

export function AboutPage() {
  const t = useTranslation();
  const locale = useLocale();
  const {hash, key} = useLocation();
  const {demoPreview, bridge} = useClientDemoBridge();
  const {historyTimeline, aboutCorporate} = useStructuredPreviewContent();
  const previewProfile = demoPreview ? (aboutCorporate?.corporateProfile ?? bridge?.corporateProfile ?? null) : null;
  const navType = useNavigationType();
  const previousKey = useRef<string | null>(null);

  useEffect(() => {
    const restored = previousKey.current !== null && previousKey.current !== key && navType === 'POP';
    previousKey.current = key;
    if (!hash || restored) return;
    const heading = document.getElementById(hash.slice(1))?.querySelector<HTMLElement>('h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
    }
  }, [hash, key, navType]);

  return (
    <div className="about-page pub-type">
      {demoPreview && <DemoPreviewBanner cmsSection="services" />}

      <section id="profile" className="about-profile-hero" aria-labelledby="about-profile-heading">
        <div className="about-profile-bg" aria-hidden="true">
          <picture>
            <source
              type="image/avif"
              srcSet="/WebMinhDuc/assets/minhduc-v6/about-reception-640.avif 640w, /WebMinhDuc/assets/minhduc-v6/about-reception-1024.avif 1024w, /WebMinhDuc/assets/minhduc-v6/about-reception-1376.avif 1376w, /WebMinhDuc/assets/minhduc-v6/about-reception-1915.avif 1915w"
              sizes="(min-width: 1024px) 72vw, (max-width: 639px) 700px, 100vw"
            />
            <source
              type="image/webp"
              srcSet="/WebMinhDuc/assets/minhduc-v6/about-reception-640.webp 640w, /WebMinhDuc/assets/minhduc-v6/about-reception-1024.webp 1024w, /WebMinhDuc/assets/minhduc-v6/about-reception-1376.webp 1376w, /WebMinhDuc/assets/minhduc-v6/about-reception-1915.webp 1915w"
              sizes="(min-width: 1024px) 72vw, (max-width: 639px) 700px, 100vw"
            />
            <img
              className="about-profile-photo"
              src="/WebMinhDuc/assets/minhduc-v6/about-reception-1376.webp"
              width={1376}
              height={590}
              alt=""
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <div className="about-profile-scrim" />
        </div>

        <div className="container about-profile-inner">
          <div className="about-profile-copy">
            <h1 id="about-profile-heading">
              {demoPreview && aboutCorporate
                ? pickBridgeLocalized(aboutCorporate.corporateProfile.eyebrow, locale, 'Hồ sơ năng lực')
                : 'Hồ sơ năng lực'}
            </h1>
            <h2 id="about-profile-title" className="about-profile-kicker">
              {demoPreview && aboutCorporate
                ? pickBridgeLocalized(
                    aboutCorporate.corporateProfile.kicker,
                    locale,
                    'Đồng hành cùng doanh nghiệp trong tuyển dụng, cung ứng và quản lý nguồn nhân lực — nhanh chóng, chuyên nghiệp và bền vững.',
                  )
                : 'Đồng hành cùng doanh nghiệp trong tuyển dụng, cung ứng và quản lý nguồn nhân lực — nhanh chóng, chuyên nghiệp và bền vững.'}
            </h2>

            {previewProfile && (
              <div className="about-profile-demo-card" data-testid="demo-corporate-profile-preview">
                <span className="demo-preview-badge">Hồ sơ năng lực đã cập nhật từ CMS</span>
                <h3>{previewProfile.heading || bridge?.corporateProfile?.heading}</h3>
                <p>{previewProfile.summary || bridge?.corporateProfile?.summary}</p>
              </div>
            )}

            <AnimatedNumberGroup
              className="about-hero-stats"
              duration={0}
              delayMs={0}
              easing="expo-out"
              staggerMs={0}
              aria-label="Các chỉ số Minh Đức Vina"
            >
              {homeStats.map(stat => (
                <div key={stat.id} className="about-hero-stat" data-claim={stat.claimStatus}>
                  <strong>
                    <AnimatedNumber value={stat.value} suffix={stat.suffix} pad={stat.pad} superscriptSuffix />
                  </strong>
                  <span>{typeof stat.label === 'string' ? stat.label : t(stat.label)}</span>
                </div>
              ))}
            </AnimatedNumberGroup>

            <div className="about-profile-actions">
              <Link className="about-text-action" to="/services">
                <span>Xem các dịch vụ</span>
                <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <OpenLetterSection preview={aboutCorporate?.openLetter} />
      <HistorySection preview={historyTimeline} />
      <VisionMissionSection preview={aboutCorporate} />
      <CoreValuesSection preview={aboutCorporate?.coreValues} />
      <AboutLeadership preview={aboutCorporate?.leadership} />

      <PartnersShowcase
        id="partners"
        headingId="about-partners-heading"
        sectionClassName="section about-partners-section"
        containerClassName="container"
      />

      <AboutCertifications />
    </div>
  );
}
