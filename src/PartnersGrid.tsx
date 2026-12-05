import {useState} from 'react';
import {homePartners} from './partners';
import './home-partners.css';

/** Static 12-tile partner showcase wall with official brand logos and safe text fallback (0 marquee, 0 rAF). */
export function PartnersGrid() {
  const [failedSrcs, setFailedSrcs] = useState<Record<string, true>>({});
  const markFailed = (src: string) => {
    setFailedSrcs(prev => (prev[src] ? prev : {...prev, [src]: true}));
  };

  return (
    <ul className="pub-partners-grid">
      {homePartners.map((partner, index) => {
        const fullName = partner.sub ? `${partner.mark} — ${partner.sub}` : partner.mark;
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
