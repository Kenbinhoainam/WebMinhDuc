import {
  useCallback, useEffect, useRef, useState,
  type KeyboardEvent, type MouseEvent, type PointerEvent, type SyntheticEvent,
} from 'react';
import {flushSync} from 'react-dom';
import {ArrowUpRight, Play, RotateCcw, X} from 'lucide-react';
import {useLocale, useTranslation} from './i18n';
import {translate} from './i18n-runtime/catalog';
import {RevealFrame} from './motion';
import {videoLibrary, type LibraryVideo} from './video-library';
import './home-video-gallery.css';

const kinds: Record<LibraryVideo['kind'], string> = {
  full: 'Phim đầy đủ',
  excerpt: 'Trích đoạn',
  photo: 'Câu chuyện qua ảnh',
};

function durationLabel(seconds: number) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2,'0');
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function FilmThumbnail({film, featured = false}: {film: LibraryVideo; featured?: boolean}) {
  return <>
    <img src={featured ? film.poster : film.thumbnail.large} alt="" width={featured ? 960 : 320} height={featured ? 540 : 180}
      srcSet={featured ? undefined : film.thumbnail.small + ' 160w, ' + film.thumbnail.large + ' 320w'}
      sizes={featured ? '(min-width:1024px) 46vw, 94vw' : '(max-width:639px) 120px, (max-width:1023px) 156px, 156px'}
      loading="lazy" decoding="async" fetchPriority="low"/>
    <span className="film-play-icon" aria-hidden="true"><Play fill="currentColor" strokeWidth={1.5}/></span>
    <time className="film-time" dateTime={'PT' + Math.floor(film.duration) + 'S'}>{durationLabel(film.duration)}</time>
  </>;
}

