import {company} from './company';
import {
  articleSlug,
  getCmsServerSnapshot,
  getCmsSnapshot,
  getPublishedSource,
  subscribeCms,
  type ArticleContent,
  type CmsContent,
  type CmsEntity,
  type CmsResult,
  type CmsSnapshot,
  type PublishedVersion,
  type SocialDraft,
  type SourceRef,
} from './cms-demo-store';
import type {ArticleSection} from './editorial-data';

export type AiChannel = 'website' | 'facebook' | 'zalo' | 'tiktok';
export type AiSocialChannel = SocialDraft['channel'];
export type AiSourceFilter = 'all' | 'article' | 'job' | 'education';
export type AiTone = 'b2b' | 'recruitment' | 'admissions';
export type AiLength = 'short' | 'standard';
export type AiPanelStatus = 'idle' | 'generating' | 'ready' | 'error';

export const AI_CHANNELS: readonly {id: AiChannel; label: string; note?: string}[] = [
  {id: 'website', label: 'Website'},
  {id: 'facebook', label: 'Facebook'},
  {id: 'zalo', label: 'Zalo'},
  {id: 'tiktok', label: 'Kịch bản TikTok', note: 'Kịch bản văn bản — không tạo video'},
];

export const AI_TONES: readonly {id: AiTone; label: string}[] = [
  {id: 'b2b', label: 'Chuyên nghiệp B2B'},
  {id: 'recruitment', label: 'Gần gũi tuyển lao động'},
  {id: 'admissions', label: 'Tư vấn tuyển sinh'},
];

export const AI_LENGTHS: readonly {id: AiLength; label: string}[] = [
  {id: 'short', label: 'Ngắn gọn'},
  {id: 'standard', label: 'Tiêu chuẩn'},
];

export const AI_SOURCE_TYPE_LABELS: Record<SourceRef['sourceType'], string> = {
  article: 'Bài viết',
  job: 'Việc làm',
  education: 'Tuyển sinh',
};

export const AI_SCOPE_DISCLOSURE =
  'Chế độ mô phỏng AI (Demo) — Chức năng AI tạo bản nháp 4 kênh trong CMS là hạng mục mở rộng đã được chọn; prototype mô phỏng có kiểm soát từ bản đã xuất bản mẫu trong CMS. Không gọi API AI bên ngoài, không dùng API key, không phát sinh chi phí và không tự động đăng bài.';

export const AI_PLACEHOLDER_NOTE = '[Marketing bổ sung thông tin đã xác minh nếu cần]';
export const AI_TIKTOK_SCRIPT_NOTE = 'Đầu ra là kịch bản cho đội quay dựng/marketing, không phải tệp video.';
export const AI_SOCIAL_DRAFT_STATUS = 'Nháp chờ marketing đăng thủ công';

export interface AiSourceOption {
  id: string;
  sourceType: SourceRef['sourceType'];
  slug: string;
  displayTitle: string;
  eligible: boolean;
  revisionId: string | null;
  publishedAt: string | null;
  hasPendingDraft: boolean;
  status: CmsEntity['status'];
  openStateLabel?: string;
  cmsEditUrl: string;
}

export interface AiWebsiteDraft {
  title: string;
  excerpt: string;
  sections: ArticleSection[];
  metaTitle: string;
  metaDescription: string;
  category: ArticleContent['category'];
}

export interface AiGenerationBatch {
  id: string;
  sourceRef: SourceRef;
  generatedAt: string;
  tone: AiTone;
  length: AiLength;
  channels: readonly AiChannel[];
  hadPendingDraftAtGeneration: boolean;
  website?: AiWebsiteDraft;
  facebook?: string;
  zalo?: string;
  tiktok?: string;
}

export interface AiComposeOptions {
  channels: readonly AiChannel[];
  tone: AiTone;
  length: AiLength;
  simulateError?: boolean;
}

