import {useSyncExternalStore} from 'react';
import {ArrowRight, ArrowUpRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import {
  getCmsServerSnapshot, getCmsSnapshot, selectPublishedArticles, subscribeCms,
} from './cms-demo-store';
import {articleHref, leadArticle, type ArticleSummary} from './editorial-data';
import {useLocale, useTranslation} from './i18n';
import {RevealFrame} from './motion';
import {RoutedEditorialCard} from './RoutedEditorialCard';
import './home-editorial.css';

export {HomeVideoGallery} from './HomeVideoGallery';

export function HomeNews() {
  const locale = useLocale();
  const t = useTranslation();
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

  const enterpriseStories = pickStories('Dành cho doanh nghiệp', 2);
  const workerStories = pickStories('Dành cho người lao động', 3);
  const hrGuideStories = pickStories('Góc nhân sự', 1);
  const workerAndGuideStories = [...workerStories, ...hrGuideStories];

  return <section className="home-editorial pub-news pub-type" aria-labelledby="home-editorial-heading">
    <div className="home-content-width home-editorial-shell">
      <header className="pub-section-head pub-section-head--split home-editorial-heading">
        <div className="pub-news-head-copy">
          <p className="pub-eyebrow">{t({vi:'Tin tức', en:'News', zh:'新闻', ko:'뉴스', ja:'ニュース'})}</p>
          <h2 id="home-editorial-heading">{t({vi:'Tin tức & cẩm nang', en:'News & guides', zh:'资讯与指南', ko:'소식과 가이드', ja:'ニュース・ガイド'})}</h2>
        </div>
        <Link className="pub-text-link home-editorial-all" to="/news">
          {t({vi:'Xem tất cả bài viết', en:'All articles', zh:'查看全部文章', ko:'모든 글 보기', ja:'記事一覧'})}
          <ArrowRight size={18} aria-hidden="true"/>
        </Link>
      </header>

      <div className="pub-news-grid home-editorial-layout">
        <RevealFrame effect="up" delay={1} className="pub-news-col pub-news-col--enterprise" contentClassName="pub-news-col-inner">
          <h3 id="home-news-employers" className="pub-news-colhead">
            <Link to="/news?category=employers#news-listings">
              <span>{t({vi:'Dành cho doanh nghiệp', en:'For businesses', zh:'面向企业', ko:'기업을 위한 정보', ja:'企業向け情報'})}</span>
              <ArrowUpRight size={16} aria-hidden="true"/>
            </Link>
          </h3>
          <div className="pub-news-enterprise-stack">
            {enterpriseStories.map(story => <RoutedEditorialCard
              key={story.slug}
              article={story}
              href={articleHref(story.slug)}
              locale={locale}
              variant="homeCompact"
              imageSizes="(max-width:639px) calc(100vw - 40px), (max-width:1023px) 40vw, 312px"
            />)}
          </div>
        </RevealFrame>

        <RevealFrame effect="up" delay={0} className="pub-news-col pub-news-col--featured" contentClassName="pub-news-col-inner">
          <h3 id="home-news-featured" className="pub-news-colhead">
            <span>{t({vi:'Tin nổi bật', en:'Featured story', zh:'焦点资讯', ko:'주요 소식', ja:'注目記事'})}</span>
          </h3>
          <RoutedEditorialCard
            article={lead}
            href={articleHref(lead.slug)}
            locale={locale}
            variant="homeOverlay"
            imageSizes="(max-width:639px) calc(100vw - 40px), (max-width:1023px) 58vw, 636px"
          />
        </RevealFrame>

        <RevealFrame effect="up" delay={2} className="pub-news-col pub-news-col--workers" contentClassName="pub-news-col-inner">
          <h3 id="home-news-workers" className="pub-news-colhead">
            <Link to="/news?category=workers#news-listings">
              <span>{t({vi:'Người lao động & Cẩm nang', en:'Workers & Guides', zh:'劳动者资讯与指南', ko:'근로자 소식 및 가이드', ja:'働く方向け・ガイド'})}</span>
              <ArrowUpRight size={16} aria-hidden="true"/>
            </Link>
          </h3>
          <div className="pub-news-workers-box" aria-labelledby="home-news-workers">
            <ul className="pub-news-worker-list">
              {workerAndGuideStories.map(story => <li key={story.slug}>
                <RoutedEditorialCard
                  article={story}
                  href={articleHref(story.slug)}
                  locale={locale}
                  variant="homeCompact"
                  showImage={Boolean(story.image)}
                  imageSizes="80px"
                />
              </li>)}
            </ul>
          </div>
        </RevealFrame>
      </div>

      <div className="home-editorial-footer">
        <Link className="pub-text-link home-editorial-activities" to="/events">
          {t({vi:'Hoạt động của Minh Đức Vina', en:'Minh Đức Vina activities', zh:'明德Vina活动', ko:'민득 비나 활동', ja:'ミン・ドゥック・ビナの活動'})}
          <ArrowRight size={17} aria-hidden="true"/>
        </Link>
      </div>
    </div>
  </section>;
}
