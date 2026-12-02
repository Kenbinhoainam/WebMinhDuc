import {useSyncExternalStore} from 'react';
import {ArrowRight, ArrowUpRight, BriefcaseBusiness, ClipboardList, ContactRound, FilePlus2, FileText, Globe2, ListChecks, Sparkles, Zap} from 'lucide-react';
import {WorkspacePanel} from './foundation/WorkspacePrimitives';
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
    {icon: ContactRound, label: 'Hồ sơ F01–F06', count: records.length, detail: newRecords.length + ' hồ sơ Mới · ' + records.filter(row => row.status === 'Đang xử lý').length + ' Đang xử lý', section: 'leads'},
    {icon: FileText, label: 'Bài viết đã xuất bản', count: sources.length, detail: drafts.length + ' bản nháp / chờ kiểm tra', section: 'content'},
    {icon: BriefcaseBusiness, label: 'Việc đang tuyển / tổng số', count: openJobs.length + '/' + jobs.length, detail: programs.length + ' chương trình tuyển sinh', section: 'jobs'},
    {icon: Sparkles, label: 'Nội dung từ AI', count: aiDrafts, detail: 'Bài từ AI và nháp mạng xã hội đã lưu', section: 'ai'},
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
    <div className="admin-overview-columns">
      <WorkspacePanel title="Cần kiểm tra ngay" icon={ListChecks}>
        {queue.length ? <ul className="admin-worklist">{queue.map(item =>
          <li key={item.url}><GuardedLink to={item.url}>
            <span className="admin-task-icon"><ClipboardList size={18} aria-hidden="true"/></span>
            <span className="admin-task"><strong>{item.label}</strong><small>{item.note}</small></span>
            <ArrowRight size={16} aria-hidden="true"/>
          </GuardedLink></li>)}</ul> :
          <p>Đã xử lý hết các mục cần kiểm tra. Hồ sơ mới, bài viết nháp và bản dịch chờ duyệt sẽ xuất hiện ở đây.</p>}
      </WorkspacePanel>
      <WorkspacePanel title="Lối tắt trình diễn" icon={Zap}><nav aria-label="Lối tắt trình diễn" className="admin-shortcuts">
        <GuardedLink to={adminUrl('content', {tab: 'articles', edit: 'new'})}><FilePlus2 aria-hidden="true"/>Tạo bài viết mới<ArrowRight aria-hidden="true"/></GuardedLink>
        {sources[0] && <GuardedLink to={adminUrl('ai', {source: sources[0].id, channel: 'website'})}><Sparkles aria-hidden="true"/>Mở Trợ lý AI từ nguồn đã duyệt<ArrowRight aria-hidden="true"/></GuardedLink>}
        <GuardedLink to={adminUrl('leads')}><ContactRound aria-hidden="true"/>Kiểm tra hồ sơ F01–F06<ArrowRight aria-hidden="true"/></GuardedLink>
        <GuardedLink to="/"><Globe2 aria-hidden="true"/>Xem website mẫu<ArrowUpRight aria-hidden="true"/></GuardedLink>
      </nav></WorkspacePanel>
    </div>
    <div className="admin-kpis">{cards.map(({icon: Icon, ...card}) =>
      <GuardedLink to={adminUrl(card.section)} key={card.section}>
        <span className="admin-stat-icon"><Icon size={18} aria-hidden="true"/></span>
        <span>{card.label}</span><strong>{card.count}</strong><small>{card.detail}</small>
      </GuardedLink>)}</div>
  </>;
}
