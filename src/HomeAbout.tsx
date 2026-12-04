import {useSyncExternalStore} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight, ArrowUpRight, BadgeCheck, ShieldCheck, Workflow} from 'lucide-react';
import {getCmsServerSnapshot, getCmsSnapshot, selectContentLocale, subscribeCms} from './cms-demo-store';
import {AnimatedNumber, AnimatedNumberGroup, RevealFrame} from './motion';
import {LocaleProvider, useLocale, useTranslation, type Translation} from './i18n';
import './home-about.css';

type StatPhoto = 'meeting-10s' | 'field-team' | 'about-team' | 'team-yearend';

export type HomeStat = {
  id: string;
  value: number;
  suffix?: string;
  pad?: number;
  label: Translation;
  to: string;
  claimStatus: 'unverified';
  image: StatPhoto;
  mediaClass?: string;
};

// Illustrative reference metrics; claimStatus="unverified" until PO verification before production release.
export const homeStats: readonly HomeStat[] = [
  {
    id: 'experience',
    value: 10,
    suffix: '+',
    label: {
      vi: 'Năm kinh nghiệm',
      en: 'Years of experience',
      zh: '行业经验年数',
      ko: '업력 (년)',
      ja: '業界経験年数',
    },
    to: '/about-us',
    claimStatus: 'unverified',
    image: 'meeting-10s',
  },
  {
    id: 'clients',
    value: 500,
    suffix: '+',
    label: {
      vi: 'Doanh nghiệp đồng hành',
      en: 'Partner businesses',
      zh: '合作企业',
      ko: '협력 기업',
      ja: '提携企業',
    },
    to: '/partners',
    claimStatus: 'unverified',
    image: 'field-team',
  },
  {
    id: 'branches',
    value: 3,
    pad: 2,
    label: {
      vi: 'Chi nhánh',
      en: 'Branches',
      zh: '分支机构',
      ko: '지사',
      ja: '拠点',
    },
    to: '/contact',
    claimStatus: 'unverified',
    image: 'about-team',
    mediaClass: 'pub-stat-media--signage',
  },
  {
    id: 'partners',
    value: 10000,
    suffix: '+',
    label: {
      vi: 'Đối tác & khách hàng',
      en: 'Partners & clients',
      zh: '合作伙伴与客户',
      ko: '파트너 및 고객',
      ja: 'パートナー・顧客',
    },
    to: '/partners',
    claimStatus: 'unverified',
    image: 'team-yearend',
  },
];

const panoramaSizes = '(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) calc(100vw - 64px), (max-width: 1480px) 90vw, 1320px';

