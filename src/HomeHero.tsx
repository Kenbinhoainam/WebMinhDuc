import {useCallback, useEffect, useRef, useState} from 'react';
import {Pause, Play, RotateCcw, Volume2, VolumeX} from 'lucide-react';
import {ButtonLink} from './shared';
import {useTranslation} from './i18n';
import heroAssets from './hero-assets.json';
import './hero-media.css';

type Connection = {saveData?: boolean; effectiveType?: string; addEventListener?: (type: string, listener: () => void) => void; removeEventListener?: (type: string, listener: () => void) => void};
type Stage = 'poster' | 'playing' | 'paused' | 'fallback' | 'ended';
type NavigatorWithConnection = Navigator & {connection?: Connection};

const CONSTRAINED_NETWORKS = new Set(['slow-2g', '2g', '3g']);

function getConnection(): Connection | undefined {
  return (navigator as NavigatorWithConnection).connection;
}

function hasReducedDataPreference(): boolean {
  if (typeof window.matchMedia !== 'function') return false;
  const query = window.matchMedia('(prefers-reduced-data: reduce)');
  return query.media === '(prefers-reduced-data: reduce)' && query.matches;
}

function isConstrainedConnection(connection = getConnection()): boolean {
  return Boolean(
    connection?.saveData ||
    CONSTRAINED_NETWORKS.has(connection?.effectiveType || '') ||
    hasReducedDataPreference()
  );
}

function canAutoplayVideo(motion: MediaQueryList, connection = getConnection()): boolean {
  return !motion.matches && !isConstrainedConnection(connection);
}

function selectVideoSource(el: HTMLVideoElement): string {
  // MP4 is the smaller measured encode. WebM is a codec fallback, never a second parallel download.
  if (el.canPlayType('video/mp4') === '' && el.canPlayType('video/webm') !== '') {
    return heroAssets.webm;
  }
  const useMobileRung = window.innerWidth < 768 || isConstrainedConnection();
  if (useMobileRung) {
    return heroAssets.mp4Sources?.['480'] ?? heroAssets.video;
  }
  return heroAssets.mp4Sources?.['576'] ?? heroAssets.video;
}

function attachVideoSource(el: HTMLVideoElement): void {
  if (!el.getAttribute('src')) {
    el.src = selectVideoSource(el);
    el.preload = 'auto';
  }
}

