import {
  useCallback, useEffect, useRef, useState, useSyncExternalStore,
  type KeyboardEvent, type MouseEvent, type PointerEvent, type SyntheticEvent,
} from 'react';
import {flushSync} from 'react-dom';
import {Link} from 'react-router-dom';
import {ArrowRight, ArrowUpRight, Film, Play, RotateCcw, X} from 'lucide-react';
import {IndustrialSkyline} from './CorporateLayers';
import {getCmsServerSnapshot, getCmsSnapshot, selectContentLocale, subscribeCms} from './cms-demo-store';
import {AnimatedNumber, AnimatedNumberGroup, RevealFrame} from './motion';
import {LocaleProvider, useLocale, useTranslation, type Translation} from './i18n';
import {translate} from './i18n-runtime/catalog';
import {videoLibrary, type LibraryVideo} from './video-library';
import './home-about.css';
import './home-video-gallery.css';

type StatPhoto = 'meeting-10s' | 'field-team' | 'about-team' | 'team-yearend';

export type HomeStat = {
  id: string;
  value: number;
  suffix?: string;
  pad?: number;
  label: string | Translation;
  to: string;
  claimStatus: 'po_confirmed';
  image: StatPhoto;
  mediaClass?: string;
};

// Corporate statistics confirmed by PO (#62#issuecomment-7433944772).
export const homeStats: readonly HomeStat[] = [
  {id: 'experience', value: 10, suffix: '+', label: 'Năm kinh nghiệm', to: '/about-us', claimStatus: 'po_confirmed', image: 'meeting-10s'},
  {id: 'clients', value: 500, suffix: '+', label: 'Doanh nghiệp đồng hành', to: '/partners', claimStatus: 'po_confirmed', image: 'field-team'},
  {
    id: 'branches',
    value: 3,
    pad: 2,
    label: {vi: 'Chi nhánh', en: 'Branches', zh: '分支机构', ko: '지사', ja: '拠点'},
    to: '/contact',
    claimStatus: 'po_confirmed',
    image: 'about-team',
  },
  {id: 'partners', value: 10000, suffix: '+', label: 'Đối tác & Khách hàng', to: '/partners', claimStatus: 'po_confirmed', image: 'team-yearend'},
];

const DEFAULT_HEADING = 'MỘT DOANH NGHIỆP LÀM THẬT, HIỂU BÀI TOÁN CỦA DOANH NGHIỆP';
const DEFAULT_LEAD = 'Minh Đức Vina hoạt động trong lĩnh vực cung ứng nhân lực, tư vấn và giới thiệu việc làm, đồng hành cùng các nhà máy và doanh nghiệp FDI tại miền Bắc.';
const DEFAULT_DETAIL = 'Với triết lý "Nhân lực là tài sản", chúng tôi luôn nghiên cứu, trách nhiệm cùng doanh nghiệp để đề xuất phương án phù hợp.';

const chapters = [
  {time: 0, stamp: '00:00', label: 'Giới thiệu'},
  {time: 21, stamp: '00:21', label: 'Lãnh đạo'},
  {time: 57, stamp: '00:57', label: 'Hệ sinh thái'},
  {time: 69, stamp: '01:09', label: 'Đối tác FDI'},
] as const;

const kinds: Record<LibraryVideo['kind'], string> = {
  full: 'Phim đầy đủ',
  excerpt: 'Trích đoạn',
  photo: 'Câu chuyện qua ảnh',
};

