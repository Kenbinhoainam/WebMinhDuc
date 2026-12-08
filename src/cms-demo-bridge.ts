import type { DemoRecord } from './admin-demo-data';

export const DEMO_BRIDGE_STORAGE_KEY = 'mdv.demo.bridge.v1';

export interface BridgeSubmissionRecord {
  id: string;
  referenceCode: string;
  type: 'F01' | 'F02' | 'F03' | 'F04' | 'F05' | 'F06';
  contactName: string;
  phoneMasked: string;
  phoneLast3: string;
  phoneFingerprint: string;
  emailMasked: string | null;
  company: string;
  context: string;
  jobCode?: string;
  programCode?: string;
  sourcePath: string;
  locale: string;
  attachmentMeta: Array<{ name: string; sizeBytes: number; mimeType: string }>;
  detailSummary: string;
  createdAtIso: string;
}

export interface BridgePublishedJob {
  id: string;
  code: string;
  title: string;
  perk: string;
  park: string;
  shift: string;
  category: string;
  positions: number;
  deadline: string;
  status: 'ACTIVE';
  internal: boolean;
  summary: string;
  requirements: string[];
}

export interface BridgePublishedArticleTranslation {
  title: string;
  sapo: string;
  body: string;
  seoTitle: string;
  seoDesc: string;
  approved: boolean;
}

export interface BridgePublishedArticle {
  id: string;
  slug: string;
  title: string;
  sapo: string;
  categoryId: 'LABOR_NEWS' | 'CORPORATE_ACTIVITIES';
  categoryLabel: string;
  isFeatured?: boolean;
  tags: string[];
  updatedAt: string;
  publishedAt: string;
  coverMediaPath: string;
  coverAlt: string;
  blocks: Array<{
    id: string;
    type: string;
    level?: 2 | 3;
    ordered?: boolean;
    text?: string;
    items?: string[];
    src?: string;
    alt?: string;
    caption?: string;
    tone?: string;
  }>;
  translations: Partial<Record<'en' | 'zh-Hans' | 'ko' | 'ja', BridgePublishedArticleTranslation>>;
}

export interface BridgeCorporateProfile {
  heading: string;
  summary: string;
  brochureFile: string;
  ctaLabel: string;
  updatedAt: string;
}

export interface BridgePublishedPageSummary {
  key: string;
  title: string;
  path: string;
  updatedAt: string;
  sections: Array<{
    key: string;
    label: string;
    headline: string;
    body: string;
    ctaLabel: string;
  }>;
}

export interface BridgeAdmissionSummary {
  id: string;
  code: string;
  title: string;
  partnerOrUnit: string;
  location: string;
  intakeWindow: string;
  slots: number;
  status: 'ACTIVE' | 'DRAFT' | 'CLOSED';
}

export type BridgeLocaleKey = 'vi' | 'en' | 'zh' | 'ko' | 'ja';
export type BridgeLocalizedText = Record<BridgeLocaleKey, string>;

export interface BridgeHistoryMilestone {
  id: string;
  order: number;
  yearOrStage: string;
  badge: BridgeLocalizedText;
  title: BridgeLocalizedText;
  summary: BridgeLocalizedText;
  detail: BridgeLocalizedText;
  image: string;
  imageAlt: BridgeLocalizedText;
  visible: boolean;
  featured: boolean;
}

export interface BridgeHistoryTimelineData {
  sectionHeading: BridgeLocalizedText;
  spotlightNote: BridgeLocalizedText;
  items: BridgeHistoryMilestone[];
}

export interface BridgeAboutCorporateData {
  openLetter: {
    heading: BridgeLocalizedText;
    salutation: BridgeLocalizedText;
    paragraphs: BridgeLocalizedText[];
    signoff: BridgeLocalizedText;
    signature: BridgeLocalizedText;
  };
  vision: { heading: BridgeLocalizedText; body: BridgeLocalizedText };
  mission: {
    heading: BridgeLocalizedText;
    pillars: Array<{ id: string; title: BridgeLocalizedText; text: BridgeLocalizedText }>;
  };
  coreValues: {
    heading: BridgeLocalizedText;
    items: Array<{
      kind: 'dedication' | 'professional' | 'dynamic' | 'companion' | 'sustainable';
      vi: string;
      en: string;
      text: BridgeLocalizedText;
    }>;
  };
  leadership: {
    heading: BridgeLocalizedText;
    members: Array<{
      id: string;
      name: string;
      role: BridgeLocalizedText;
      branch: BridgeLocalizedText;
      image: string;
      alt: BridgeLocalizedText;
      bio: BridgeLocalizedText;
    }>;
  };
  corporateProfile: {
    eyebrow: BridgeLocalizedText;
    kicker: BridgeLocalizedText;
    heading: string;
    summary: string;
    brochureFile: string;
    ctaLabel: string;
  };
}

