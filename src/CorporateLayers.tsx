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

export function ZaloIcon({size = 18}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="15" rx="4" />
      <path d="M8.5 9.5h7l-7 5h7" />
    </svg>
  );
}

export function FacebookIcon({size = 18}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H8v3h2.3V21h3.2Z" />
    </svg>
  );
}

export function HeroCurveDivider() {
  const uid = useId().replace(/:/g, '');
  const strokeId = `cb-curve-grad-${uid}`;
  return (
    <div className="pub-hero-curve" aria-hidden="true">
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id={strokeId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D51F35" stopOpacity="0.96" />
            <stop offset="36%" stopColor="#D51F35" stopOpacity="0.96" />
            <stop offset="44%" stopColor="#1764C7" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#103E8D" stopOpacity="0.98" />
          </linearGradient>
        </defs>
        <path
          d="M0,18 Q720,116 1440,18 L1440,120 L0,120 Z"
          fill="var(--cb-canvas, #F6FAFE)"
        />
        <path
          d="M0,18 Q720,116 1440,18"
          fill="none"
          stroke={`url(#${strokeId})`}
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function BrandFlowWave({className = ''}: {className?: string}) {
  const uid = useId().replace(/:/g, '');
  const gradA = `cb-wave-a-${uid}`;
  const gradB = `cb-wave-b-${uid}`;
  const gradC = `cb-wave-c-${uid}`;
  const mergedClass = className ? `cb-brand-flow-wave ${className}` : 'cb-brand-flow-wave';

  return (
    <svg
      className={mergedClass}
      viewBox="0 0 1440 360"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradA} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0B2E6B" stopOpacity="0.10" />
          <stop offset="55%" stopColor="#1A58B8" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#288AE2" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={gradB} x1="0.15" y1="0" x2="0.95" y2="1">
          <stop offset="0%" stopColor="#06193B" stopOpacity="0.06" />
          <stop offset="50%" stopColor="#0E3B82" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#1E6AD1" stopOpacity="0.30" />
        </linearGradient>
        <linearGradient id={gradC} x1="0" y1="0.2" x2="1" y2="1">
          <stop offset="0%" stopColor="#051636" stopOpacity="0.24" />
          <stop offset="65%" stopColor="#09234F" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#103E8D" stopOpacity="0.48" />
        </linearGradient>
      </defs>
      <path d="M0,250 C260,210 520,165 820,192 C1080,215 1270,138 1440,104 L1440,360 L0,360 Z" fill={`url(#${gradA})`} />
      <path d="M0,286 C300,256 610,198 930,224 C1160,242 1320,188 1440,162 L1440,360 L0,360 Z" fill={`url(#${gradB})`} />
      <path d="M0,318 C340,296 700,256 1050,274 C1230,283 1360,246 1440,228 L1440,360 L0,360 Z" fill={`url(#${gradC})`} />
    </svg>
  );
}

export function IndustrialSkyline() {
  const uid = useId().replace(/:/g, '');
  const fadeId = `cb-sky-fade-${uid}`;
  return (
    <div className="pub-skyline" aria-hidden="true">
      <svg viewBox="0 0 1440 128" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id={fadeId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.26" />
            <stop offset="65%" stopColor="currentColor" stopOpacity="0.16" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.03" />
          </linearGradient>
        </defs>
        <g fill="currentColor" opacity="0.12">
          <path d="M0,128 L0,88 L64,88 L64,60 L120,48 L120,88 L190,88 L190,42 L240,42 L240,80 L340,80 L340,36 L410,36 L410,82 L510,82 L510,56 L584,42 L584,84 L690,84 L690,52 L750,52 L750,86 L860,86 L860,38 L924,38 L924,80 L1030,80 L1030,50 L1106,36 L1106,84 L1210,84 L1210,46 L1284,46 L1284,82 L1370,82 L1370,62 L1440,62 L1440,128 Z" />
        </g>
        <g fill={`url(#${fadeId})`}>
          <path d="M0,128 L0,102 L48,102 L48,82 L88,70 L128,82 L128,100 L172,100 L172,62 L216,62 L216,96 L284,96 L284,74 L334,60 L384,74 L384,96 L440,96 L440,56 L494,56 L494,94 L558,94 L558,76 L626,64 L680,76 L680,98 L754,98 L754,68 L814,68 L814,92 L876,92 L876,54 L936,54 L936,92 L1004,92 L1004,72 L1068,58 L1124,72 L1124,96 L1196,96 L1196,60 L1260,60 L1260,90 L1328,90 L1328,74 L1388,64 L1440,76 L1440,128 Z" />
        </g>
        <g fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.28">
          <path d="M196,62 L196,26 L224,26 M196,35 L216,26 M224,26 L224,42" />
          <path d="M1226,60 L1226,24 L1258,24 M1226,34 L1248,24 M1258,24 L1258,40" />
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
        <pattern id={dotId} x="0" y="0" width="8.5" height="8.5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.3" fill="currentColor" />
        </pattern>
        <mask id={maskId}>
          <rect width="800" height="380" fill="black" />
          <path
            fill="white"
            d="M72,92 C110,64 176,56 226,76 C248,88 232,126 206,144 C186,158 188,176 168,186 C140,180 108,158 72,92 Z
               M170,198 C206,198 242,228 248,262 C252,292 222,332 192,344 C170,336 168,290 162,248 C158,224 162,204 170,198 Z
               M318,74 C368,54 440,48 524,58 C606,68 688,82 720,118 C726,142 692,166 654,174 C638,182 630,206 606,210 C578,204 568,186 544,198 C518,214 486,204 468,186 C446,174 422,188 394,186 C356,184 328,158 318,124 C312,102 310,84 318,74 Z
               M372,190 C424,184 466,206 476,246 C480,282 444,328 412,334 C388,330 376,294 370,256 C364,228 364,200 372,190 Z
               M624,244 C664,236 704,254 712,286 C714,312 684,330 652,324 C628,314 614,274 624,244 Z"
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
        <path d="M5.5 15.5l4.5-4.2a3.2 3.2 0 0 1 4.1-.2l3.9 3.1" />
        <path d="M30.5 15.5l-4.5-4.2a3.2 3.2 0 0 0-4.1-.2l-4.8 3.8a2.2 2.2 0 0 0 .3 3.5c1.1.7 2.5.4 3.4-.5l1.6-1.4" />
        <path d="M7.5 19.8l5.6 5.4a2.4 2.4 0 0 0 3.3 0l.8-.8M13.5 22.8l3.5 3.4a2.2 2.2 0 0 0 3.1 0l4.6-4.4a2.2 2.2 0 0 0 0-3.1" />
        <path d="M18 9.2c-.8-1.3-2.7-1.4-3.5-.2-.7 1.1-.3 2.7 3.5 5 3.8-2.3 4.2-3.9 3.5-5-.8-1.2-2.7-1.1-3.5.2Z" stroke="var(--cb-red, #D51F35)" />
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
  fetchPriority = 'high',
  className,
}: {
  variant?: ArchBannerVariant;
  scrim?: 'left-fade' | 'clean';
  fetchPriority?: 'high' | 'low' | 'auto';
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
        {variant === 'hero' && (
          <>
            <source
              media="(max-width: 767px)"
              type="image/avif"
              srcSet={`${stem}-mobile-480.avif 480w, ${stem}-mobile-768.avif 768w`}
              sizes="100vw"
            />
            <source
              media="(max-width: 767px)"
              type="image/webp"
              srcSet={`${stem}-mobile-480.webp 480w, ${stem}-mobile-768.webp 768w`}
              sizes="100vw"
            />
          </>
        )}
        <source
          type="image/avif"
          srcSet={formatSrcSet('avif')}
          sizes={variant === 'hq-front' || variant === 'reception' ? '(max-width: 767px) 580px, 100vw' : '100vw'}
        />
        <source
          type="image/webp"
          srcSet={formatSrcSet('webp')}
          sizes={variant === 'hq-front' || variant === 'reception' ? '(max-width: 767px) 580px, 100vw' : '100vw'}
        />
        <img
          src={`${stem}-1024.webp`}
          alt=""
          width={width}
          height={height}
          loading="eager"
          decoding="async"
          fetchPriority={fetchPriority}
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
      <BrandFlowWave />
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
                    <line x1={cx + rx - 4} y1={disc.cy + 10} x2={240} y2={disc.cy + 10} stroke="#288AE2" strokeWidth="2" strokeDasharray="4 4" />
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
