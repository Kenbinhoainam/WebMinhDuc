import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight, ArrowUpRight, Film, Play} from 'lucide-react';
import {IndustrialSkyline} from './CorporateLayers';
import {getCmsServerSnapshot, getCmsSnapshot, selectContentLocale, subscribeCms} from './cms-demo-store';
import {AnimatedNumber, AnimatedNumberGroup, RevealFrame} from './motion';
import {LocaleProvider, useLocale, useTranslation, type Translation} from './i18n';
import {translate} from './i18n-runtime/catalog';
import {VideoLightboxDialog, type VideoChapter, type VideoLightboxHandle} from './VideoLightboxDialog';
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

const chapters: readonly VideoChapter[] = [
  {time: 0, stamp: '00:00', label: 'Giới thiệu'},
  {time: 21, stamp: '00:21', label: 'Lãnh đạo'},
  {time: 57, stamp: '00:57', label: 'Hệ sinh thái'},
  {time: 69, stamp: '01:09', label: 'Đối tác FDI'},
];

function durationLabel(seconds: number) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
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
  const leadFilm = videoLibrary[0];
  const lightboxRef = useRef<VideoLightboxHandle>(null);
  const playLabel = translate('Phát video giới thiệu', locale);

  useEffect(() => {
    setHydrated(true);
  }, []);

  function openModal(target: LibraryVideo, trigger: HTMLButtonElement, openPlaylist = false) {
    setSelectedId(target.id);
    lightboxRef.current?.openModal(target, trigger, {openPlaylist});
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
                    onClick={event => openModal(videoLibrary.find(v => v.id === selectedId) ?? leadFilm, event.currentTarget, true)}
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

      <VideoLightboxDialog
        ref={lightboxRef}
        playlist={videoLibrary}
        chapters={chapters}
        onSelectFilm={setSelectedId}
      />
    </section>
  );
}
