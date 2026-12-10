import {useState} from 'react';
import type {PartnerName} from './partners';

const logos: Record<PartnerName, {src: string; width: number; height: number}> = {
  'Luxshare-ICT': {src: '/WebMinhDuc/partners/luxshare.svg', width: 200, height: 56},
  Foxconn: {src: '/WebMinhDuc/partners/foxconn-official.svg', width: 320, height: 37},
  Goertek: {src: '/WebMinhDuc/partners/goertek.webp', width: 300, height: 63},
  'Jinko Solar': {src: '/WebMinhDuc/partners/jinko-solar.webp', width: 146, height: 59},
  Pegatron: {src: '/WebMinhDuc/partners/pegatron.svg', width: 320, height: 50},
  'BJ Bumjin': {src: '/WebMinhDuc/partners/bumjin.webp', width: 188, height: 46},
  GELEX: {src: '/WebMinhDuc/partners/gelex.webp', width: 400, height: 107},
  'Frasers Property': {src: '/WebMinhDuc/partners/frasers-property.svg', width: 220, height: 82},
};

/** Text stays in the accessibility tree even when the decorative image loads. */
export default function PartnerLogo({name}: {name: PartnerName}) {
  const [failedLogo, setFailedLogo] = useState<string>();
  const asset = logos[name];
  const logo = asset && asset.src !== failedLogo ? asset : undefined;
  return <span className={`partner-logo${logo ? ' partner-logo--image' : ' partner-logo--text'}`}>
    {logo && <img
      draggable={false}
      src={logo.src}
      onError={() => setFailedLogo(logo.src)}
      alt=""
      width={logo.width}
      height={logo.height}
      loading="lazy"
      decoding="async"
      fetchPriority="low"
    />}
    <span className={logo ? 'partner-logo-name' : undefined}>{name}</span>
  </span>;
}
