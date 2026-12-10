import { useLocation } from 'react-router-dom';
import {
  isDraftPreviewMode,
  type BridgeAboutCorporateData,
  type BridgeContactPageData,
  type BridgeHistoryTimelineData,
  type BridgeHomePageData,
  type BridgeLocaleKey,
  type BridgeLocalizedText,
  type BridgeStructuredSection,
} from './cms-demo-bridge';
import { useClientDemoBridge } from './DemoPreviewBanner';
import type { Locale } from './i18n';

export interface ActiveStructuredPreview {
  demoPreview: boolean;
  previewDraft: boolean;
  historyTimeline: BridgeHistoryTimelineData | null;
  aboutCorporate: BridgeAboutCorporateData | null;
  homePage: BridgeHomePageData | null;
  contactPage: BridgeContactPageData | null;
}

function selectSectionVariant<T>(
  section: BridgeStructuredSection<T> | undefined | null,
  previewDraft: boolean,
  isValid: (value: unknown) => value is T,
): T | null {
  if (!section || typeof section !== 'object') return null;
  const candidate = previewDraft ? section.draft : section.published;
  return isValid(candidate) ? candidate : null;
}

function isHistoryValid(v: unknown): v is BridgeHistoryTimelineData {
  const d = v as Partial<BridgeHistoryTimelineData> | null;
  return Boolean(d && typeof d === 'object' && Array.isArray(d.items));
}

function isAboutValid(v: unknown): v is BridgeAboutCorporateData {
  const d = v as Partial<BridgeAboutCorporateData> | null;
  return Boolean(
    d &&
      typeof d === 'object' &&
      d.openLetter &&
      Array.isArray(d.openLetter.paragraphs) &&
      d.vision &&
      d.mission &&
      Array.isArray(d.mission.pillars) &&
      d.coreValues &&
      d.leadership &&
      d.corporateProfile,
  );
}

function isHomeValid(v: unknown): v is BridgeHomePageData {
  const d = v as Partial<BridgeHomePageData> | null;
  return Boolean(
    d && typeof d === 'object' && d.hero && d.about && Array.isArray(d.metrics) && d.contactCta,
  );
}

function isContactValid(v: unknown): v is BridgeContactPageData {
  const d = v as Partial<BridgeContactPageData> | null;
  return Boolean(d && typeof d === 'object' && Array.isArray(d.offices));
}

export function useStructuredPreviewContent(): ActiveStructuredPreview {
  const { search } = useLocation();
  const { demoPreview, bridge } = useClientDemoBridge();
  const previewDraft = isDraftPreviewMode(search);

  if (!demoPreview || !bridge?.structuredContent) {
    return {
      demoPreview,
      previewDraft,
      historyTimeline: null,
      aboutCorporate: null,
      homePage: null,
      contactPage: null,
    };
  }

  return {
    demoPreview: true,
    previewDraft,
    historyTimeline: selectSectionVariant(bridge.structuredContent.historyTimeline, previewDraft, isHistoryValid),
    aboutCorporate: selectSectionVariant(bridge.structuredContent.aboutCorporate, previewDraft, isAboutValid),
    homePage: selectSectionVariant(bridge.structuredContent.homePage, previewDraft, isHomeValid),
    contactPage: selectSectionVariant(bridge.structuredContent.contactPage, previewDraft, isContactValid),
  };
}

export function pickBridgeLocalized(
  value: Partial<BridgeLocalizedText> | string | undefined | null,
  locale: Locale | BridgeLocaleKey | string,
  fallback: string,
): string {
  if (!value) return fallback;
  if (typeof value === 'string') return value.trim() || fallback;
  const key: BridgeLocaleKey =
    locale === 'zh-Hans' || locale === 'zh'
      ? 'zh'
      : locale === 'en' || locale === 'ko' || locale === 'ja'
        ? locale
        : 'vi';
  const chosen = value[key];
  if (typeof chosen === 'string' && chosen.trim()) return chosen.trim();
  if (typeof value.vi === 'string' && value.vi.trim()) return value.vi.trim();
  return fallback;
}
