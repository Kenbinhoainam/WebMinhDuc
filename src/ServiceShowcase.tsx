import {useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight, ArrowUpRight, Award, BriefcaseBusiness, ChevronLeft, ChevronRight, GraduationCap, Network, Pause, Play, Users} from 'lucide-react';
import {getCmsServerSnapshot, getCmsSnapshot, selectContentLocale, subscribeCms, type CmsSnapshot} from './cms-demo-store';
import {services, type Service} from './pages/info/data';
import {LocaleProvider, useLocale, useTranslation, type Locale} from './i18n';
import {RevealFrame} from './motion';
import {adjacentRailOffset, advanceHomeRail, slideRailTo, useHomeCarousel} from './useHomeCarousel';
import './service-showcase.css';

export type ServiceShowcaseVariant = 'default' | 'home';

const serviceMotionStyle = {'--service-slide-time': 'var(--motion-t2,180ms)'} as CSSProperties;
const homeServiceMotionStyle = {'--service-slide-time': 'var(--pub-rail-slide,450ms)'} as CSSProperties;

export function serviceSlideDuration(rail: HTMLElement) {
  const styles = window.getComputedStyle(rail);
  const homeSlide = rail.closest('.pub-solutions, [data-solution-variant="home"]')
    ? styles.getPropertyValue('--pub-rail-slide').trim()
    : '';
  const token = homeSlide || styles.getPropertyValue('--motion-t2').trim();
  const value = Number.parseFloat(token);
  return Number.isFinite(value) ? value * (token.endsWith('ms') ? 1 : 1000) : (homeSlide ? 450 : 180);
}

const HOME_SOLUTION_SIZES = '(min-width: 1200px) 860px, (min-width: 768px) 84vw, 135vw';
const HOME_SOLUTION_PORTRAIT_SIZES = '(max-width: 767px) calc((100vw - 51px) / 1.3), (max-width: 1023px) calc((100vw - 86px) / 2.3), (max-width: 1199px) calc((91vw - 30px) * 0.354), (max-width: 1318px) calc((91vw - 48px) / 3), 384px';
const homeSolutionImages: Record<
  string,
  {dir?: string; stem: string; widths: readonly number[]; sizes?: string; fallback?: string; width?: number; height?: number}
> = {
  'labor-supply': {
    dir: 'minhduc-v6',
    stem: 'svc-card-supply-portrait',
    widths: [480, 640, 1024, 1122],
    sizes: HOME_SOLUTION_PORTRAIT_SIZES,
    fallback: '/WebMinhDuc/assets/minhduc-v6/svc-card-supply-portrait-1024.webp',
    width: 1024,
    height: 1280,
  },
  'labor-leasing': {
    dir: 'minhduc-v6',
    stem: 'svc-card-leasing-portrait',
    widths: [480, 640, 1024, 1122],
    sizes: HOME_SOLUTION_PORTRAIT_SIZES,
    fallback: '/WebMinhDuc/assets/minhduc-v6/svc-card-leasing-portrait-1024.webp',
    width: 1024,
    height: 1280,
  },
  'recruitment': {
    dir: 'minhduc-v6',
    stem: 'svc-card-recruit-portrait',
    widths: [420, 640, 1024],
    sizes: HOME_SOLUTION_PORTRAIT_SIZES,
    fallback: '/WebMinhDuc/assets/minhduc-v6/svc-card-recruit-portrait-1024.webp',
    width: 1024,
    height: 1280,
  },
  'college-admissions': {
    dir: 'minhduc-v6',
    stem: 'svc-card-edu-portrait',
    widths: [480, 640, 1024, 1122],
    sizes: HOME_SOLUTION_PORTRAIT_SIZES,
    fallback: '/WebMinhDuc/assets/minhduc-v6/svc-card-edu-portrait-1024.webp',
    width: 1024,
    height: 1280,
  },
  'hr-consulting': {
    dir: 'minhduc-v6',
    stem: 'svc-card-hrconsult-portrait',
    widths: [480, 640, 1024, 1122],
    sizes: HOME_SOLUTION_PORTRAIT_SIZES,
    fallback: '/WebMinhDuc/assets/minhduc-v6/svc-card-hrconsult-portrait-1024.webp',
    width: 1024,
    height: 1280,
  },
};

