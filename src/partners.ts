// PO-confirmed customer & partner entities (#62#issuecomment-7433944772).
// Strip/carousel partners exclude unapproved legacy marks and map exclusively to verified local official logos.
export const partners = [
  'Luxshare-ICT',
  'Foxconn',
  'Goertek',
  'Jinko Solar',
  'Pegatron',
  'BJ Bumjin',
  'GELEX',
  'Frasers Property',
] as const;
export type PartnerName = typeof partners[number];

export type PartnerLogoScale = 'wide' | 'compact' | 'badge' | 'standard';

export interface PartnerLogoAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
  scale?: PartnerLogoScale;
}

export interface HomePartner {
  id: string;
  mark: string;
  sub?: string;
  logos?: readonly PartnerLogoAsset[];
  rightsStatus: 'po_confirmed_rights';
  assetStatus: 'verified_official' | 'text_fallback_pending_asset';
}

/**
 * PO-authorized 12 corporate partners for the Success HR-inspired logo showcase.
 * Rights confirmation (po_confirmed_rights) is tracked separately from asset provenance/identity verification.
 * CTTV and Jeil-Tech Vina keep crisp safe text fallback until exact standalone official logo files are supplied.
 */
export const homePartners: readonly HomePartner[] = [
  {
    id: 'merry-luxshare-ict',
    mark: 'Merry & Luxshare-ICT',
    sub: 'Merry & Luxshare (Vietnam) Co., Ltd.',
    logos: [
      {src: '/WebMinhDuc/partners/merry.svg', width: 300, height: 70, alt: 'Merry Electronics', scale: 'compact'},
      {src: '/WebMinhDuc/partners/luxshare.svg', width: 200, height: 56, alt: 'Luxshare-ICT', scale: 'standard'},
    ],
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'verified_official',
  },
  {
    id: 'goertek',
    mark: 'Goertek',
    sub: 'Khoa học Kỹ thuật Goertek Vina',
    logos: [{src: '/WebMinhDuc/partners/goertek.webp', width: 300, height: 63, alt: 'Khoa học Kỹ thuật Goertek Vina — Goertek', scale: 'wide'}],
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'verified_official',
  },
  {
    id: 'foxconn',
    mark: 'Foxconn',
    sub: 'Tập đoàn Foxconn — Fuyu Precision',
    logos: [{src: '/WebMinhDuc/partners/foxconn-official.svg', width: 320, height: 37, alt: 'Tập đoàn Foxconn — Fuyu Precision', scale: 'wide'}],
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'verified_official',
  },
  {
    id: 'jinko-solar',
    mark: 'Jinko Solar Việt Nam',
    logos: [{src: '/WebMinhDuc/partners/jinko-solar.webp', width: 146, height: 59, alt: 'Jinko Solar Việt Nam', scale: 'standard'}],
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'verified_official',
  },
  {
    id: 'tcl-tonly',
    mark: 'TCL & Tonly Electronics',
    sub: 'Tonly Electronics Technology Vietnam',
    logos: [
      {src: '/WebMinhDuc/partners/tcl.svg', width: 168, height: 100, alt: 'TCL', scale: 'badge'},
      {src: '/WebMinhDuc/partners/tonly.webp', width: 164, height: 54, alt: 'Tonly Electronics', scale: 'compact'},
    ],
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'verified_official',
  },
  {
    id: 'cttv',
    mark: 'CTTV',
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'text_fallback_pending_asset',
  },
  {
    id: 'pegatron',
    mark: 'Pegatron Việt Nam',
    logos: [{src: '/WebMinhDuc/partners/pegatron.svg', width: 320, height: 50, alt: 'Pegatron Việt Nam', scale: 'wide'}],
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'verified_official',
  },
  {
    id: 'bj-bumjin',
    mark: 'BJ Bumjin',
    sub: 'Bumjin Electronics — BJ Bumjin',
    logos: [{src: '/WebMinhDuc/partners/bumjin.webp', width: 188, height: 46, alt: 'Bumjin Electronics — BJ Bumjin', scale: 'wide'}],
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'verified_official',
  },
  {
    id: 'jeil-tech-vina',
    mark: 'Jeil-Tech Vina',
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'text_fallback_pending_asset',
  },
  {
    id: 'gelex',
    mark: 'Tập đoàn GELEX',
    logos: [{src: '/WebMinhDuc/partners/gelex.webp', width: 400, height: 107, alt: 'Tập đoàn GELEX', scale: 'wide'}],
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'verified_official',
  },
  {
    id: 'frasers-property',
    mark: 'Frasers Property Vietnam',
    logos: [{src: '/WebMinhDuc/partners/frasers-property.svg', width: 220, height: 82, alt: 'Frasers Property Vietnam', scale: 'standard'}],
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'verified_official',
  },
  {
    id: 'ducar',
    mark: 'Ducar',
    logos: [{src: '/WebMinhDuc/partners/ducar.webp', width: 200, height: 95, alt: 'Ducar', scale: 'badge'}],
    rightsStatus: 'po_confirmed_rights',
    assetStatus: 'verified_official',
  },
] as const;