export interface BridgeHomePageData {
  hero: {
    title: BridgeLocalizedText;
    subtitle: BridgeLocalizedText;
    primaryCtaLabel: BridgeLocalizedText;
    secondaryCtaLabel: BridgeLocalizedText;
  };
  about: {
    eyebrow: BridgeLocalizedText;
    heading: BridgeLocalizedText;
    lead: BridgeLocalizedText;
    detail: BridgeLocalizedText;
    primaryCtaLabel: BridgeLocalizedText;
    secondaryCtaLabel: BridgeLocalizedText;
  };
  metrics: Array<{
    id: string;
    value: number;
    suffix?: string;
    pad?: number;
    label: BridgeLocalizedText;
    to: string;
  }>;
  contactCta: {
    eyebrow: BridgeLocalizedText;
    heading: BridgeLocalizedText;
    highlight: BridgeLocalizedText;
    lead: BridgeLocalizedText;
  };
}

export interface BridgeContactPageData {
  mastheadTitle: BridgeLocalizedText;
  mastheadDescription: BridgeLocalizedText;
  generalFormHeading: BridgeLocalizedText;
  f01FormHeading: BridgeLocalizedText;
  formLead: BridgeLocalizedText;
  offices: Array<{ id: string; name: string; address: BridgeLocalizedText }>;
}

export interface BridgeStructuredSection<T> {
  updatedAt: string;
  publishedAt: string | null;
  hasUnpublishedChanges: boolean;
  draft: T;
  published: T;
}

export interface BridgeStructuredContentPayload {
  historyTimeline: BridgeStructuredSection<BridgeHistoryTimelineData>;
  aboutCorporate: BridgeStructuredSection<BridgeAboutCorporateData>;
  homePage: BridgeStructuredSection<BridgeHomePageData>;
  contactPage: BridgeStructuredSection<BridgeContactPageData>;
}

export interface DemoBridgePayload {
  version: 1;
  resetNonce: number;
  submissionSeq?: number;
  clockOffsetDays: number;
  submissions: BridgeSubmissionRecord[];
  publishedJobs: BridgePublishedJob[];
  publishedArticles: BridgePublishedArticle[];
  publishedPages: BridgePublishedPageSummary[];
  corporateProfile: BridgeCorporateProfile | null;
  admissions: BridgeAdmissionSummary[];
  structuredContent?: BridgeStructuredContentPayload | null;
}

function emptyBridgePayload(): DemoBridgePayload {
  return {
    version: 1,
    resetNonce: 0,
    submissionSeq: 0,
    clockOffsetDays: 0,
    submissions: [],
    publishedJobs: [],
    publishedArticles: [],
    publishedPages: [],
    corporateProfile: null,
    admissions: [],
    structuredContent: null,
  };
}

const FREE_TEXT_PHONE_RE = /(?:\+84|0)(?:[\s.\-]*\d){8,10}\b/g;
const FREE_TEXT_EMAIL_RE = /\b[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const MASKED_EMAIL_RE = /^[^@\s]+\*\*\*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i;

function redactText(value: unknown, maxLen = 180): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\b\d{9,12}\b/g, '[ID-REDACTED]')
    .replace(FREE_TEXT_PHONE_RE, '[PHONE-REDACTED]')
    .replace(FREE_TEXT_EMAIL_RE, (m) => (MASKED_EMAIL_RE.test(m) ? m : '[EMAIL-REDACTED]'))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeSafeBridgePath(raw: unknown, fallback = '/'): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (/^\/(?![/\\])/.test(cleaned)) return cleaned.slice(0, 200);
  return fallback;
}

export function maskEmailForBridge(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const at = trimmed.indexOf('@');
  if (at <= 0 || at === trimmed.length - 1) return null;
  const domain = trimmed.slice(at + 1).replace(/[\u0000-\u001F\s]/g, '').slice(0, 64);
  if (!domain.includes('.')) return null;
  return `${trimmed[0]}***@${domain}`;
}