export default function HomeHero() {
  const t = useTranslation();
  const player = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null);
  const mounted = useRef(false), visible = useRef(false), manual = useRef(false), pausedByUser = useRef(false);
  const deferredCard = useRef<'paused' | 'ended' | null>(null), observerAvailable = useRef(false);
  const measureVisible = useCallback(() => {
    const box = player.current?.getBoundingClientRect();
    return Boolean(box && box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth);
  }, []);
  const finished = useRef(false), failed = useRef(false), attempt = useRef(0), fallbackTried = useRef(false);
  const pendingSeek = useRef<number | null>(null);
  const [stage, updateStage] = useState<Stage>('poster');
  const [playing, setPlaying] = useState(false), [frameReady, setFrameReady] = useState(false), [muted, setMuted] = useState(true);
  const [decorativeImages, setDecorativeImages] = useState(false);
  const startPlayback = useRef<() => void>(() => {});
  const jobLabel = t({vi:'Tìm việc',en:'Find a job',zh:'找工作',ko:'일자리 찾기',ja:'仕事を探す'});
  const contactLabel = t({vi:'Gửi nhu cầu nhân lực',en:'Request workforce support',zh:'提交用工需求',ko:'인력 지원 요청',ja:'人材の相談を送る'});
  const shortcutFocus = useRef<string | null>(null);
  const setStage = useCallback((next: Stage) => {
    if (next === 'ended' || next === 'fallback' || next === 'paused') {
      const active = document.activeElement;
      shortcutFocus.current = active?.closest<HTMLAnchorElement>('.hero-entry-bar a')?.href ?? null;
    }
    updateStage(next);
  }, []);
  const pauseForChoices = useCallback((origin: 'control' | 'scroll') => {
    const el = video.current;
    if (!el || pausedByUser.current || finished.current || failed.current) return;
    pausedByUser.current = true;
    attempt.current++;
    el.pause();
    setPlaying(false);
    if (origin === 'control' || measureVisible()) setStage('paused');
    else deferredCard.current = 'paused';
  }, [measureVisible, setStage]);
  const playLabel = t({vi:'Phát video giới thiệu',en:'Play company film',zh:'播放企业介绍视频',ko:'회사 소개 영상 재생',ja:'会社紹介動画を再生'});
  const pauseLabel = t({vi:'Tạm dừng video',en:'Pause video',zh:'暂停视频',ko:'영상 일시 정지',ja:'動画を一時停止'});
  const resumeLabel = t({vi:'Tiếp tục video',en:'Resume video',zh:'继续播放视频',ko:'영상 계속 재생',ja:'動画を再開'});
  const replayLabel = t({vi:'Xem lại video',en:'Watch again',zh:'重新播放',ko:'다시 보기',ja:'もう一度見る'});

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    mounted.current = true;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = getConnection();
    const reducedData = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-data: reduce)') : null;
    const trackReducedData = Boolean(reducedData && reducedData !== motion && reducedData.media === '(prefers-reduced-data: reduce)');
    const allowed = () => canAutoplayVideo(motion, connection);
    setDecorativeImages(!isConstrainedConnection(connection));
    let loadReady = document.readyState === 'complete';
    let idleReady = false;
    let idleHandle: number | null = null;
    let timeoutHandle: number | null = null;
    const clearDeferredTimers = () => {
      if (idleHandle !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
        idleHandle = null;
      }
      if (timeoutHandle !== null) {
        window.clearTimeout(timeoutHandle);
        timeoutHandle = null;
      }
    };
    const play = () => {
      if (!mounted.current || finished.current || pausedByUser.current || document.hidden || document.visibilityState === 'hidden') return;
      attachVideoSource(el);
      const id = ++attempt.current;
      void el.play().catch(() => {
        if (mounted.current && id === attempt.current && !finished.current) {
          failed.current = true; setPlaying(false); setFrameReady(false); setStage('fallback');
        }
      });
    };
    startPlayback.current = play;
    const update = () => {
      if (!mounted.current) return;
      if (!observerAvailable.current) visible.current = measureVisible();
      // Opening the taller mobile card offscreen would shift the section being read.
      if (deferredCard.current && visible.current && !document.hidden) {
        setStage(deferredCard.current);
        deferredCard.current = null;
      }
      if (finished.current) return;
      if (document.hidden || document.visibilityState === 'hidden' || !visible.current || (!manual.current && !allowed())) {
        attempt.current++; el.pause();
        if (!manual.current && !allowed()) setStage('fallback');
        return;
      }
      if (!manual.current && (!loadReady || !idleReady)) return;
      if ((observerAvailable.current || manual.current) && !pausedByUser.current && !failed.current && el.paused) play();
    };
    const scheduleIdle = () => {
      if (!mounted.current || idleReady || idleHandle !== null || timeoutHandle !== null) return;
      const onIdle = () => {
        idleHandle = null;
        timeoutHandle = null;
        if (!mounted.current) return;
        idleReady = true;
        update();
      };
      if (typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(onIdle, {timeout: 1500});
      } else {
        timeoutHandle = window.setTimeout(onIdle, 150);
      }
    };
    const onWindowLoad = () => {
      loadReady = true;
      scheduleIdle();
    };
    if (loadReady) scheduleIdle();
    else window.addEventListener('load', onWindowLoad, {once: true});
    let observer: IntersectionObserver | null = null, observing = false;
    try {
      if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(entries => {
          if (!mounted.current || !observing) return;
          visible.current = entries[0]?.isIntersecting ?? false;
          update();
        }, {threshold: .1});
        if (player.current) {observer.observe(player.current); observing = true; observerAvailable.current = true;}
      } else setStage('fallback');
    } catch {observer?.disconnect(); observer = null; observerAvailable.current = false; visible.current = false; setStage('fallback');}
    const preferenceChange = () => {
      setDecorativeImages(!isConstrainedConnection(connection));
      if (!allowed()) {manual.current = false; pausedByUser.current = true;}
      update();
    };
    document.addEventListener('visibilitychange', update);
    // Observe intentional downward scrolling (>= 80px) so 1px micro-scrolls do not interrupt playback.
    let lastScrollY = Math.max(0, window.scrollY);
    const SCROLL_PAUSE_THRESHOLD = 80;
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const movingDown = y > lastScrollY;
      lastScrollY = y;
      if (movingDown && y >= SCROLL_PAUSE_THRESHOLD && !document.hidden && (el.hasAttribute('src') || (observerAvailable.current && allowed()))) {
        pauseForChoices('scroll');
      }
      if (!observerAvailable.current) update();
    };
    const geometryUpdate = () => {if (!observerAvailable.current) update();};
    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('resize', geometryUpdate);
    motion.addEventListener('change', preferenceChange);
    if (trackReducedData) reducedData?.addEventListener('change', preferenceChange);
    connection?.addEventListener?.('change', preferenceChange);
    update();
    return () => {
      mounted.current = false; observing = false; observerAvailable.current = false; attempt.current++;
      clearDeferredTimers();
      window.removeEventListener('load', onWindowLoad);
      observer?.disconnect(); el.pause(); startPlayback.current = () => {};
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', geometryUpdate);
      motion.removeEventListener('change', preferenceChange);
      if (trackReducedData) reducedData?.removeEventListener('change', preferenceChange);
      connection?.removeEventListener?.('change', preferenceChange);
    };
  }, [measureVisible, pauseForChoices, setStage]);

  const togglePlayback = () => {
    const el = video.current;
    if (!el) return;
    if (!el.paused && !failed.current && !finished.current) {
      pauseForChoices('control');
    } else {
      if (finished.current) {el.currentTime = 0; finished.current = false; setFrameReady(false);}
      deferredCard.current = null;
      manual.current = true; pausedByUser.current = false; failed.current = false;
      startPlayback.current();
    }
  };
  const seekChapter = (seconds: number) => {
    const el = video.current;
    if (!el) return;
    attachVideoSource(el);
    finished.current = false;
    deferredCard.current = null;
    manual.current = true; pausedByUser.current = false; failed.current = false;
    if (el.readyState >= 1) {
      pendingSeek.current = null;
      try { el.currentTime = seconds; } catch { pendingSeek.current = seconds; }
    } else {
      pendingSeek.current = seconds;
    }
    startPlayback.current();
  };
  const chapters = [
    {time: 0, stamp: '00:00', label: t({vi:'Giới thiệu',en:'Overview',zh:'企业概览',ko:'회사 소개',ja:'会社概要'})},
    {time: 21, stamp: '00:21', label: t({vi:'Lãnh đạo',en:'Leadership',zh:'管理团队',ko:'경영진',ja:'経営陣'})},
    {time: 57, stamp: '00:57', label: t({vi:'Hệ sinh thái',en:'Ecosystem',zh:'服务生态',ko:'서비스 생태계',ja:'事業領域'})},
    {time: 69, stamp: '01:09', label: t({vi:'Đối tác FDI',en:'FDI Partners',zh:'外资伙伴',ko:'FDI 파트너',ja:'FDIパートナー'})},
  ];
  const onError = () => {
    if (finished.current || !mounted.current) return;
    attempt.current++; setPlaying(false); setFrameReady(false);
    const el = video.current;
    if (el && !fallbackTried.current && el.canPlayType('video/webm') !== '' && !el.src.endsWith('.webm')) {
      fallbackTried.current = true; el.src = heroAssets.webm;
      if (visible.current && !document.hidden && !pausedByUser.current) startPlayback.current();
      else {failed.current = true; setStage('fallback');}
    } else {failed.current = true; setStage('fallback');}
  };
  const ending = stage === 'ended';
  const showBrand = ending || stage === 'paused' || stage === 'fallback';
  const playbackLabel = ending ? replayLabel : stage === 'paused' ? resumeLabel : playing ? pauseLabel : playLabel;
  useEffect(() => {
    const href = shortcutFocus.current;
    if (!showBrand || !href) return;
    const matchingLink = [...(player.current?.querySelectorAll<HTMLAnchorElement>('.hero-actions a') ?? [])]
      .find(link => link.href === href);
    matchingLink?.focus({preventScroll:true});
    shortcutFocus.current = null;
  }, [showBrand]);
  const avifPoster = heroAssets.posterSources?.avif;
  const webpPoster = heroAssets.posterSources?.webp;
  return <section className="home-hero section-home-banner" data-stage={stage} data-show-brand={showBrand} data-decorative-images={decorativeImages} aria-label={t({vi:'Minh Đức Vina — Giới thiệu doanh nghiệp',en:'Minh Đức Vina — Company introduction',zh:'Minh Đức Vina — 企业介绍',ko:'Minh Đức Vina — 회사 소개',ja:'Minh Đức Vina — 会社紹介'})}>
    <div ref={player} className="hero-stage" onClick={event => {
      // The surface is a pointer shortcut for the native playback button.
      if (event.target instanceof Element && !event.target.closest('a,button')) togglePlayback();
    }}>
      <div className="hero-media" aria-hidden="true">
        <picture>
          {avifPoster && <source type="image/avif" srcSet={`${avifPoster['640']} 640w, ${avifPoster['1024']} 1024w`} sizes="100vw"/>}
          {webpPoster && <source type="image/webp" srcSet={`${webpPoster['640']} 640w, ${webpPoster['1024']} 1024w`} sizes="100vw"/>}
          <img className="hero-poster" src={heroAssets.poster} width="1024" height="576" alt="" fetchPriority="high" decoding="async"/>
        </picture>
        <video ref={video} className={frameReady ? 'is-ready' : undefined} muted={muted} playsInline preload="none"
          onLoadedMetadata={() => {
            if (pendingSeek.current !== null && video.current) {
              try { video.current.currentTime = pendingSeek.current; } catch { /* ignore seek clamp */ }
              pendingSeek.current = null;
            }
          }}
          onPlaying={() => {if (!finished.current && !pausedByUser.current && !video.current?.paused) {failed.current = false; setStage('playing'); setPlaying(true); setFrameReady(true);}}}
          onPause={() => {if (video.current?.paused) setPlaying(false);}}
          onEnded={() => {
            if (pausedByUser.current && !video.current?.ended) return;
            finished.current = true; attempt.current++; setPlaying(false);
            if (!document.hidden && (observerAvailable.current ? visible.current : measureVisible())) {deferredCard.current = null; setStage('ended');}
            else deferredCard.current = 'ended';
          }}
          onError={onError}/>
      </div>
      <div className="hero-player-tools">
        <button type="button" className={`video-control${!playing ? ' is-idle' : ''}`} onClick={togglePlayback} aria-label={playbackLabel}>
          {ending ? <RotateCcw size={17}/> : playing ? <Pause size={17}/> : <Play size={17}/>}<span>{playbackLabel}</span>
        </button>
        <button type="button" className="video-sound" aria-pressed={!muted} aria-label={muted ? t({vi:'Bật âm thanh',en:'Enable sound',zh:'开启声音',ko:'소리 켜기',ja:'音声をオン'}) : t({vi:'Tắt âm thanh',en:'Mute sound',zh:'关闭声音',ko:'소리 끄기',ja:'音声をオフ'})} onClick={() => setMuted(value => !value)}>{muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}</button>
      </div>
      <div className={`hero-brand-finish${showBrand ? ' is-visible' : ''}`}>
       <div className="hero-end-card">
        <img className="hero-finish-logo" src="/WebMinhDuc/assets/minh-duc-logo-transparent.webp" width="384" height="274" alt="Minh Đức Vina" loading="lazy"/>
        <p className="hero-finish-slogan">{t({vi:'Kết nối việc làm - kiến tạo tương lai',en:'Connecting Careers, Building Futures',zh:'连接就业，共创未来',ko:'일자리를 잇고 미래를 열다',ja:'仕事をつなぎ、未来を築く'})}</p>
        <p className="hero-finish-message">{t({vi:'Nhân lực là tài sản · Đồng hành cùng nhà máy và doanh nghiệp FDI miền Bắc.',en:'People are our greatest asset · Supporting factories and FDI businesses in Northern Vietnam.',zh:'人才是宝贵的资产 · 携手越南北部工厂与外资企业。',ko:'인재는 소중한 자산 · 베트남 북부 공장 및 외국인 투자 기업과 함께합니다.',ja:'人材はかけがえのない財産 · ベトナム北部の工場・外資系企業とともに。'})}</p>
        <div className="hero-actions">
          <ButtonLink to="/#business-contact">{contactLabel}</ButtonLink>
          <ButtonLink to="/jobs" secondary>{jobLabel}</ButtonLink>
        </div>
       </div>
      </div>
      <noscript><style>{'.home-hero[data-show-brand="false"] .hero-stage{grid-area:1/1/-1/-1;grid-template-rows:auto;aspect-ratio:auto!important;min-height:var(--hero-room)}.home-hero .hero-brand-finish{display:grid;position:relative;opacity:1;visibility:visible;pointer-events:auto;background:#f2f7fc}.home-hero .hero-brand-finish::before{opacity:1}@media not (prefers-reduced-data:reduce){.home-hero .hero-brand-finish::before{background-image:url(/WebMinhDuc/assets/minhduc-v16/flagship-atrium-960.webp)}}.home-hero .hero-introduction{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.home-hero .hero-media,.home-hero .hero-introduction::before,.hero-player-tools,.hero-entry-bar,.hero-chapters{display:none!important}'}</style></noscript>
    </div>
    <div className="hero-introduction">
      <div className="hero-intro-copy">
        <h1>{t({vi:'Giải pháp nhân lực cho nhà máy và doanh nghiệp FDI miền Bắc',en:'Workforce solutions for factories and FDI businesses in Northern Vietnam',zh:'越南北部工厂与外资企业的人力资源解决方案',ko:'베트남 북부 공장 및 외국인 투자 기업을 위한 인력 솔루션',ja:'ベトナム北部の工場・外資系企業向け人材ソリューション'})}</h1>
        {!showBrand && <div className="hero-chapters" role="group" aria-label={t({vi:'Nội dung phim giới thiệu',en:'Film chapters',zh:'影片章节',ko:'영상 목차',ja:'動画チャプター'})}>
          {chapters.map(chapter => <button key={chapter.stamp} type="button" className="hero-chapter-pill" onClick={() => seekChapter(chapter.time)}>
            <span>{chapter.stamp}</span> {chapter.label}
          </button>)}
        </div>}
      </div>
      {!showBrand && <div className="hero-entry-bar">
        <ButtonLink to="/#business-contact">{contactLabel}</ButtonLink>
        <ButtonLink to="/jobs" secondary>{jobLabel}</ButtonLink>
      </div>}
    </div>
  </section>;
}