export interface AiWorkspaceState {
  readonly sourceFilter: AiSourceFilter;
  readonly selectedSourceId: string;
  readonly selectedChannels: readonly AiChannel[];
  readonly tone: AiTone;
  readonly length: AiLength;
  readonly simulateError: boolean;
  readonly activeTab: AiChannel;
  readonly status: AiPanelStatus;
  readonly errorMessage: string | null;
  readonly batches: readonly AiGenerationBatch[];
  readonly activeBatchId: string | null;
}

export interface ClipboardResult {
  ok: boolean;
  message: string;
}

export function suggestAiTone(sourceType: SourceRef['sourceType']): AiTone {
  if (sourceType === 'job') return 'recruitment';
  if (sourceType === 'education') return 'admissions';
  return 'b2b';
}

function stripPublishMetadata(version: PublishedVersion): CmsContent {
  const copy = structuredClone(version) as Record<string, unknown>;
  delete copy.revisionId;
  delete copy.publishedSeq;
  delete copy.publishedAt;
  return copy as unknown as CmsContent;
}

export function hasUnpublishedDraftChanges(entity: CmsEntity): boolean {
  if (!entity.publishedVersion) return false;
  if (entity.status !== 'published') return true;
  return JSON.stringify(entity.draftVersion) !== JSON.stringify(stripPublishMetadata(entity.publishedVersion));
}

function sourceCmsUrl(entity: CmsEntity): string {
  if (entity.draftVersion.kind === 'article') {
    const slug = entity.draftVersion.slug;
    const params = slug === 'new'
      ? new URLSearchParams({section: 'content', tab: 'articles', edit: slug, entity: entity.id})
      : new URLSearchParams({section: 'content', tab: 'articles', edit: slug});
    return '/admin-demo?' + params.toString();
  }
  if (entity.draftVersion.kind === 'job') {
    return '/admin-demo?' + new URLSearchParams({section: 'jobs', tab: 'jobs'}).toString();
  }
  return '/admin-demo?' + new URLSearchParams({section: 'jobs', tab: 'education'}).toString();
}

export function listAiSources(
  state: CmsSnapshot = getCmsSnapshot(),
  filter: AiSourceFilter = 'all',
): AiSourceOption[] {
  const options: AiSourceOption[] = [];
  for (const entity of Object.values(state.entities)) {
    const kind = entity.draftVersion.kind;
    if (kind === 'block') continue;
    if (filter !== 'all' && kind !== filter) continue;
    const published = entity.publishedVersion;
    const eligible = Boolean(published && published.kind !== 'block');
    let openStateLabel: string | undefined;
    if (published?.kind === 'job') {
      openStateLabel = published.status === 'active' ? 'Đang tuyển' : 'Đã đóng';
    } else if (published?.kind === 'education') {
      openStateLabel = published.status === 'open' ? 'Đang mở' : 'Tạm đóng';
    }
    options.push({
      id: entity.id,
      sourceType: kind,
      slug: eligible && published ? published.slug : entity.draftVersion.slug,
      displayTitle: eligible && published ? published.title : entity.draftVersion.title,
      eligible,
      revisionId: eligible && published ? published.revisionId : null,
      publishedAt: eligible && published ? published.publishedAt : null,
      hasPendingDraft: hasUnpublishedDraftChanges(entity),
      status: entity.status,
      openStateLabel,
      cmsEditUrl: sourceCmsUrl(entity),
    });
  }
  return options;
}

interface GroundedFacts {
  sourceType: SourceRef['sourceType'];
  id: string;
  title: string;
  summary: string;
  contextLine: string;
  points: string[];
  category: ArticleContent['category'];
  hashtags: string[];
  sceneSetting: string;
}

function cleanText(text: string | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

function dedupePoints(items: string[], maxCount: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const text = cleanText(raw);
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(text);
    if (out.length >= maxCount) break;
  }
  return out;
}