export function HomeVideoGallery() {
  const t = useTranslation();
  const locale = useLocale();
  // Defer <button>/<dialog> progressive enhancement until after hydration so SSR and first client pass match identically.
  const [hydrated, setHydrated] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(videoLibrary[0].id);
  const [openVideoId, setOpenVideoId] = useState<string | null>(null);
  const [problem, setProblem] = useState<'file' | 'gesture' | null>(null);
  const film = videoLibrary.find(item => item.id === selectedId) ?? videoLibrary[0];
  const openFilm = openVideoId ? (videoLibrary.find(item => item.id === openVideoId) ?? null) : null;

  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const retryBtnRef = useRef<HTMLButtonElement>(null);
  const player = useRef<HTMLVideoElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const startedInsidePanelRef = useRef(false);
  const closingRef = useRef(false);

  const playLabel = translate('Phát video', locale);
  const closeLabel = t({vi:'Đóng video',en:'Close video',zh:'关闭视频',ko:'영상 닫기',ja:'動画を閉じる'});
  const reduceMotion = openFilm ? prefersReducedMotion() : false;

  useEffect(() => {
    setHydrated(true);
    return () => {
      const dialog = dialogRef.current;
      if (dialog?.open && typeof dialog.close === 'function') dialog.close();
    };
  }, []);

  useEffect(() => {
    if (problem === 'file' && openVideoId) retryBtnRef.current?.focus({preventScroll:true});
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

  function play(node: HTMLVideoElement) {
    void node.play().catch((error: Error) => {
      if (node === player.current && node.paused && !node.error && error.name !== 'AbortError') setProblem('gesture');
    });
  }

  function startPlayback(target: LibraryVideo) {
    const node = player.current;
    if (!node) return;
    if (!node.hasAttribute('src')) {
      node.src = target.webm && !node.canPlayType('video/mp4') && node.canPlayType('video/webm') ? target.webm : target.src;
    }
    if (node.ended) node.currentTime = 0;
    if (!prefersReducedMotion() && node.paused) play(node);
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
    closeBtnRef.current?.focus({preventScroll:true});
  }

  function closeModal() {
    if (closingRef.current) return;
    closingRef.current = true;
    try {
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
      if (trigger && trigger.isConnected) trigger.focus({preventScroll:true});
    } finally {
      closingRef.current = false;
    }
  }

  function retryModalVideo() {
    if (!openFilm) return;
    flushSync(() => {
      setProblem(null);
    });
    startPlayback(openFilm);
    closeBtnRef.current?.focus({preventScroll:true});
  }

  function handleError(node: HTMLVideoElement) {
    if (node !== player.current || !openFilm) return;
    if (openFilm.webm && node.getAttribute('src') !== openFilm.webm && node.canPlayType('video/webm')) {
      node.src = openFilm.webm;
      if (!prefersReducedMotion()) play(node);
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

  return <section className="home-films pub-video pub-type" aria-labelledby="home-films-heading">
    <div className="home-content-width home-films-shell">
      <header className="pub-section-head pub-video-head">
        <p className="pub-eyebrow">Video</p>
        <h2 id="home-films-heading">{t({vi:'Video giới thiệu',en:'Company videos',zh:'企业视频',ko:'기업 소개 영상',ja:'紹介動画'})}</h2>
      </header>

      <div className="home-films-layout">
        <RevealFrame effect="up" delay={0} className="pub-video-col" contentClassName="pub-video-col-inner">
          <article className="home-film-feature" aria-labelledby="home-film-title">
            <div className="home-film-screen" id="home-film-stage">
              {hydrated ? (
                <button type="button" className="home-film-poster" onClick={event => openModal(film, event.currentTarget)}
                  aria-label={playLabel + ' – ' + film.title[locale] + ' · ' + durationLabel(film.duration)}>
                  <FilmThumbnail film={film} featured/>
                </button>
              ) : (
                <a className="home-film-poster" href={film.src} aria-label={playLabel + ' – ' + film.title[locale] + ' · ' + durationLabel(film.duration)}>
                  <FilmThumbnail film={film} featured/>
                </a>
              )}
            </div>
            <div className="pub-video-feature-copy">
              <span className="pub-video-kind-badge">{kinds[film.kind]}</span>
              <h3 id="home-film-title">{film.title[locale]}</h3>
              <p id="home-film-description">{film.description[locale]}</p>
              <div className="pub-video-feature-actions">
                {hydrated && (
                  <button type="button" className="pub-video-play-cta" onClick={event => openModal(film, event.currentTarget)}>
                    <Play size={16} fill="currentColor" aria-hidden="true"/>
                    <span>Phát video</span>
                  </button>
                )}
                <a className="pub-text-link pub-video-file-link" href={film.src}>
                  <span>Mở tệp video</span>
                  <ArrowUpRight size={16} aria-hidden="true"/>
                </a>
              </div>
            </div>
          </article>
        </RevealFrame>

        <RevealFrame effect="up" delay={1} className="pub-video-col" contentClassName="pub-video-col-inner">
          <div className="home-film-playlist">
            <h3 id="film-playlist-heading" className="pub-video-playlist-head">Danh sách phát</h3>
            <ul aria-labelledby="film-playlist-heading">{videoLibrary.map(item =>
              <li key={item.id}>
                {hydrated ? (
                  <button type="button" className="pub-video-tab" aria-controls="home-film-stage"
                    aria-current={item.id === film.id ? 'true' : undefined}
                    onClick={() => setSelectedId(item.id)}>
                    <span className="film-thumb"><FilmThumbnail film={item}/></span>
                    <span className="film-item-copy"><span className="film-kind">{kinds[item.kind]}</span><strong>{item.title[locale]}</strong></span>
                  </button>
                ) : (
                  <a className="pub-video-tab" href={item.src} aria-controls="home-film-stage"
                    aria-current={item.id === film.id ? 'true' : undefined}>
                    <span className="film-thumb"><FilmThumbnail film={item}/></span>
                    <span className="film-item-copy"><span className="film-kind">{kinds[item.kind]}</span><strong>{item.title[locale]}</strong></span>
                  </a>
                )}
              </li>)}</ul>
          </div>
        </RevealFrame>
      </div>
    </div>

    {hydrated && (
      <dialog ref={dialogRef} className="pub-video-dialog"
        aria-labelledby={openFilm ? 'pub-video-dialog-title' : undefined}
        aria-describedby={openFilm ? 'pub-video-dialog-desc' : undefined}
        onCancel={handleCancel}
        onClose={() => { if (openVideoId !== null) closeModal(); }}
        onKeyDown={handleDialogKeyDown}
        onPointerDown={handleDialogPointerDown}
        onClick={handleDialogClick}>
        {openFilm && (
          <div className="pub-video-dialog-panel">
            <div className="pub-video-dialog-header">
              <div className="pub-video-dialog-titles">
                <span className="pub-video-dialog-kind">{kinds[openFilm.kind]}</span>
                <h3 id="pub-video-dialog-title">{openFilm.title[locale]}</h3>
              </div>
              <button ref={closeBtnRef} type="button" className="pub-video-dialog-close" aria-label={closeLabel} onClick={closeModal}>
                <X size={20} aria-hidden="true"/>
              </button>
            </div>

            {problem !== 'file' ? (
              <div className="pub-video-dialog-stage">
                <video key={openFilm.id} ref={attachPlayer} controls autoPlay={!reduceMotion} playsInline preload="metadata"
                  poster={openFilm.poster} aria-labelledby="pub-video-dialog-title" aria-describedby="pub-video-dialog-desc"
                  onError={event => handleError(event.currentTarget)} onPlaying={() => setProblem(null)}/>
              </div>
            ) : (
              <div role="status" className="home-film-notice pub-video-error-box">
                <p>Không thể phát video này.</p>
                <div className="pub-video-error-actions">
                  <button ref={retryBtnRef} type="button" className="pub-video-retry" onClick={retryModalVideo}>
                    <RotateCcw size={16} aria-hidden="true"/>
                    <span>Thử lại</span>
                  </button>
                  <a href={openFilm.src}>Mở tệp video</a>
                </div>
              </div>
            )}

            {problem === 'gesture' && (
              <p role="status" className="home-film-notice">Nhấn nút phát trong trình xem để bắt đầu.</p>
            )}

            <div className="pub-video-dialog-footer">
              <p id="pub-video-dialog-desc">{openFilm.description[locale]}</p>
              <a className="pub-video-dialog-source" href={openFilm.src}>
                <span>Mở tệp video</span>
                <ArrowUpRight size={15} aria-hidden="true"/>
              </a>
            </div>
          </div>
        )}
      </dialog>
    )}
  </section>;
}
