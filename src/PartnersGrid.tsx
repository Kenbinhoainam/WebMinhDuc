import {homePartners} from './partners';

/** Static 12-tile typographic partner wall for the homepage (0 marquee, 0 rAF, 0 logo assets). */
export function PartnersGrid() {
  return (
    <ul className="pub-partners-grid">
      {homePartners.map((partner, index) => {
        const fullName = partner.sub ? `${partner.mark} — ${partner.sub}` : partner.mark;
        return (
          <li
            key={partner.id}
            className="pub-partner-tile"
            data-partner={partner.id}
            data-row={index < 6 ? '0' : '1'}
            title={fullName}
          >
            <span className="pub-partner-mark">{partner.mark}</span>
            {partner.sub && (
              <>
                <span className="pub-partner-sr"> — </span>
                <span className="pub-partner-sub">{partner.sub}</span>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
