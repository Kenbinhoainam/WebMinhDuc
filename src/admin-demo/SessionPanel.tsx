import {useRef, useState, useSyncExternalStore} from 'react';
import {useNavigate} from 'react-router-dom';
import {blankArticle, getPublishedSource, getCmsServerSnapshot, getCmsSnapshot, saveCmsDraft, subscribeCms,
  type ArticleContent, type CmsEntity} from '../cms-demo-store';
import {GuardedLink, useEditorGuard} from './EditorGuard';
import {adminUrl} from './Overview';

type Section = 'content' | 'jobs' | 'media' | 'ai';
const draftLabels = {published: 'Đã xuất bản mẫu', draft: 'Nháp', review: 'Chờ kiểm tra'};

/** Small working draft surface for W1; the full editorial panel takes its slot at W2. */
function DraftForm({id, initial}: {id: string | null; initial: ArticleContent}) {
  const [content, setContent] = useState(initial);
  const [baseline, setBaseline] = useState(initial);
  const [error, setError] = useState<{field: string; message: string} | null>(null);
  const [saved, setSaved] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const errorField = useRef('');
  const navigate = useNavigate();
  function focusError() {
    const field = errorField.current.split('.')[0];
    const input = form.current?.elements.namedItem(field);
    if (input instanceof HTMLElement) input.focus();
    else form.current?.querySelector<HTMLElement>('[role="alert"]')?.focus();
  }
  function save() {
    const result = saveCmsDraft(id, content);
    if (!result.ok) {
      errorField.current = result.field;
      setError(result);
      return null;
    }
    const savedContent = result.value.draftVersion;
    if (savedContent.kind !== 'article') return null;
    setContent(savedContent);
    setBaseline(savedContent);
    setError(null);
    setSaved(true);
    return result.value.id;
  }
  const dirty = JSON.stringify(content) !== JSON.stringify(baseline);
  useEditorGuard({dirty, saveDraft: () => save() !== null, focusError,
    discard: () => setContent(baseline)});
  function change(patch: Partial<ArticleContent>) {
    setContent({...content, ...patch});
    setError(null);
    setSaved(false);
  }
  function updateFirstSection(field: 'heading' | 'paragraphs', value: string) {
    const [first, ...rest] = content.sections;
    const section = {...first, [field]: field === 'heading' ? value : [value, ...first.paragraphs.slice(1)]};
    change({sections: [section, ...rest]});
  }
  return <article className="admin-card admin-editor">
    <GuardedLink to={adminUrl('content')}>Quay lại danh sách</GuardedLink>
    <h2>{id ? 'Chỉnh sửa bài viết' : 'Tạo bài viết mới'}</h2>
    <form ref={form} noValidate onSubmit={event => {
      event.preventDefault();
      const nextId = save();
      if (!nextId) requestAnimationFrame(focusError);
      else if (!id) void navigate(adminUrl('content', {tab: 'articles', edit: nextId}), {replace: true});
    }}>
      <label>Tiêu đề<input name="title" value={content.title} required aria-invalid={error?.field === 'title'}
        onChange={event => change({title: event.target.value})}/></label>
      <label>Tóm tắt<textarea name="excerpt" value={content.excerpt} required aria-invalid={error?.field === 'excerpt'}
        onChange={event => change({excerpt: event.target.value})}/></label>
      {content.sections[0] && <fieldset><legend>Mục nội dung đầu tiên</legend>
        <label>Tiêu đề mục<input name="sections" value={content.sections[0].heading}
          aria-invalid={error?.field === 'sections'} onChange={event => updateFirstSection('heading', event.target.value)}/></label>
        <label>Đoạn văn<textarea value={content.sections[0].paragraphs[0] || ''}
          onChange={event => updateFirstSection('paragraphs', event.target.value)}/></label>
      </fieldset>}
      {error && <p role="alert" tabIndex={-1}>{error.message}</p>}
      <div className="admin-editor-actions"><button type="submit">Lưu bản nháp</button>
        <span role="status">{dirty ? 'Có thay đổi chưa lưu' : saved ? 'Đã lưu bản nháp' : ''}</span>
      </div>
    </form>
  </article>;
}

