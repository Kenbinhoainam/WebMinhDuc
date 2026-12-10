import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight, ArrowUpRight, Film, Play} from 'lucide-react';
import {IndustrialSkyline} from './CorporateLayers';
import {getCmsServerSnapshot, getCmsSnapshot, selectContentLocale, subscribeCms} from './cms-demo-store';
import {pickBridgeLocalized, useStructuredPreviewContent} from './cms-structured-content';
import {AnimatedNumber, AnimatedNumberGroup, RevealFrame} from './motion';
import {LocaleProvider, useLocale, useTranslation, type Translation} from './i18n';
import {translate} from './i18n-runtime/catalog';
import {VideoLightboxDialog, type VideoChapter, type VideoLightboxHandle} from './VideoLightboxDialog';
import {videoLibrary, type LibraryVideo} from './video-library';
import './home-about.css';
import './home-video-gallery.css';

type StatPhoto = 'meeting-10s' | 'field-team' | 'team-yearend';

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
    image: 'meeting-10s',
  },
  {id: 'partners', value: 10000, suffix: '+', label: 'Đối tác & Khách hàng', to: '/partners', claimStatus: 'po_confirmed', image: 'team-yearend'},
];

const DEFAULT_HEADING_LINE_1 = 'KẾT NỐI NHÂN LỰC';
const DEFAULT_HEADING_LINE_2 = 'KIẾN TẠO TƯƠNG LAI';
const DEFAULT_HEADING = `${DEFAULT_HEADING_LINE_1}\n${DEFAULT_HEADING_LINE_2}`;
const LEGACY_ABOUT_HEADINGS = new Set([
  'một doanh nghiệp làm thật, hiểu bài toán của doanh nghiệp',
  'a practical partner that understands factory operations',
  'a hands-on partner that understands factory workforce challenges',
]);

