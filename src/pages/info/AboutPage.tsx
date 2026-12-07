import {useEffect, useRef, useState, type KeyboardEvent} from 'react';
import {Link, useLocation, useNavigationType} from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
} from 'lucide-react';
import {CoreValueIcon, IndustrialSkyline, WorldMapDots, type CoreValueIconKind} from '../../CorporateLayers';
import {homeStats} from '../../HomeAbout';
import {PartnersShowcase} from '../../PartnersShowcase';
import {ServiceCards} from '../../ServiceShowcase';
import {DemoPreviewBanner, useClientDemoBridge} from '../../DemoPreviewBanner';
import {useLocale, useTranslation} from '../../i18n';
import {responsiveImage} from '../../media';
import {AnimatedNumber, AnimatedNumberGroup, RevealFrame} from '../../motion';
import {Modal} from '../../shared';
import {advanceHomeRail, useHomeCarousel} from '../../useHomeCarousel';
import {InfoContact} from './components';
import './info-v16.css';
import './about-reference.css';

const staffingInquiry = {to: '/about-us#business-contact', state: {startForm: 'F01'}} as const;

const chapters = [
  ['profile', 'Hồ sơ năng lực'],
  ['open-letter', 'Thư ngỏ'],
  ['history', 'Lịch sử hình thành'],
  ['vision-mission', 'Tầm nhìn & Sứ mệnh'],
  ['core-values', 'Giá trị cốt lõi'],
  ['leadership', 'Đội ngũ lãnh đạo'],
  ['partners', 'Khách hàng & Đối tác'],
  ['achievements', 'Chứng nhận & Thành tựu'],
  ['activities', 'Hoạt động tập thể'],
] as const;

const leadership = [
  {
    name: 'Ông Hà Ngọc Trung',
    role: 'Chủ tịch HĐTV kiêm Giám đốc điều hành',
    branch: 'Trụ sở chính · Bắc Ninh',
    image: '/WebMinhDuc/assets/minhduc-r2/leader-ha-ngoc-trung.webp',
    alt: 'Chân dung ông Hà Ngọc Trung — Chủ tịch HĐTV kiêm Giám đốc điều hành Minh Đức Vina',
  },
  {
    name: 'Bà Dương Thị Luyên',
    role: 'Giám đốc Chi nhánh Bắc Ninh (Bắc Giang cũ)',
    branch: 'Chi nhánh Bắc Ninh',
    image: '/WebMinhDuc/assets/minhduc-r2/leader-duong-thi-luyen.webp',
    alt: 'Chân dung bà Dương Thị Luyên — Giám đốc Chi nhánh Bắc Ninh (Bắc Giang cũ)',
  },
  {
    name: 'Bà Đỗ Thị Thu',
    role: 'Giám đốc Chi nhánh Hải Phòng (Hải Dương cũ)',
    branch: 'Chi nhánh Hải Phòng',
    image: '/WebMinhDuc/assets/minhduc-r2/leader-do-thi-thu.webp',
    alt: 'Chân dung bà Đỗ Thị Thu — Giám đốc Chi nhánh Hải Phòng (Hải Dương cũ)',
  },
] as const;