function extractFactsFromPublished(
  sourceId: string,
  version: Exclude<PublishedVersion, {kind: 'block'}>,
): GroundedFacts {
  if (version.kind === 'article') {
    const sectionPoints: string[] = [];
    for (const sec of version.sections) {
      if (sec.heading && sec.paragraphs[0]) {
        sectionPoints.push(`${cleanText(sec.heading)}: ${cleanText(sec.paragraphs[0])}`);
      } else if (sec.heading) {
        sectionPoints.push(cleanText(sec.heading));
      }
      if (sec.bullets?.length) {
        for (const bullet of sec.bullets.slice(0, 2)) sectionPoints.push(cleanText(bullet));
      }
    }
    return {
      sourceType: 'article',
      id: sourceId,
      title: cleanText(version.title),
      summary: cleanText(version.excerpt),
      contextLine: `Chuyên mục: ${cleanText(version.category)}`,
      points: dedupePoints(sectionPoints, 5),
      category: version.category,
      hashtags: ['#MinhDucVina', '#NhanLucMinhDucVina', '#TinTucNhanSu'],
      sceneSetting: 'Văn phòng tư vấn / điểm trao đổi thông tin của đội ngũ Minh Đức Vina (chèn chữ tóm tắt trên khung hình).',
    };
  }

  if (version.kind === 'job') {
    const meta = [
      `Mã tin: ${version.id}`,
      version.location ? `Địa điểm: ${cleanText(version.location)}` : '',
      version.industrialPark ? `KCN: ${cleanText(version.industrialPark)}` : '',
      (version.employmentType || version.type) ? `Hình thức: ${cleanText(version.employmentType || version.type)}` : '',
      version.salary ? `Mức tham khảo theo tin: ${cleanText(version.salary)}` : '',
      version.shift ? `Ca làm việc: ${cleanText(version.shift)}` : '',
      `Trạng thái tin: ${version.status === 'active' ? 'Đang tuyển' : 'Đã đóng'}`,
    ].filter(Boolean);

    const jobPoints = [
      ...meta.slice(1, 5),
      ...version.tasks.slice(0, 2).map(t => `Công việc: ${cleanText(t)}`),
      ...version.requirements.slice(0, 1).map(r => `Yêu cầu: ${cleanText(r)}`),
      ...version.benefits.slice(0, 2).map(b => `Quyền lợi theo tin: ${cleanText(b)}`),
    ];

    return {
      sourceType: 'job',
      id: version.id,
      title: cleanText(version.title),
      summary: cleanText(version.intro),
      contextLine: meta.slice(0, 4).join(' · '),
      points: dedupePoints(jobPoints, 5),
      category: version.internal ? 'Góc nhân sự' : 'Dành cho người lao động',
      hashtags: ['#MinhDucVina', '#ViecLamKCN', '#TuyenDungMinhDucVina'],
      sceneSetting: 'MC/tư vấn viên giới thiệu nhanh vị trí tuyển dụng tại bàn tiếp nhận, chèn thẻ thông tin địa điểm và mã tin.',
    };
  }

  // education
  const eduSentences = cleanText(version.detail)
    .split(/(?<=[.!?])\s+/)
    .map(cleanText)
    .filter(Boolean);
  const eduPoints = [
    `Hình thức đào tạo: ${cleanText(version.mode)}`,
    `Trạng thái tuyển sinh: ${version.status === 'open' ? 'Đang mở' : 'Tạm đóng'}`,
    ...eduSentences,
  ];
  return {
    sourceType: 'education',
    id: sourceId,
    title: cleanText(version.title),
    summary: cleanText(version.description),
    contextLine: `${cleanText(version.mode)} · ${version.status === 'open' ? 'Đang mở tuyển sinh' : 'Tạm đóng tuyển sinh'}`,
    points: dedupePoints(eduPoints, 5),
    category: 'Dành cho người lao động',
    hashtags: ['#MinhDucVina', '#TuyenSinh', '#DaoTaoNgheNghiep'],
    sceneSetting: 'Góc tư vấn học tập/đào tạo, hiển thị tiêu đề chương trình và các ý chính rõ ràng theo từng nhịp nói.',
  };
}

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1).trimEnd() + '…';
}

