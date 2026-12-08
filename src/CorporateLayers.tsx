import {useId, useRef, useState, type KeyboardEvent, type SVGProps} from 'react';
import {
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  Cog,
  Filter,
  MapPinned,
  Megaphone,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';

export function HeroCurveDivider() {
  const uid = useId().replace(/:/g, '');
  const blueId = `cb-curve-blue-${uid}`;
  const redId = `cb-curve-red-${uid}`;
  return (
    <div className="pub-hero-curve" aria-hidden="true">
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id={blueId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1764C7" stopOpacity="0.24" />
            <stop offset="55%" stopColor="#1764C7" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#09234F" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id={redId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D51F35" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#D51F35" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#D51F35" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <path
          d="M0,78 C360,118 760,34 1440,12 L1440,120 L0,120 Z"
          fill="var(--cb-canvas, #F6FAFE)"
        />
        <path
          d="M0,76 C360,116 760,32 1440,10"
          fill="none"
          stroke={`url(#${blueId})`}
          strokeWidth="4.5"
        />
        <path
          d="M0,84 C390,114 820,44 1440,22"
          fill="none"
          stroke={`url(#${redId})`}
          strokeWidth="3.5"
        />
      </svg>
    </div>
  );
}

export function IndustrialSkyline() {
  return (
    <div className="pub-skyline" aria-hidden="true">
      <svg viewBox="0 0 1440 128" preserveAspectRatio="none" focusable="false">
        <g fill="currentColor" opacity="0.28">
          <path d="M0,128 L0,96 L36,96 L36,78 L72,64 L72,96 L94,96 L94,54 L134,54 L134,96 L158,96 L158,82 L212,82 L212,68 L254,54 L254,82 L288,82 L288,42 L334,42 L334,88 L372,88 L372,72 L438,72 L438,94 L490,94 L490,62 L548,48 L548,94 L592,94 L592,76 L640,76 L640,98 L704,98 L704,68 L758,68 L758,88 L814,88 L814,50 L862,50 L862,84 L916,84 L916,66 L972,52 L972,88 L1024,88 L1024,72 L1096,72 L1096,92 L1144,92 L1144,44 L1196,44 L1196,82 L1248,82 L1248,64 L1306,48 L1306,88 L1358,88 L1358,74 L1412,74 L1412,92 L1440,92 L1440,128 Z" />
        </g>
        <g fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.48">
          <path d="M180,82 L180,22 L214,22 M180,34 L204,22 M214,22 L214,40" />
          <path d="M1110,92 L1110,20 L1148,20 M1110,32 L1136,20 M1148,20 L1148,38" />
          <path d="M620,98 L620,60 L646,60 M632,60 L632,98" />
        </g>
        <g fill="currentColor" opacity="0.16">
          <rect x="104" y="64" width="6" height="8" rx="1" />
          <rect x="116" y="64" width="6" height="8" rx="1" />
          <rect x="298" y="54" width="7" height="9" rx="1" />
          <rect x="312" y="54" width="7" height="9" rx="1" />
          <rect x="826" y="60" width="7" height="9" rx="1" />
          <rect x="840" y="60" width="7" height="9" rx="1" />
          <rect x="1156" y="54" width="8" height="9" rx="1" />
          <rect x="1172" y="54" width="8" height="9" rx="1" />
        </g>
      </svg>
    </div>
  );
}

export function WorldMapDots({className}: {className?: string}) {
  const uid = useId().replace(/:/g, '');
  const dotId = `cb-dot-matrix-${uid}`;
  const maskId = `cb-world-silhouette-${uid}`;
  return (
    <svg
      className={className}
      viewBox="0 0 800 380"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id={dotId} x="0" y="0" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.7" fill="currentColor" />
        </pattern>
        <mask id={maskId}>
          <rect width="800" height="380" fill="black" />
          <path
            fill="white"
            d="M84,96 Q135,62 194,82 Q230,98 214,148 Q190,192 146,184 Q102,162 84,96 Z
               M176,198 Q224,208 240,256 Q224,322 184,334 Q158,314 166,250 Z
               M336,72 Q418,52 496,68 Q568,72 642,88 Q696,112 686,162 Q646,196 588,202 Q536,226 488,208 Q448,186 410,192 Q358,192 340,148 Q322,110 336,72 Z
               M384,186 Q442,190 468,236 Q456,304 416,322 Q378,308 372,248 Z
               M626,246 Q676,240 698,274 Q690,316 646,318 Q616,300 626,246 Z"
          />
        </mask>
      </defs>
      <rect width="800" height="380" fill={`url(#${dotId})`} mask={`url(#${maskId})`} />
    </svg>
  );
}

export type CoreValueIconKind = 'dedication' | 'professional' | 'dynamic' | 'companion' | 'sustainable';

export function CoreValueIcon({kind, ...props}: {kind: CoreValueIconKind} & SVGProps<SVGSVGElement>) {
  const shared: SVGProps<SVGSVGElement> = {
    width: 34,
    height: 34,
    viewBox: '0 0 36 36',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    ...props,
  };

  if (kind === 'dedication') {
    return (
      <svg {...shared}>
        <path d="M18 14.5c-1.4-2.2-4.6-2.4-6-.4-1.3 1.9-.6 4.7 6 8.9 6.6-4.2 7.3-7 6-8.9-1.4-2-4.6-1.8-6 .4Z" stroke="var(--cb-red, #D51F35)" />
        <path d="M6 22.5h5.5l4.2 3.2h6.8c1.3 0 2.3.9 2.3 2s-1 2-2.5 2H12.5L6 26.8Z" />
        <path d="M6 21v7.5" />
      </svg>
    );
  }
  if (kind === 'professional') {
    return (
      <svg {...shared}>
        <rect x="6" y="11" width="24" height="17" rx="3" />
        <path d="M13 11V8.5A2.5 2.5 0 0 1 15.5 6h5A2.5 2.5 0 0 1 23 8.5V11" />
        <path d="M6 18.5c7 2.5 17 2.5 24 0" />
        <path d="M16 18.5h4" stroke="var(--cb-red, #D51F35)" strokeWidth="2.2" />
      </svg>
    );
  }
  if (kind === 'dynamic') {
    return (
      <svg {...shared}>
        <path d="M7 22l5.5-4.5L7 13" />
        <path d="M14.5 22l5.5-4.5L14.5 13" stroke="var(--cb-red, #D51F35)" />
        <path d="M22 22l5.5-4.5L22 13" />
        <path d="M9 27h18" />
      </svg>
    );
  }
  if (kind === 'companion') {
    return (
      <svg {...shared}>
        <path d="M5.5 16.5l5.2-4.2a3.5 3.5 0 0 1 4.4.1l2.9 2.4 2.9-2.4a3.5 3.5 0 0 1 4.4-.1l5.2 4.2" />
        <path d="M8.5 20.5l5.2 4.6a2.5 2.5 0 0 0 3.4-.1l.9-.9.9.9a2.5 2.5 0 0 0 3.4.1l5.2-4.6" />
        <circle cx="18" cy="9" r="2.2" stroke="var(--cb-red, #D51F35)" />
      </svg>
    );
  }
  return (
    <svg {...shared}>
      <path d="M18 29V15" />
      <path d="M18 20c-5.5 0-9-3.5-9-9 5.5 0 9 3.5 9 9Z" />
      <path d="M18 16c4.5 0 8-3 8-8-4.5 0-8 3-8 8Z" stroke="var(--cb-red, #D51F35)" />
      <path d="M10 29h16" />
    </svg>
  );
}

type ArchBannerVariant = 'hero' | 'about' | 'reception' | 'hq-front' | 'edu-facade';

const ARCH_BANNER_CONFIG: Record<
  ArchBannerVariant,
  { stem: string; widths: readonly number[]; width: number; height: number }
> = {
  hero: { stem: '/WebMinhDuc/assets/minhduc-v6/hero-arch', widths: [640, 768, 1024, 1376, 1920], width: 1376, height: 768 },
  about: { stem: '/WebMinhDuc/assets/minhduc-v6/about-hero', widths: [640, 1024, 1376, 1920], width: 1376, height: 768 },
  reception: { stem: '/WebMinhDuc/assets/minhduc-v6/about-reception', widths: [640, 1024, 1376, 1915], width: 1376, height: 590 },
  'hq-front': { stem: '/WebMinhDuc/assets/minhduc-v6/hq-front-banner', widths: [640, 1024, 1376, 1920], width: 1376, height: 550 },
  'edu-facade': { stem: '/WebMinhDuc/assets/minhduc-v6/edu-facade-banner', widths: [640, 1024, 1376, 1920], width: 1376, height: 550 },
};

/** Decorative daylight architectural backdrop for inner-page Corporate Blue V6 mastheads. */
export function ArchBannerBackdrop({
  variant = 'about',
  scrim = 'left-fade',
  className,
}: {
  variant?: ArchBannerVariant;
  scrim?: 'left-fade' | 'clean';
  className?: string;
}) {
  const { stem, widths, width, height } = ARCH_BANNER_CONFIG[variant];
  const formatSrcSet = (ext: 'avif' | 'webp') => widths.map((w) => `${stem}-${w}.${ext} ${w}w`).join(', ');

  return (
    <div
      className={`cb-arch-backdrop${className ? ' ' + className : ''}`}
      data-arch-variant={variant}
      data-arch-scrim={scrim}
      aria-hidden="true"
    >
      <picture>
        <source type="image/avif" srcSet={formatSrcSet('avif')} sizes="100vw" />
        <source type="image/webp" srcSet={formatSrcSet('webp')} sizes="100vw" />
        <img
          src={`${stem}-1024.webp`}
          alt=""
          width={width}
          height={height}
          loading="eager"
          decoding="async"
          fetchPriority="low"
        />
      </picture>
      <div className="cb-arch-scrim" />
    </div>
  );
}

export type ServiceProcessStepItem = {
  step: string;
  title: string;
  description: string;
  outcome: string;
};

const stepIcons = [ClipboardList, MapPinned, Users, Filter, UserCheck, BarChart3] as const;

/** Deep Corporate Blue interactive 6-step process band matching PO service templates 01-03. */
export function ServiceProcessStepper({
  steps,
  eyebrow = 'QUY TRÌNH 6 BƯỚC',
  heading = 'Quy trình rõ ràng. Phối hợp xuyên suốt.',
  accent = 'Kiểm soát từng giai đoạn.',
  id = 'service-process',
}: {
  steps: readonly ServiceProcessStepItem[];
  eyebrow?: string;
  heading?: string;
  accent?: string;
  id?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = steps[selected] ?? steps[0];

  if (!steps.length || !active) return null;

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % steps.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + steps.length) % steps.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = steps.length - 1;
    else return;
    event.preventDefault();
    setSelected(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <section id={id} className="cb-process-band pub-on-dark" aria-labelledby={`${uid}-heading`}>
      <div className="cb-container">
        <div className="cb-process-head">
          <p className="cb-process-eyebrow">{eyebrow}</p>
          <h2 id={`${uid}-heading`}>
            {heading} <span>{accent}</span>
          </h2>
        </div>

        <div className="cb-process-tabs" role="tablist" aria-label={eyebrow}>
          {steps.map((item, index) => {
            const Icon = stepIcons[index % stepIcons.length];
            const isSelected = index === selected;
            return (
              <button
                key={item.step}
                ref={el => { tabRefs.current[index] = el; }}
                id={`${uid}-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${uid}-panel`}
                tabIndex={isSelected ? 0 : -1}
                className={`cb-process-tab${isSelected ? ' is-active' : ''}`}
                onClick={() => setSelected(index)}
                onKeyDown={event => onKeyDown(event, index)}
              >
                <span className="cb-process-icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.9} />
                </span>
                <span className="cb-process-step-num">{item.step}</span>
                <span className="cb-process-step-title">{item.title}</span>
              </button>
            );
          })}
        </div>

        <div
          id={`${uid}-panel`}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${selected}`}
          className="cb-process-panel"
        >
          <div className="cb-process-panel-copy">
            <span className="cb-process-panel-tag">{active.step}</span>
            <h3>{active.title}</h3>
            <p>{active.description}</p>
          </div>
          <div className="cb-process-panel-watermark" aria-hidden="true">
            {String(selected + 1).padStart(2, '0')}
          </div>
          <div className="cb-process-outcome">
            <strong>KẾT QUẢ ĐẦU RA</strong>
            <p>
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>{active.outcome}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const setupPillars = [
  {
    id: 'production',
    title: 'Sản xuất',
    description: 'Tư vấn tổ chức hoạt động sản xuất phù hợp quy mô doanh nghiệp, tối ưu nguồn lực và kiểm soát chất lượng.',
    icon: Cog,
  },
  {
    id: 'workflow',
    title: 'Quy trình',
    description: 'Xây dựng và chuẩn hóa quy trình làm việc nội bộ, luồng xử lý công việc và cơ chế phối hợp giữa các bộ phận.',
    icon: ClipboardList,
  },
  {
    id: 'marketing',
    title: 'Marketing',
    description: 'Xây dựng định hướng truyền thông và kinh doanh phù hợp mô hình doanh nghiệp từ chiến lược đến triển khai.',
    icon: Megaphone,
  },
  {
    id: 'finance',
    title: 'Tài chính',
    description: 'Chuẩn hóa quy trình kế toán, kiểm soát dòng tiền, chi phí và báo cáo tài chính minh bạch đúng quy định.',
    icon: Wallet,
  },
  {
    id: 'hr',
    title: 'Nhân sự',
    description: 'Hỗ trợ xây dựng cơ cấu tổ chức, mô tả công việc rõ ràng, phân quyền trách nhiệm và chính sách nhân sự.',
    icon: BriefcaseBusiness,
  },
] as const;

/** Original Corporate Blue 5-pillar Management Architecture diagram matching Canva Page 6 left-anchored stacked isometric discs + horizontal connectors. */
const SETUP_DISC_PALETTE = [
  {cy: 74, top: '#CBE5FC', rim: '#78B9F6', sideStart: '#5FA6ED', sideEnd: '#357ED4'},
  {cy: 152, top: '#8DC4FA', rim: '#4E9AE9', sideStart: '#2E7DD8', sideEnd: '#1B62BE'},
  {cy: 230, top: '#4A99EC', rim: '#2476D1', sideStart: '#1764C7', sideEnd: '#10499E'},
  {cy: 308, top: '#256FC9', rim: '#1652A4', sideStart: '#103E8D', sideEnd: '#0B2F70'},
  {cy: 386, top: '#144493', rim: '#0D2F6E', sideStart: '#09234F', sideEnd: '#061838'},
] as const;

export function BusinessSetupDiagram() {
  const uid = useId().replace(/:/g, '');

  return (
    <div className="cb-setup-diagram" role="region" aria-label="Hệ thống quản trị doanh nghiệp 5 trụ cột">
      <div className="cb-setup-hub-wrap" aria-hidden="true">
        <div className="cb-setup-hub">
          <svg className="cb-setup-hub-svg" viewBox="0 0 240 460" width="240" height="460" focusable="false">
            <defs>
              {SETUP_DISC_PALETTE.map((disc, index) => (
                <linearGradient key={disc.cy} id={`cb-disc-side-${uid}-${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={disc.sideStart} />
                  <stop offset="100%" stopColor={disc.sideEnd} />
                </linearGradient>
              ))}
            </defs>
            <ellipse cx="116" cy="416" rx="102" ry="26" fill="#09234F" opacity="0.1" />
            {[...SETUP_DISC_PALETTE].reverse().map((disc, revIndex) => {
              const index = SETUP_DISC_PALETTE.length - 1 - revIndex;
              const cx = 116;
              const rx = 92;
              const ry = 27;
              const depth = 20;
              return (
                <g key={disc.cy}>
                  <g className="cb-setup-connectors">
                    <line x1={cx + rx - 4} y1={disc.cy} x2={240} y2={disc.cy} stroke="#288AE2" strokeWidth="2" strokeDasharray="4 4" />
                  </g>
                  <path
                    d={`M${cx - rx},${disc.cy} A${rx},${ry} 0 0,0 ${cx + rx},${disc.cy} L${cx + rx},${disc.cy + depth} A${rx},${ry} 0 0,1 ${cx - rx},${disc.cy + depth} Z`}
                    fill={`url(#cb-disc-side-${uid}-${index})`}
                  />
                  <ellipse
                    cx={cx}
                    cy={disc.cy}
                    rx={rx}
                    ry={ry}
                    fill={disc.top}
                    stroke={disc.rim}
                    strokeWidth="1.5"
                  />
                  <ellipse
                    cx={cx}
                    cy={disc.cy - 2}
                    rx={rx - 18}
                    ry={ry - 7}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity={index === 0 ? 0.55 : 0.24}
                    strokeWidth="1"
                  />
                  <text
                    x={cx}
                    y={disc.cy + 5}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="800"
                    fill={index === 0 ? '#09234F' : '#FFFFFF'}
                  >
                    0{index + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <ul className="cb-setup-pillars">
        {setupPillars.map((pillar, index) => {
          const Icon = pillar.icon;
          return (
            <li
              key={pillar.id}
              className={`cb-setup-pillar-card cb-setup-pillar-card--step-${index}`}
            >
              <span className="cb-setup-pillar-icon" aria-hidden="true">
                <Icon size={22} strokeWidth={1.85} />
              </span>
              <div className="cb-setup-pillar-body">
                <span className="cb-setup-pillar-num" aria-hidden="true">0{index + 1}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
