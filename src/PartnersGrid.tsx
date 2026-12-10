import {useState} from 'react';
import {useTranslation} from './i18n';
import {homePartners} from './partners';
import './home-partners.css';

const partnerLabels: Record<string, {vi: string; en: string; zh: string; ko: string; ja: string}> = {
  'Goertek — Khoa học Kỹ thuật Goertek Vina': {
    vi: 'Goertek — Khoa học Kỹ thuật Goertek Vina',
    en: 'Goertek — Goertek Vina Science & Technology',
    zh: 'Goertek — 歌尔微纳科技',
    ko: 'Goertek — 고어텍 비나 과학기술',
    ja: 'Goertek — ゴアテック・ビナ科学技術',
  },
  'Foxconn — Tập đoàn Foxconn — Fuyu Precision': {
    vi: 'Foxconn — Tập đoàn Foxconn — Fuyu Precision',
    en: 'Foxconn — Foxconn Technology Group — Fuyu Precision',
    zh: 'Foxconn — 富士康科技集团 — Fuyu Precision',
    ko: 'Foxconn — 폭스콘 그룹 — Fuyu Precision',
    ja: 'Foxconn — フォックスコン・グループ — Fuyu Precision',
  },
  'Tập đoàn GELEX': {
    vi: 'Tập đoàn GELEX',
    en: 'GELEX Group',
    zh: 'GELEX 集团',
    ko: 'GELEX 그룹',
    ja: 'GELEX グループ',
  },
};

/** Static 12-tile partner showcase wall with official brand logos and safe text fallback (0 marquee, 0 rAF). */
export function PartnersGrid() {
  const t = useTranslation();
  const [failedSrcs, setFailedSrcs] = useState<Record<string, true>>({});
  const markFailed = (src: string) => {
    setFailedSrcs(prev => (prev[src] ? prev : {...prev, [src]: true}));
  };

  return (
    <ul className="pub-partners-grid">
      {homePartners.map((partner, index) => {
        const rawFullName = partner.sub ? `${partner.mark} — ${partner.sub}` : partner.mark;
        const localized = partnerLabels[rawFullName];
        const fullName = localized ? t(localized) : rawFullName;
        const logos = partner.logos;
        const hasLogos = Boolean(logos?.length) && logos!.every(item => !failedSrcs[item.src]);
        const isPair = hasLogos && logos!.length === 2;

        return (
          <li
            key={partner.id}
            className={`pub-partner-tile${hasLogos ? ' pub-partner-tile--logo' : ' pub-partner-tile--text'}`}
            data-partner={partner.id}
            data-asset-status={hasLogos ? partner.assetStatus : 'text_fallback_pending_asset'}
            data-row={index < 6 ? '0' : '1'}
            title={fullName}
          >
            {hasLogos && isPair && (
              <span className="pub-partner-logo-group" role="img" aria-label={fullName}>
                <img
                  className={`pub-partner-logo pub-partner-logo--pair pub-partner-logo--${logos![0].scale ?? 'standard'}`}
                  src={logos![0].src}
                  width={logos![0].width}
                  height={logos![0].height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  draggable={false}
                  onError={() => markFailed(logos![0].src)}
                />
                <span className="pub-partner-logo-sep" aria-hidden="true" />
                <img
                  className={`pub-partner-logo pub-partner-logo--pair pub-partner-logo--${logos![1].scale ?? 'standard'}`}
                  src={logos![1].src}
                  width={logos![1].width}
                  height={logos![1].height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  draggable={false}
                  onError={() => markFailed(logos![1].src)}
                />
              </span>
            )}
            {hasLogos && !isPair && (
              <span className="pub-partner-logo-wrap">
                <img
                  className={`pub-partner-logo pub-partner-logo--${logos![0].scale ?? 'standard'}`}
                  src={logos![0].src}
                  width={logos![0].width}
                  height={logos![0].height}
                  alt={fullName}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  draggable={false}
                  onError={() => markFailed(logos![0].src)}
                />
              </span>
            )}
            {!hasLogos && (
              <span className="pub-partner-text-fallback">
                <span className="pub-partner-mark">{partner.mark}</span>
                {partner.sub && (
                  <>
                    <span className="pub-partner-sr"> — </span>
                    <span className="pub-partner-sub">{partner.sub}</span>
                  </>
                )}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
