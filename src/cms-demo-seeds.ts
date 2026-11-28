import {articles} from './editorial-data';
import {articleSections} from './editorial-content';
import {educationPrograms} from './education-data';
import {jobs} from './jobs-data';
import {services} from './pages/info/data';
import manifest from './media-manifest.json';
import type {CmsContent, CmsEntity, CmsSnapshot, MediaAsset} from './cms-demo-types';

const seedTime = '2026-11-28T00:00:00.000Z';

function seedEntity(id: string, content: CmsContent): CmsEntity {
  return {
    id, status: 'published', draftVersion: structuredClone(content),
    publishedVersion: {...structuredClone(content), revisionId: 'REV-SEED', publishedSeq: 0, publishedAt: seedTime},
  };
}

// Audited picker inventory. The manifest also includes mirrored third-party assets.
const descriptions: Record<string, string> = {
  'team-flag-salute': 'Đội ngũ Minh Đức trong lễ chào cờ',
  'community-meeting': 'Buổi trao đổi với người lao động',
  'yearend-celebration': 'Đội ngũ Minh Đức trong dịp tổng kết cuối năm',
  'leader-ha-ngoc-trung': 'Chân dung Hà Ngọc Trung',
  'leader-duong-thi-luyen': 'Chân dung Dương Thị Luyến',
  'leader-do-thi-thu': 'Chân dung Đỗ Thị Thu',
  'leader-hoang-van-truong': 'Chân dung Hoàng Văn Trường',
  'team-yearend': 'Tập thể trong dịp cuối năm', 'yearend-gifts': 'Quà tặng dịp cuối năm',
  'culture-birthday': 'Sinh nhật đồng nghiệp', 'recruitment-field': 'Đội ngũ tuyển dụng tại hiện trường',
  'recruitment-event': 'Ngày hội tuyển dụng', community: 'Hoạt động cộng đồng',
  'about-team': 'Tập thể nhân viên Minh Đức', 'contact-team': 'Nhân viên phụ trách liên hệ',
  'field-team': 'Nhân viên làm việc tại hiện trường', 'birthday-gifts': 'Quà sinh nhật đồng nghiệp',
  'red-gifts': 'Quà tặng cho nhân viên', 'event-hall': 'Không gian sự kiện',
  'minhduc-meeting-10s': 'Khung phim cuộc họp', 'minhduc-working-60s': 'Khung phim đội ngũ làm việc',
  'industrial-campus': 'Phối cảnh minh họa khu công nghiệp', 'learning-space': 'Phối cảnh minh họa không gian học tập',
  'business-team': 'Ảnh minh họa nhóm làm việc', 'admissions-seminar': 'Ảnh minh họa hội thảo tuyển sinh',
};
const illustrations = new Set(['industrial-campus', 'learning-space', 'business-team', 'admissions-seminar']);

function seedMedia(): Record<string, MediaAsset> {
  const sources = {
    ...manifest,
    '/WebMinhDuc/assets/editorial/business-team.webp': {width: 960, height: 780},
    '/WebMinhDuc/assets/editorial/admissions-seminar.webp': {width: 960, height: 788},
  };
  const media: Record<string, MediaAsset> = {};
  for (const [src, dimensions] of Object.entries(sources)) {
    if (!src.startsWith('/WebMinhDuc/assets/') || !src.endsWith('.webp')) continue;
    const id = src.slice(src.lastIndexOf('/') + 1);
    const name = id.slice(0, -5);
    const defaultAlt = descriptions[name];
    if (!defaultAlt) continue;
    media[id] = {
      id, src, width: dimensions.width, height: dimensions.height,
      origin: illustrations.has(name) ? 'illustration' : 'company', defaultAlt, defaultCaption: '',
    };
  }
  return media;
}

export function createCmsSeed(): CmsSnapshot {
  const entities: Record<string, CmsEntity> = {};
  function add(id: string, content: CmsContent) { entities[id] = seedEntity(id, content); }
  for (const {image, ...article} of articles) {
    add(article.slug, {
      ...article, kind: 'article', sections: articleSections[article.slug], translations: {},
      image: image && {...image, assetId: image.src.slice(image.src.lastIndexOf('/') + 1), caption: image.caption ?? ''},
    });
  }
  for (const job of jobs) {
    add(job.id, {...job, kind: 'job', status: job.status === 'closed' ? 'closed' : 'active', translations: {}});
  }
  for (const program of educationPrograms) {
    add(program.slug, {...program, kind: 'education', status: 'open', translations: {}});
  }
  add('home-intro', {
    kind: 'block', slug: 'home-intro', title: 'Giới thiệu Minh Đức Vina',
    excerpt: 'Minh Đức kết nối nhà máy phía Bắc với người lao động, từ lúc làm rõ vị trí đến khi hai bên trao đổi về công việc.',
    detail: 'Doanh nghiệp có thể trao đổi về nhân lực theo ca, lao động tay nghề và quy trình quản lý. Minh Đức cũng hỗ trợ người tìm việc và người học tìm hiểu các cơ hội phù hợp.',
    translations: {},
  });
  for (const service of services) {
    add('service-' + service.slug, {
      kind: 'block', slug: service.slug, title: service.title, excerpt: service.short,
      detail: service.card.detail, translations: {},
    });
  }
  return {entities, media: seedMedia(), socialDrafts: [], publishedSeq: 0};
}
