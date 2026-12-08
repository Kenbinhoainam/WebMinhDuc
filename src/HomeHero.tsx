import {ButtonLink} from './shared';
import {HeroCurveDivider} from './CorporateLayers';
import {useTranslation} from './i18n';
import './hero-media.css';

export default function HomeHero() {
  const t = useTranslation();
  const jobLabel = t({vi: 'Tìm việc', en: 'Find a job', zh: '找工作', ko: '일자리 찾기', ja: '仕事を探す'});
  const contactLabel = t({
    vi: 'Gửi nhu cầu nhân lực',
    en: 'Request workforce support',
    zh: '提交用工需求',
    ko: '인력 지원 요청',
    ja: '人材の相談を送る',
  });

  return (
    <section
      className="home-hero section-home-banner pub-type"
      data-show-brand="true"
      aria-label="Minh Đức Vina — Giới thiệu doanh nghiệp"
    >
      <div className="pub-hero-bg" aria-hidden="true">
        <picture>
          <source
            media="(max-width: 767px)"
            type="image/avif"
            srcSet="/WebMinhDuc/assets/minhduc-v6/home-hero-mobile-480.avif 480w, /WebMinhDuc/assets/minhduc-v6/home-hero-mobile-640.avif 640w"
            sizes="100vw"
          />
          <source
            media="(max-width: 767px)"
            type="image/webp"
            srcSet="/WebMinhDuc/assets/minhduc-v6/home-hero-mobile-480.webp 480w, /WebMinhDuc/assets/minhduc-v6/home-hero-mobile-640.webp 640w"
            sizes="100vw"
          />
          <source
            type="image/avif"
            srcSet="/WebMinhDuc/assets/minhduc-v6/home-hero-640.avif 640w, /WebMinhDuc/assets/minhduc-v6/home-hero-768.avif 768w, /WebMinhDuc/assets/minhduc-v6/home-hero-1024.avif 1024w, /WebMinhDuc/assets/minhduc-v6/home-hero-1376.avif 1376w, /WebMinhDuc/assets/minhduc-v6/home-hero-1672.avif 1672w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet="/WebMinhDuc/assets/minhduc-v6/home-hero-640.webp 640w, /WebMinhDuc/assets/minhduc-v6/home-hero-768.webp 768w, /WebMinhDuc/assets/minhduc-v6/home-hero-1024.webp 1024w, /WebMinhDuc/assets/minhduc-v6/home-hero-1376.webp 1376w, /WebMinhDuc/assets/minhduc-v6/home-hero-1672.webp 1672w"
            sizes="100vw"
          />
          <img
            className="pub-hero-photo"
            src="/WebMinhDuc/assets/minhduc-v6/home-hero-1376.webp"
            width={1376}
            height={774}
            alt=""
            fetchPriority="high"
            decoding="sync"
          />
        </picture>
        <div className="pub-hero-scrim" />
      </div>

      <div className="hero-stage">
        <div className="home-content-width pub-hero-inner">
          <div className="pub-hero-lockup">
            <img
              className="pub-hero-logo"
              src="/WebMinhDuc/assets/minh-duc-logo-transparent.webp"
              width={384}
              height={274}
              alt="Minh Đức Vina"
              decoding="async"
            />
          </div>
          <h1 className="pub-hero-title">Kết nối việc làm – kiến tạo tương lai</h1>
          <p className="pub-hero-subtitle">Nhân lực là tài sản · Đồng hành cùng nhà máy và doanh nghiệp FDI miền Bắc.</p>
          <div className="hero-actions">
            <ButtonLink to="/#business-contact">{contactLabel}</ButtonLink>
            <ButtonLink to="/jobs" secondary>
              {jobLabel}
            </ButtonLink>
          </div>
        </div>
      </div>

      <HeroCurveDivider />
    </section>
  );
}
