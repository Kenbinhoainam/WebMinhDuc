import {useSyncExternalStore} from 'react';
import {duplicates} from '../admin-demo-data';
import {getSubmissionsSnapshot, getSubmissionsServerSnapshot, subscribeSubmissions} from '../demo-submissions';
import {getCmsSnapshot, getCmsServerSnapshot, subscribeCms, type CmsEntity} from '../cms-demo-store';
import {GuardedLink} from './EditorGuard';

export function adminUrl(section: string, extra?: Record<string, string>) {
  return '/admin-demo?' + new URLSearchParams({section, ...extra}).toString();
}

/** The immutable ID distinguishes an article whose valid public slug is literally "new". */
export function articleEditorUrl(entity: CmsEntity) {
  const slug = entity.draftVersion.slug;
  return adminUrl('content', slug === 'new'
    ? {tab: 'articles', edit: slug, entity: entity.id}
    : {tab: 'articles', edit: slug});
}

export function Overview() {
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const records = useSyncExternalStore(subscribeSubmissions, getSubmissionsSnapshot, getSubmissionsServerSnapshot);
  const entities = Object.values(cms.entities);
  const articles = entities.filter(entity => entity.draftVersion.kind === 'article');
  const newRecords = records.filter(record => record.status === 'Mới');
  const openJobs = entities.filter(({publishedVersion: v}) => v?.kind === 'job' && v.status === 'active');
  const jobs = entities.filter(({draftVersion}) => draftVersion.kind === 'job');
  const programs = entities.filter(({draftVersion}) => draftVersion.kind === 'education');
  const sources = articles.filter(entity => entity.publishedVersion);
  const drafts = articles.filter(entity => entity.status !== 'published');
  const aiDrafts = cms.socialDrafts.length + articles.filter(entity => entity.sourceRef).length;
  const cards = [
    {label: 'Hồ sơ F01–F06', count: records.length, detail: newRecords.length + ' hồ sơ Mới · ' + records.filter(row => row.status === 'Đang xử lý').length + ' Đang xử lý', section: 'leads'},
    {label: 'Nội dung website', count: sources.length, detail: drafts.length + ' bản nháp / chờ kiểm tra', section: 'content'},
    {label: 'Việc làm & Tuyển sinh', count: openJobs.length + '/' + jobs.length, detail: 'Đang tuyển · ' + programs.length + ' chương trình', section: 'jobs'},
    {label: 'Bản nháp AI phiên này', count: aiDrafts, detail: 'Đã lưu trong phiên', section: 'ai'},
  ];

  const leads = records.flatMap(record => {
    const duplicate = record.type === 'F03' && duplicates(records, record).length > 0;
    if (!duplicate && record.status !== 'Mới') return [];
    return [{label: record.id + ' · ' + record.name, note: duplicate ? 'Kiểm tra số mẫu trùng' : 'Hồ sơ mới',
      url: adminUrl('leads', {type: record.type, id: record.id})}];
  });
  const revisions = drafts.map(entity => ({label: entity.draftVersion.title,
    note: entity.status === 'review' ? 'Chờ kiểm tra' : 'Bài viết nháp',
    url: articleEditorUrl(entity)}));
  const translations = sources.filter(entity => {
    const locales = entity.draftVersion.translations;
    return !locales.en || locales.en.status !== 'approved' || locales['zh-Hans']?.status !== 'approved' ||
      locales.ko?.status !== 'approved' || locales.ja?.status !== 'approved';
  }).map(entity => ({label: entity.draftVersion.title, note: 'Bản dịch chưa duyệt',
    url: articleEditorUrl(entity)}));
  // Reserve room for each pending kind before filling the remaining slots.
  const candidates = [leads[0], leads.find(item => item.note === 'Kiểm tra số mẫu trùng'),
    revisions[0], translations[0], ...leads, ...revisions, ...translations].filter(item => item !== undefined);
  const queue = candidates.filter((item, index) => candidates.findIndex(other => other.url === item.url) === index).slice(0, 5);
  return <>
    <div className="admin-kpis">{cards.map(card =>
      <GuardedLink to={adminUrl(card.section)} key={card.section}>
        <span>{card.label}</span><strong>{card.count}</strong><small>{card.detail}</small>
      </GuardedLink>)}</div>
    <div className="admin-overview-columns">
      <section className="admin-card"><h2>Cần kiểm tra ngay</h2>
        {queue.length ? <ul className="admin-worklist">{queue.map(item =>
          <li key={item.url}><GuardedLink to={item.url}><span>{item.label}</span><small>{item.note}</small></GuardedLink></li>)}</ul> :
          <p>Đã xử lý hết các mục cần kiểm tra.</p>}
      </section>
      <section className="admin-card"><h2>Lối tắt trình diễn</h2><nav aria-label="Lối tắt trình diễn" className="admin-shortcuts">
        <GuardedLink to={adminUrl('content', {tab: 'articles', edit: 'new'})}>Tạo bài viết mới</GuardedLink>
        {sources[0] && <GuardedLink to={adminUrl('ai', {source: sources[0].id, channel: 'website'})}>Mở Trợ lý AI từ nguồn đã duyệt</GuardedLink>}
        <GuardedLink to={adminUrl('leads')}>Kiểm tra hồ sơ F01–F06</GuardedLink>
        <GuardedLink to="/">Xem website mẫu</GuardedLink>
      </nav></section>
    </div>
  </>;
}
