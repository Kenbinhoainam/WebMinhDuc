import {useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent} from 'react';
import {Link, useLocation, useNavigate, useParams} from 'react-router-dom';
import {ArrowRight, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Link2, List, Phone, ShieldCheck} from 'lucide-react';
import {company} from './company';
import {createDemoSubmission} from './demo-submissions';
import {f01FieldError} from './sharedformvalidation';
import {
  getCmsServerSnapshot, getCmsSnapshot, selectContentLocale, selectPublishedArticles, subscribeCms,
  type PublishedVersion,
} from './cms-demo-store';
import {resolveBridgeMediaSrc, type BridgePublishedArticle} from './cms-demo-bridge';
import {DemoPreviewBanner, useClientDemoBridge} from './DemoPreviewBanner';
import {ButtonLink} from './shared';
import {PageMasthead} from './PageMasthead';
import {ArchBannerBackdrop} from './CorporateLayers';
import {responsiveImage} from './media';
import {LocaleProvider, useLocale, useTranslation, localizedPath, type Locale} from './i18n';
import {RevealFrame} from './motion';
import {ORIGIN} from './seo/routes';
import {useHomeCarousel, advanceHomeRail} from './useHomeCarousel';
import {
  activityCategories,
  articleHref,
  categories,
  companyActivityArticles,
  featuredActivityArticles,
  featuredArticles,
  type Article,
  type ArticleSummary,
  type ArticleTable,
  type EditorialImageData,
} from './editorial-data';
import {getArticle} from './editorial-content';
import {EditorialImage} from './EditorialCard';
import {RoutedEditorialCard} from './RoutedEditorialCard';
import {ArticleDate, formatEditorialDate} from './EditorialDate';
import './info.css';
import './editorial-reference.css';

const contact = company;

type PublishedArticle = Extract<PublishedVersion, {kind: 'article'}>;
type BridgedPublishedArticle = PublishedArticle & {
  cmsCategoryId?: 'LABOR_NEWS' | 'CORPORATE_ACTIVITIES';
  activityTopic?: 'culture' | 'hr';
  isFeatured?: boolean;
};

function normalizeBridgeIsoDate(raw?: string): string {
  const trimmed = String(raw || '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  const dmy = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  return '2026-12-04';
}

function mapBridgeArticleToPublished(article: BridgePublishedArticle): BridgedPublishedArticle {
  const category: ArticleSummary['category'] =
    article.categoryId === 'LABOR_NEWS' ? 'Dành cho người lao động' : 'Dành cho doanh nghiệp';
  const coverSrc = resolveBridgeMediaSrc(article.coverMediaPath);
  const sections: Article['sections'] = [];
  let current: Article['sections'][number] | null = null;

  for (const block of article.blocks || []) {
    if (block.type === 'heading' && block.text) {
      current = {heading: block.text, paragraphs: []};
      sections.push(current);
    } else if (block.type === 'list' && block.items?.length) {
      if (!current) {
        current = {heading: 'Nội dung chi tiết', paragraphs: []};
        sections.push(current);
      }
      current.bullets = block.items;
      current.ordered = Boolean(block.ordered);
    } else if (block.type === 'image' && block.src) {
      if (!current) {
        current = {heading: 'Hình ảnh minh họa', paragraphs: []};
        sections.push(current);
      }
      current.images = [
        ...(current.images ?? []),
        {
          src: resolveBridgeMediaSrc(block.src),
          alt: block.alt || article.title,
          caption: block.caption || '',
        },
      ];
    } else if (block.text) {
      if (!current) {
        current = {heading: 'Thông tin chi tiết', paragraphs: []};
        sections.push(current);
      }
      current.paragraphs.push(block.text);
    }
  }
  if (sections.length === 0) {
    sections.push({heading: 'Thông tin tổng quan', paragraphs: [article.sapo]});
  }

  // FINAL-01: Strictly expose ONLY approved translations tied to the published snapshot.
  const translations: PublishedArticle['translations'] = {};
  for (const loc of ['en', 'zh-Hans', 'ko', 'ja'] as const) {
    const entry = article.translations?.[loc];
    if (entry && entry.approved === true && entry.title.trim()) {
      translations[loc] = {
        status: 'approved',
        title: entry.title,
        excerpt: entry.sapo,
        sections: [
          {
            heading: entry.title,
            paragraphs: (entry.body || entry.sapo)
              .split(/\n+/)
              .map((p) => p.trim())
              .filter(Boolean),
          },
        ],
      };
    }
  }

  return {
    kind: 'article',
    slug: article.slug,
    title: article.title,
    category,
    date: normalizeBridgeIsoDate(article.publishedAt),
    excerpt: article.sapo,
    image: {
      assetId: article.id,
      src: coverSrc,
      alt: article.coverAlt || article.title,
      caption: '',
    },
    sections,
    translations,
    revisionId: 'REV-BRIDGE',
    publishedSeq: 99,
    publishedAt: article.publishedAt || '2026-12-04T08:35:00+07:00',
    cmsCategoryId: article.categoryId,
    activityTopic: article.categoryId === 'CORPORATE_ACTIVITIES'
      ? (article.tags.some(tag => /nhân sự|tuyển dụng|quy trình/i.test(tag)) ? 'hr' : 'culture')
      : undefined,
    isFeatured: Boolean(article.isFeatured),
  };
}

const publicLocaleNames: Record<Locale, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
  zh: '简体中文',
  ko: '한국어',
  ja: '日本語',
};

function NotFoundEditorial({event = false}: {event?: boolean}) {
  return <PageMasthead title={event ? 'Không tìm thấy sự kiện' : 'Không tìm thấy bài viết'}>
    <Link className="btn" to={event ? '/events' : '/news'}>{event ? 'Xem tất cả sự kiện' : 'Trở về tất cả bài viết'}</Link>
  </PageMasthead>;
}
function useListingQuery() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  function update(values: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(values)) {
      if (value === null) next.delete(key); else next.set(key, value);
    }
    navigate({pathname: location.pathname, search: next.toString(), hash: location.hash});
  }
  return {params, update, url:location.pathname + location.search + location.hash};
}

const ARCHIVE_PAGE_SIZE = 9;