function PanoramaPicture({alt}: {alt: string}) {
  const base = '/WebMinhDuc/assets/minhduc-pub/about-team';
  return <picture>
    <source
      type="image/avif"
      srcSet={`${base}-640.avif 640w, ${base}-1024.avif 1024w, ${base}-1600.avif 1600w`}
      sizes={panoramaSizes}
    />
    <source
      type="image/webp"
      srcSet={`${base}-640.webp 640w, ${base}-1024.webp 1024w, ${base}-1600.webp 1600w`}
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
      srcSet={`${base}-640.avif 640w, ${base}-1024.avif 1024w`}
      sizes="(max-width: 1023px) 80vw, 320px"
    />
    <source
      type="image/webp"
      srcSet={`${base}-640.webp 640w, ${base}-1024.webp 1024w`}
      sizes="(max-width: 1023px) 80vw, 320px"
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

  const eyebrow = t({
    vi: 'Về Minh Đức Vina',
    en: 'About Minh Đức Vina',
    zh: '关于 Minh Đức Vina',
    ko: 'Minh Đức Vina 소개',
    ja: 'Minh Đức Vinaについて',
  });

  const heading = isEdited && localized
    ? localized.title
    : t({
        vi: 'Cung ứng nhân lực Nhanh – Đủ – Đúng cho nhà máy miền Bắc',
        en: 'Fast, sufficient and right-fit workforce supply for factories in Northern Vietnam',
        zh: '为越南北部工厂提供快速、充足、精准的人力资源供应',
        ko: '베트남 북부 공장을 위한 신속·충족·적정 인력 공급',
        ja: 'ベトナム北部工場向けの迅速・充足・適正な人材供給',
      });

  const lead = isEdited && localized
    ? localized.excerpt
    : t({
        vi: 'Công ty TNHH Nhân lực Minh Đức Vina cung ứng và quản lý nguồn lao động cho nhà máy, doanh nghiệp FDI tại các khu công nghiệp phía Bắc — hoạt động theo giấy phép cho thuê lại lao động và giấy phép dịch vụ việc làm.',
        en: 'Minh Đức Vina Human Resources Co., Ltd supplies and manages workforce teams for factories and FDI enterprises across northern industrial parks — operating under statutory labour-leasing and employment-service licences.',
        zh: 'Minh Đức Vina 人力资源有限公司为越南北部工业区工厂及外资企业提供并管理劳动力，依法持有劳务派遣许可与职业介绍服务许可。',
        ko: 'Minh Đức Vina 인력 유한회사는 베트남 북부 산업단지 공장 및 외국인 투자 기업을 대상으로 근로자 파견 허가와 고용서비스 허가를 갖추고 인력을 공급·관리합니다.',
        ja: 'Minh Đức Vina人材有限会社は、労働者派遣許可および職業紹介事業許可に基づき、ベトナム北部工業団地の工場・外資系企業向けに人材の供給と管理を行っています。',
      });

  const detail = isEdited && localized
    ? (localized.sections[0]?.paragraphs[0] ?? block.detail)
    : t({
        vi: 'Mỗi đợt nhân lực đi qua quy trình Tuyển chọn → Đào tạo → Quản lý → Báo cáo, với đầu mối theo dõi riêng — để doanh nghiệp yên tâm vận hành, người lao động yên tâm gắn bó.',
        en: 'Every deployment follows a Recruitment → Training → Management → Reporting process with a dedicated coordinator — keeping factory operations steady and helping workers settle with confidence.',
        zh: '每批用工均严格执行“招聘 → 培训 → 管理 → 汇报”流程并配备专属对接人，让企业安心运营、员工稳定留任。',
        ko: '모든 인력 배치는 채용 → 교육 → 관리 → 보고 절차와 전담 담당자의 추적 관리를 거쳐 기업은 안정적으로 운영하고 근로자는 안심하고 근속할 수 있습니다.',
        ja: 'すべての人材配置は「採用 → 教育 → 管理 → 報告」の工程と専任担当者のフォローを経て行われ、企業の安定稼働と働く方の定着を支えます。',
      });

  const proofItems = [
    {
      icon: ShieldCheck,
      text: t({
        vi: 'Giấy phép cho thuê lại lao động',
        en: 'Labour sub-leasing licence',
        zh: '劳务派遣经营许可',
        ko: '근로자 파견 허가',
        ja: '労働者派遣事業許可',
      }),
    },
    {
      icon: BadgeCheck,
      text: t({
        vi: 'Giấy phép dịch vụ việc làm',
        en: 'Employment service licence',
        zh: '职业介绍服务许可',
        ko: '직업소개 서비스 허가',
        ja: '職業紹介事業許可',
      }),
    },
    {
      icon: Workflow,
      text: t({
        vi: 'Tuyển chọn – Đào tạo – Quản lý – Báo cáo',
        en: 'Recruit – Train – Manage – Report',
        zh: '招聘 – 培训 – 管理 – 汇报',
        ko: '채용 – 교육 – 관리 – 보고',
        ja: '採用 – 教育 – 管理 – 報告',
      }),
    },
  ];

  const primaryCta = t({
    vi: 'Xem hồ sơ năng lực',
    en: 'View company profile',
    zh: '查看企业简介',
    ko: '회사 소개서 보기',
    ja: '会社案内を見る',
  });

  const secondaryCta = t({
    vi: 'Dịch vụ của chúng tôi',
    en: 'Our services',
    zh: '我们的服务',
    ko: '서비스 소개',
    ja: 'サービス一覧',
  });

  const panoramaAlt = t({
    vi: 'Đội ngũ nhân viên Minh Đức Vina trước văn phòng công ty',
    en: 'Minh Đức Vina staff team in front of the company office',
    zh: 'Minh Đức Vina 员工团队在公司办公楼前合影',
    ko: '회사 사무실 앞의 Minh Đức Vina 임직원 팀',
    ja: '会社オフィス前に集合したMinh Đức Vinaスタッフ',
  });

  const panoramaCaption = t({
    vi: 'Đội ngũ Minh Đức Vina',
    en: 'Minh Đức Vina team',
    zh: 'Minh Đức Vina 团队',
    ko: 'Minh Đức Vina 팀',
    ja: 'Minh Đức Vinaチーム',
  });

  const statsLabel = t({
    vi: 'Các chỉ số Minh Đức Vina',
    en: 'Minh Đức Vina key figures',
    zh: 'Minh Đức Vina 参考指标',
    ko: 'Minh Đức Vina 주요 지표',
    ja: 'Minh Đức Vina 主要指標',
  });

  const disclaimer = t({
    vi: 'Số liệu tham chiếu minh họa — đang trong quá trình xác minh trước khi công bố chính thức.',
    en: 'Illustrative reference figures — currently undergoing verification prior to official publication.',
    zh: '参考示例数据——正式发布前正在核实确认中。',
    ko: '참고용 예시 수치이며 공식 발표 전 검증을 진행하고 있습니다.',
    ja: '参考用の例示数値であり、正式公表に向けて確認中です。',
  });

  const titleContent = <>
    <p className="pub-eyebrow">{eyebrow}</p>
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
              {primaryCta} <ArrowRight size={18} aria-hidden="true"/>
            </Link>
            <Link className="pub-text-link" to="/services">
              {secondaryCta} <ArrowRight size={18} aria-hidden="true"/>
            </Link>
          </div>
        </RevealFrame>
      </div>

      <RevealFrame effect="media" className="pub-about-panorama-frame">
        <figure className="pub-about-panorama">
          <PanoramaPicture alt={panoramaAlt}/>
          <figcaption className="pub-about-caption">{panoramaCaption}</figcaption>
        </figure>
      </RevealFrame>

      <RevealFrame effect="up" className="pub-stats-frame">
        <AnimatedNumberGroup
          className="home-figures pub-stats"
          duration={4000}
          easing="expo-out"
          staggerMs={180}
          trigger="bottom"
          aria-label={statsLabel}
        >
          {homeStats.map(stat => (
            <Link
              key={stat.id}
              to={stat.to}
              className="home-figure pub-stat"
              data-claim={stat.claimStatus}
            >
              <span className="pub-stat-label">{t(stat.label)}</span>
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

      <p className="pub-stats-note">{disclaimer}</p>
    </div>
  </section>;
}