function ServiceIcon({icon}: {icon: Service['card']['icon']}) {
  if (icon === 'sourcing') return <Users strokeWidth={1.75} aria-hidden="true"/>;
  if (icon === 'leasing') return <BriefcaseBusiness strokeWidth={1.75} aria-hidden="true"/>;
  if (icon === 'skills') return <Award strokeWidth={1.75} aria-hidden="true"/>;
  if (icon === 'admissions') return <GraduationCap strokeWidth={1.75} aria-hidden="true"/>;
  return <Network strokeWidth={1.75} aria-hidden="true"/>;
}

export function resolveCmsService(service: Service, cms: CmsSnapshot, locale: Locale): {service: Service; cmsEdited: boolean; lang?: string} {
  const block = cms.entities['service-' + service.slug]?.publishedVersion;
  if (block?.kind !== 'block' || block.publishedSeq === 0) return {service, cmsEdited: false};
  const localized = selectContentLocale(block, locale, 'published');
  const detail = localized.sections[0]?.paragraphs[0] ?? block.detail;
  return {
    cmsEdited: true,
    lang: localized.lang,
    service: {
      ...service,
      title: localized.title,
      short: localized.excerpt,
      card: {...service.card, detail},
    },
  };
}

function ServiceCard({
  service,
  cmsEdited = false,
  lang,
  variant = 'default',
}: {
  service: Service;
  cmsEdited?: boolean;
  lang?: string;
  variant?: ServiceShowcaseVariant;
  index?: number;
}) {
  const [pictureFallback, setPictureFallback] = useState(false);
  const {icon, photo} = service.card;
  const isHome = variant === 'home';
  const homeMedia = isHome ? homeSolutionImages[service.slug] : undefined;
  const mediaDir = homeMedia?.dir ?? 'minhduc-pub';
  const homeSizes = homeMedia?.sizes ?? HOME_SOLUTION_SIZES;
  const fallbackSrc = homeMedia?.fallback ?? photo?.src ?? service.image;
  const imgWidth = homeMedia?.width ?? photo?.width;
  const imgHeight = homeMedia?.height ?? photo?.height;

  const copy = <div className="service-card-copy" lang={cmsEdited ? lang : undefined}>
    <h3 className="service-card-title">{service.title}</h3>
    <p className="service-card-summary">{service.short}</p>
    <p className={isHome ? 'service-card-detail motion-sr-only' : 'service-card-detail'}>{service.card.detail}</p>
  </div>;

  const photoNode = <img
    className="service-card-photo"
    src={fallbackSrc}
    width={imgWidth}
    height={imgHeight}
    sizes={isHome ? homeSizes : '(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) 44vw, (max-width: 1500px) 30vw, 430px'}
    alt=""
    loading="eager"
    decoding="async"
    fetchPriority={isHome ? 'low' : undefined}
    draggable={false}
    onLoad={event => { event.currentTarget.hidden = false; }}
    onError={event => {
      if (homeMedia && !pictureFallback) {
        setPictureFallback(true);
        return;
      }
      event.currentTarget.hidden = true;
    }}
  />;

  if (isHome) {
    return <article className="service-gallery-card pub-solution-card" data-service-slug={service.slug}>
      <Link to={'/services/' + service.slug} draggable={false}>
        <picture className="service-card-media pub-solution-media" aria-hidden="true">
          {homeMedia && !pictureFallback && <>
            <source
              type="image/avif"
              srcSet={homeMedia.widths.map(w => `/WebMinhDuc/assets/${mediaDir}/${homeMedia.stem}-${w}.avif ${w}w`).join(', ')}
              sizes={homeSizes}
            />
            <source
              type="image/webp"
              srcSet={homeMedia.widths.map(w => `/WebMinhDuc/assets/${mediaDir}/${homeMedia.stem}-${w}.webp ${w}w`).join(', ')}
              sizes={homeSizes}
            />
          </>}
          {photoNode}
        </picture>
        <div className="pub-solution-wrap">
          <span className={'service-card-icon service-card-icon--' + icon} aria-hidden="true">
            <ServiceIcon icon={icon}/>
          </span>
          {cmsEdited ? <LocaleProvider value="vi">{copy}</LocaleProvider> : copy}
          <span className="service-card-cta">Khám phá giải pháp <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true"/></span>
        </div>
        <span className="pub-solution-frame" aria-hidden="true">
          <span className="pub-solution-hairline"/>
        </span>
      </Link>
    </article>;
  }

  return <article className="service-gallery-card">
    <Link to={'/services/' + service.slug} draggable={false}>
      <span className="service-card-media" aria-hidden="true">
        {photoNode}
      </span>
      <span className={'service-card-icon service-card-icon--' + icon} aria-hidden="true">
        <ServiceIcon icon={icon}/>
      </span>
      {cmsEdited ? <LocaleProvider value="vi">{copy}</LocaleProvider> : copy}
      <span className="service-card-cta">Khám phá giải pháp <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true"/></span>
    </Link>
  </article>;
}

