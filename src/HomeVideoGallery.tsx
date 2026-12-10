import {useEffect, useRef, useState} from 'react';
import {ArrowUpRight, Play} from 'lucide-react';
import {useLocale, useTranslation} from './i18n';
import {translate} from './i18n-runtime/catalog';
import {RevealFrame} from './motion';
import {VideoLightboxDialog, type VideoLightboxHandle} from './VideoLightboxDialog';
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
  const film = videoLibrary.find(item => item.id === selectedId) ?? videoLibrary[0];
  const lightboxRef = useRef<VideoLightboxHandle>(null);

  const playLabel = translate('Phát video', locale);

  useEffect(() => {
    setHydrated(true);
  }, []);

  function openModal(target: LibraryVideo, trigger: HTMLButtonElement) {
    setSelectedId(target.id);
    lightboxRef.current?.openModal(target, trigger);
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

    <VideoLightboxDialog ref={lightboxRef} playlist={videoLibrary} onSelectFilm={setSelectedId} />
  </section>;
}
