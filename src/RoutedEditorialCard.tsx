import type {ComponentProps, ReactNode} from 'react';
import {Link} from 'react-router-dom';
import {EditorialCard} from './EditorialCard';
import {selectContentLocale, type PublishedVersion} from './cms-demo-store';
import type {ArticleSummary} from './editorial-data';
import {RevealFrame} from './motion';

const revealPhoto = (photo: ReactNode) => <RevealFrame effect="media" className="ed-row-photo">{photo}</RevealFrame>;

type PublishedArticle = Extract<PublishedVersion, {kind: 'article'}>;
type RoutedEditorialCardProps = Omit<ComponentProps<typeof EditorialCard>, 'article' | 'contentLang' | 'renderLink' | 'renderArchivePhoto'> & {
  article: ArticleSummary | PublishedArticle;
  archive?: string;
};

export function RoutedEditorialCard({article, archive, checklist, ...props}: RoutedEditorialCardProps) {
  const localized = 'publishedSeq' in article && article.publishedSeq > 0
    ? selectContentLocale(article, props.locale, 'published')
    : undefined;
  const display = localized ? {...article, title: localized.title, excerpt: localized.excerpt} : article;
  const headings = checklist && localized ? localized.sections.map(section => section.heading) : checklist;
  return <EditorialCard {...props} article={display} checklist={headings} contentLang={localized?.lang}
    renderArchivePhoto={revealPhoto}
    renderLink={({href, ...link}) => <Link {...link} to={href} state={archive ? {archive} : undefined}/>}/>;
}