function tonePrefix(tone: AiTone): {
  websiteTag: string;
  fbHook: (title: string) => string;
  zaloIntro: string;
  tiktokHook: (title: string) => string;
  ctaLine: string;
} {
  if (tone === 'recruitment') {
    return {
      websiteTag: 'Thông tin tuyển dụng',
      fbHook: title => `Cập nhật cơ hội việc làm minh bạch: ${title}`,
      zaloIntro: 'Thông tin việc làm đã đối chiếu từ bản xuất bản mẫu trên hệ thống:',
      tiktokHook: title => `Bạn đang tìm hiểu về "${title}"? Xem nhanh những điểm quan trọng đã công bố dưới đây.`,
      ctaLine: `Liên hệ ${company.legalName} qua hotline ${company.phone} để được tư vấn trực tiếp và kiểm tra điều kiện phù hợp.`,
    };
  }
  if (tone === 'admissions') {
    return {
      websiteTag: 'Tư vấn tuyển sinh',
      fbHook: title => `Thông tin chương trình đào tạo cần nắm rõ: ${title}`,
      zaloIntro: 'Tóm tắt chương trình tuyển sinh theo bản công bố chính thức trong CMS:',
      tiktokHook: title => `Tìm hiểu "${title}" trong chưa đầy 1 phút với các thông tin đã công bố.`,
      ctaLine: `Đăng ký tư vấn lộ trình học tập cùng ${company.legalName} qua hotline ${company.phone} hoặc email ${company.email}.`,
    };
  }
  return {
    websiteTag: 'Góc nhìn & Cập nhật',
    fbHook: title => `Cập nhật từ ${company.legalName}: ${title}`,
    zaloIntro: 'Tóm tắt nhanh nội dung đã xuất bản dành cho đối tác và người quan tâm:',
    tiktokHook: title => `Điểm cốt lõi cần biết về "${title}" — tổng hợp từ bản đã công bố của Minh Đức Vina.`,
    ctaLine: `Trao đổi nhu cầu nhân lực và nhận tư vấn từ ${company.legalName} qua hotline ${company.phone}.`,
  };
}

function buildWebsiteDraft(
  facts: GroundedFacts,
  sourceRef: SourceRef,
  tone: AiTone,
  length: AiLength,
): AiWebsiteDraft {
  const voice = tonePrefix(tone);
  const pointLimit = length === 'short' ? 2 : 4;
  const selectedPoints = facts.points.slice(0, pointLimit);
  const title = `${voice.websiteTag}: ${facts.title}`;
  const excerpt = facts.summary.length >= 15
    ? `${facts.summary} (Bản nháp tổng hợp từ nguồn ${sourceRef.sourceId} · ${sourceRef.revisionId}.)`
    : `${facts.title} — bản nháp tổng hợp từ phiên bản đã xuất bản ${sourceRef.revisionId} của ${company.legalName}.`;

  const sections: ArticleSection[] = [
    {
      heading: 'Tổng quan từ nguồn đã xuất bản',
      paragraphs: [
        facts.summary || facts.title,
        `${facts.contextLine}. Bản nháp mô phỏng này chỉ trích xuất thông tin có trong phiên bản ${sourceRef.revisionId}.`,
      ],
    },
    {
      heading: 'Các điểm chính cần lưu ý',
      paragraphs: selectedPoints.length
        ? selectedPoints
        : [`Nội dung nguồn hiện chưa liệt kê thêm gạch đầu dòng chi tiết. ${AI_PLACEHOLDER_NOTE}`],
      bullets: selectedPoints.length >= 2 ? selectedPoints : undefined,
    },
  ];

  if (length === 'standard') {
    sections.push({
      heading: `Thông tin liên hệ ${company.legalName}`,
      paragraphs: [
        voice.ctaLine,
        `Văn phòng: ${company.offices[0].address}. Email: ${company.email}. ${AI_PLACEHOLDER_NOTE}`,
      ],
    });
  }

  return {
    title,
    excerpt,
    sections,
    metaTitle: truncateText(`${facts.title} | Minh Đức Vina`, 65),
    metaDescription: truncateText(facts.summary || excerpt, 155),
    category: facts.category,
  };
}