const phases = [
  {
    stage: 'Giai đoạn 01',
    label: 'Khởi đầu kết nối',
    title: 'Khởi đầu từ kết nối trực tiếp',
    text: 'Tiếp nhận nhu cầu tìm việc và tuyển dụng tại Bắc Ninh, làm rõ vị trí và điều kiện để hai bên có cơ sở trao đổi.',
    detail: 'Doanh nghiệp mô tả vị trí, ca làm và nơi làm việc. Người lao động có thể hỏi kỹ về từng điều kiện trước khi quyết định nhận việc.',
    image: '/WebMinhDuc/assets/minhduc-meeting-10s.webp',
    alt: 'Nhóm Minh Đức trao đổi trong phòng họp',
  },
  {
    stage: 'Giai đoạn 02',
    label: 'Chuẩn hóa quy trình',
    title: 'Chuẩn hóa quy trình đồng hành',
    text: 'Hướng dẫn người lao động chuẩn bị hồ sơ, kiểm tra thông tin công việc và đồng hành trong suốt quá trình nhận ca.',
    detail: 'Đội ngũ tư vấn cùng người tìm việc rà soát quy trình tiếp nhận, lịch đào tạo an toàn và các bước phối hợp tại xưởng.',
    image: '/WebMinhDuc/assets/minhduc-working-60s.webp',
    alt: 'Nhân sự Minh Đức trao đổi và ghi chép trong buổi làm việc',
  },
  {
    stage: 'Giai đoạn 03',
    label: 'Mở rộng khu công nghiệp',
    title: 'Mở rộng mạng lưới khu công nghiệp',
    text: 'Phát triển điều phối nhân lực tại Hải Phòng và Quảng Ninh, đáp ứng nhu cầu nhân sự sản xuất của nhiều nhà máy FDI.',
    detail: 'Các chi nhánh địa bàn chủ động khảo sát hiện trường, phối hợp tuyển dụng theo đợt và duy trì đầu mối hỗ trợ ngay gần khu công nghiệp.',
    image: '/WebMinhDuc/assets/minhduc-v16/recruitment-event.webp',
    alt: 'Nhóm người giữa hai bảng thông tin tuyển dụng tại hội trường',
  },
  {
    stage: 'Giai đoạn 04',
    label: 'Hệ sinh thái nhân lực',
    title: 'Hệ sinh thái nhân lực toàn diện',
    text: 'Kết nối cung ứng lao động, cho thuê lại lao động, headhunt kỹ thuật, tuyển sinh cao đẳng – đại học và tư vấn nhân sự.',
    detail: 'Khi bài toán nhân lực thay đổi theo mùa vụ hoặc kế hoạch mở rộng dây chuyền, doanh nghiệp có thể lựa chọn phương án phù hợp trên cùng một đầu mối.',
    image: '/WebMinhDuc/assets/minhduc-v18/field-team.webp',
    alt: 'Đội ngũ Minh Đức Vina trao đổi triển khai giải pháp nhân lực',
  },
] as const;