function isLegacyAboutHeading(value: string): boolean {
  return LEGACY_ABOUT_HEADINGS.has(value.replace(/\s+/g, ' ').trim().toLowerCase());
}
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
  const sizes = '(max-width: 767px) calc(100vw - 40px), (max-width: 1199px) 56vw, 800px';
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
  const {demoPreview, homePage} = useStructuredPreviewContent();
  const previewAbout = demoPreview ? homePage?.about : null;

  const eyebrow = previewAbout ? pickBridgeLocalized(previewAbout.eyebrow, locale, 'Minh Đức Vina') : 'Minh Đức Vina';
  const rawPreviewHeading = previewAbout ? pickBridgeLocalized(previewAbout.heading, locale, '') : '';
  const customPreviewHeading =
    rawPreviewHeading && !isLegacyAboutHeading(rawPreviewHeading) ? rawPreviewHeading : null;
  const heading =
    isEdited && localized
      ? localized.title
      : customPreviewHeading ?? DEFAULT_HEADING;
  const lead =
    isEdited && localized
      ? localized.excerpt
      : previewAbout
        ? pickBridgeLocalized(previewAbout.lead, locale, DEFAULT_LEAD)
        : DEFAULT_LEAD;
  const detail =
    isEdited && localized
      ? (localized.sections[0]?.paragraphs[0] ?? block.detail)
      : previewAbout
        ? pickBridgeLocalized(previewAbout.detail, locale, DEFAULT_DETAIL)
        : DEFAULT_DETAIL;
  const primaryCtaLabel = previewAbout
    ? pickBridgeLocalized(previewAbout.primaryCtaLabel, locale, 'Xem hồ sơ năng lực')
    : 'Xem hồ sơ năng lực';
  const secondaryCtaLabel = previewAbout
    ? pickBridgeLocalized(previewAbout.secondaryCtaLabel, locale, 'Dịch vụ của chúng tôi')
    : 'Dịch vụ của chúng tôi';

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

  const useDefaultHeadingLines = !(isEdited && localized) && !customPreviewHeading;
  const parsedHeadingLines = heading
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  const copyBlock = (
    <div className="pub-about-copy-inner">
      <p className="pub-eyebrow">{eyebrow}</p>
      <h2 id="home-about-title" className="pub-about-heading">
        {useDefaultHeadingLines ? (
          <>
            <span className="pub-about-heading-line">{translate(DEFAULT_HEADING_LINE_1, locale)}</span>{' '}
            <span className="pub-about-heading-line">{translate(DEFAULT_HEADING_LINE_2, locale)}</span>
          </>
        ) : parsedHeadingLines.length >= 2 ? (
          parsedHeadingLines.map((line, index) => (
            <span key={index} className="pub-about-heading-line">
              {index > 0 ? ' ' : ''}
              {line}
            </span>
          ))
        ) : (
          heading
        )}
      </h2>
      <p className="pub-about-lead">{lead}</p>
      {detail && <p className="pub-about-body">{detail}</p>}
      <div className="pub-about-actions">
        <Link className="home-about-action" to="/about-us#profile">
          <span>{primaryCtaLabel}</span>
          <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
        </Link>
        <Link className="pub-text-link" to="/services">
          <span>{secondaryCtaLabel}</span>
          <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );

  return (
    <section id="about" className="section-home-about pub-about pub-type" aria-labelledby="home-about-title">
      <picture
        className="pub-about-arch-edge"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '0 0 auto auto',
          maxWidth: 'min(30%, 420px)',
          maxHeight: 'min(100%, 520px)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <source
          media="(max-width: 767px)"
          srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
        />
        <source
          type="image/avif"
          media="(min-width: 768px)"
          srcSet={[480, 720, 941].map(w => `/WebMinhDuc/assets/minhduc-v6/home-about-arch-edge-${w}.avif ${w}w`).join(', ')}
          sizes="(min-width: 1400px) 420px, 30vw"
        />
        <source
          type="image/webp"
          media="(min-width: 768px)"
          srcSet={[480, 720, 941].map(w => `/WebMinhDuc/assets/minhduc-v6/home-about-arch-edge-${w}.webp ${w}w`).join(', ')}
          sizes="(min-width: 1400px) 420px, 30vw"
        />
        <img
          src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
          alt=""
          width={941}
          height={1160}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
        />
      </picture>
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
                    <Play size={24} fill="currentColor" strokeWidth={1.75} />
                  </span>
                  <span className="pub-intro-video-badge">
                    <Film size={15} strokeWidth={1.75} aria-hidden="true" />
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
                    <Play size={24} fill="currentColor" strokeWidth={1.75} />
                  </span>
                  <span className="pub-intro-video-badge">
                    <Film size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>{leadFilm.title[locale]}</span>{' '}
                    <time dateTime={`PT${Math.floor(leadFilm.duration)}S`}>{durationLabel(leadFilm.duration)}</time>
                  </span>
                </a>
              )}
              <div className="pub-intro-video-meta">
                {hydrated && (
                  <>
                    <button
                      type="button"
                      className="pub-intro-playlist-link"
                      onClick={event => openModal(videoLibrary.find(v => v.id === selectedId) ?? leadFilm, event.currentTarget, true)}
                    >
                      <Film size={15} strokeWidth={1.75} aria-hidden="true" />
                      <span>Danh sách phát</span>
                      <span>({videoLibrary.length})</span>
                    </button>
                    <a className="pub-intro-file-link" href={leadFilm.src}>
                      <span>Mở tệp video</span>
                      <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  </>
                )}
              </div>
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
            {homeStats.map(stat => {
              const previewMetric = demoPreview
                ? homePage?.metrics?.find(item => item.id === stat.id)
                : undefined;
              const metricValue =
                previewMetric && typeof previewMetric.value === 'number' ? previewMetric.value : stat.value;
              const metricSuffix = previewMetric?.suffix !== undefined ? previewMetric.suffix : stat.suffix;
              const metricPad = previewMetric?.pad !== undefined ? previewMetric.pad : stat.pad;
              const defaultLabel = typeof stat.label === 'string' ? stat.label : t(stat.label);
              const metricLabel = previewMetric ? pickBridgeLocalized(previewMetric.label, locale, defaultLabel) : defaultLabel;
              return (
                <Link
                  key={stat.id}
                  to={stat.to}
                  className="home-figure pub-stat"
                  data-claim={stat.claimStatus}
                >
                  <strong className="pub-stat-num">
                    <AnimatedNumber value={metricValue} suffix={metricSuffix} pad={metricPad} superscriptSuffix />
                  </strong>
                  <span className="pub-stat-label">{metricLabel}</span>
                </Link>
              );
            })}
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
