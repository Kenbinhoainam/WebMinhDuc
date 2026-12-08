import {useSyncExternalStore} from 'react';
import {ArrowRight, ArrowUpRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import {
  getCmsServerSnapshot, getCmsSnapshot, selectPublishedArticles, subscribeCms,
} from './cms-demo-store';
import {articleHref, leadArticle, type ArticleSummary} from './editorial-data';
import {useLocale} from './i18n';
import {RevealFrame} from './motion';
import {RoutedEditorialCard} from './RoutedEditorialCard';
import './home-editorial.css';

export {HomeVideoGallery} from './HomeVideoGallery';

export function HomeNews() {
  const locale = useLocale();
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const published = selectPublishedArticles(cms);
  const lead = published.find(story => story.slug === leadArticle.slug) ?? leadArticle;
  const recentStories = [...published].sort((a, b) =>
    (b.publishedSeq - a.publishedSeq) || b.date.localeCompare(a.date),
  );
  const photoSources = new Set<string>(lead.image?.src ? [lead.image.src] : []);

  function pickStories(categoryLabel: ArticleSummary['category'], count: number) {
    const candidates = recentStories.filter(story => story.category === categoryLabel && story.slug !== lead.slug);
    const selected: typeof candidates = [];
    const seenSlugs = new Set<string>();

    // Newly published CMS articles take the top slot immediately.
    for (const story of candidates) {
      if (story.publishedSeq > 0 && selected.length < count) {
        selected.push(story);
        seenSlugs.add(story.slug);
        if (story.image?.src) photoSources.add(story.image.src);
      }
    }
    // Prefer distinct photographs across homepage news cards when selecting static entries.
    for (const story of candidates) {
      if (selected.length >= count) break;
      if (seenSlugs.has(story.slug)) continue;
      if (story.image?.src && !photoSources.has(story.image.src)) {
        selected.push(story);
        seenSlugs.add(story.slug);
        photoSources.add(story.image.src);
      }
    }
    for (const story of candidates) {
      if (selected.length >= count) break;
      if (seenSlugs.has(story.slug)) continue;
      selected.push(story);
      seenSlugs.add(story.slug);
    }
    return selected;
  }

  const enterpriseStories = pickStories('Dành cho doanh nghiệp', 3);
  const workerStories = pickStories('Dành cho người lao động', 4);
  const hrGuideStories = pickStories('Góc nhân sự', 1);
  const workerAndGuideStories = [...workerStories, ...hrGuideStories];

  return (
    <section className="home-editorial pub-news pub-type" aria-labelledby="home-editorial-heading">
      <div className="home-content-width home-editorial-shell">
        <RevealFrame effect="zoom" delayMs={300}>
          <header className="pub-section-head pub-section-head--center home-editorial-heading">
            <h2 id="home-editorial-heading">
              <span>TIN TỨC, HOẠT ĐỘNG</span>{' '}
              <span className="pub-heading-accent">NỔI BẬT</span>
            </h2>
          </header>
        </RevealFrame>

        <div className="pub-news-grid home-editorial-layout">
          <RevealFrame effect="up" delayMs={300} className="pub-news-col pub-news-col--enterprise" contentClassName="pub-news-col-inner">
            <h3 id="home-news-employers" className="pub-news-colhead">
              <Link to="/news?category=employers#news-listings">
                <span>Tin hoạt động</span>
                <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </h3>
            <div className="pub-news-enterprise-stack">
              {enterpriseStories.map((story, idx) => (
                <RoutedEditorialCard
                  key={story.slug}
                  article={story}
                  href={articleHref(story.slug)}
                  locale={locale}
                  variant="homeCompact"
                  showImage={Boolean(story.image)}
                  imageSizes={idx === 0 ? '(max-width:639px) calc(100vw - 40px), (max-width:1023px) 40vw, 310px' : '(max-width:639px) 92px, 78px'}
                />
              ))}
            </div>
          </RevealFrame>

          <RevealFrame effect="up" delayMs={200} className="pub-news-col pub-news-col--featured" contentClassName="pub-news-col-inner">
            <h3 id="home-news-featured" className="pub-news-colhead">
              <span>Tin nổi bật</span>
            </h3>
            <RoutedEditorialCard
              article={lead}
              href={articleHref(lead.slug)}
              locale={locale}
              variant="homeOverlay"
              imageSizes="(max-width:639px) calc(100vw - 40px), (max-width:1023px) 58vw, 560px"
            />
          </RevealFrame>

          <RevealFrame effect="up" delayMs={300} className="pub-news-col pub-news-col--workers" contentClassName="pub-news-col-inner">
            <h3 id="home-news-workers" className="pub-news-colhead">
              <Link to="/news?category=workers#news-listings">
                <span>Tin tức chuyên ngành</span>
                <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </h3>
            <div className="pub-news-workers-box" aria-labelledby="home-news-workers">
              <ul className="pub-news-worker-list">
                {workerAndGuideStories.map(story => (
                  <li key={story.slug}>
                    <RoutedEditorialCard
                      article={story}
                      href={articleHref(story.slug)}
                      locale={locale}
                      variant="homeCompact"
                      showImage={Boolean(story.image)}
                      imageSizes="(max-width:639px) 70px, 74px"
                    />
                  </li>
                ))}
              </ul>
            </div>
          </RevealFrame>
        </div>

        <div className="home-editorial-footer">
          <Link className="pub-text-link home-editorial-all" to="/news">
            <span>Xem tất cả bài viết</span>
            <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <Link className="pub-text-link home-editorial-activities" to="/events">
            <span>Hoạt động của Minh Đức Vina</span>
            <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