function FeaturedNews({
  archive,
  locale,
  paused,
  togglePause,
  published,
  demoPreview,
  featuredSeeds = featuredArticles,
  heading = 'BÀI VIẾT NỔI BẬT',
  sideAriaLabel = 'Tin tiêu điểm gần đây',
  trackId = 'featured-news-track',
  headingId = 'featured-news-heading',
}: {
  archive: string;
  locale: Locale;
  paused: boolean;
  togglePause: () => void;
  published: readonly ArticleSummary[];
  demoPreview?: boolean;
  featuredSeeds?: readonly ArticleSummary[];
  heading?: string;
  sideAriaLabel?: string;
  trackId?: string;
  headingId?: string;
}) {
  const t = useTranslation();
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [reduce, setReduce] = useState(false);
  const pauseControl = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      if (preference.matches && document.activeElement === pauseControl.current) track.current?.focus({preventScroll:true});
      setReduce(preference.matches);
    };
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  useHomeCarousel(track, () => advanceHomeRail(track.current), undefined, {paused, disabled:reduce});
  function syncIndex() {
    const el = track.current;
    if (!el) return;
    const first = (el.children[0] as HTMLElement).offsetLeft;
    const offsets = Array.from(el.children, child => Math.abs((child as HTMLElement).offsetLeft - first - el.scrollLeft));
    setIndex(offsets.indexOf(Math.min(...offsets)));
  }
  const secondaryPicks = published
    .filter(item => !featuredSeeds.some(seed => seed.slug === item.slug))
    .slice(0, 3);
  return <section className="info-news-section ed-feature-band"><div className="ed-frame info-featured-news">
    <div className="ed-feature-header">
      <div>
        <h2 className="ed-feature-heading" id={headingId}>{heading}</h2>
      </div>
      <button ref={pauseControl} className="ed-control ed-feature-pause" type="button" aria-controls={trackId}
        aria-pressed={paused} hidden={reduce} onClick={togglePause}>{paused ? 'Tiếp tục chuyển bài' : 'Tạm dừng chuyển bài'}</button>
    </div>
    <div className="ed-feature-split">
      <div id={trackId} ref={track} className="editorial-feature-track" data-auto-rail role="region" aria-labelledby={headingId}
        tabIndex={reduce ? -1 : 0} onScroll={syncIndex}>
        {featuredSeeds.map((seed, i) => {
          // Keep the curated slots in their original order when another article is published.
          const article = published.find(item => item.slug === seed.slug) ?? seed;
          const cardHref = articleHref(article.slug) + (demoPreview ? '?demoPreview=1' : '');
          return <div key={article.slug} className="editorial-feature-slide" inert={!reduce && i !== index}>
            <RoutedEditorialCard article={article} href={cardHref} locale={locale} variant="featured" archive={archive}
              eagerImage={i === 0} checklist={article.image ? undefined : getArticle(article.slug)?.sections.map(section => section.heading)}/>
          </div>;
        })}
      </div>
      {secondaryPicks.length > 0 && (
        <aside className="ed-feature-side-stack" aria-label={sideAriaLabel}>
          {secondaryPicks.map(item => {
            const localized = 'publishedSeq' in item && typeof item.publishedSeq === 'number' && item.publishedSeq > 0
              ? selectContentLocale(item as PublishedArticle, locale, 'published')
              : undefined;
            const displayTitle = localized ? localized.title : item.title;
            return (
              <article key={item.slug} className="ed-feature-side-card">
                <Link className="ed-feature-side-link" to={articleHref(item.slug) + (demoPreview ? '?demoPreview=1' : '')} state={{archive}}>
                  {item.image && (
                    <div className="ed-feature-side-thumb">
                      <EditorialImage image={item.image} sizes="192px" decorative loading="eager"/>
                    </div>
                  )}
                  <div className="ed-feature-side-body">
                    <span className="ed-feature-side-meta">
                      <span>{item.category}</span>
                      <ArticleDate date={item.date} locale={locale}/>
                    </span>
                    {localized?.lang ? <LocaleProvider value="vi"><h3 lang={localized.lang}>{displayTitle}</h3></LocaleProvider> : <h3>{displayTitle}</h3>}
                    <span className="ed-feature-side-cta">
                      <span>{t({vi:'Xem chi tiết', en:'View details', zh:'查看详情', ko:'자세히 보기', ja:'詳細を見る'})}</span>
                      <ChevronRight size={14} strokeWidth={1.75} aria-hidden="true"/>
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </aside>
      )}
    </div>
  </div></section>;
}

export function NewsPage({entries}: {entries?: readonly ArticleSummary[]} = {}) {
  const [featuredPaused,setFeaturedPaused] = useState(false);
  const locale = useLocale();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const {demoPreview, bridge} = useClientDemoBridge();
  const basePublished = selectPublishedArticles(cms);
  const bridgedArticles =
    demoPreview && bridge?.publishedArticles?.length
      ? bridge.publishedArticles.map(mapBridgeArticleToPublished)
      : [];
  const publishedList = bridgedArticles.length
    ? [...bridgedArticles, ...basePublished.filter((item) => !bridgedArticles.some((b) => b.slug === item.slug))]
    : basePublished;
  const featuredNewsSeeds: readonly ArticleSummary[] = bridgedArticles.length
    ? [...bridgedArticles.filter(item => item.isFeatured), ...featuredArticles.filter(seed => !bridgedArticles.some(b => b.slug === seed.slug))]
    : featuredArticles;
  const sourceEntries: readonly (ArticleSummary | PublishedArticle)[] = entries ?? publishedList;
  const {params, update, url} = useListingQuery();
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const selected = categories.find(([key]) => key === params.get('category')) ?? categories[0];
  const filtered = sourceEntries.filter(article => selected[0] === 'all' || article.category === selected[1]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / ARCHIVE_PAGE_SIZE));
  const requested = Number(params.get('page'));
  const page = Number.isInteger(requested) && requested > 0 ? Math.min(requested, totalPages) : 1;
  function changePage(next: number) {
    update({page: next === 1 ? null : String(next)});
    resultsHeading.current?.focus();
  }
  return <div className="ed-pages ed-news">{demoPreview && <DemoPreviewBanner cmsSection="articles"/>}
    <section className="md-page-masthead md-photo-masthead ed-news-hero">
      <ArchBannerBackdrop variant="hq-front" />
      <div className="ed-frame ed-news-hero-shell">
        <div className="ed-news-hero-copy">
          <p className="ed-news-hero-eyebrow">TIN TỨC &amp; HOẠT ĐỘNG</p>
          <h1>MINH ĐỨC VINA</h1>
          <p className="ed-news-hero-sub">Cập nhật thông tin lao động và các hoạt động của Minh Đức Vina.</p>
        </div>
      </div>
    </section>
    <div className="ed-category-strip">
      <div className="ed-frame">
        <div className="info-tabs ed-filters" role="group" aria-label="Chuyên mục tin tức">{categories.map(([key, label]) =>
          <button type="button" key={key} aria-pressed={selected[0] === key} onClick={() => update({category: key === 'all' ? null : key, page: null})}>{label}</button>)}</div>
      </div>
    </div>
    {page === 1 && featuredNewsSeeds.length > 0 && <FeaturedNews published={publishedList} featuredSeeds={featuredNewsSeeds} archive={url} locale={locale} paused={featuredPaused} togglePause={()=>setFeaturedPaused(value=>!value)} demoPreview={demoPreview}/>}
    <section className="info-news-listing ed-section" aria-labelledby="news-listings"><div className="ed-frame">
      <h2 ref={resultsHeading} id="news-listings" tabIndex={-1}>BÀI VIẾT MỚI NHẤT</h2>
      <p className="info-result-count ed-result" aria-live="polite">{filtered.length} bài viết · Trang {page}/{totalPages}</p>
      <div className="info-news-grid ed-archive">{filtered.slice((page - 1) * ARCHIVE_PAGE_SIZE, page * ARCHIVE_PAGE_SIZE).map(article =>
        <RoutedEditorialCard key={article.slug} article={article} href={articleHref(article.slug) + (demoPreview ? '?demoPreview=1' : '')} locale={locale} variant="archive" archive={url} eagerImage={page === 1}/>)}</div>
      {filtered.length === 0 && <p>Chưa có bài trong chuyên mục này. <button className="ed-control" onClick={() => update({category:null, page:null})}>Xem tất cả</button></p>}
      {totalPages > 1 && <nav className="info-pagination ed-pagination" aria-label="Phân trang tin tức">
        <button type="button" aria-label="Trang trước" disabled={page === 1} onClick={() => changePage(page - 1)}><ChevronLeft size={18}/></button>
        {Array.from({length: totalPages}, (_, i) => <button type="button" key={i} aria-current={page === i + 1 ? 'page' : undefined} onClick={() => changePage(i + 1)}>{i + 1}</button>)}
        <button type="button" aria-label="Trang sau" disabled={page === totalPages} onClick={() => changePage(page + 1)}><ChevronRight size={18}/></button>
      </nav>}
      <p className="ed-archive-note">Các bài hướng dẫn trong danh mục là nội dung biên tập mẫu.</p>
    </div></section>
  </div>;
}

function ArticleShare({url}: {url: string}) {
  const [result, setResult] = useState<'idle' | 'copied' | 'manual'>('idle');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (result === 'manual') { input.current?.focus(); input.current?.select(); } }, [result]);
  async function copy() {
    try { await navigator.clipboard.writeText(url); setResult('copied'); }
    catch { setResult('manual'); input.current?.select(); }
  }
  return <div className="ed-share"><span>Chia sẻ</span>
    <a href={'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url)} target="_blank" rel="noopener noreferrer">Facebook</a>
    <a href={'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url)} target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <button className="ed-control" type="button" onClick={copy}><Link2 size={16}/>Sao chép liên kết</button>
    <span role="status">{result === 'copied' ? 'Đã sao chép' : ''}</span>
    {result === 'manual' && <label className="ed-copy-fallback">Chọn và sao chép liên kết<input ref={input} readOnly value={url} onFocus={event => event.currentTarget.select()}/></label>}
  </div>;
}
function Contents({article, archive, contentLang}: {article: Article; archive: string; contentLang?: string}) {
  const {pathname, search} = useLocation();
  return <nav className="info-toc ed-toc" aria-label="Mục lục bài viết">
    <details>
      <summary>
        <span className="ed-toc-title"><List size={18} aria-hidden="true"/>Mục lục</span>
        <ChevronDown className="ed-toc-chevron" size={18} aria-hidden="true"/>
      </summary>
      <ol id="article-toc">{article.sections.map((section, i) => {
        const label = contentLang
          ? <LocaleProvider value="vi"><span lang={contentLang}>{section.heading}</span></LocaleProvider>
          : section.heading;
        return <li key={section.heading + '-' + i}>
          <Link to={{pathname, search, hash:'#article-section-' + i}} state={{archive}}>{label}</Link>
        </li>;
      })}</ol>
    </details>
  </nav>;
}

const READER_CONSULT_SERVICES = [
  'Giới thiệu & cung ứng nhân lực',
  'Cho thuê lao động',
  'Headhunt & lao động tay nghề',
  'Tuyển sinh cao đẳng & đại học',
  'Setup tổ chức & phần mềm doanh nghiệp',
] as const;

function ReaderConsultationCard({articleSlug, defaultService}: {articleSlug: string; defaultService: string}) {
  const id = useId();
  const {pathname} = useLocation();
  const t = useTranslation();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const attempted = useRef(false);
  const submitted = useRef(false);
  const [errors, setErrors] = useState<Partial<Record<'name' | 'phone' | 'location' | 'notes', string>>>({});
  const [receipt, setReceipt] = useState<{id: string; name: string; service: string} | null>(null);

  useEffect(() => {
    if (receipt) successRef.current?.focus();
  }, [receipt]);

  function recheckField(event: FormEvent<HTMLFormElement>) {
    const {name, value} = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    if (!attempted.current || !['name', 'phone', 'location', 'notes'].includes(name)) return;
    const err = f01FieldError(name, value, {requireLocation: true, requireNotes: true}) || undefined;
    setErrors(prev => prev[name as keyof typeof prev] === err ? prev : {...prev, [name]: err});
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const val = (key: string) => String(data.get(key) ?? '').trim();
    const next: Partial<Record<'name' | 'phone' | 'location' | 'notes', string>> = {};
    attempted.current = true;
    for (const key of ['name', 'phone', 'location', 'notes'] as const) {
      const err = f01FieldError(key, String(data.get(key) ?? ''), {requireLocation: true, requireNotes: true});
      if (err) next[key] = err;
    }
    setErrors(next);
    const firstKey = Object.keys(next)[0];
    if (firstKey) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus());
      return;
    }
    submitted.current = true;
    const pickedService = val('service') || defaultService;
    const record = createDemoSubmission({
      type: 'F01',
      name: val('name'),
      phone: val('phone'),
      source: pathname,
      linkId: articleSlug,
      detail: val('notes'),
      fields: {
        location: val('location'),
        service: pickedService,
        notes: val('notes'),
      },
    });
    setErrors({});
    setReceipt({id: record.id, name: val('name'), service: pickedService});
  }

  function errProps(key: keyof typeof errors) {
    const errorId = errors[key] ? `${id}-rc-${key}-error` : undefined;
    return {'aria-invalid': Boolean(errors[key]), 'aria-describedby': errorId};
  }

  return (
    <section className="ed-reader-consult" aria-labelledby="reader-consult-title">
      <h2 id="reader-consult-title">Để lại thông tin tư vấn</h2>
      <p className="ed-reader-consult-sub">Đội ngũ Minh Đức Vina phản hồi nhanh trong giờ hành chính (biên nhận demo tại trình duyệt).</p>
      {receipt ? (
        <div className="ed-reader-consult-success form-success" role="status">
          <CheckCircle2 size={22} aria-hidden="true"/>
          <h3 ref={successRef} tabIndex={-1}><span>Đã ghi nhận yêu cầu tư vấn</span> ({receipt.id})</h3>
          <p>{t({
            vi: `Thông tin của ${receipt.name} (${receipt.service}) đã được lưu trong phiên demo.`,
            en: `Consultation inquiry for ${receipt.name} (${receipt.service}) recorded in session.`,
            zh: `已在当前会话中记录 ${receipt.name} 的咨询请求。`,
            ko: `${receipt.name}님의 상담 요청이 데모 세션에 기록되었습니다.`,
            ja: `${receipt.name}様のご相談をデモセッションに記録しました。`,
          })}</p>
          <div className="ed-reader-consult-actions">
            <Link className="btn" to={`/admin-demo?type=F01&id=${receipt.id}`}>Xem tại ADMIN Demo</Link>
            <button type="button" className="ed-control" onClick={() => {
              submitted.current = false;
              attempted.current = false;
              setReceipt(null);
              setErrors({});
              requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus());
            }}>Gửi yêu cầu khác</button>
          </div>
        </div>
      ) : (
        <form ref={formRef} className="ed-reader-consult-form" onInput={recheckField} onChange={recheckField} onSubmit={handleSubmit} aria-describedby={`${id}-rc-req`} noValidate>
          <p id={`${id}-rc-req`} className="form-requirements">Các trường có dấu * là bắt buộc.</p>
          <label>
            <span>Họ và tên <span className="mdv-required-star" aria-hidden="true">*</span></span>
            <input name="name" type="text" required autoComplete="name" placeholder="Nhập họ và tên" {...errProps('name')}/>
            {errors.name && <small id={`${id}-rc-name-error`} className="ed-consult-err" role="alert">{errors.name}</small>}
          </label>
          <label>
            <span>Số điện thoại <span className="mdv-required-star" aria-hidden="true">*</span></span>
            <input name="phone" type="tel" required autoComplete="tel" placeholder="Nhập số điện thoại" {...errProps('phone')}/>
            {errors.phone && <small id={`${id}-rc-phone-error`} className="ed-consult-err" role="alert">{errors.phone}</small>}
          </label>
          <label>
            <span>Khu vực / Tỉnh thành <span className="mdv-required-star" aria-hidden="true">*</span></span>
            <input name="location" type="text" required placeholder="VD: Bắc Ninh / Hải Phòng / Quảng Ninh" {...errProps('location')}/>
            {errors.location && <small id={`${id}-rc-location-error`} className="ed-consult-err" role="alert">{errors.location}</small>}
          </label>
          <label>
            <span>Dịch vụ quan tâm</span>
            <select name="service" defaultValue={defaultService}>
              {READER_CONSULT_SERVICES.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span>Nội dung cần tư vấn <span className="mdv-required-star" aria-hidden="true">*</span></span>
            <textarea name="notes" rows={3} required placeholder="Nhập nhu cầu nhân lực hoặc câu hỏi của bạn" {...errProps('notes')}/>
            {errors.notes && <small id={`${id}-rc-notes-error`} className="ed-consult-err" role="alert">{errors.notes}</small>}
          </label>
          <button type="submit" className="ed-reader-consult-submit">
            <span>Gửi yêu cầu tư vấn</span>
            <ArrowRight size={16} aria-hidden="true"/>
          </button>
        </form>
      )}
    </section>
  );
}
function ArticlePhoto({image, cover = false}: {image: EditorialImageData & {caption?: string}; cover?: boolean}) {
  const portrait = image.orientation === 'portrait';
  return <figure className={cover ? 'ed-story-photo' : 'ed-inline-photo'}>
    <EditorialImage image={image} loading={cover ? 'eager' : 'lazy'}
      className={portrait ? 'ed-cover ed-cover-portrait' : 'ed-cover'}
      sizes="(max-width: 899px) calc(100vw - 36px), (max-width: 1279px) 63vw, 800px"/>
    {image.caption && <figcaption>{image.caption}</figcaption>}
  </figure>;
}