function buildFacebookDraft(
  facts: GroundedFacts,
  sourceRef: SourceRef,
  tone: AiTone,
  length: AiLength,
): string {
  const voice = tonePrefix(tone);
  const bullets = facts.points.slice(0, length === 'short' ? 3 : 4);
  const bulletLines = bullets.length
    ? bullets.map(item => `• ${item}`)
    : [`• ${facts.summary || facts.title}`, `• ${AI_PLACEHOLDER_NOTE}`];
  const lines = [
    voice.fbHook(facts.title),
    '',
    facts.summary,
    '',
    ...bulletLines,
    ...(bullets.length < 3 ? [`• ${AI_PLACEHOLDER_NOTE}`] : []),
    '',
    voice.ctaLine,
    `Hotline: ${company.phone} | Email: ${company.email}`,
    `Nguồn tham chiếu nội bộ: ${sourceRef.sourceId} (${sourceRef.revisionId})`,
    '',
    facts.hashtags.join(' '),
  ];
  return lines.filter((line, i, arr) => !(line === '' && arr[i - 1] === '')).join('\n');
}

function buildZaloDraft(
  facts: GroundedFacts,
  sourceRef: SourceRef,
  tone: AiTone,
  length: AiLength,
): string {
  const voice = tonePrefix(tone);
  const points = facts.points.slice(0, length === 'short' ? 3 : 5);
  const coreLines = points.length
    ? points.map((item, idx) => `${idx + 1}. ${item}`)
    : [`1. ${facts.summary || facts.title}`, `2. ${AI_PLACEHOLDER_NOTE}`];
  return [
    `TIÊU ĐỀ NGẮN: ${facts.title}`,
    '',
    voice.zaloIntro,
    ...coreLines,
    ...(points.length < 3 ? [`${coreLines.length + 1}. ${AI_PLACEHOLDER_NOTE}`] : []),
    '',
    'HƯỚNG DẪN LIÊN HỆ:',
    `- Đơn vị: ${company.legalName}`,
    `- Hotline: ${company.phone}`,
    `- Zalo chính thức: ${company.zalo}`,
    `- Phiên bản nguồn: ${sourceRef.sourceId} · ${sourceRef.revisionId}`,
  ].join('\n');
}

function buildTikTokScriptDraft(
  facts: GroundedFacts,
  sourceRef: SourceRef,
  tone: AiTone,
  length: AiLength,
): string {
  const voice = tonePrefix(tone);
  const duration = length === 'short' ? '25–30 giây' : '35–45 giây';
  const mainInfo = facts.summary || facts.title;
  const highlights = facts.points.slice(0, length === 'short' ? 2 : 3);
  const highlightText = highlights.length
    ? highlights.join(' | ')
    : `${facts.contextLine}. ${AI_PLACEHOLDER_NOTE}`;
  return [
    'KỊCH BẢN TIKTOK (VĂN BẢN — KHÔNG TẠO VIDEO)',
    `Thời lượng gợi ý: ${duration}`,
    `Góc quay / Bối cảnh gợi ý: ${facts.sceneSetting}`,
    `Nguồn đã xuất bản: ${sourceRef.sourceId} · ${sourceRef.revisionId}`,
    '',
    `[0–3s · Hook]`,
    voice.tiktokHook(facts.title),
    '',
    `[3–15s · Thông tin chính]`,
    `${mainInfo} (${facts.contextLine}).`,
    '',
    `[15–30s · Điểm nổi bật từ nguồn]`,
    highlightText,
    '',
    `[30–40s · CTA]`,
    `${voice.ctaLine} Nhấn theo dõi kênh hoặc gọi hotline ${company.phone}.`,
    '',
    `Ghi chú: ${AI_TIKTOK_SCRIPT_NOTE}`,
  ].join('\n');
}