export function computePhoneFingerprint(rawPhone: string): string {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return 'fnv:empty';
  const tail9 = digits.length >= 9 ? digits.slice(-9) : digits;
  const normalized = digits.length >= 9 ? `84${tail9}` : digits;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < normalized.length; i += 1) {
    const code = normalized.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `fnv:${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function extractMaskedPhone(rawPhone: string): { masked: string; last3: string } {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  const last3 = (digits.slice(-3) || '000').padStart(3, '0');
  return {
    masked: `+84 ••• ••• ${last3}`,
    last3,
  };
}

export function readDemoBridge(): DemoBridgePayload {
  if (typeof window === 'undefined') return emptyBridgePayload();
  try {
    const raw = window.localStorage.getItem(DEMO_BRIDGE_STORAGE_KEY);
    if (!raw) return emptyBridgePayload();
    const parsed = JSON.parse(raw) as Partial<DemoBridgePayload> | null;
    if (!parsed || parsed.version !== 1) return emptyBridgePayload();
    return {
      version: 1,
      resetNonce: typeof parsed.resetNonce === 'number' && Number.isFinite(parsed.resetNonce) ? Math.max(0, Math.floor(parsed.resetNonce)) : 0,
      submissionSeq: typeof parsed.submissionSeq === 'number' && Number.isFinite(parsed.submissionSeq) ? Math.max(0, Math.floor(parsed.submissionSeq)) : 0,
      clockOffsetDays: typeof parsed.clockOffsetDays === 'number' && Number.isFinite(parsed.clockOffsetDays) ? Math.max(-365, Math.min(365, Math.trunc(parsed.clockOffsetDays))) : 0,
      submissions: Array.isArray(parsed.submissions)
        ? parsed.submissions
            .filter((s): s is BridgeSubmissionRecord => Boolean(s && typeof s === 'object' && typeof s.id === 'string'))
            .map((s) => ({
              ...s,
              contactName: redactText(s.contactName, 80) || 'Khách demo',
              company: redactText(s.company, 120) || 'Khách demo Website',
              context: redactText(s.context, 160),
              sourcePath: sanitizeSafeBridgePath(s.sourcePath, '/'),
              detailSummary: redactText(s.detailSummary, 260),
            }))
        : [],
      publishedJobs: Array.isArray(parsed.publishedJobs) ? parsed.publishedJobs : [],
      publishedArticles: Array.isArray(parsed.publishedArticles) ? parsed.publishedArticles : [],
      publishedPages: Array.isArray(parsed.publishedPages) ? parsed.publishedPages : [],
      corporateProfile: parsed.corporateProfile ?? null,
      admissions: Array.isArray(parsed.admissions) ? parsed.admissions : [],
      structuredContent:
        parsed.structuredContent && typeof parsed.structuredContent === 'object'
          ? parsed.structuredContent
          : null,
    };
  } catch {
    return emptyBridgePayload();
  }
}

export function peekNextBridgeSequence(): number {
  if (typeof window === 'undefined') return 1;
  const current = readDemoBridge();
  return Math.max(current.submissionSeq ?? 0, current.submissions.length) + 1;
}

export function writeDemoBridge(payload: DemoBridgePayload): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(DEMO_BRIDGE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function appendPublicBridgeSubmission(record: DemoRecord, locale = 'vi'): BridgeSubmissionRecord | null {
  if (typeof window === 'undefined') return null;
  const current = readDemoBridge();
  const { masked, last3 } = extractMaskedPhone(record.phone);
  const fingerprint = computePhoneFingerprint(record.phone);
  const fields = record.fields ?? {};
  const company = redactText(fields.company || (record.type === 'F01' ? 'Doanh nghiệp liên hệ (Demo)' : 'Khách demo Website'), 120);
  const rawContext =
    fields.service ||
    fields.location ||
    fields.program ||
    fields.track ||
    fields.position ||
    record.detail ||
    record.source;
  const suffixNum = record.id.replace(/\D/g, '') || '001';
  const formType: BridgeSubmissionRecord['type'] = /^F0[1-6]$/.test(record.type)
    ? (record.type as BridgeSubmissionRecord['type'])
    : 'F02';
  const refCode = `MDV-${formType}-D${suffixNum}`;
  const isJob = formType === 'F03' || formType === 'F04';
  const isProgram = formType === 'F05' || formType === 'F06';

  const nextSub: BridgeSubmissionRecord = {
    id: record.id,
    referenceCode: refCode,
    type: formType,
    contactName: redactText(record.name, 80) || 'Khách demo',
    phoneMasked: masked,
    phoneLast3: last3,
    phoneFingerprint: fingerprint,
    emailMasked: maskEmailForBridge(fields.email),
    company: company || 'Khách demo Website',
    context: redactText(rawContext, 160) || `Gửi từ ${record.source}`,
    jobCode: isJob && record.linkId && record.linkId !== '—' ? redactText(record.linkId, 48) : undefined,
    programCode:
      isProgram && record.linkId && record.linkId !== '—' && record.linkId !== 'other'
        ? redactText(record.linkId, 48)
        : undefined,
    sourcePath: redactText(record.source, 96) || '/',
    locale: redactText(locale, 8) || 'vi',
    attachmentMeta: [],
    detailSummary: redactText(record.detail || fields.notes || fields.question || fields.message || '', 260),
    createdAtIso: new Date().toISOString(),
  };

  const numericId = Number(record.id.replace(/\D/g, '')) || 0;
  const nextSeq = Math.max(current.submissionSeq ?? 0, current.submissions.length, numericId);
  const nextPayload: DemoBridgePayload = {
    ...current,
    submissionSeq: nextSeq,
    submissions: [...current.submissions.filter((item) => item.id !== nextSub.id), nextSub].slice(-40),
  };
  writeDemoBridge(nextPayload);
  return nextSub;
}

export function clearBridgeSubmissions(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.localStorage.getItem(DEMO_BRIDGE_STORAGE_KEY) === null) return;
  } catch {
    return;
  }
  const current = readDemoBridge();
  if (current.submissions.length === 0 && (current.submissionSeq ?? 0) === 0) return;
  writeDemoBridge({
    ...current,
    resetNonce: current.resetNonce + 1,
    submissionSeq: 0,
    submissions: [],
  });
}

export function isDemoPreviewMode(search: string): boolean {
  if (!search) return false;
  try {
    return new URLSearchParams(search).get('demoPreview') === '1';
  } catch {
    return false;
  }
}

export function isDraftPreviewMode(search: string): boolean {
  if (!search) return false;
  try {
    const params = new URLSearchParams(search);
    return params.get('demoPreview') === '1' && params.get('previewDraft') === '1';
  } catch {
    return false;
  }
}

const SAFE_BRIDGE_ASSET_PATH_RE =
  /^\/(?:assets|media|admin-demo\/media)\/[a-z0-9/_\-.]+\.(?:webp|avif|png|jpe?g)$/i;
// Split literal so WORKERS_CI adaptHostingPaths does not strip matching incoming CMS paths.
const LEGACY_PAGES_BASE_PREFIX = '/Web' + 'MinhDuc';

function sanitizeBridgeRelativeAsset(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (
    !cleaned ||
    cleaned.includes('..') ||
    cleaned.includes('%') ||
    cleaned.includes('\\') ||
    cleaned.includes('?') ||
    cleaned.includes('#') ||
    /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(cleaned)
  ) {
    return null;
  }
  let normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  if (normalized.startsWith(`${LEGACY_PAGES_BASE_PREFIX}/`)) {
    normalized = normalized.slice(LEGACY_PAGES_BASE_PREFIX.length);
  }
  return SAFE_BRIDGE_ASSET_PATH_RE.test(normalized) ? normalized : null;
}

export function resolveBridgeMediaSrc(mediaPath?: string | null): string {
  const baseUrl = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/WebMinhDuc/';
  const siteBase = baseUrl.replace(/\/+$/, '');
  const fallback = `${siteBase}/assets/minhduc-working-60s.webp`;
  const normalized = sanitizeBridgeRelativeAsset(mediaPath);
  if (!normalized) return fallback;
  if (normalized.startsWith('/admin-demo/media/')) {
    return `${siteBase}${normalized}`;
  }
  if (normalized.startsWith('/media/')) {
    return `${siteBase}/admin-demo${normalized}`;
  }
  return fallback;
}

export function resolveBridgeStructuredAssetSrc(assetPath?: string | null, fallbackPath?: string): string {
  const baseUrl = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/WebMinhDuc/';
  const siteBase = baseUrl.replace(/\/+$/, '');
  const defaultFallback = fallbackPath || `${siteBase}/assets/minhduc-meeting-10s.webp`;
  const normalized = sanitizeBridgeRelativeAsset(assetPath);
  if (!normalized) return defaultFallback;
  if (normalized.startsWith('/assets/')) {
    return `${siteBase}${normalized}`;
  }
  if (normalized.startsWith('/media/') || normalized.startsWith('/admin-demo/media/')) {
    return resolveBridgeMediaSrc(normalized);
  }
  return defaultFallback;
}

export function stripDemoPreviewParam(pathname: string, search: string, hash = ''): string {
  const params = new URLSearchParams(search);
  params.delete('demoPreview');
  params.delete('previewDraft');
  const qs = params.toString();
  return `${pathname}${qs ? `?${qs}` : ''}${hash}`;
}