function durationLabel(seconds: number) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function IntroPosterPicture() {
  const base = '/WebMinhDuc/assets/minhduc-pub/hero-poster';
  const sizes = '(max-width: 767px) calc(100vw - 40px), (max-width: 1199px) 52vw, 660px';
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={`${base}-640.avif 640w, ${base}-768.avif 768w, ${base}-1024.avif 1024w`}
        sizes={sizes}
      />
      <source
        type="image/webp"
        srcSet={`${base}-640.webp 640w, ${base}-768.webp 768w, ${base}-1024.webp 1024w`}
        sizes={sizes}
      />
      <img
        src={`${base}-1024.webp`}
        alt=""
        width={1024}
        height={576}
        loading="lazy"
        decoding="async"
        fetchPriority="low"
      />
    </picture>
  );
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

  // Click-to-load corporate video & 5-video library modal
  const [hydrated, setHydrated] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(videoLibrary[0].id);
  const [openVideoId, setOpenVideoId] = useState<string | null>(null);
  const [problem, setProblem] = useState<'file' | 'gesture' | null>(null);
  const leadFilm = videoLibrary[0];
  const openFilm = openVideoId ? (videoLibrary.find(item => item.id === openVideoId) ?? null) : null;

  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const retryBtnRef = useRef<HTMLButtonElement>(null);
  const player = useRef<HTMLVideoElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const startedInsidePanelRef = useRef(false);
  const closingRef = useRef(false);
  const pendingSeekRef = useRef<number | null>(null);

  const playLabel = translate('Phát video giới thiệu', locale);
  const closeLabel = t({vi: 'Đóng video', en: 'Close video', zh: '关闭视频', ko: '영상 닫기', ja: '動画を閉じる'});
  const reduceMotion = openFilm ? prefersReducedMotion() : false;

  useEffect(() => {
    setHydrated(true);
    return () => {
      const dialog = dialogRef.current;
      if (dialog?.open && typeof dialog.close === 'function') dialog.close();
    };
  }, []);

  useEffect(() => {
    if (problem === 'file' && openVideoId) retryBtnRef.current?.focus({preventScroll: true});
  }, [problem, openVideoId]);

  const attachPlayer = useCallback((node: HTMLVideoElement | null) => {
    if (!node) return;
    player.current = node;
    return () => {
      player.current = null;
      node.pause();
      node.removeAttribute('src');
      node.load();
    };
  }, []);

  function playVideo(node: HTMLVideoElement) {
    void node.play().catch((error: Error) => {
      if (node === player.current && node.paused && !node.error && error.name !== 'AbortError') setProblem('gesture');
    });
  }

  function startPlayback(target: LibraryVideo, seekSeconds?: number) {
    const node = player.current;
    if (!node) return;
    if (seekSeconds !== undefined) pendingSeekRef.current = seekSeconds;
    const desiredSrc = target.webm && !node.canPlayType('video/mp4') && node.canPlayType('video/webm') ? target.webm : target.src;
    if (node.getAttribute('src') !== desiredSrc) {
      node.src = desiredSrc;
    } else if (seekSeconds !== undefined && node.readyState >= 1) {
      try { node.currentTime = seekSeconds; } catch { /* ignore */ }
      pendingSeekRef.current = null;
    } else if (node.ended) {
      node.currentTime = 0;
    }
    if (!prefersReducedMotion() && node.paused) playVideo(node);
  }

  function openModal(target: LibraryVideo, trigger: HTMLButtonElement) {
    lastTriggerRef.current = trigger;
    flushSync(() => {
      setSelectedId(target.id);
      setOpenVideoId(target.id);
      setProblem(null);
    });
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    startPlayback(target);
    closeBtnRef.current?.focus({preventScroll: true});
  }

  function switchModalVideo(target: LibraryVideo, seekSeconds?: number) {
    flushSync(() => {
      setSelectedId(target.id);
      setOpenVideoId(target.id);
      setProblem(null);
    });
    requestAnimationFrame(() => startPlayback(target, seekSeconds));
  }

  function closeModal() {
    if (closingRef.current) return;
    closingRef.current = true;
    try {
      pendingSeekRef.current = null;
      const node = player.current;
      if (node) {
        node.pause();
        node.removeAttribute('src');
        node.load();
      }
      const dialog = dialogRef.current;
      if (dialog) {
        if (typeof dialog.close === 'function') {
          if (dialog.open) dialog.close();
        } else {
          dialog.removeAttribute('open');
        }
      }
      flushSync(() => {
        setOpenVideoId(null);
        setProblem(null);
      });
      const trigger = lastTriggerRef.current;
      if (trigger && trigger.isConnected) trigger.focus({preventScroll: true});
    } finally {
      closingRef.current = false;
    }
  }

  function retryModalVideo() {
    if (!openFilm) return;
    flushSync(() => setProblem(null));
    startPlayback(openFilm);
    closeBtnRef.current?.focus({preventScroll: true});
  }

  function handleError(node: HTMLVideoElement) {
    if (node !== player.current || !openFilm) return;
    if (openFilm.webm && node.getAttribute('src') !== openFilm.webm && node.canPlayType('video/webm')) {
      node.src = openFilm.webm;
      if (!prefersReducedMotion()) playVideo(node);
    } else {
      node.pause();
      node.removeAttribute('src');
      node.load();
      setProblem('file');
    }
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    closeModal();
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }
    if (event.key !== 'Tab') return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const focusables = [...dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], video[controls], [tabindex]:not([tabindex="-1"])',
    )].filter(el => el.offsetParent !== null || el === document.activeElement);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (!active || !dialog.contains(active)) {
      event.preventDefault();
      first.focus({preventScroll: true});
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus({preventScroll: true});
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus({preventScroll: true});
    }
  }

  function handleDialogPointerDown(event: PointerEvent<HTMLDialogElement>) {
    startedInsidePanelRef.current = event.target !== dialogRef.current;
  }

  function handleDialogClick(event: MouseEvent<HTMLDialogElement>) {
    const startedInside = startedInsidePanelRef.current;
    startedInsidePanelRef.current = false;
    if (event.target === dialogRef.current && !startedInside) closeModal();
  }

  const copyBlock = (
    <div className="pub-about-copy-inner">
      <p className="pub-eyebrow">Minh Đức Vina</p>
      <h2 id="home-about-title" className="pub-about-heading">{heading}</h2>
      <p className="pub-about-lead">{lead}</p>
      {detail && <p className="pub-about-body">{detail}</p>}
      <div className="pub-about-actions">
        <Link className="home-about-action" to="/about-us#profile">
          <span>Xem hồ sơ năng lực</span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <Link className="pub-text-link" to="/services">
          <span>Dịch vụ của chúng tôi</span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );

  return (
    <section id="about" className="section-home-about pub-about pub-type" aria-labelledby="home-about-title">
      <div className="home-content-width pub-about-content">
        <div className="pub-about-intro">
          <RevealFrame effect="left" delayMs={300} className="pub-about-copy-col">
            {isEdited ? (
              <LocaleProvider value="vi">
                <div lang={localized?.lang}>{copyBlock}</div>
              </LocaleProvider>
            ) : copyBlock}
          </RevealFrame>

          <RevealFrame effect="right" delayMs={300} className="pub-about-media-col">
            <div className="pub-intro-video-card hr2b-zoom-media">
              {hydrated ? (
                <button
                  type="button"
                  className="pub-intro-video-trigger"
                  onClick={event => openModal(leadFilm, event.currentTarget)}
                  aria-label={`${leadFilm.title[locale]} ${durationLabel(leadFilm.duration)} — ${playLabel}`}
                >
                  <IntroPosterPicture />
                  <span className="pub-intro-video-scrim" aria-hidden="true" />
                  <span className="pub-intro-play-btn" aria-hidden="true">
                    <Play size={24} fill="currentColor" strokeWidth={1.6} />
                  </span>
                  <span className="pub-intro-video-badge">
                    <Film size={15} aria-hidden="true" />
                    <span>{leadFilm.title[locale]}</span>{' '}
                    <time dateTime={`PT${Math.floor(leadFilm.duration)}S`}>{durationLabel(leadFilm.duration)}</time>
                  </span>
                </button>
              ) : (
                <a
                  className="pub-intro-video-trigger"
                  href={leadFilm.src}
                  aria-label={`${leadFilm.title[locale]} ${durationLabel(leadFilm.duration)} — ${playLabel}`}
                >
                  <IntroPosterPicture />
                  <span className="pub-intro-video-scrim" aria-hidden="true" />
                  <span className="pub-intro-play-btn" aria-hidden="true">
                    <Play size={24} fill="currentColor" strokeWidth={1.6} />
                  </span>
                  <span className="pub-intro-video-badge">
                    <Film size={15} aria-hidden="true" />
                    <span>{leadFilm.title[locale]}</span>{' '}
                    <time dateTime={`PT${Math.floor(leadFilm.duration)}S`}>{durationLabel(leadFilm.duration)}</time>
                  </span>
                </a>
              )}
              {hydrated && (
                <div className="pub-intro-video-meta">
                  <button
                    type="button"
                    className="pub-intro-playlist-link"
                    onClick={event => openModal(videoLibrary.find(v => v.id === selectedId) ?? leadFilm, event.currentTarget)}
                  >
                    <Film size={15} aria-hidden="true" />
                    <span>Danh sách phát</span>
                    <span>({videoLibrary.length})</span>
                  </button>
                  <a className="pub-intro-file-link" href={leadFilm.src}>
                    <span>Mở tệp video</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </RevealFrame>
        </div>

        <RevealFrame effect="up" delayMs={300} className="pub-stats-frame">
          <AnimatedNumberGroup
            className="home-figures pub-stats"
            duration={4000}
            delayMs={200}
            easing="expo-out"
            staggerMs={600}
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
                <strong className="pub-stat-num">
                  <AnimatedNumber value={stat.value} suffix={stat.suffix} pad={stat.pad} superscriptSuffix />
                </strong>
                <span className="pub-stat-label">{typeof stat.label === 'string' ? stat.label : t(stat.label)}</span>
              </Link>
            ))}
          </AnimatedNumberGroup>
        </RevealFrame>
      </div>
      <IndustrialSkyline />

      {hydrated && (
        <dialog
          ref={dialogRef}
          className="pub-video-dialog"
          aria-labelledby={openFilm ? 'pub-video-dialog-title' : undefined}
          aria-describedby={openFilm ? 'pub-video-dialog-desc' : undefined}
          onCancel={handleCancel}
          onClose={() => { if (openVideoId !== null) closeModal(); }}
          onKeyDown={handleDialogKeyDown}
          onPointerDown={handleDialogPointerDown}
          onClick={handleDialogClick}
        >
          {openFilm && (
            <div className="pub-video-dialog-panel">
              <div className="pub-video-dialog-header">
                <div className="pub-video-dialog-titles">
                  <span className="pub-video-dialog-kind">{kinds[openFilm.kind]}</span>
                  <h3 id="pub-video-dialog-title">{openFilm.title[locale]}</h3>
                </div>
                <button ref={closeBtnRef} type="button" className="pub-video-dialog-close" aria-label={closeLabel} onClick={closeModal}>
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              {problem !== 'file' ? (
                <div className="pub-video-dialog-stage">
                  <video
                    key={openFilm.id}
                    ref={attachPlayer}
                    controls
                    autoPlay={!reduceMotion}
                    playsInline
                    preload="metadata"
                    poster={openFilm.poster}
                    aria-labelledby="pub-video-dialog-title"
                    aria-describedby="pub-video-dialog-desc"
                    onLoadedMetadata={event => {
                      if (pendingSeekRef.current !== null) {
                        try { event.currentTarget.currentTime = pendingSeekRef.current; } catch { /* ignore */ }
                        pendingSeekRef.current = null;
                      }
                    }}
                    onError={event => handleError(event.currentTarget)}
                    onPlaying={() => setProblem(null)}
                  />
                </div>
              ) : (
                <div role="status" className="home-film-notice pub-video-error-box">
                  <p>Không thể phát video này.</p>
                  <div className="pub-video-error-actions">
                    <button ref={retryBtnRef} type="button" className="pub-video-retry" onClick={retryModalVideo}>
                      <RotateCcw size={16} aria-hidden="true" />
                      <span>Thử lại</span>
                    </button>
                    <a href={openFilm.src}>Mở tệp video</a>
                  </div>
                </div>
              )}

              {problem === 'gesture' && (
                <p role="status" className="home-film-notice">Nhấn nút phát trong trình xem để bắt đầu.</p>
              )}

              {openFilm.id === 'company-film' && (
                <div className="pub-dialog-chapters" role="group" aria-label="Nội dung phim giới thiệu">
                  {chapters.map(ch => (
                    <button
                      key={ch.stamp}
                      type="button"
                      className="pub-dialog-chapter-pill"
                      onClick={() => switchModalVideo(openFilm, ch.time)}
                    >
                      <span>{ch.stamp}</span>
                      <span>{ch.label}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="pub-dialog-playlist" aria-label="Danh sách phát">
                {videoLibrary.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    className={`pub-dialog-playlist-item${item.id === openFilm.id ? ' is-active' : ''}`}
                    aria-pressed={item.id === openFilm.id}
                    onClick={() => switchModalVideo(item)}
                  >
                    <span className="pub-dialog-item-kind">{kinds[item.kind]}</span>
                    <span className="pub-dialog-item-title">{item.title[locale]}</span>
                    <span className="pub-dialog-item-time">{durationLabel(item.duration)}</span>
                  </button>
                ))}
              </div>

              <div className="pub-video-dialog-footer">
                <p id="pub-video-dialog-desc">{openFilm.description[locale]}</p>
                <a className="pub-video-dialog-source" href={openFilm.src}>
                  <span>Mở tệp video</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </dialog>
      )}
    </section>
  );
}