const missionPillars = [
  {
    title: 'Với khách hàng',
    text: 'Cung ứng nhân lực kịp thời, đúng yêu cầu ca làm và vị trí, giúp doanh nghiệp ổn định vận hành sản xuất.',
  },
  {
    title: 'Với người lao động',
    text: 'Kết nối cơ hội việc làm minh bạch, đồng hành từ bước hướng dẫn hồ sơ đến khi ổn định công việc.',
  },
  {
    title: 'Với xã hội',
    text: 'Góp phần xây dựng môi trường lao động chuyên nghiệp, văn minh và phát triển nguồn nhân lực bền vững.',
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

const milestones = [
  {title: 'Thông tin rõ ràng', text: 'Làm rõ vị trí, điều kiện và nhu cầu trước khi kết nối.'},
  {title: 'Hỗ trợ gần gũi', text: 'Đồng hành cùng người lao động trong quá trình tìm hiểu cơ hội.'},
  {title: 'Phối hợp cùng doanh nghiệp', text: 'Trao đổi phương án nhân lực theo yêu cầu cụ thể.'},
] as const;

const roles = [
  {title: 'Tư vấn nhân sự', text: 'Nhóm tư vấn lắng nghe nhu cầu về vị trí, ca và số lượng để cùng doanh nghiệp chuẩn bị phương án nhân lực.', to: '/services', action: 'Xem dịch vụ'},
  {title: 'Tư vấn và giới thiệu việc làm', text: 'Người tư vấn giúp bạn đối chiếu nơi làm việc, thu nhập và lịch ca với nhu cầu của mình.', to: '/jobs', action: 'Xem việc làm'},
  {title: 'Tư vấn tuyển sinh', text: 'Trao đổi về hình thức học, thông tin chương trình và các giấy tờ cần chuẩn bị.', to: '/education', action: 'Xem chương trình'},
  {title: 'Cung ứng nhân lực', text: 'Nhóm cung ứng làm rõ số người, nơi tiếp nhận và ngày cần nhân sự cho từng đợt tuyển.', to: staffingInquiry.to, action: 'Gửi nhu cầu nhân lực'},
] as const;

const activities = [
  {src: '/WebMinhDuc/assets/minhduc-r2/yearend-celebration.webp', title: 'Gặp gỡ cuối năm', alt: 'Tập thể Công ty TNHH Nhân lực Minh Đức Vina trong buổi gặp gỡ cuối năm'},
  {src: '/WebMinhDuc/assets/minhduc-v16/yearend-gifts.webp', title: 'Trao quà trong buổi tất niên', alt: 'Mọi người cùng chụp ảnh với những phần quà trong buổi gặp gỡ'},
  {src: '/WebMinhDuc/assets/minhduc-v16/culture-birthday.webp', title: 'Mừng sinh nhật cùng đồng nghiệp', alt: 'Tập thể cùng nhau mừng sinh nhật'},
  {src: '/WebMinhDuc/assets/minhduc-r2/community-meeting.webp', title: 'Gặp gỡ và đồng hành cùng người lao động', alt: 'Hoạt động trao đổi và gắn kết cùng người lao động Minh Đức Vina'},
] as const;

function ChapterNav() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const {hash} = useLocation();
  return (
    <nav
      className="about-chapters"
      aria-label="Mục lục giới thiệu"
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="container">
        <button
          type="button"
          ref={toggle}
          aria-expanded={open}
          aria-controls="about-chapter-list"
          onClick={() => setOpen(!open)}
        >
          Đến một mục
        </button>
        <ul id="about-chapter-list" data-open={open}>
          {chapters.map(([id, label]) => (
            <li key={id}>
              <Link
                to={'/about-us#' + id}
                aria-current={hash === '#' + id ? 'location' : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function OpenLetterSection() {
  return (
    <section id="open-letter" className="section about-openletter" aria-labelledby="open-letter-heading">
      <WorldMapDots className="about-openletter-watermark" />
      <div className="container about-openletter-grid">
        <RevealFrame effect="left" className="about-openletter-copy">
          <div className="about-heading-bar-row">
            <span className="about-accent-bar" aria-hidden="true" />
            <h2 id="open-letter-heading">THƯ NGỎ</h2>
          </div>
          <p className="about-letter-salutation">Kính gửi Quý Khách hàng và Quý Đối tác,</p>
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
            Rất hân hạnh được đồng hành và kiến tạo giá trị bền vững cùng Quý Khách hàng và Quý Đối tác.
          </p>
          <p className="about-letter-signoff">Trân trọng.</p>
          <div className="about-letter-signature">
            <strong>Đại diện Công ty TNHH Nhân lực Minh Đức Vina</strong>
            <span>Ông Hà Ngọc Trung — Chủ tịch HĐTV kiêm Giám đốc điều hành</span>
          </div>
        </RevealFrame>

        <RevealFrame effect="right" delay={1} className="about-openletter-aside">
          <figure className="about-letter-portrait">
            <div className="about-letter-portrait-media">
              <img
                src="/WebMinhDuc/assets/minhduc-r2/leader-duong-thi-luyen.webp"
                width={480}
                height={600}
                alt="Chân dung đại diện ban lãnh đạo Công ty TNHH Nhân lực Minh Đức Vina"
                loading="lazy"
                decoding="async"
              />
            </div>
          </figure>
        </RevealFrame>
      </div>
    </section>
  );
}

function HistorySection() {
  const [phase, setPhase] = useState(0);
  const [detail, setDetail] = useState(false);

  const keyboard = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % phases.length,
      ArrowLeft: (index + phases.length - 1) % phases.length,
      Home: 0,
      End: phases.length - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setPhase(next);
    document.getElementById('history-tab-' + next)?.focus();
  };

  const activePhase = phases[phase];

  return (
    <section id="history" className="section info-history about-history" aria-labelledby="history-heading">
      <WorldMapDots className="about-history-watermark" />
      <div className="container about-history-inner">
        <div className="pub-section-head pub-section-head--center">
          <p className="pub-eyebrow">Chặng đường phát triển</p>
          <h2 id="history-heading">LỊCH SỬ HÌNH THÀNH</h2>
          <p className="pub-lead about-intro-line">
            Từ việc lắng nghe nhu cầu tuyển dụng tại cơ sở đến xây dựng hệ sinh thái giải pháp nhân lực cho nhà máy phía Bắc.
          </p>
        </div>

        <RevealFrame effect="up">
          <div className="about-timeline-track" role="tablist" aria-label="Các giai đoạn phát triển">
            {phases.map((item, index) => {
              const selected = phase === index;
              return (
                <button
                  key={item.stage}
                  type="button"
                  role="tab"
                  id={'history-tab-' + index}
                  className={selected ? 'about-timeline-node is-selected' : 'about-timeline-node'}
                  aria-selected={selected}
                  aria-controls="history-panel"
                  tabIndex={selected ? 0 : -1}
                  onKeyDown={event => keyboard(event, index)}
                  onClick={() => setPhase(index)}
                >
                  <span className="about-timeline-ring">
                    <span className="about-timeline-disc">{item.stage}</span>
                  </span>
                  <span className="about-timeline-title">{item.label}</span>
                  <span className="about-timeline-desc">{item.text}</span>
                </button>
              );
            })}
          </div>
        </RevealFrame>

        <article
          id="history-panel"
          role="tabpanel"
          aria-labelledby={'history-tab-' + phase}
          className="about-history-spotlight"
        >
          <div className="about-history-spotlight-media">
            <img
              src={activePhase.image}
              alt={activePhase.alt}
              width={800}
              height={450}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="about-history-spotlight-copy">
            <span className="about-history-stage-badge">{activePhase.stage}</span>
            <h3>{activePhase.title}</h3>
            <p>{activePhase.detail}</p>
            <div className="about-history-spotlight-actions">
              <button
                type="button"
                className="about-text-action"
                aria-haspopup="dialog"
                onClick={() => setDetail(true)}
              >
                <span>Xem chi tiết giai đoạn</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <span className="about-history-note">
                Các mốc năm cụ thể đang chờ PO xác nhận theo hồ sơ pháp lý chính thức.
              </span>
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

function VisionMissionSection() {
  return (
    <section id="vision-mission" className="section about-vm" aria-labelledby="vision-mission-heading">
      <div className="container">
        <RevealFrame effect="up">
          <div className="about-vm-panel">
            <article className="about-vm-card about-vm-card--vision">
              <div className="about-vm-head">
                <span className="about-accent-bar" aria-hidden="true" />
                <h2 id="vision-mission-heading">TẦM NHÌN</h2>
              </div>
              <p>
                Trở thành đối tác nhân lực tin cậy hàng đầu của các doanh nghiệp sản xuất và FDI tại Việt Nam, được khách hàng đánh giá cao bởi chất lượng phục vụ tận tâm và đồng thời tạo dựng cơ hội việc làm bền vững, ổn định cho người lao động.
              </p>
            </article>

            <div className="about-vm-photo about-vm-photo--vision">
              <img
                src="/WebMinhDuc/assets/editorial/business-team.webp"
                alt="Đội ngũ tư vấn Minh Đức Vina trao đổi phương án nhân sự cùng doanh nghiệp"
                width={960}
                height={600}
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="about-vm-photo about-vm-photo--mission">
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
              <div className="about-vm-head">
                <span className="about-accent-bar" aria-hidden="true" />
                <h3>SỨ MỆNH</h3>
              </div>
              <ul className="about-mission-list">
                {missionPillars.map(item => (
                  <li key={item.title}>
                    <strong>{item.title} — </strong>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </RevealFrame>
      </div>
    </section>
  );
}

function CoreValuesSection() {
  const locale = useLocale();
  return (
    <section id="core-values" className="section about-values-band" aria-labelledby="core-values-heading">
      <div className="container">
        <div className="about-values-panel">
          <IndustrialSkyline />
          <div className="pub-section-head pub-section-head--center about-values-head">
            <h2 id="core-values-heading">GIÁ TRỊ CỐT LÕI</h2>
          </div>
          <div className="about-values-row">
            {coreValues.map((value, index) => (
              <RevealFrame key={value.kind} effect="up" delayMs={index * 70} className="about-value-item">
                <article className="about-value-card">
                  <div className="about-value-circle" aria-hidden="true">
                    <CoreValueIcon kind={value.kind} />
                  </div>
                  <h3>{value.vi}</h3>
                  {locale !== 'en' && <span className="about-value-en">({value.en})</span>}
                  <p>{value.text}</p>
                </article>
              </RevealFrame>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function AboutLeadership() {
  return (
    <section id="leadership" className="section about-leadership" aria-labelledby="about-leadership-heading">
      <div className="container">
        <div className="about-leadership-panel">
          <div className="pub-section-head pub-section-head--center">
            <p className="pub-eyebrow">Ban điều hành</p>
            <h2 id="about-leadership-heading">ĐỘI NGŨ LÃNH ĐẠO</h2>
            <p className="pub-lead about-intro-line">
              Đội ngũ điều hành và giám đốc các chi nhánh trực tiếp đồng hành cùng nhà máy tại Bắc Ninh, Hải Phòng và Quảng Ninh.
            </p>
          </div>
          <div className="about-leadership-grid">
            {leadership.map((leader, index) => (
              <RevealFrame key={leader.name} effect="up" delayMs={index * 70}>
                <article className="leader-card">
                  <div className="leader-card-photo">
                    <img
                      src={leader.image}
                      width="480"
                      height="600"
                      alt={leader.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="leader-card-body">
                    <h3>{leader.name}</h3>
                    <p className="leader-card-role">{leader.role}</p>
                    <p className="leader-card-branch">
                      <MapPin size={15} aria-hidden="true" />
                      <span>{leader.branch}</span>
                    </p>
                  </div>
                </article>
              </RevealFrame>
            ))}
          </div>
        </div>
      </div>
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
        <div className="pub-section-head pub-section-head--center">
          <p className="pub-eyebrow">Đối tác tin cậy của doanh nghiệp</p>
          <h2 id="achievements-heading">
            Những chứng nhận, giấy phép và thành tựu là minh chứng cho năng lực và cam kết của Minh Đức Vina
          </h2>
          <p className="pub-lead about-intro-line">
            Mỗi hồ sơ pháp lý và nguyên tắc vận hành được chuẩn hóa nhằm bảo vệ quyền lợi của doanh nghiệp và người lao động.
          </p>
        </div>

        <div className="about-cert-interaction">
          {overflow && (
            <div className="about-cert-controls">
              <button
                type="button"
                className="about-cert-arrow"
                aria-label="Chứng nhận trước"
                onClick={() => stepBy(-1)}
              >
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="about-cert-arrow"
                aria-label="Chứng nhận tiếp theo"
                onClick={() => stepBy(1)}
              >
                <ChevronRight size={19} aria-hidden="true" />
              </button>
              <button
                className="about-rail-pause"
                type="button"
                aria-controls="about-cert-track"
                onClick={() => setPaused(value => !value)}
              >
                {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
                <span>{paused ? playLabel : pauseLabel}</span>
              </button>
            </div>
          )}

          <RevealFrame effect="up">
            <div
              id="about-cert-track"
              ref={rail}
              className="about-cert-grid"
              data-auto-rail
              role="region"
              tabIndex={overflow ? 0 : undefined}
              aria-label="Chứng nhận và giấy phép doanh nghiệp"
            >
              {credentials.map(cert => (
                <article key={cert.code} className="about-cert-card">
                  <div className="about-cert-preview">
                    <span className="about-cert-code">{cert.code}</span>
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
                  <p className="about-cert-meta">{cert.meta}</p>
                  <div className="about-cert-footer">
                    <p className="about-cert-status">{cert.status}</p>
                    <button
                      type="button"
                      className="about-cert-view-btn"
                      aria-haspopup="dialog"
                      onClick={() => setActiveCert(cert)}
                    >
                      <span>Xem tài liệu</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </RevealFrame>
        </div>

        <div id="about-milestones" className="info-document-grid about-pillars-grid">
          {milestones.map(item => (
            <article className="info-document-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </div>

      {activeCert && (
        <Modal title={activeCert.title} onClose={() => setActiveCert(null)}>
          <p className="about-cert-modal-meta">{activeCert.meta}</p>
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

function AboutTeam() {
  const [selected, setSelected] = useState<(typeof roles)[number] | null>(null);
  return (
    <section className="section container info-team" aria-labelledby="about-team-heading">
      <div className="pub-section-head">
        <p className="pub-eyebrow">Chuyên môn phụ trách</p>
        <h2 id="about-team-heading">Đội ngũ Minh Đức sẵn sàng hỗ trợ</h2>
      </div>
      <div className="md-team-overview">
        <RevealFrame effect="media">
          <img
            className="md-team-photo"
            src="/WebMinhDuc/assets/minhduc-v18/field-team.webp"
            {...responsiveImage('/WebMinhDuc/assets/minhduc-v18/field-team.webp', '(max-width:767px) calc(100vw - 40px), (max-width:1280px) 45vw, 580px')}
            alt="Nhóm nhân viên Minh Đức trao đổi ngoài trời"
            width={1024}
            height={683}
            loading="lazy"
            decoding="async"
          />
        </RevealFrame>
        <div className="info-team-grid">
          {roles.map(role => (
            <button
              type="button"
              key={role.title}
              className="info-team-card"
              onClick={() => setSelected(role)}
              aria-haspopup="dialog"
            >
              <span>{role.title}</span>
              <ChevronRight aria-hidden="true" size={20} />
            </button>
          ))}
        </div>
      </div>
      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          <p>{selected.text}</p>
          <Link
            className="btn"
            to={selected.to}
            state={selected.to === staffingInquiry.to ? staffingInquiry.state : undefined}
            onClick={() => setSelected(null)}
          >
            {selected.action}
          </Link>
        </Modal>
      )}
    </section>
  );
}

function AboutActivities() {
  return (
    <section id="activities" className="section md-v16-activities" aria-labelledby="activities-heading">
      <div className="container">
        <div className="pub-section-head">
          <p className="pub-eyebrow">Văn hóa doanh nghiệp</p>
          <h2 id="activities-heading">Những kết nối tạo nên Minh Đức</h2>
        </div>
        <div className="md-v16-activities-grid">
          {activities.map((item, index) => (
            <RevealFrame key={item.src} effect="media" delayMs={index * 70}>
              <figure className="md-v16-activity">
                <img
                  src={item.src}
                  {...responsiveImage(
                    item.src,
                    index === 0 || index === 3
                      ? '(max-width:767px) calc(100vw - 40px), (max-width:1280px) 55vw, 664px'
                      : '(max-width:767px) calc(100vw - 40px), (max-width:1280px) 38vw, 470px',
                  )}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>{item.title}</figcaption>
              </figure>
            </RevealFrame>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutPage() {
  const t = useTranslation();
  const {hash, key, state} = useLocation();
  const {demoPreview, bridge} = useClientDemoBridge();
  const [formRequestKey, setFormRequestKey] = useState<string>();
  const navType = useNavigationType();
  const previousKey = useRef<string | null>(null);

  useEffect(() => {
    // POP restores reading position on Back/Forward. Initial deep links still focus their heading.
    const restored = previousKey.current !== null && previousKey.current !== key && navType === 'POP';
    previousKey.current = key;
    if (!hash || restored) return;
    if (hash === '#business-contact' && state?.startForm === 'F01' && navType !== 'POP') {
      setFormRequestKey(key);
    }
    const heading = document.getElementById(hash.slice(1))?.querySelector<HTMLElement>('h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
    }
  }, [hash, key, navType, state]);

  return (
    <div className="about-page pub-type">
      {demoPreview && <DemoPreviewBanner cmsSection="services" />}

      <section id="profile" className="about-profile-hero" aria-labelledby="about-profile-heading">
        <div className="about-profile-bg" aria-hidden="true">
          <picture>
            <source
              type="image/avif"
              srcSet="/WebMinhDuc/assets/minhduc-v6/about-hero-640.avif 640w, /WebMinhDuc/assets/minhduc-v6/about-hero-1024.avif 1024w, /WebMinhDuc/assets/minhduc-v6/about-hero-1376.avif 1376w"
              sizes="100vw"
            />
            <source
              type="image/webp"
              srcSet="/WebMinhDuc/assets/minhduc-v6/about-hero-640.webp 640w, /WebMinhDuc/assets/minhduc-v6/about-hero-1024.webp 1024w, /WebMinhDuc/assets/minhduc-v6/about-hero-1376.webp 1376w"
              sizes="100vw"
            />
            <img
              className="about-profile-photo"
              src="/WebMinhDuc/assets/minhduc-v6/about-hero-1376.webp"
              width={1376}
              height={768}
              alt=""
              loading="eager"
              fetchPriority="high"
              decoding="sync"
            />
          </picture>
          <div className="about-profile-scrim" />
        </div>

        <div className="container about-profile-inner">
          <div className="about-profile-copy">
            <h1 id="about-profile-heading">Hồ sơ năng lực</h1>
            <h2 id="about-profile-title" className="about-profile-kicker">Nhân lực cho nhà máy miền Bắc</h2>
            <p className="about-profile-lead">
              Đồng hành cùng doanh nghiệp trong tuyển dụng, cung ứng và quản lý nguồn nhân lực — nhanh chóng, chuyên nghiệp và bền vững.
            </p>
            <p className="about-profile-detail">
              {t({
                vi: 'Từ các điểm kết nối tại Bắc Ninh và Quảng Ninh, Minh Đức cùng nhà máy làm rõ vị trí, ca làm và kỹ năng cần tuyển để tìm người phù hợp.',
                en: 'From our locations in Bắc Ninh and Quảng Ninh, we work with factories to identify roles, shifts and skills before matching workers to the job.',
                zh: '通过北宁和广宁的服务网点，明德与工厂明确岗位、班次和技能要求，再匹配合适的员工。',
                ko: '민득은 박닌과 꽝닌의 거점을 통해 공장과 함께 직무, 교대 시간, 필요한 기술을 확인한 뒤 적합한 인력을 연결합니다.',
                ja: 'ミンドゥックはバクニンとクアンニンの拠点を通じて、工場とともに職種、シフト、必要な技能を確認し、仕事に合う人材を紹介します。',
              })}
            </p>

            <div className="about-profile-actions">
              <Link className="btn pub-about-cta-red" {...staffingInquiry}>
                <span>Gửi nhu cầu nhân lực</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link className="about-text-action" to="/services">
                <span>Xem các dịch vụ</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>

            {demoPreview && bridge?.corporateProfile && (
              <div className="about-profile-demo-card" data-testid="demo-corporate-profile-preview">
                <span className="demo-preview-badge">Hồ sơ năng lực đã cập nhật từ CMS</span>
                <h3>{bridge.corporateProfile.heading}</h3>
                <p>{bridge.corporateProfile.summary}</p>
                <p className="about-profile-demo-meta">
                  Tài liệu: <strong>{bridge.corporateProfile.brochureFile}</strong> · CTA:{' '}
                  <strong>{bridge.corporateProfile.ctaLabel}</strong> · Cập nhật: {bridge.corporateProfile.updatedAt}
                </p>
              </div>
            )}

            <AnimatedNumberGroup
              className="about-hero-stats"
              duration={2200}
              easing="expo-out"
              staggerMs={140}
              trigger="bottom"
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
          </div>
        </div>
      </section>

      <ChapterNav />
      <OpenLetterSection />
      <HistorySection />
      <VisionMissionSection />
      <CoreValuesSection />
      <AboutLeadership />

      <PartnersShowcase
        id="partners"
        headingId="about-partners-heading"
        sectionClassName="section about-partners-section"
        containerClassName="container"
      />

      <AboutCertifications />
      <AboutTeam />
      <AboutActivities />

      <section className="section about-solutions pub-solutions" aria-labelledby="about-solutions-heading">
        <div className="container">
          <div className="pub-section-head pub-section-head--center">
            <p className="pub-eyebrow">Giải pháp nhân lực</p>
            <h2 id="about-solutions-heading">Giải pháp nhân lực toàn diện</h2>
          </div>
          <ServiceCards variant="home" />
        </div>
      </section>

      <InfoContact id="business-contact" formRequestKey={formRequestKey} />
    </div>
  );
}
