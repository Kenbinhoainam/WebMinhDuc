import type {ReactNode} from 'react';
import {ArrowRight, ChevronRight} from 'lucide-react';
import {LocaleProvider, useTranslation, type Locale} from './i18n';
import type {ArticleSummary, EditorialImageData} from './editorial-data';
import {ArticleDate} from './EditorialDate';
import {responsiveImage} from './media';

type ArticleLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
};

type Variant = 'homeLead' | 'homeList' | 'homeOverlay' | 'homeCompact' | 'featured' | 'archive' | 'related';
const layouts = {
  homeLead: {
    wrapper: 'article', cardClass: 'home-editorial-lead', linkClass: 'home-editorial-lead-link',
    heading: 'h3', copyClass: 'home-editorial-lead-copy', metaClass: 'home-editorial-meta',
    sizes: '(max-width:959px) 92vw, 540px',
  },
  homeList: {
    wrapper: 'li', heading: 'span', sizes: '(max-width:720px) 90vw, (max-width:959px) 43vw, 280px',
  },
  homeOverlay: {
    wrapper: 'article', cardClass: 'pub-news-overlay-card', linkClass: 'pub-news-overlay-link',
    heading: 'h4', copyClass: 'pub-news-overlay-body', metaClass: 'pub-news-overlay-foot',
    portraitClass: 'pub-news-portrait',
    sizes: '(max-width:639px) calc(100vw - 40px), (max-width:1023px) 58vw, 636px',
  },
  homeCompact: {
    wrapper: 'article', cardClass: 'pub-news-compact', linkClass: 'pub-news-compact-link',
    heading: 'h4', copyClass: 'pub-news-compact-body', portraitClass: 'pub-news-portrait',
    sizes: '192px',
  },
  featured: {
    wrapper: 'article', linkClass: 'ed-feature', heading: 'h2', copyClass: 'ed-feature-copy',
    metaClass: 'ed-meta', imageClass: 'ed-feature-image', sizes: '(max-width: 700px) 92vw, 640px',
  },
  archive: {
    wrapper: 'article', cardClass: 'ed-archive-row info-news-card', linkClass: 'ed-archive-link',
    heading: 'h2', copyClass: 'ed-archive-copy', metaClass: 'info-news-meta ed-meta', portraitClass: 'ed-portrait',
    sizes: '(max-width: 700px) 192px, 560px',
  },
  related: {
    wrapper: 'article', cardClass: 'editorial-related-item', heading: 'h3', portraitClass: 'ed-portrait', sizes: '192px',
  },
} as const satisfies Record<Variant, {
  wrapper: 'article' | 'li';
  heading: 'h2' | 'h3' | 'h4' | 'span';
  sizes: string;
  cardClass?: string;
  linkClass?: string;
  copyClass?: string;
  metaClass?: string;
  imageClass?: string;
  portraitClass?: string;
}>;

export function EditorialImage({image, sizes, className, loading = 'lazy', decorative = false}: {
  image: EditorialImageData;
  sizes: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  decorative?: boolean;
}) {
  const responsive = responsiveImage(image.src, sizes);
  const imgNode = <img src={image.src} {...responsive} className={className}
    alt={decorative ? '' : image.alt} loading={loading} decoding={loading === 'eager' ? 'sync' : 'async'}
    fetchPriority={loading === 'eager' ? 'high' : 'low'}/>;
  if (image.src === '/WebMinhDuc/assets/minhduc-v6/news-gifts-clean.webp') {
    return (
      <picture style={{display: 'contents'}}>
        <source
          type="image/avif"
          srcSet="/WebMinhDuc/assets/minhduc-v6/news-gifts-clean-480.avif 480w, /WebMinhDuc/assets/minhduc-v6/news-gifts-clean-960.avif 960w, /WebMinhDuc/assets/minhduc-v6/news-gifts-clean.avif 1184w"
          sizes={sizes}
        />
        {imgNode}
      </picture>
    );
  }
  return imgNode;
}

const staticArchivePhoto = (photo: ReactNode) => <div className="ed-row-photo">{photo}</div>;
const nativeLink = ({children, ...props}: ArticleLinkProps) => <a {...props}>{children}</a>;

