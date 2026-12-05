// Names follow the partner list supplied by Minh Đức.
export const partners = ['Luxshare ICT', 'FOXCONN', 'SAMSUNG', 'JEILTECH VINA', 'TACU'] as const;
export type PartnerName = typeof partners[number];

export interface HomePartner {
  id: string;
  mark: string;
  sub?: string;
  logo?: {src: string; width: number; height: number};
  verified: boolean;
}

/**
 * PO-authorized typographic wordmarks for the homepage partner tile wall (PUB-WP-05).
 * No logo assets are attached while BLK-LOGO-01 clearance remains pending.
 */
export const homePartners: readonly HomePartner[] = [
  {id: 'merry-luxshare-ict', mark: 'Merry & Luxshare', sub: 'Merry & Luxshare (Vietnam) Co., Ltd.', verified: false},
  {id: 'goertek', mark: 'Goertek', sub: 'Khoa học Kỹ thuật Goertek Vina', verified: false},
  {id: 'foxconn', mark: 'Foxconn', sub: 'Fuyu Precision Component Co., Ltd.', verified: false},
  {id: 'jinko-solar', mark: 'Jinko Solar', sub: 'Jinko Solar Việt Nam', verified: false},
  {id: 'tcl-tonly', mark: 'TCL · Tonly', sub: 'Tonly Electronics Technology Vietnam', verified: false},
  {id: 'cttv', mark: 'CTTV', verified: false},
  {id: 'pegatron', mark: 'Pegatron', sub: 'Công ty TNHH Pegatron Việt Nam', verified: false},
  {id: 'bj-bumjin', mark: 'BJ Bumjin', sub: 'Bumjin Electronics Vina Co., Ltd.', verified: false},
  {id: 'jeil-tech-vina', mark: 'Jeil-Tech Vina', sub: 'Co., Ltd.', verified: false},
  {id: 'gelex', mark: 'Gelex', sub: 'Tập đoàn Gelex', verified: false},
  {id: 'frasers-property', mark: 'Frasers Property', sub: 'Vietnam', verified: false},
  {id: 'ducar', mark: 'Ducar', verified: false},
] as const;