function ReaderTable({table}: {table: ArticleTable}) {
  return <table className="ed-reader-table">
    <caption>{table.caption}</caption>
    <thead><tr>{table.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
    <tbody>{table.rows.map(([label, detail]) => <tr key={label}>
      <th scope="row">{label}</th><td>{detail}</td>
    </tr>)}</tbody>
  </table>;
}

function ReaderSection({section, index}: {section: Article['sections'][number]; index: number}) {
  const id = 'article-section-' + index;
  const List = section.ordered ? 'ol' : 'ul';
  return <section className="ed-prose-section" aria-labelledby={id}>
    <h2 id={id} tabIndex={-1}><span aria-hidden="true">{index + 1}.</span> {section.heading}</h2>
    {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    {section.table && <ReaderTable table={section.table}/>}
    {section.bullets && <List>{section.bullets.map(item => <li key={item}>{item}</li>)}</List>}
    {section.images?.map(image => <ArticlePhoto key={image.src} image={image}/>)}
  </section>;
}

function ReaderLinks({items, locale, archive, imageSizes, eagerImage, demoPreview}: {items: ArticleSummary[]; locale: Locale; archive: string; imageSizes?: string; eagerImage?: boolean; demoPreview?: boolean}) {
  return items.map(item =>
    <RoutedEditorialCard key={item.slug} article={item} href={articleHref(item.slug) + (demoPreview ? '?demoPreview=1' : '')} locale={locale} variant="related" archive={archive}
      imageSizes={imageSizes} eagerImage={eagerImage}/>
  );
}

function ArticleReader({article, allPublished, publishedVersion, demoPreview}: {
  article: Article;
  allPublished: readonly PublishedArticle[];
  publishedVersion?: PublishedArticle;
  demoPreview?: boolean;
}) {
  const locale = useLocale();
  const t = useTranslation();
  const {state} = useLocation();
  const defaultArchive = demoPreview ? '/news?demoPreview=1' : '/news';
  const archive = typeof state?.archive === 'string' && /^\/(?:news|events)\/?(?:[?#]|$)/.test(state.archive) ? state.archive : defaultArchive;
  const isEventsArchive = /^\/events\/?(?:[?#]|$)/.test(archive);
  const category = categories.find(([, label]) => label === article.category);
  const employer = article.category === 'Dành cho doanh nghiệp' || article.slug === 'thong-tin-tuyen-dung-minh-bach';
  const reading = allPublished.filter(item => item.slug !== article.slug).sort((a, b) =>
    (b.publishedSeq - a.publishedSeq) || b.date.localeCompare(a.date),
  );
  const newest = reading.slice(0, 3);
  const sidebar = reading.slice(newest.length);
  const sameCategory = sidebar.filter(item => item.category === article.category).slice(0, 2);
  const recommended = sidebar.filter(item => item.category !== article.category).slice(0, 2);

  const cmsLang = locale === 'zh' ? 'zh-Hans' : locale;
  const cmsControlled = Boolean(
    publishedVersion && (publishedVersion.publishedSeq > 0 || (cmsLang !== 'vi' && publishedVersion.translations[cmsLang]?.status === 'approved')),
  );
  const localized = publishedVersion ? selectContentLocale(publishedVersion, locale, 'published') : null;
  const displayArticle: Article = cmsControlled && localized
    ? {...article, title: localized.title, excerpt: localized.excerpt, sections: localized.sections}
    : article;
  const showFallback = Boolean(cmsControlled && localized?.fallback);
  const fallbackNotice = t({
    vi: `Đang hiển thị bản gốc tiếng Việt — bản dịch ${publicLocaleNames[locale]} chưa có hoặc chưa được duyệt.`,
    en: 'Showing original Vietnamese content — English translation is not available or not yet approved.',
    zh: '当前显示越南语原文 — 简体中文译文尚未提供或未获批准。',
    ko: '베트남어 원문을 표시하고 있습니다 — 한국어 번역이 없거나 아직 승인되지 않았습니다.',
    ja: 'ベトナム語原文を表示しています — 日本語翻訳が未作成または未承認です。',
  });

  const titleNode = <h1 lang={cmsControlled ? localized?.lang : undefined}>{displayArticle.title}</h1>;
  const leadNode = <p className="ed-lead" lang={cmsControlled ? localized?.lang : undefined}>{displayArticle.excerpt}</p>;
  const photoNode = displayArticle.image && <ArticlePhoto image={displayArticle.image} cover/>;
  const sectionsNode = <div className="ed-body" lang={cmsControlled ? localized?.lang : undefined}>
    {displayArticle.sections.map((section, i) => <ReaderSection key={section.heading + '-' + i} section={section} index={i}/>)}
  </div>;

  return <div className="ed-pages ed-reader"><div className="ed-frame">
    <nav className="ed-crumbs-nav" aria-label="Đường dẫn">
      <span className="ed-crumbs">
        <Link to="/">Trang chủ</Link>
        <ChevronRight size={14} aria-hidden="true"/>
        <Link to={archive}>{isEventsArchive ? 'Hoạt động của Minh Đức Vina' : 'Tin tức'}</Link>
      </span>
      <ChevronRight size={14} aria-hidden="true"/>
      <span className="ed-crumb-current">{displayArticle.category}</span>
    </nav>
    <article className="info-article ed-story">
      <header className="ed-story-head">
        {cmsControlled ? <LocaleProvider value="vi">{titleNode}</LocaleProvider> : titleNode}
        <p className="ed-story-meta ed-meta">
          {category ? <Link to={`/news?category=${category[0]}${demoPreview ? '&demoPreview=1' : ''}#news-listings`}>{displayArticle.category}</Link> : <span>{displayArticle.category}</span>}
          <ArticleDate date={displayArticle.date} locale={locale}/>
        </p>
        <ArticleShare url={ORIGIN + localizedPath(articleHref(displayArticle.slug), locale)}/>
        {showFallback && <p className="ed-cms-fallback-banner" role="note" data-cms-fallback="true">{fallbackNotice}</p>}
        {cmsControlled ? <LocaleProvider value="vi">{leadNode}</LocaleProvider> : leadNode}
      </header>
      <div className="ed-reader-grid">
        <div className="ed-reading-column">
          <Contents article={displayArticle} archive={archive} contentLang={cmsControlled ? localized?.lang : undefined}/>
          {photoNode && (cmsControlled ? <LocaleProvider value="vi">{photoNode}</LocaleProvider> : photoNode)}
          {cmsControlled ? <LocaleProvider value="vi">{sectionsNode}</LocaleProvider> : sectionsNode}
          <div className="ed-actions"><Link className="btn" to={employer ? '/#business-contact' : (demoPreview ? '/jobs?demoPreview=1' : '/jobs')}>{employer ? 'Gửi nhu cầu nhân lực' : 'Xem việc làm'}</Link>
            <Link to={archive.includes('#') ? archive : archive + (isEventsArchive ? '#event-listings' : '#news-listings')}>{isEventsArchive ? 'Trở về tất cả hoạt động' : 'Trở về tất cả bài viết'}</Link></div>
        </div>
        <aside className="info-related-news editorial-related-aside ed-related">
          <ReaderConsultationCard
            articleSlug={displayArticle.slug}
            defaultService={employer ? READER_CONSULT_SERVICES[0] : READER_CONSULT_SERVICES[3]}
          />
          {sameCategory.length > 0 && <section className="ed-related-group" aria-labelledby="same-category-title">
            <h2 id="same-category-title">{t({vi:'Cùng chuyên mục',en:'In this category',zh:'同类文章',ko:'같은 카테고리',ja:'同じカテゴリー'})}</h2>
            <ReaderLinks items={sameCategory} locale={locale} archive={archive} demoPreview={demoPreview}/>
          </section>}
          {recommended.length > 0 && <section className="ed-related-group" aria-labelledby="recommended-title">
            <h2 id="recommended-title">Có thể bạn quan tâm</h2>
            <ReaderLinks items={recommended} locale={locale} archive={archive} demoPreview={demoPreview}/>
          </section>}
        </aside>
      </div>
    </article>
    {newest.length > 0 && <section className="ed-reader-latest" aria-labelledby="reader-latest-title">
      <h2 id="reader-latest-title">{t({vi:'Bài viết mới',en:'Latest articles',zh:'最新文章',ko:'최신 글',ja:'新着記事'})}</h2>
      <div className="ed-reader-latest-grid">
        <ReaderLinks items={newest} locale={locale} archive={archive} imageSizes="(max-width: 700px) calc(100vw - 40px), 560px" eagerImage demoPreview={demoPreview}/>
      </div>
    </section>}
  </div></div>;
}
export function ArticlePage() {
  const {slug} = useParams();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const {demoPreview, bridge} = useClientDemoBridge();
  const basePublished = selectPublishedArticles(cms);
  const bridgedArticles =
    demoPreview && bridge?.publishedArticles?.length
      ? bridge.publishedArticles.map(mapBridgeArticleToPublished)
      : [];
  const allPublished = bridgedArticles.length
    ? [...bridgedArticles, ...basePublished.filter((item) => !bridgedArticles.some((b) => b.slug === item.slug))]
    : basePublished;
  const published = slug ? allPublished.find(item => item.slug === slug) : undefined;
  const article: Article | undefined = published ?? (slug ? getArticle(slug) : undefined);
  return article ? (
    <>
      {demoPreview && <DemoPreviewBanner cmsSection="articles"/>}
      <ArticleReader key={article.slug} article={article} allPublished={allPublished} publishedVersion={published} demoPreview={demoPreview}/>
    </>
  ) : (
    <>
      {demoPreview && <DemoPreviewBanner cmsSection="articles"/>}
      <NotFoundEditorial/>
    </>
  );
}
type EventData = { slug: string; title: string; tag: string; date: string; time: string; location: string; summary: string; agenda: [string, string][] };
const events: EventData[] = [
  { slug: 'ngay-hoi-ket-noi-viec-lam', title: 'Ngày hội kết nối việc làm cùng Minh Đức', tag: 'Kết nối việc làm', date: '2026-11-28', time: '08:30 – 11:30', location: 'Địa điểm sẽ được xác nhận', summary: 'Một không gian để người tìm việc trao đổi nhu cầu, tìm hiểu công việc và chuẩn bị những bước tiếp theo.', agenda: [['08:30', 'Đón tiếp và ghi nhận nhu cầu tìm việc'], ['09:00', 'Chia sẻ thông tin về công việc tại nhà máy'], ['10:00', 'Tư vấn cách chuẩn bị hồ sơ'], ['11:00', 'Hỏi đáp và hướng dẫn bước tiếp theo']] },
  { slug: 'toa-dam-ke-hoach-nhan-luc', title: 'Trao đổi kế hoạch nhân lực cho doanh nghiệp sản xuất', tag: 'Dành cho doanh nghiệp', date: '2026-12-05', time: '14:00 – 15:30', location: 'Hình thức trực tuyến', summary: 'Nội dung trao đổi gợi ý về việc làm rõ nhu cầu tuyển dụng, phối hợp tìm nguồn và chuẩn bị tiếp nhận lao động.', agenda: [['14:00', 'Giới thiệu nội dung trao đổi'], ['14:15', 'Làm rõ nhu cầu và thông tin tuyển dụng'], ['14:45', 'Phối hợp tiếp nhận theo từng đợt'], ['15:15', 'Thảo luận các tình huống thực tế']] },
  { slug: 'hanh-trang-tim-viec', title: 'Hành trang tìm việc: từ hồ sơ đến ngày đầu đi làm', tag: 'Hướng dẫn người lao động', date: '2026-11-08', time: '09:00 – 10:30', location: 'Địa điểm sẽ được xác nhận', summary: 'Gợi ý nội dung chia sẻ giúp người lao động chuẩn bị hồ sơ, kiểm tra nguồn tin và đặt câu hỏi trước khi nhận việc.', agenda: [['09:00', 'Chuẩn bị thông tin và hồ sơ'], ['09:30', 'Những điều cần hỏi trước khi nhận việc'], ['10:00', 'Bảo vệ thông tin cá nhân khi ứng tuyển']] },
];

const sampleDate = '2026-11-25';
const statuses = [['all', 'Tất cả'], ['upcoming', 'Sắp diễn ra'], ['past', 'Đã diễn ra']] as const;
const eventSections = [
  ['overview', 'Tổng quan'], ['schedule', 'Lịch trình'], ['location', 'Địa điểm'],
  ['gallery', 'Hình ảnh'], ['other-events', 'Sự kiện khác'],
] as const;
function eventStatus(event: EventData) {
  return event.date >= sampleDate ? 'upcoming' : 'past';
}
function SampleDate() {
  return <p className="ed-note">Mốc đối chiếu lịch mẫu <time dateTime={sampleDate}>{formatEditorialDate(sampleDate, useLocale())}</time>. Thời gian và địa điểm chờ Minh Đức xác nhận.</p>;
}
function EventLine({event, archiveQuery = ''}: {event: EventData; archiveQuery?: string}) {
  const locale = useLocale();
  const destination = '/events/' + event.slug + archiveQuery;
  return <article className="ed-event-line">
    <time className="ed-calendar" dateTime={event.date}>
      <b aria-hidden="true">{event.date.slice(-2)}</b>
      <span>{formatEditorialDate(event.date, locale)}</span>
    </time>
    <div><p className="ed-meta">{event.tag}</p><h3><Link to={destination}>{event.title}</Link></h3>
      <p className="ed-event-details"><span>{event.time} UTC+7</span><span>{event.location}</span></p></div>
    <div className="ed-event-action"><span className="ed-status">{eventStatus(event) === 'upcoming' ? 'Sắp diễn ra' : 'Đã diễn ra'}</span><Link className="ed-schedule-link" to={destination + '#schedule'}>Xem lịch trình</Link></div>
  </article>;
}
function resolveActivityTopic(article: ArticleSummary | BridgedPublishedArticle): 'culture' | 'hr' | undefined {
  if ('activityTopic' in article && article.activityTopic) return article.activityTopic;
  if ('cmsCategoryId' in article && article.cmsCategoryId === 'CORPORATE_ACTIVITIES') return 'culture';
  const staticMatch = companyActivityArticles.find(seed => seed.slug === article.slug);
  return staticMatch?.activityTopic;
}

export function EventsPage({entries}: {entries?: readonly ArticleSummary[]} = {}) {
  const [featuredPaused, setFeaturedPaused] = useState(false);
  const locale = useLocale();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const {demoPreview, bridge} = useClientDemoBridge();
  const basePublished = selectPublishedArticles(cms);
  const bridgedActivities =
    demoPreview && bridge?.publishedArticles?.length
      ? bridge.publishedArticles
          .filter(article => article.categoryId === 'CORPORATE_ACTIVITIES')
          .map(mapBridgeArticleToPublished)
      : [];
  const staticActivities = companyActivityArticles.map(seed => {
    const matched = basePublished.find(item => item.slug === seed.slug);
    return matched ? {...matched, activityTopic: seed.activityTopic} : seed;
  });
  const activityPool: readonly (ArticleSummary | BridgedPublishedArticle)[] = entries ?? (
    bridgedActivities.length
      ? [...bridgedActivities, ...staticActivities.filter(item => !bridgedActivities.some(b => b.slug === item.slug))]
      : staticActivities
  );
  const featuredSeeds: readonly ArticleSummary[] = bridgedActivities.length
    ? [...bridgedActivities.filter(item => item.isFeatured), ...featuredActivityArticles.filter(seed => !bridgedActivities.some(b => b.slug === seed.slug))]
    : featuredActivityArticles;
  const {params, update, url} = useListingQuery();
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const selected = activityCategories.find(([key]) => key === params.get('topic')) ?? activityCategories[0];
  const filtered = activityPool.filter(article => selected[0] === 'all' || resolveActivityTopic(article) === selected[0]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / ARCHIVE_PAGE_SIZE));
  const requested = Number(params.get('page'));
  const page = Number.isInteger(requested) && requested > 0 ? Math.min(requested, totalPages) : 1;
  function changePage(next: number) {
    update({page: next === 1 ? null : String(next)});
    resultsHeading.current?.focus();
  }
  return <div className="ed-pages ed-news ed-events">{demoPreview && <DemoPreviewBanner cmsSection="articles"/>}
    <section className="md-page-masthead md-photo-masthead ed-news-hero">
      <ArchBannerBackdrop variant="hq-front" />
      <div className="ed-frame ed-news-hero-shell">
        <div className="ed-news-hero-copy">
          <p className="ed-news-hero-eyebrow">MINH ĐỨC VINA</p>
          <h1>HOẠT ĐỘNG CỦA MINH ĐỨC VINA</h1>
          <p className="ed-news-hero-sub">Gặp gỡ người lao động, trao đổi cùng doanh nghiệp và kết nối với cộng đồng.</p>
          <div className="ed-events-hero-actions">
            <Link className="btn ed-events-hero-btn" to="/about-us#activities">Xem ảnh hoạt động Minh Đức</Link>
            <Link className="ed-directory-link" to="/news">Tin tức &amp; cẩm nang</Link>
          </div>
        </div>
      </div>
    </section>
    <div className="ed-category-strip">
      <div className="ed-frame">
        <div className="info-tabs ed-filters" role="group" aria-label="Nhóm hoạt động Minh Đức">{activityCategories.map(([key, label]) =>
          <button type="button" key={key} aria-pressed={selected[0] === key} onClick={() => update({topic: key === 'all' ? null : key, page: null})}>{label}</button>)}</div>
      </div>
    </div>
    {page === 1 && featuredSeeds.length > 0 && <FeaturedNews
      published={activityPool}
      featuredSeeds={featuredSeeds}
      heading="HOẠT ĐỘNG TIÊU ĐIỂM"
      sideAriaLabel="Hoạt động gần đây"
      trackId="featured-events-track"
      headingId="featured-events-heading"
      archive={url}
      locale={locale}
      paused={featuredPaused}
      togglePause={() => setFeaturedPaused(value => !value)}
      demoPreview={demoPreview}
    />}
    <section className="info-news-listing ed-section" aria-labelledby="event-listings"><div className="ed-frame">
      <h2 ref={resultsHeading} id="event-listings" tabIndex={-1}>HOẠT ĐỘNG MỚI NHẤT</h2>
      <p className="info-result-count ed-result" aria-live="polite">{filtered.length} bài viết · Trang {page}/{totalPages}</p>
      <div className="info-news-grid ed-archive">{filtered.slice((page - 1) * ARCHIVE_PAGE_SIZE, page * ARCHIVE_PAGE_SIZE).map(article =>
        <RoutedEditorialCard key={article.slug} article={article} href={articleHref(article.slug) + (demoPreview ? '?demoPreview=1' : '')} locale={locale} variant="archive" archive={url} eagerImage={page === 1}/>)}</div>
      {filtered.length === 0 && <p>Chưa có bài hoạt động trong nhóm này. <button type="button" className="ed-control" onClick={() => update({topic: null, page: null})}>Xem tất cả</button></p>}
      {totalPages > 1 && <nav className="info-pagination ed-pagination" aria-label="Phân trang hoạt động Minh Đức">
        <button type="button" aria-label="Trang trước" disabled={page === 1} onClick={() => changePage(page - 1)}><ChevronLeft size={18}/></button>
        {Array.from({length: totalPages}, (_, i) => <button type="button" key={i} aria-current={page === i + 1 ? 'page' : undefined} onClick={() => changePage(i + 1)}>{i + 1}</button>)}
        <button type="button" aria-label="Trang sau" disabled={page === totalPages} onClick={() => changePage(page + 1)}><ChevronRight size={18}/></button>
      </nav>}
      <p className="ed-archive-note">Nội dung giới thiệu hoạt động nội bộ và đồng hành cùng doanh nghiệp của Minh Đức Vina.</p>
    </div></section>
  </div>;
}
export function EventPage() {
  const {slug} = useParams();
  const locale = useLocale();
  const status = new URLSearchParams(useLocation().search).get('status');
  const archiveQuery = status === 'past' || status === 'upcoming' ? '?status=' + status : '';
  const event = events.find(item => item.slug === slug);
  if (!event) return <NotFoundEditorial event/>;
  return <div className="ed-pages ed-event"><PageMasthead title={event.title} eyebrow="Lịch sự kiện minh họa" description={event.summary}>
    <a className="btn btn-secondary" href="#schedule">Xem lịch trình</a>
  </PageMasthead>
    <div className="ed-frame">
      <section aria-labelledby="overview" className="ed-section ed-event-overview"><div><h2 id="overview" tabIndex={-1}>Tổng quan</h2><SampleDate/></div>
        <dl className="ed-facts"><div><dt>Ngày và giờ Việt Nam</dt><dd><time dateTime={event.date}>{formatEditorialDate(event.date, locale)}</time> · {event.time} UTC+7</dd></div>
          <div><dt>Địa điểm</dt><dd>{event.location}</dd></div>
          <div><dt>Trạng thái theo lịch mẫu</dt><dd>{eventStatus(event) === 'upcoming' ? 'Sắp diễn ra' : 'Đã diễn ra'}</dd></div></dl>
      </section>
      <nav className="info-event-nav ed-anchor-nav" aria-label="Nội dung sự kiện">{eventSections.map(([id, label]) => <a href={'#' + id} key={id}>{label}</a>)}</nav>
      <section aria-labelledby="schedule" className="ed-section ed-event-schedule"><h2 id="schedule" tabIndex={-1}>Nội dung dự kiến</h2>
        <ol className="ed-agenda">{event.agenda.map(([time, item], i) => <li key={time}><RevealFrame delay={i % 2 ? 1 : 0}>
          <div className="ed-agenda-entry"><time dateTime={event.date + 'T' + time + ':00+07:00'}>{time}</time><span>{item}</span></div>
        </RevealFrame></li>)}</ol>
      </section>
      <section aria-labelledby="location" className="ed-section ed-location"><div><h2 id="location" tabIndex={-1}>Địa điểm và liên hệ</h2><p>{event.location}</p></div>
        <a className="ed-control" href={'tel:' + contact.tel}><Phone size={17}/>Gọi hỏi thông tin <span>{contact.phone}</span></a></section>
      <section aria-labelledby="gallery" className="ed-section ed-gallery"><h2 id="gallery" tabIndex={-1}>Ảnh tư liệu hoạt động</h2><p>Ảnh do Minh Đức cung cấp từ các hoạt động khác.</p>
        <div className="ed-gallery-grid">
          <RevealFrame effect="media"><figure><img src="/WebMinhDuc/assets/minhduc-v16/community.webp" alt="Mọi người chụp ảnh cùng nhau trong một hoạt động ngoài trời" {...responsiveImage('/WebMinhDuc/assets/minhduc-v16/community.webp', '(max-width: 700px) 92vw, (max-width: 1279px) 46vw, 588px')} loading="eager" decoding="async"/><figcaption>Kết nối cộng đồng</figcaption></figure></RevealFrame>
          <RevealFrame effect="media" delay={1}><figure><img src="/WebMinhDuc/assets/minhduc-v16/team-yearend.webp" alt="Tập thể Minh Đức chụp ảnh trong buổi gặp mặt cuối năm" {...responsiveImage('/WebMinhDuc/assets/minhduc-v16/team-yearend.webp', '(max-width: 700px) 92vw, (max-width: 1279px) 46vw, 588px')} loading="eager" decoding="async"/><figcaption>Buổi gặp mặt cuối năm</figcaption></figure></RevealFrame>
        </div>
      </section>
      <section aria-labelledby="other-events" className="ed-section"><h2 id="other-events" tabIndex={-1}>Sự kiện khác</h2><div className="ed-event-list">{events.filter(item => item.slug !== slug).map(item => <EventLine key={item.slug} event={item} archiveQuery={archiveQuery}/>)}</div>
        <Link className="ed-all-events" to={'/events' + archiveQuery + '#event-listings'}>Xem tất cả sự kiện</Link>
      </section>
    </div>
  </div>;
}

export function PolicyPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const isPrivacy = kind === 'privacy';
  return <><nav className="container info-article-breadcrumb" aria-label="Đường dẫn"><Link to="/">Trang chủ</Link><span> / </span><span>{isPrivacy ? 'Chính sách bảo mật' : 'Điều khoản sử dụng'}</span></nav><section className="section container info-policy prose"><h1>{isPrivacy ? 'Chính sách bảo mật' : 'Điều khoản sử dụng'}</h1><div className="info-policy-body"><span className="info-demo-tag info-inline-tag">Bản dự thảo cho prototype</span><h2 className="info-policy-title">{isPrivacy ? 'Thông tin cá nhân & quyền riêng tư' : 'Sử dụng website Minh Đức'}</h2><p className="info-lead">Nội dung này mô tả phạm vi trải nghiệm của bản prototype và cần được Minh Đức rà soát trước khi phát hành website chính thức.</p>{isPrivacy ? <><h2>1. Thông tin trong biểu mẫu</h2><p>Các biểu mẫu có thể yêu cầu họ tên, số điện thoại, email, nhu cầu tuyển dụng hoặc tìm việc và hồ sơ CV. Trong prototype, thao tác gửi được mô phỏng trên trình duyệt; dữ liệu không được gửi đến hệ thống tiếp nhận của Minh Đức.</p><h2>2. Dữ liệu lưu trên thiết bị</h2><p>Website có thể lưu lựa chọn ngôn ngữ, việc làm đã lưu và tùy chọn giao diện trong bộ nhớ trình duyệt để hỗ trợ trải nghiệm. Bạn có thể xóa dữ liệu website trong phần cài đặt trình duyệt.</p><h2>3. Giấy tờ và hồ sơ cá nhân</h2><p>Chỉ cung cấp thông tin cần thiết cho mục đích tìm việc. Không gửi mật khẩu, mã xác thực hoặc dữ liệu tài chính qua biểu mẫu. Với phiên bản chính thức, mục đích sử dụng, thời gian lưu và đơn vị xử lý dữ liệu cần được công bố rõ trước khi tiếp nhận hồ sơ.</p><h2>4. Liên kết bên ngoài</h2><p>Liên kết Facebook, Zalo, email và điện thoại đưa bạn đến dịch vụ khác. Việc sử dụng thông tin tại các dịch vụ đó chịu sự điều chỉnh của chính sách tương ứng.</p><h2>5. Trao đổi về thông tin cá nhân</h2><p>Nếu có thắc mắc, vui lòng liên hệ Minh Đức qua thông tin bên dưới. Yêu cầu liên quan dữ liệu thực tế cần được xác minh qua kênh liên hệ chính thức.</p></> : <><h2>1. Phạm vi bản prototype</h2><p>Website dùng để trải nghiệm và đánh giá giao diện, các luồng tìm việc, giới thiệu dịch vụ và gửi yêu cầu. Những nội dung có nhãn minh họa không phải tin tuyển dụng hoặc thông báo sự kiện chính thức.</p><h2>2. Thông tin tuyển dụng và dịch vụ</h2><p>Điều kiện tuyển dụng, thu nhập, chi phí dịch vụ và phạm vi hợp tác cần được xác nhận trực tiếp với Minh Đức hoặc đơn vị tuyển dụng trước khi đưa ra quyết định.</p><h2>3. Sử dụng các biểu mẫu</h2><p>Người sử dụng nên cung cấp thông tin chính xác, phù hợp mục đích của biểu mẫu. Tính năng gửi trong prototype là mô phỏng và chưa tạo hồ sơ ứng tuyển, yêu cầu tư vấn hay đăng ký sự kiện thực tế.</p><h2>4. Tài liệu và hình ảnh</h2><p>Thiết kế được phát triển theo bản tham chiếu do người dùng cung cấp. Các hình ảnh minh họa cần được rà soát và thay thế bằng tài sản được phê duyệt trước khi sử dụng cho website chính thức.</p><h2>5. Liên kết và nội dung bên ngoài</h2><p>Website có thể dẫn đến các nền tảng liên hệ và thông tin bên ngoài. Nội dung tại các nền tảng này có thể thay đổi; hãy kiểm tra đúng tài khoản và đầu mối trước khi trao đổi thông tin cá nhân.</p></>}<div className="info-policy-contact"><ShieldCheck size={26} /><div><h2>Liên hệ Minh Đức</h2><p><a href={`tel:${contact.tel}`}>{contact.phone}</a><br /><a href={`mailto:${contact.email}`}>{contact.email}</a></p></div></div><ButtonLink to="/" secondary>Về trang chủ</ButtonLink></div></section></>;
}