function Articles({entities, edit}: {entities: CmsEntity[]; edit: string | null}) {
  if (edit === 'new') return <DraftForm key="new" id={null} initial={blankArticle()}/>;
  if (edit) {
    const entity = entities.find(row => row.id === edit || row.draftVersion.slug === edit);
    if (entity?.draftVersion.kind === 'article') {
      return <DraftForm key={entity.id} id={entity.id} initial={entity.draftVersion}/>;
    }
    return <p role="status">Không tìm thấy bài viết trong phiên này.</p>;
  }
  return <section className="admin-card"><div className="admin-card-head"><h2>Bài viết</h2>
    <GuardedLink to={adminUrl('content', {tab: 'articles', edit: 'new'})}>Tạo bài viết mới</GuardedLink></div>
    <ul className="admin-worklist">{entities.map(entity => <li key={entity.id}>
      <GuardedLink to={adminUrl('content', {tab: 'articles', edit: entity.id})}>
        <span>{entity.draftVersion.title}</span><small>{draftLabels[entity.status]}</small>
      </GuardedLink></li>)}</ul>
  </section>;
}

export function SessionPanel({section, params}: {section: Section; params: URLSearchParams}) {
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const entities = Object.values(cms.entities);
  if (section === 'content') {
    const blocks = params.get('tab') === 'blocks';
    return <>
      <nav className="admin-tabs" aria-label="Loại nội dung">
        <GuardedLink aria-current={!blocks ? 'page' : undefined} to={adminUrl('content', {tab: 'articles'})}>Bài viết</GuardedLink>
        <GuardedLink aria-current={blocks ? 'page' : undefined} to={adminUrl('content', {tab: 'blocks'})}>Khối nội dung trang</GuardedLink>
      </nav>
      {blocks ? <section className="admin-card"><h2>Khối nội dung trang</h2><ul className="admin-worklist">
        {entities.filter(row => row.draftVersion.kind === 'block').map(row => <li key={row.id}>
          <div><span>{row.draftVersion.title}</span><small>{draftLabels[row.status]}</small></div></li>)}
      </ul></section> : <Articles entities={entities.filter(row => row.draftVersion.kind === 'article')} edit={params.get('edit')}/>}
    </>;
  }
  if (section === 'media') return <section className="admin-card"><h2>Ảnh trong thư viện</h2>
    <ul className="admin-media-grid">{Object.values(cms.media).map(asset => <li key={asset.id}>
      <img src={asset.src} alt={asset.defaultAlt} width={asset.width} height={asset.height} loading="lazy"/>
      <span>{asset.defaultCaption || asset.defaultAlt}</span></li>)}</ul></section>;
  if (section === 'jobs') {
    const education = params.get('tab') === 'education';
    return <section className="admin-card"><h2>Trạng thái đang hiển thị trên website</h2>
    <nav className="admin-tabs" aria-label="Nhóm tin">
      <GuardedLink aria-current={!education ? 'page' : undefined} to={adminUrl('jobs', {tab: 'jobs'})}>Việc làm</GuardedLink>
      <GuardedLink aria-current={education ? 'page' : undefined} to={adminUrl('jobs', {tab: 'education'})}>Tuyển sinh</GuardedLink>
    </nav>
    <ul className="admin-worklist">{entities.filter(row => row.publishedVersion?.kind === (education ? 'education' : 'job')).map(({id, publishedVersion: v}) =>
      v?.kind === 'job' || v?.kind === 'education' ? <li key={id}><div><span>{v.title}</span>
        <small>{v.kind === 'job' ? (v.status === 'active' ? 'Đang tuyển' : 'Đã đóng') :
          (v.status === 'open' ? 'Đang mở' : 'Tạm đóng')}</small></div></li> : null)}</ul></section>;
  }
  const source = getPublishedSource(params.get('source') || '')?.version;
  return <section className="admin-card"><h2>Nguồn đã xuất bản mẫu</h2>
    {source && <p role="status">Đang chọn {source.title} · {source.revisionId}</p>}
    <ul className="admin-worklist">{entities.filter(entity => getPublishedSource(entity.id)).map(entity =>
      <li key={entity.id}><GuardedLink to={adminUrl('ai', {source: entity.id, channel: 'website'})}>
        <span>{entity.publishedVersion!.title}</span><small>{entity.publishedVersion!.revisionId}</small>
      </GuardedLink></li>)}</ul></section>;
}