let batchSequence = 0;

export function composeAiDrafts(
  sourceId: string,
  options: AiComposeOptions,
): CmsResult<AiGenerationBatch> {
  if (!options.channels.length) {
    return {ok: false, field: 'channels', message: 'Chọn ít nhất một kênh đầu ra để tạo bản nháp mô phỏng.'};
  }
  const snapshot = getCmsSnapshot();
  const entity = Object.hasOwn(snapshot.entities, sourceId) ? snapshot.entities[sourceId] : undefined;
  const published = getPublishedSource(sourceId);
  if (!published) {
    return {
      ok: false,
      field: 'source',
      message: 'Nguồn này chưa từng xuất bản (chỉ có bản nháp). Trợ lý AI chỉ được đọc phiên bản đã xuất bản mẫu; hãy mở nguồn trong CMS và xuất bản trước.',
    };
  }
  if (options.simulateError) {
    return {
      ok: false,
      field: 'network',
      message: 'Mô phỏng lỗi kết nối Trợ lý AI mẫu: không thể tạo bản nháp lúc này. Nguồn và tùy chọn vẫn được giữ nguyên — hãy bấm Thử lại.',
    };
  }

  const facts = extractFactsFromPublished(sourceId, published.version);
  const channels = [...options.channels];
  const batch: AiGenerationBatch = {
    id: 'AI-RUN-' + (++batchSequence),
    sourceRef: structuredClone(published.sourceRef),
    generatedAt: new Date().toISOString(),
    tone: options.tone,
    length: options.length,
    channels,
    hadPendingDraftAtGeneration: entity ? hasUnpublishedDraftChanges(entity) : false,
    ...(channels.includes('website')
      ? {website: buildWebsiteDraft(facts, published.sourceRef, options.tone, options.length)}
      : {}),
    ...(channels.includes('facebook')
      ? {facebook: buildFacebookDraft(facts, published.sourceRef, options.tone, options.length)}
      : {}),
    ...(channels.includes('zalo')
      ? {zalo: buildZaloDraft(facts, published.sourceRef, options.tone, options.length)}
      : {}),
    ...(channels.includes('tiktok')
      ? {tiktok: buildTikTokScriptDraft(facts, published.sourceRef, options.tone, options.length)}
      : {}),
  };
  return {ok: true, value: batch};
}

export function buildWebsiteArticleContent(
  draft: AiWebsiteDraft,
  state: CmsSnapshot = getCmsSnapshot(),
): ArticleContent {
  const baseSlug = articleSlug(draft.title) || 'nhap-ai';
  const existingSlugs = new Set(
    Object.values(state.entities)
      .filter(item => item.draftVersion.kind === 'article')
      .map(item => item.draftVersion.slug),
  );
  let slug = baseSlug;
  let suffix = 2;
  while (existingSlugs.has(slug)) {
    slug = `${baseSlug}-ai-${suffix++}`;
  }
  return {
    kind: 'article',
    title: draft.title,
    slug,
    category: draft.category,
    excerpt: draft.excerpt,
    date: '',
    seo: {
      title: draft.metaTitle,
      description: draft.metaDescription,
    },
    sections: draft.sections.map(section => {
      const cleaned = section.paragraphs.map(p => p.trim()).filter(Boolean);
      return {
        heading: section.heading,
        paragraphs: cleaned.length ? cleaned : [''],
        ...(section.bullets?.length ? {bullets: [...section.bullets]} : {}),
      };
    }),
    translations: {},
  };
}