export function EditorialCard({article, href, locale, variant, showImage = true, eagerImage = false, imageSizes, checklist, contentLang,
  renderLink = nativeLink, renderArchivePhoto = staticArchivePhoto}: {
  article: ArticleSummary;
  href: string;
  locale: Locale;
  variant: Variant;
  showImage?: boolean;
  eagerImage?: boolean;
  imageSizes?: string;
  checklist?: readonly string[];
  contentLang?: string;
  renderLink?: (props: ArticleLinkProps) => ReactNode;
  renderArchivePhoto?: (photo: ReactNode) => ReactNode;
}) {
  const t = useTranslation();
  const layout = layouts[variant];
  const {wrapper: Wrapper, heading: Heading, sizes} = layout;
  const copy = (node: ReactNode) => contentLang ? <LocaleProvider value="vi">{node}</LocaleProvider> : node;
  const title = copy(<Heading lang={contentLang}>{article.title}</Heading>);
  const excerpt = copy(<p lang={contentLang}>{article.excerpt}</p>);
  const date = <ArticleDate date={article.date} locale={locale}/>;
  const imageClass = 'imageClass' in layout ? layout.imageClass : undefined;
  const portraitClass = 'portraitClass' in layout ? layout.portraitClass : undefined;
  const photo = showImage && article.image && <EditorialImage image={article.image} sizes={imageSizes ?? sizes} decorative
    className={article.image.orientation === 'portrait' ? portraitClass ?? imageClass : imageClass}
    loading={eagerImage ? 'eager' : 'lazy'}/>;
  let children: ReactNode;

  if (variant === 'homeList') children = <>{photo}{title}{date}</>;
  else if (variant === 'homeOverlay') children = <>
    {photo && <div className="pub-news-overlay-media">{photo}</div>}
    <div className={layouts.homeOverlay.copyClass}>
      <span className="pub-news-badge">{article.category}</span>
      {title}
      {excerpt}
      <div className={layouts.homeOverlay.metaClass}>
        {date}
        <span className="pub-news-overlay-cta">
          {t({vi:'Đọc bài viết', en:'Read the article', zh:'阅读文章', ko:'글 읽기', ja:'記事を読む'})}
          <ArrowRight size={16} aria-hidden="true"/>
        </span>
      </div>
    </div>
  </>;
  else if (variant === 'homeCompact') children = <>
    {photo && <div className="pub-news-compact-media">{photo}</div>}
    <div className={layouts.homeCompact.copyClass}>
      <span className="pub-news-compact-cat">{article.category}</span>
      {title}
      {date}
    </div>
  </>;
  else if (variant === 'related') children = <>{photo}{title}</>;
  else if (variant === 'archive') children = <>
    {photo && renderArchivePhoto(photo)}
    <div className={layouts.archive.metaClass}>{date}<span>{article.category}</span></div>
    <div className={layouts.archive.copyClass}>
      {title}{excerpt}
      <span className="ed-archive-cta">
        <span>{t({vi:'Xem chi tiết', en:'View details', zh:'查看详情', ko:'자세히 보기', ja:'詳細を見る'})}</span>
        <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true"/>
      </span>
    </div>
  </>;
  else {
    const {copyClass, metaClass} = layouts[variant];
    const media = variant === 'homeLead' ? photo :
      photo ? <div className="ed-feature-media">{photo}</div> :
      checklist?.length ? copy(<div className="ed-feature-checklist" lang={contentLang}><ul>{checklist.map(heading => <li key={heading}>{heading}</li>)}</ul></div>) : null;
    children = <>
      {media}
      <div className={copyClass}>
        <p className={metaClass}>
          {variant === 'featured' && date}<span>{article.category}</span>{variant === 'homeLead' && date}
        </p>
        {title}{excerpt}
        {variant === 'featured' && (
          <span className="ed-feature-cta">
            <span>{t({vi:'Xem chi tiết', en:'View details', zh:'查看详情', ko:'자세히 보기', ja:'詳細を見る'})}</span>
            <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true"/>
          </span>
        )}
      </div>
    </>;
  }

  return <Wrapper className={'cardClass' in layout ? layout.cardClass : undefined}>
    {renderLink({href, className:'linkClass' in layout ? layout.linkClass : undefined, children})}
  </Wrapper>;
}