export function ServiceDirectory({variant = 'default'}: {variant?: ServiceShowcaseVariant} = {}) {
  const locale = useLocale();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const isHome = variant === 'home';
  return <nav
    className={isHome ? 'service-card-grid pub-solutions' : 'service-card-grid'}
    data-solution-variant={isHome ? 'home' : undefined}
    style={isHome ? homeServiceMotionStyle : serviceMotionStyle}
    aria-label="Danh sách giải pháp"
  >
    {services.map((item, index) => {
      const resolved = resolveCmsService(item, cms, locale);
      return <ServiceCard key={item.slug} service={resolved.service} cmsEdited={resolved.cmsEdited} lang={resolved.lang} variant={variant} index={index}/>;
    })}
  </nav>;
}

type Grab = {pointer: number; startX: number; startY: number; startScroll: number; dragging: boolean};

export function ServiceCards({exclude, variant = 'default'}: {exclude?: string; variant?: ServiceShowcaseVariant} = {}) {
  const locale = useLocale();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const t = useTranslation();
  const id = useId();
  const rail = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const grab = useRef<Grab | null>(null);
  const suppressClick = useRef(false);
  const [paused,setPaused] = useState(false);
  const cancelSlide = useRef<(() => void) | undefined>(undefined);
  const isHome = variant === 'home';
  const intervalMs = isHome ? 3000 : 4500;
  function interruptSlide() {
    cancelSlide.current?.();
    cancelSlide.current = undefined;
  }

  function move(backwards: boolean) {
    const track = rail.current;
    if (!track || track.scrollWidth <= track.clientWidth + 1) return;
    interruptSlide();
    const max = track.scrollWidth - track.clientWidth;
    const wrap = backwards ? track.scrollLeft <= 2 : track.scrollLeft >= max - 2;
    const target = wrap ? (backwards ? max : 0) : adjacentRailOffset(track,backwards);
    if (wrap || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      track.scrollTo({left:target, behavior:'instant'});
    } else {
      cancelSlide.current = slideRailTo(track,target,serviceSlideDuration(track));
    }
  }

  useHomeCarousel(frame, () => {
    interruptSlide();
    cancelSlide.current = advanceHomeRail(rail.current,rail.current ? serviceSlideDuration(rail.current) : (isHome ? 450 : 180));
    return cancelSlide.current;
  }, '.service-gallery', {intervalMs, paused});
  useEffect(()=>{
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hidden = () => {if (document.hidden) interruptSlide();};
    preference.addEventListener('change',interruptSlide);
    document.addEventListener('visibilitychange',hidden);
    window.addEventListener('resize',interruptSlide);
    return ()=>{
      preference.removeEventListener('change',interruptSlide);
      document.removeEventListener('visibilitychange',hidden);
      window.removeEventListener('resize',interruptSlide);
      interruptSlide();
    };
  },[exclude]);

  function startGrab(event: PointerEvent<HTMLDivElement>) {
    if (event.isPrimary === false) return;
    interruptSlide();
    suppressClick.current = false;
    if (event.pointerType === 'touch' || event.pointerType === 'pen') {
      setPaused(true);
      return; // Native touch scrolling preserves vertical page movement and tap-to-open.
    }
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    grab.current = {
      pointer:event.pointerId, startX:event.clientX, startY:event.clientY,
      startScroll:event.currentTarget.scrollLeft, dragging:false,
    };
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const gesture = grab.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const rail = event.currentTarget;
    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    if (!gesture.dragging) {
      if (Math.max(Math.abs(dx),Math.abs(dy)) < 7) return;
      if (Math.abs(dx) <= Math.abs(dy)) {
        grab.current = null;
        return;
      }
      gesture.dragging = true;
      suppressClick.current = true;
      rail.dataset.dragging = 'true';
      rail.setPointerCapture?.(event.pointerId);
    }
    event.preventDefault();
    rail.scrollLeft = gesture.startScroll - dx;
  }

  function endGrab(event: PointerEvent<HTMLDivElement>) {
    const gesture = grab.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    grab.current = null;
    delete event.currentTarget.dataset.dragging;
    if (event.currentTarget.hasPointerCapture?.(gesture.pointer)) {
      event.currentTarget.releasePointerCapture(gesture.pointer);
    }
  }

  const trackNode = <div className="service-gallery-track" id={id} ref={rail} data-auto-rail tabIndex={0} role="region" aria-label="Danh sách giải pháp"
    onPointerEnter={event=>{if (event.pointerType !== 'touch') interruptSlide();}}
    onWheel={interruptSlide} onKeyDownCapture={interruptSlide} onFocusCapture={interruptSlide}
    onPointerDown={startGrab} onPointerMove={drag} onPointerUp={endGrab}
    onPointerCancel={event=>{suppressClick.current=true;endGrab(event);}} onLostPointerCapture={endGrab}
    onPointerLeave={event=>{if (!grab.current?.dragging) endGrab(event);}}
    onClickCapture={event=>{
      // Keyboard and assistive activation have no mouse click count.
      if (suppressClick.current && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
        suppressClick.current = false;
      }
    }}>
    {services.filter(service => service.slug !== exclude).map((item, index) => {
      const resolved = resolveCmsService(item, cms, locale);
      return <ServiceCard key={item.slug} service={resolved.service} cmsEdited={resolved.cmsEdited} lang={resolved.lang} variant={variant} index={index}/>;
    })}
  </div>;

  const controlsNode = <div className="service-gallery-controls">
    <button type="button" aria-label="Dịch vụ trước" aria-controls={id} onClick={()=>move(true)}><ChevronLeft strokeWidth={1.75} aria-hidden="true"/></button>
    <button type="button" aria-label="Dịch vụ tiếp theo" aria-controls={id} onClick={()=>move(false)}><ChevronRight strokeWidth={1.75} aria-hidden="true"/></button>
  </div>;

  const rotationButton = <button className="service-gallery-rotation" type="button" aria-controls={id}
    aria-pressed={paused}
    aria-label={paused
      ? t({vi:'Phát chuyển động',en:'Play rotation',zh:'播放轮播',ko:'자동 이동 재생',ja:'自動スライドを再生'})
      : t({vi:'Tạm dừng chuyển động',en:'Pause rotation',zh:'暂停轮播',ko:'자동 이동 일시 정지',ja:'自動スライドを一時停止'})}
    onClick={()=>{interruptSlide();setPaused(value=>!value);}}>
    {paused?<Play size={17} strokeWidth={1.75} aria-hidden="true"/>:<Pause size={17} strokeWidth={1.75} aria-hidden="true"/>}
  </button>;

  if (isHome) {
    return <div
      ref={frame}
      className="service-gallery pub-solutions-gallery"
      data-solution-variant="home"
      style={homeServiceMotionStyle}
      data-user-paused={paused}
    >
      <div className="pub-solutions-toolbar-row">
        {controlsNode}
        {rotationButton}
      </div>
      <div className="pub-solutions-stage">
        <RevealFrame effect="zoom" delayMs={300} className="pub-solutions-rail-reveal">
          {trackNode}
        </RevealFrame>
      </div>
    </div>;
  }

  return <div ref={frame} className="service-gallery" style={serviceMotionStyle} data-user-paused={paused}>
    {trackNode}
    <div className="service-gallery-toolbar">
      {rotationButton}
      {controlsNode}
    </div>
  </div>;
}
