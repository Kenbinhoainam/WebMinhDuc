import type {Article, ArticleSection} from './editorial-data';
import type {Job} from './jobs-data';

export type CmsLocale = 'vi' | 'en' | 'zh-Hans' | 'ko' | 'ja';
export type TranslationContent = {title: string; excerpt: string; sections: ArticleSection[]};
export type CmsTranslation = TranslationContent & {status: 'missing' | 'draft' | 'approved'};
export type Translations = Partial<Record<Exclude<CmsLocale, 'vi'>, CmsTranslation>>;
export type CmsImage = NonNullable<Article['image']> & {assetId: string; caption: string};
export type ArticleContent = Omit<Article, 'image'> & {kind: 'article'; image?: CmsImage; translations: Translations};
export type JobContent = Omit<Job, 'status'> & {kind: 'job'; status: 'active' | 'closed'; translations: Translations};
export type EducationContent = {
  kind: 'education'; slug: string; title: string; mode: string; description: string; detail: string;
  seo: {title: string; description: string}; status: 'open' | 'closed'; translations: Translations;
};
export type BlockContent = {
  kind: 'block'; slug: string; title: string; excerpt: string; detail: string; translations: Translations;
};
export type CmsContent = ArticleContent | JobContent | EducationContent | BlockContent;
export type PublishedVersion = CmsContent & {revisionId: string; publishedSeq: number; publishedAt: string};
export type SourceRef = {
  sourceType: Exclude<CmsContent['kind'], 'block'>; sourceId: string; sourceTitle: string;
  revisionId: string; publishedAt: string;
};
export type CmsEntity = {
  id: string; status: 'draft' | 'review' | 'published';
  draftVersion: CmsContent; publishedVersion: PublishedVersion | null; sourceRef?: SourceRef;
};
export type MediaAsset = {
  id: string; src: string; origin: 'company' | 'illustration'; width: number; height: number;
  defaultAlt: string; defaultCaption: string;
};
export type SocialDraft = {
  id: string; channel: 'facebook' | 'zalo' | 'tiktok'; text: string; sourceRef: SourceRef;
};
export type CmsSnapshot = {
  readonly entities: Readonly<Record<string, CmsEntity>>;
  readonly media: Readonly<Record<string, MediaAsset>>;
  readonly socialDrafts: readonly SocialDraft[];
  readonly publishedSeq: number;
};
export type CmsError = {ok: false; field: string; message: string};
export type CmsResult<T> = {ok: true; value: T} | CmsError;