export async function copyTextToClipboard(
  text: string,
  clipboardOverride?: {writeText(value: string): Promise<void>},
): Promise<ClipboardResult> {
  if (!text.trim()) {
    return {ok: false, message: 'Không có nội dung để sao chép.'};
  }
  const api = clipboardOverride ?? (typeof navigator !== 'undefined' ? navigator.clipboard : undefined);
  if (api && typeof api.writeText === 'function') {
    try {
      await api.writeText(text);
      return {ok: true, message: 'Đã sao chép đúng nội dung đã chỉnh sửa vào bộ nhớ tạm.'};
    } catch {
      return {
        ok: false,
        message: 'Không thể tự động sao chép vào bộ nhớ tạm (trình duyệt từ chối quyền clipboard). Hãy chọn văn bản trong khung và nhấn Ctrl+C / Cmd+C để sao chép thủ công.',
      };
    }
  }
  if (typeof document !== 'undefined' && typeof document.execCommand === 'function') {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      if (ok) {
        return {ok: true, message: 'Đã sao chép đúng nội dung đã chỉnh sửa vào bộ nhớ tạm.'};
      }
    } catch {
      document.body.removeChild(area);
    }
  }
  return {
    ok: false,
    message: 'Trình duyệt không hỗ trợ sao chép tự động. Hãy chọn văn bản trong khung và nhấn Ctrl+C / Cmd+C để sao chép thủ công.',
  };
}

function createInitialWorkspace(): AiWorkspaceState {
  const firstPublished = listAiSources(getCmsServerSnapshot()).find(item => item.eligible);
  return {
    sourceFilter: 'all',
    selectedSourceId: firstPublished?.id ?? '',
    selectedChannels: ['website', 'facebook', 'zalo', 'tiktok'],
    tone: firstPublished ? suggestAiTone(firstPublished.sourceType) : 'b2b',
    length: 'standard',
    simulateError: false,
    activeTab: 'website',
    status: 'idle',
    errorMessage: null,
    batches: [],
    activeBatchId: null,
  };
}

const initialWorkspace = createInitialWorkspace();
let workspace: AiWorkspaceState = initialWorkspace;
const workspaceListeners = new Set<() => void>();

function notifyWorkspace() {
  for (const listener of workspaceListeners) listener();
}

export function getAiWorkspaceSnapshot(): AiWorkspaceState {
  return workspace;
}

export function getAiWorkspaceServerSnapshot(): AiWorkspaceState {
  return initialWorkspace;
}

export function subscribeAiWorkspace(listener: () => void) {
  workspaceListeners.add(listener);
  return () => { workspaceListeners.delete(listener); };
}

export function updateAiWorkspace(patch: Partial<AiWorkspaceState>) {
  workspace = {...workspace, ...patch};
  notifyWorkspace();
}

export function recordAiBatch(batch: AiGenerationBatch) {
  workspace = {
    ...workspace,
    status: 'ready',
    errorMessage: null,
    batches: [batch, ...workspace.batches],
    activeBatchId: batch.id,
    activeTab: batch.channels.includes(workspace.activeTab) ? workspace.activeTab : batch.channels[0],
  };
  notifyWorkspace();
}

export function updateBatchWebsite(batchId: string, updater: (current: AiWebsiteDraft) => AiWebsiteDraft) {
  workspace = {
    ...workspace,
    batches: workspace.batches.map(batch =>
      batch.id === batchId && batch.website
        ? {...batch, website: updater(batch.website)}
        : batch,
    ),
  };
  notifyWorkspace();
}

export function updateBatchSocial(batchId: string, channel: AiSocialChannel, editedText: string) {
  workspace = {
    ...workspace,
    batches: workspace.batches.map(batch =>
      batch.id === batchId ? {...batch, [channel]: editedText} : batch,
    ),
  };
  notifyWorkspace();
}

export function clearAiWorkspace() {
  batchSequence = 0;
  workspace = createInitialWorkspace();
  notifyWorkspace();
}

// Keep the AI workspace strictly synchronized with the shared CMS session reset.
subscribeCms(() => {
  if (getCmsSnapshot() === getCmsServerSnapshot()) {
    clearAiWorkspace();
  }
});
