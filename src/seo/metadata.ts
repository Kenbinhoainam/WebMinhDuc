import {seo, ORIGIN} from './routes';
import {articleHref, articles} from '../editorial-data';
import type {PublishedVersion} from '../cms-demo-types';
import {publishedSummary} from '../cms-public';
import {contentLocale, languageTags, locales, localizedPath, type Locale} from '../i18n-runtime/paths';
import {translate} from '../i18n-runtime/catalog';

const brand = 'Minh Đức Vina';
const brandSuffix = ` | ${brand}`;

/** Used by both the static renderer and client navigation. All inputs are request-local. */
export function localizedSeo(path:string, publicLocale:Locale, version?:PublishedVersion) {
 const locale = contentLocale(path, publicLocale);
 const summary = version && publishedSummary(version, locale);
 const source=seo(path);
 const localize=(value:unknown):unknown=>{
  if(typeof value==='string') return translate(value,locale);
  if(Array.isArray(value)) return value.map(localize);
  if(value && typeof value==='object') return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,localize(v)]));
  return value;
 };
 const canonicalPath = source.url.slice(ORIGIN.length);
 const url = ORIGIN + localizedPath(canonicalPath, publicLocale);
 const alternates = locales.map(lang => ({
   hrefLang: languageTags[lang],
   href: ORIGIN + localizedPath(canonicalPath, lang),
 }));
 alternates.push({hrefLang: 'x-default', href: source.url});
 const originalTitle = source.title.endsWith(brandSuffix) ? source.title.slice(0, -brandSuffix.length) : source.title;
 const pageTitle = (summary?.title ?? translate(originalTitle, locale)).trimEnd();
 const title = pageTitle.endsWith(brand) ? pageTitle : pageTitle + brandSuffix;
 const description=summary?.description ?? translate(source.description,locale);
 const language=summary?.lang ?? languageTags[locale];
 const article = version?.kind === 'article' ? version : canonicalPath.startsWith('/news/') ? articles.find(item => articleHref(item.slug) === canonicalPath) : undefined;
 const image = article?.image ? new URL(article.image.src, ORIGIN).href : source.image;
 const json=localize(source.json) as typeof source.json;
 for(const node of json['@graph']) {
  if(node['@type']==='WebPage') Object.assign(node,{'@id':url+'#webpage',url,name:title,description,inLanguage:language});
  if(node['@type']==='WebSite') node.inLanguage=languageTags[locale];
  if(node['@type']==='BreadcrumbList' && Array.isArray(node.itemListElement)) for(const item of node.itemListElement) {
   if (summary && item.item === source.url) item.name = summary.heading;
   if(typeof item.item==='string' && item.item.startsWith(ORIGIN)) item.item=ORIGIN+localizedPath(item.item.slice(ORIGIN.length),publicLocale);
  }
 }
 if (article) {
  json['@graph'].push({
   '@type':'Article', '@id':url+'#article', mainEntityOfPage:{'@id':url+'#webpage'},
   headline:summary?.heading ?? translate(article.title,locale), description:summary?.description ?? translate(article.excerpt,locale),
   articleSection:translate(article.category,locale), datePublished:article.date, inLanguage:language,
   publisher:{'@id':ORIGIN+'/#organization'}, ...(article.image && {image}),
  });
 }
 const socialTags = {
  'og:type':article ? 'article' : 'website', 'og:title':title, 'og:description':description, 'og:url':url, 'og:image':image,
  'twitter:card':article?.image ? 'summary_large_image' : 'summary', 'twitter:title':title, 'twitter:description':description, 'twitter:image':image,
 };
 return {...source,url,title,description,image,json,alternates,socialTags,htmlLang:languageTags[locale]};
}
