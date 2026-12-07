import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type SyntheticEvent,
} from 'react';
import {flushSync} from 'react-dom';
import {ArrowUpRight, ListVideo, RotateCcw, X} from 'lucide-react';
import {useLocale, useTranslation} from './i18n';
import {translate} from './i18n-runtime/catalog';
import type {LibraryVideo} from './video-library';
import './video-modal.css';

export type VideoChapter = {
  readonly time: number;
  readonly stamp: string;
  readonly label: string;
};

export type VideoLightboxHandle = {
  openModal: (
    target: LibraryVideo,
    trigger: HTMLButtonElement | null,
    options?: {openPlaylist?: boolean; seekSeconds?: number},
  ) => void;
  closeModal: () => void;
};

export interface VideoLightboxDialogProps {
  playlist?: readonly LibraryVideo[];
  chapters?: readonly VideoChapter[];
  onSelectFilm?: (videoId: string) => void;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5] as const;

function durationLabel(seconds: number) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export const VideoLightboxDialog = forwardRef<VideoLightboxHandle, VideoLightboxDialogProps>(
  function VideoLightboxDialog({playlist, chapters, onSelectFilm}, ref) {
    const locale = useLocale();
    const t = useTranslation();

    const [hydrated, setHydrated] = useState(false);
    const [openVideoId, setOpenVideoId] = useState<string | null>(null);
    const [activeVideo, setActiveVideo] = useState<LibraryVideo | null>(null);
    const [problem, setProblem] = useState<'file' | 'gesture' | null>(null);
    const [buffering, setBuffering] = useState(false);
    const [playlistOpen, setPlaylistOpen] = useState(false);
    const [playbackRate, setPlaybackRate] = useState<number>(1);
    const [currentTime, setCurrentTime] = useState(0);

    const dialogRef = useRef<HTMLDialogElement>(null);
    const closeBtnRef = useRef<HTMLButtonElement>(null);
    const retryBtnRef = useRef<HTMLButtonElement>(null);
    const playerRef = useRef<HTMLVideoElement | null>(null);
    const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
    const startedInsidePanelRef = useRef(false);
    const closingRef = useRef(false);
    const pendingSeekRef = useRef<number | null>(null);
    const playbackRateRef = useRef(1);
    playbackRateRef.current = playbackRate;

    const allVideos = playlist ?? (activeVideo ? [activeVideo] : []);
    const openFilm = openVideoId
      ? (allVideos.find(item => item.id === openVideoId) ?? activeVideo)
      : null;

    const kinds: Record<LibraryVideo['kind'], string> = {
      full: t({vi: 'Phim đầy đủ', en: 'Full film', zh: '完整影片', ko: '전체 영상', ja: '本編映像'}),
      excerpt: t({vi: 'Trích đoạn', en: 'Excerpt', zh: '精选片段', ko: '발췌 영상', ja: '抜粋'}),
      photo: t({vi: 'Câu chuyện qua ảnh', en: 'Photo story', zh: '图片故事', ko: '포토 스토리', ja: 'フォトストーリー'}),
    };

    const closeLabel = t({vi: 'Đóng video', en: 'Close video', zh: '关闭视频', ko: '영상 닫기', ja: '動画を閉じる'});
    const speedLabel = t({vi: 'Tốc độ phát', en: 'Playback speed', zh: '播放速度', ko: '재생 속도', ja: '再生速度'});
    const playlistToggleLabel = t({vi: 'Danh sách phát', en: 'Playlist', zh: '播放列表', ko: '재생목록', ja: 'プレイリスト'});
    const bufferingLabel = t({vi: 'Đang tải video…', en: 'Loading video…', zh: '正在缓冲…', ko: '동영상 불러오는 중…', ja: '読み込み中…'});
    const errorHeading = t({vi: 'Không thể phát video này.', en: 'Unable to play this video.', zh: '无法播放该视频。', ko: '이 동영상을 재생할 수 없습니다.', ja: 'この動画を再生できません。'});
    const retryText = t({vi: 'Thử lại', en: 'Retry', zh: '重试', ko: '다시 시도', ja: '再試行'});
    const openFileText = t({vi: 'Mở tệp video', en: 'Open video file', zh: '打开视频文件', ko: '동영상 파일 열기', ja: '動画ファイルを開く'});
    const gestureNotice = t({
      vi: 'Nhấn nút phát trong trình xem để bắt đầu.',
      en: 'Press Play in the video player to start.',
      zh: '请点击播放器中的播放按钮开始观看。',
      ko: '재생 버튼을 눌러 동영상을 시작하세요.',
      ja: 'プレーヤーの再生ボタンを押して開始してください。',
    });

    const reduceMotion = openFilm ? prefersReducedMotion() : false;

    const unlockScroll = useCallback(() => {
      if (typeof document !== 'undefined') {
        document.documentElement.classList.remove('pub-video-modal-open');
      }
    }, []);

    useEffect(() => {
      setHydrated(true);
      return () => {
        const node = playerRef.current;
        if (node) {
          node.pause();
          node.removeAttribute('src');
          node.load();
          playerRef.current = null;
        }
        const dialog = dialogRef.current;
        if (dialog?.open && typeof dialog.close === 'function') dialog.close();
        unlockScroll();
      };
    }, [unlockScroll]);

    useEffect(() => {
      if (openFilm && problem === 'file') {
        retryBtnRef.current?.focus({preventScroll: true});
      }
    }, [openFilm, problem]);

    const attachPlayer = useCallback((node: HTMLVideoElement | null) => {
      if (playerRef.current && playerRef.current !== node) {
        playerRef.current.pause();
        playerRef.current.removeAttribute('src');
        playerRef.current.load();
      }
      playerRef.current = node;
    }, []);

    const playVideo = useCallback((node: HTMLVideoElement) => {
      try {
        const result = node.play();
        if (result && typeof result.catch === 'function') {
          void result.catch((error: Error) => {
            if (node === playerRef.current && node.paused && !node.error && error.name !== 'AbortError') {
              setBuffering(false);
              setProblem('gesture');
            }
          });
        }
      } catch {
        setBuffering(false);
        setProblem('gesture');
      }
    }, []);

    const startPlayback = useCallback(
      (target: LibraryVideo, seekSeconds?: number) => {
        const node = playerRef.current;
        if (!node) return;
        if (seekSeconds !== undefined) {
          pendingSeekRef.current = seekSeconds;
        }
        const desiredSrc =
          target.webm && !node.canPlayType('video/mp4') && node.canPlayType('video/webm')
            ? target.webm
            : target.src;
        if (node.getAttribute('src') !== desiredSrc) {
          setBuffering(true);
          node.src = desiredSrc;
        } else if (seekSeconds !== undefined && node.readyState >= 1) {
          try {
            node.currentTime = seekSeconds;
            setCurrentTime(seekSeconds);
          } catch {
            /* ignore */
          }
          pendingSeekRef.current = null;
        } else if (node.ended) {
          node.currentTime = 0;
        }
        node.playbackRate = playbackRateRef.current;
        if (!prefersReducedMotion() && node.paused) {
          playVideo(node);
        } else {
          setBuffering(false);
        }
      },
      [playVideo],
    );

    const closeModal = useCallback(() => {
      if (closingRef.current) return;
      closingRef.current = true;
      try {
        pendingSeekRef.current = null;
        const node = playerRef.current;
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
        unlockScroll();
        flushSync(() => {
          setOpenVideoId(null);
          setActiveVideo(null);
          setProblem(null);
          setBuffering(false);
          setPlaylistOpen(false);
          setCurrentTime(0);
        });
        const trigger = lastTriggerRef.current;
        if (trigger && trigger.isConnected) {
          trigger.focus({preventScroll: true});
        }
      } finally {
        closingRef.current = false;
      }
    }, [unlockScroll]);

    const openModal = useCallback(
      (
        target: LibraryVideo,
        trigger: HTMLButtonElement | null,
        options?: {openPlaylist?: boolean; seekSeconds?: number},
      ) => {
        if (trigger) lastTriggerRef.current = trigger;
        flushSync(() => {
          setActiveVideo(target);
          setOpenVideoId(target.id);
          setProblem(null);
          setBuffering(!prefersReducedMotion());
          setCurrentTime(options?.seekSeconds ?? 0);
          setPlaylistOpen(Boolean(options?.openPlaylist));
        });
        onSelectFilm?.(target.id);
        const dialog = dialogRef.current;
        if (dialog && !dialog.open) {
          if (typeof dialog.showModal === 'function') {
            dialog.showModal();
          } else {
            dialog.setAttribute('open', '');
          }
        }
        if (typeof document !== 'undefined') {
          document.documentElement.classList.add('pub-video-modal-open');
        }
        startPlayback(target, options?.seekSeconds);
        closeBtnRef.current?.focus({preventScroll: true});
      },
      [onSelectFilm, startPlayback],
    );

    useImperativeHandle(ref, () => ({openModal, closeModal}), [openModal, closeModal]);

    function switchModalVideo(target: LibraryVideo, seekSeconds?: number) {
      flushSync(() => {
        setActiveVideo(target);
        setOpenVideoId(target.id);
        setProblem(null);
        setBuffering(!prefersReducedMotion());
        setCurrentTime(seekSeconds ?? 0);
      });
      onSelectFilm?.(target.id);
      requestAnimationFrame(() => startPlayback(target, seekSeconds));
    }

    function retryModalVideo() {
      if (!openFilm) return;
      flushSync(() => {
        setProblem(null);
        setBuffering(!prefersReducedMotion());
      });
      startPlayback(openFilm);
      closeBtnRef.current?.focus({preventScroll: true});
    }

    function handleError(node: HTMLVideoElement) {
      if (node !== playerRef.current || !openFilm) return;
      if (openFilm.webm && node.getAttribute('src') !== openFilm.webm && node.canPlayType('video/webm')) {
        node.src = openFilm.webm;
        node.playbackRate = playbackRateRef.current;
        if (!prefersReducedMotion()) playVideo(node);
      } else {
        node.pause();
        node.removeAttribute('src');
        node.load();
        setBuffering(false);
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
      const focusables = [
        ...dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), select:not([disabled]), a[href], video[controls], [tabindex]:not([tabindex="-1"])',
        ),
      ].filter(el => el.offsetParent !== null || el === document.activeElement);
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
      if (event.target === dialogRef.current && !startedInside) {
        closeModal();
      }
    }

    if (!hydrated) return null;

    const showChapters = Boolean(openFilm && chapters?.length && openFilm.id === 'company-film');
    const activeChapter = showChapters && chapters
      ? [...chapters].reverse().find(ch => currentTime >= ch.time - 0.25) ?? chapters[0]
      : undefined;

    return (
      <dialog
        ref={dialogRef}
        className="pub-video-dialog"
        aria-labelledby={openFilm ? 'pub-video-dialog-title' : undefined}
        aria-describedby={openFilm ? 'pub-video-dialog-desc' : undefined}
        onCancel={handleCancel}
        onClose={() => {
          if (openVideoId !== null) closeModal();
        }}
        onKeyDown={handleDialogKeyDown}
        onPointerDown={handleDialogPointerDown}
        onClick={handleDialogClick}
      >
        {openFilm && (
          <div className={`pub-video-dialog-panel${playlistOpen ? ' is-playlist-open' : ''}`}>
            <div className="pub-video-dialog-header">
              <div className="pub-video-dialog-titles">
                <span className="pub-video-dialog-kind">{kinds[openFilm.kind]}</span>
                <h3 id="pub-video-dialog-title">{openFilm.title[locale]}</h3>
              </div>

              <div className="pub-video-dialog-header-actions">
                <select
                  className="pub-video-speed"
                  aria-label={speedLabel}
                  value={playbackRate}
                  onChange={event => {
                    const rate = Number(event.target.value) || 1;
                    setPlaybackRate(rate);
                    if (playerRef.current) playerRef.current.playbackRate = rate;
                  }}
                >
                  {SPEED_OPTIONS.map(rate => (
                    <option key={rate} value={rate}>
                      {rate}x
                    </option>
                  ))}
                </select>

                {allVideos.length > 1 && (
                  <button
                    type="button"
                    className="pub-video-playlist-toggle"
                    aria-expanded={playlistOpen}
                    aria-controls="pub-video-playlist-drawer"
                    onClick={() => setPlaylistOpen(prev => !prev)}
                  >
                    <ListVideo size={17} aria-hidden="true" />
                    <span>{playlistToggleLabel} ({allVideos.length})</span>
                  </button>
                )}

                <button
                  ref={closeBtnRef}
                  type="button"
                  className="pub-video-dialog-close"
                  aria-label={closeLabel}
                  onClick={closeModal}
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="pub-video-dialog-stage-wrap">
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
                      event.currentTarget.playbackRate = playbackRateRef.current;
                      if (pendingSeekRef.current !== null) {
                        try {
                          event.currentTarget.currentTime = pendingSeekRef.current;
                          setCurrentTime(pendingSeekRef.current);
                        } catch {
                          /* ignore */
                        }
                        pendingSeekRef.current = null;
                      }
                    }}
                    onWaiting={() => setBuffering(true)}
                    onCanPlay={() => setBuffering(false)}
                    onPlaying={() => {
                      setBuffering(false);
                      setProblem(null);
                    }}
                    onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime)}
                    onError={event => handleError(event.currentTarget)}
                  />
                  {buffering && (
                    <div role="status" className="pub-video-buffering">
                      <span className="pub-video-spinner" aria-hidden="true" />
                      <span>{bufferingLabel}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div role="status" className="home-film-notice pub-video-error-box">
                  <p>{errorHeading}</p>
                  <div className="pub-video-error-actions">
                    <button ref={retryBtnRef} type="button" className="pub-video-retry" onClick={retryModalVideo}>
                      <RotateCcw size={16} aria-hidden="true" />
                      <span>{retryText}</span>
                    </button>
                    <a href={openFilm.src}>{openFileText}</a>
                  </div>
                </div>
              )}
            </div>

            {playlistOpen && allVideos.length > 1 && (
              <div
                id="pub-video-playlist-drawer"
                className="pub-dialog-playlist-drawer"
                role="region"
                aria-label={playlistToggleLabel}
              >
                <div className="pub-dialog-playlist">
                  {allVideos.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      className={`pub-dialog-playlist-item${item.id === openFilm.id ? ' is-active' : ''}`}
                      aria-current={item.id === openFilm.id ? 'true' : undefined}
                      onClick={() => switchModalVideo(item)}
                    >
                      <img
                        className="pub-dialog-item-thumb"
                        src={item.thumbnail.small}
                        srcSet={`${item.thumbnail.small} 160w, ${item.thumbnail.large} 320w`}
                        sizes="88px"
                        width={160}
                        height={90}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="pub-dialog-item-meta">
                        <span className="pub-dialog-item-kind">{kinds[item.kind]}</span>
                        <span className="pub-dialog-item-title">{item.title[locale]}</span>
                        <span className="pub-dialog-item-time">{durationLabel(item.duration)}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {problem === 'gesture' && (
              <p role="status" className="home-film-notice">{gestureNotice}</p>
            )}

            {showChapters && chapters && (
              <div className="pub-dialog-chapters" role="group" aria-label={translate('Nội dung phim giới thiệu', locale)}>
                {chapters.map(ch => (
                  <button
                    key={ch.stamp}
                    type="button"
                    className={`pub-dialog-chapter-pill${activeChapter?.stamp === ch.stamp ? ' is-active' : ''}`}
                    onClick={() => switchModalVideo(openFilm, ch.time)}
                  >
                    <span>{ch.stamp}</span>
                    <span>{translate(ch.label, locale)}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="pub-video-dialog-footer">
              <p id="pub-video-dialog-desc">{openFilm.description[locale]}</p>
              <a className="pub-video-dialog-source" href={openFilm.src}>
                <span>{openFileText}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </dialog>
    );
  },
);
