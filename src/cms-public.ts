import type {PublishedVersion} from './cms-demo-types';
import type {Locale} from './i18n-runtime/paths';

type Publications = Readonly<Record<string, PublishedVersion>>;
const initial: Publications = Object.freeze({});
let published = initial;
const listeners = new Set<() => void>();

// The public entry only needs references to versions published in this session.
// The editor, revision history and long-form seeds stay in their lazy chunks.
export function recordPublication(version: PublishedVersion) {
  // The homepage introduction is a section. Only service blocks have a detail URL.
  if (version.kind === 'block' && version.slug === 'home-intro') return;
  const prefix = {article: 'news', job: 'jobs', education: 'education', block: 'services'}[version.kind];
  published = Object.freeze({...published, [`/${prefix}/${version.slug}`]: version});
  for (const listener of listeners) listener();
}

export function clearPublications() {
  if (published === initial) return;
  published = initial;
  for (const listener of listeners) listener();
}

export const getPublications = () => published;
export const getServerPublications = () => initial;
export function subscribePublications(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function publishedSummary(version: PublishedVersion, locale: Locale) {
  const lang = locale === 'zh' ? 'zh-Hans' : locale;
  const translation = lang === 'vi' ? undefined : version.translations[lang];
  if (translation?.status === 'approved') {
    return {title: translation.title, description: translation.excerpt, heading: translation.title, lang};
  }
  const seo = 'seo' in version ? version.seo : undefined;
  const excerpt = version.kind === 'job' ? version.intro :
    version.kind === 'education' ? version.description : version.excerpt;
  return {title: seo?.title.trim() || version.title, description: seo?.description.trim() || excerpt, heading: version.title, lang: 'vi'};
}
