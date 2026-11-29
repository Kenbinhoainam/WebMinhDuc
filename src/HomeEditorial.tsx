import {useSyncExternalStore} from 'react';
import {ArrowRight, ArrowUpRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import {
  getCmsServerSnapshot, getCmsSnapshot, selectContentLocale, selectPublishedArticles, subscribeCms,
} from './cms-demo-store';
import {articleHref, categories, leadArticle, type ArticleSummary} from './editorial-data';
import {LocaleProvider, useLocale, useTranslation} from './i18n';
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
  const photoSources = new Set([lead.image?.src]);
  const desks = categories.filter(([key]) => key !== 'all').map(([key, label]) => {
    const candidates = recentStories.filter(story => story.category === label && story.slug !== lead.slug);
    const hasNewPublished = candidates[0] && candidates[0].publishedSeq > 0;
    let stories: typeof candidates;
    let illustratedSlug: string | undefined;
    if (hasNewPublished) {
      stories = candidates.slice(0, 2);
      illustratedSlug = stories.find(story => story.image)?.slug;
    } else {
      const illustrated = candidates.find(story => story.image && !photoSources.has(story.image.src));
      if (illustrated?.image) photoSources.add(illustrated.image.src);
      stories = illustrated
        ? [illustrated, ...candidates.filter(story => story !== illustrated).slice(0, 1)]
        : candidates.slice(0, 2);
      illustratedSlug = illustrated?.slug;
    }
    return {key, label, stories, illustratedSlug};
  }).filter(desk => desk.stories.length > 0);

  function displayStory(story: typeof published[number] | ArticleSummary): {article: ArticleSummary; cmsEdited: boolean} {
    if ('publishedSeq' in story && story.publishedSeq > 0) {
      const localized = selectContentLocale(story, locale, 'published');
      return {article: {...story, title: localized.title, excerpt: localized.excerpt}, cmsEdited: true};
    }
    return {article: story, cmsEdited: false};
  }

  const leadView = displayStory(lead);
  const leadCard = <RoutedEditorialCard article={leadView.article} href={articleHref(leadView.article.slug)} locale={locale}
    variant="homeLead" imageSizes="(max-width:639px) calc(100vw - 40px), (max-width:1399px) 47vw, 635px"/>;

  return <section className="home-editorial" aria-labelledby="home-editorial-heading">
    <div className="container home-editorial-shell">
      <header className="home-editorial-heading">
        <h2 id="home-editorial-heading">Tin tức &amp; cẩm nang</h2>
        <Link to="/news">{t({vi:'Xem tất cả bài viết',en:'All articles',zh:'查看全部文章',ko:'모든 글 보기',ja:'記事一覧'})}<ArrowRight size={18} aria-hidden="true"/></Link>
      </header>

      <div className="home-editorial-layout">
        {leadView.cmsEdited ? <LocaleProvider value="vi">{leadCard}</LocaleProvider> : leadCard}

        <div className="home-editorial-desks">
          {desks.map(({key, label, stories, illustratedSlug}) => <section className="home-editorial-list" key={key} aria-labelledby={'home-news-' + key}>
            <h3 id={'home-news-' + key}><Link to={'/news?category=' + key + '#news-listings'}>
              {label}<ArrowUpRight size={17} aria-hidden="true"/>
            </Link></h3>
            <ul>{stories.map(story => {
              const view = displayStory(story);
              const card = <RoutedEditorialCard key={story.slug} article={view.article} href={articleHref(story.slug)} locale={locale}
                variant="homeList" showImage={story.slug === illustratedSlug}
                imageSizes="(max-width:639px) 112px, (max-width:1023px) 150px, (max-width:1399px) 30vw, 410px"/>;
              return view.cmsEdited ? <LocaleProvider key={story.slug} value="vi">{card}</LocaleProvider> : card;
            })}</ul>
          </section>)}
        </div>
      </div>

      <Link className="home-editorial-activities" to="/events">Hoạt động của Minh Đức Vina<ArrowRight size={17} aria-hidden="true"/></Link>
    </div>
  </section>;
}
