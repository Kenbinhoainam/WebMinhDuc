import {useEffect, useId, useMemo, useState, useSyncExternalStore} from 'react';
import {useSearchParams} from 'react-router-dom';
import {AlertTriangle, Check, Grid2X2, Image as ImageIcon, List, Search} from 'lucide-react';
import {
  getCmsServerSnapshot, getCmsSnapshot, setMediaDefaults, subscribeCms,
  type CmsEntity, type MediaAsset,
} from '../cms-demo-store';
import {Modal} from '../shared';
import {GuardedLink} from './EditorGuard';
import {articleEditorUrl} from './Overview';
import './editorial.css';

export const AI_ILLUSTRATION_NOTICE = 'Ảnh ý niệm minh họa, không mô tả là cơ sở thật của Minh Đức.';

type OriginFilter = 'all' | 'company' | 'illustration';

function filterAssets(assets: MediaAsset[], origin: OriginFilter, query: string) {
  const normalize = (value: string) => value.toLocaleLowerCase('vi').normalize('NFD')
    .replace(/\p{M}/gu, '').replaceAll('đ', 'd');
  const needle = normalize(query.trim());
  return assets.filter(asset => (origin === 'all' || asset.origin === origin) &&
    [asset.id, asset.defaultAlt, asset.defaultCaption].some(value => normalize(value).includes(needle)));
}

export function mediaOriginLabel(asset: MediaAsset) {
  if (asset.origin === 'company') return 'Ảnh thật Minh Đức';
  if (asset.id === 'business-team.webp' || asset.id === 'admissions-seminar.webp') return 'Ảnh stock minh họa';
  if (asset.id === 'industrial-campus.webp' || asset.id === 'learning-space.webp') return 'Ảnh ý niệm AI';
  return 'Ảnh minh họa';
}

function MediaDetailModal({asset, usages, onClose}: {
  asset: MediaAsset;
  usages: CmsEntity[];
  onClose: () => void;
}) {
  const [alt, setAlt] = useState(asset.defaultAlt);
  const [caption, setCaption] = useState(asset.defaultCaption);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const errorId = useId();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = setMediaDefaults(asset.id, alt, caption);
    if (!result.ok) {
      event.currentTarget.querySelector<HTMLInputElement>('[name=defaultAlt]')?.focus();
      setError(result.message);
      setSaved('');
      return;
    }
    setError('');
    setSaved('Đã lưu metadata mặc định cho lần gắn ảnh tiếp theo.');
  }

  return <Modal title={`Chi tiết ảnh · ${asset.id}`} onClose={onClose}>
    <div className="ed-cms-preview-article">
      <figure>
        <img src={asset.src} alt={asset.defaultAlt} width={asset.width} height={asset.height}/>
        <figcaption>{asset.width} × {asset.height}px · {mediaOriginLabel(asset)}</figcaption>
      </figure>
      {mediaOriginLabel(asset) === 'Ảnh ý niệm AI' && <p className="ed-cms-warning admin-warning" role="note">
        <AlertTriangle size={16} aria-hidden="true"/> {AI_ILLUSTRATION_NOTICE}
      </p>}
      <p className="ed-cms-hint">
        Metadata mặc định chỉ tự điền khi gắn ảnh vào bài viết mới. Sửa tại đây không làm thay đổi alt text hoặc chú thích của bài viết đã xuất bản.
      </p>
      <form className="ed-cms-editor-main" noValidate onSubmit={handleSubmit}>
        <div className="ed-cms-field">
          <label>
            Alt text mặc định (bắt buộc)
            <input name="defaultAlt" value={alt} required aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              onChange={event => { setAlt(event.target.value); setError(''); setSaved(''); }}/>
          </label>
          {error && <p id={errorId} className="ed-cms-error" role="alert">{error}</p>}
        </div>
        <div className="ed-cms-field">
          <label>
            Chú thích mặc định (Caption)
            <input name="defaultCaption" value={caption}
              onChange={event => { setCaption(event.target.value); setSaved(''); }}/>
          </label>
        </div>
        <div className="ed-cms-actions">
          <button type="submit" className="ed-cms-btn-primary">Lưu metadata mặc định</button>
          <button type="button" onClick={onClose}>Đóng</button>
        </div>
        {saved && <p role="status" className="ed-cms-hint">{saved}</p>}
      </form>
      <div className="ed-cms-panel">
        <h3>Nội dung đang dùng ảnh này ({usages.length})</h3>
        {usages.length ? <ul className="admin-worklist">
          {usages.map(entity => <li key={entity.id}>
            <GuardedLink to={articleEditorUrl(entity)}>
              <span>{entity.draftVersion.title}</span>
              {entity.draftVersion.kind === 'article' && entity.draftVersion.image?.assetId === asset.id &&
                <small>Bản đang chỉnh · {entity.draftVersion.image.alt} · {entity.draftVersion.image.caption || 'Chưa có chú thích'}</small>}
              {entity.publishedVersion?.kind === 'article' && entity.publishedVersion.image?.assetId === asset.id &&
                <small>{entity.publishedVersion.revisionId} · {entity.publishedVersion.image.alt} · {entity.publishedVersion.image.caption || 'Chưa có chú thích'}</small>}
            </GuardedLink>
          </li>)}
        </ul> : <p className="ed-cms-hint">Chưa có bài viết nào trong phiên đang gắn ảnh này.</p>}
      </div>
    </div>
  </Modal>;
}

export function MediaPickerModal({selectedAssetId, onSelect, onClose}: {
  selectedAssetId?: string;
  onSelect: (asset: MediaAsset) => void;
  onClose: () => void;
}) {
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const [origin, setOrigin] = useState<OriginFilter>('all');
  const [query, setQuery] = useState('');
  const allAssets = useMemo(() => Object.values(cms.media), [cms.media]);
  const filtered = useMemo(() => filterAssets(allAssets, origin, query), [allAssets, origin, query]);
  const companyCount = allAssets.filter(asset => asset.origin === 'company').length;
  const illustrationCount = allAssets.filter(asset => asset.origin === 'illustration').length;

  return <Modal title="Chọn ảnh từ Thư viện Media" onClose={onClose}>
    <div className="ed-cms-editor-main">
      <p className="ed-cms-hint">
        Kho ảnh kiểm duyệt sẵn: {companyCount} ảnh thật Minh Đức và {illustrationCount} ảnh minh họa (0 ảnh HR2B). Khi chọn, alt và chú thích mặc định được sao chép độc lập vào bài viết này.
      </p>
      <div className="ed-cms-filters">
        <div className="ed-cms-field">
          <label>
            Tìm theo tên tệp hoặc mô tả
            <input type="search" value={query} placeholder="Ví dụ: community-meeting, đội ngũ..."
              onChange={event => setQuery(event.target.value)}/>
          </label>
        </div>
        <div className="ed-cms-field">
          <label>
            Nguồn gốc ảnh
            <select value={origin} onChange={event => setOrigin(event.target.value as OriginFilter)}>
              <option value="all">Tất cả ({allAssets.length})</option>
              <option value="company">Ảnh thật Minh Đức ({companyCount})</option>
              <option value="illustration">Ảnh minh họa ({illustrationCount})</option>
            </select>
          </label>
        </div>
      </div>
      <p className="admin-count" role="status">{filtered.length}/{allAssets.length} ảnh</p>
      {filtered.length === 0 ? <p className="admin-empty">Không có ảnh phù hợp bộ lọc hiện tại.</p> :
        <ul className="ed-cms-media-grid">
          {filtered.map(asset => {
            const active = asset.id === selectedAssetId;
            return <li key={asset.id} className="ed-cms-media-card" data-selected={active || undefined}>
              <img className="ed-cms-media-thumb" src={asset.src} alt={asset.defaultAlt}
                width={asset.width} height={asset.height} loading="lazy"/>
              <div className="ed-cms-media-body">
                <strong>{asset.id}</strong>
                <span className={asset.origin === 'company' ? 'ed-cms-badge ed-cms-badge--published' : 'ed-cms-badge ed-cms-badge--warn'}>
                  {mediaOriginLabel(asset)}
                </span>
                <small>{asset.defaultAlt}</small>
                {mediaOriginLabel(asset) === 'Ảnh ý niệm AI' && <small role="note">{AI_ILLUSTRATION_NOTICE}</small>}
                <button type="button" className={active ? 'ed-cms-btn-primary' : undefined}
                  onClick={() => { onSelect(asset); onClose(); }}>
                  {active ? <><Check size={16} aria-hidden="true"/> Đang chọn</> : 'Chọn ảnh này'}
                </button>
              </div>
            </li>;
          })}
        </ul>}
    </div>
  </Modal>;
}

export function MediaPanel() {
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const [params, setParams] = useSearchParams();
  const [origin, setOrigin] = useState<OriginFilter>('all');
  const [query, setQuery] = useState('');
  const [mounted, setMounted] = useState(false);
  const [layout, setLayout] = useState<'gallery' | 'list'>('gallery');
  const activeId = params.get('asset');

  useEffect(() => setMounted(true), []);

  function selectAsset(id: string | null) {
    const next = new URLSearchParams(params);
    next.set('section', 'media');
    if (id) next.set('asset', id);
    else next.delete('asset');
    setParams(next, {replace: true});
  }

  const allAssets = useMemo(() => Object.values(cms.media), [cms.media]);
  const filtered = useMemo(() => filterAssets(allAssets, origin, query), [allAssets, origin, query]);
  const companyCount = allAssets.filter(asset => asset.origin === 'company').length;
  const illustrationCount = allAssets.filter(asset => asset.origin === 'illustration').length;
  const activeAsset = activeId ? cms.media[activeId] : undefined;

  const usageMap = useMemo(() => {
    const map = new Map<string, CmsEntity[]>();
    for (const entity of Object.values(cms.entities)) {
      if (entity.draftVersion.kind !== 'article') continue;
      const ids = new Set<string>();
      if (entity.draftVersion.image?.assetId) ids.add(entity.draftVersion.image.assetId);
      if (entity.publishedVersion?.kind === 'article' && entity.publishedVersion.image?.assetId) {
        ids.add(entity.publishedVersion.image.assetId);
      }
      for (const assetId of ids) {
        const list = map.get(assetId) ?? [];
        list.push(entity);
        map.set(assetId, list);
      }
    }
    return map;
  }, [cms.entities]);

  return <section className="admin-card ed-cms-editor-main" aria-label="Thư viện Media kiểm duyệt sẵn">
    <div className="admin-card-head">
      <div>
        <h2>Kho ảnh kiểm duyệt sẵn ({allAssets.length} ảnh)</h2>
        <p>
          Gồm {companyCount} ảnh thật Minh Đức và {illustrationCount} ảnh minh họa (không hiển thị ảnh mirror HR2B). Metadata mặc định chỉ áp dụng cho lần chọn ảnh mới.
        </p>
      </div>
    </div>

    <div className="ed-cms-toolbar">
      <div className="ed-cms-filters">
        <div className="ed-cms-field">
          <label>
            Tìm kiếm ảnh
            <input type="search" value={query} placeholder="Tên tệp, alt text hoặc chú thích..."
              onChange={event => setQuery(event.target.value)}/>
          </label>
        </div>
        <div className="ed-cms-field">
          <label>
            Lọc nguồn gốc
            <select value={origin} onChange={event => setOrigin(event.target.value as OriginFilter)}>
              <option value="all">Tất cả ({allAssets.length})</option>
              <option value="company">Ảnh thật Minh Đức ({companyCount})</option>
              <option value="illustration">Ảnh minh họa ({illustrationCount})</option>
            </select>
          </label>
        </div>
      </div>
      {(origin !== 'all' || query) && <button type="button" onClick={() => { setOrigin('all'); setQuery(''); }}>
        Xóa bộ lọc
      </button>}
    </div>

    <div className="ed-cms-media-controls">
      <p className="admin-count" aria-live="polite">
        <Search size={14} aria-hidden="true"/> Hiển thị {filtered.length}/{allAssets.length} ảnh
      </p>
      <div className="ed-cms-locale-tabs" role="group" aria-label="Cách hiển thị ảnh">
        <button type="button" aria-pressed={layout === 'gallery'} onClick={() => setLayout('gallery')}>
          <Grid2X2 size={16} aria-hidden="true"/> Lưới ảnh
        </button>
        <button type="button" aria-pressed={layout === 'list'} onClick={() => setLayout('list')}>
          <List size={16} aria-hidden="true"/> Danh sách
        </button>
      </div>
    </div>

    {filtered.length === 0 ? <p className="admin-empty">Không tìm thấy ảnh phù hợp bộ lọc.</p> :
      <ul className="ed-cms-media-grid" data-layout={layout}>
        {filtered.map(asset => {
          const count = usageMap.get(asset.id)?.length ?? 0;
          return <li key={asset.id} className="ed-cms-media-card">
            <img className="ed-cms-media-thumb" src={asset.src} alt={asset.defaultAlt}
              width={asset.width} height={asset.height} loading="lazy"/>
            <div className="ed-cms-media-body">
              <strong>{asset.id}</strong>
              <span className={asset.origin === 'company' ? 'ed-cms-badge ed-cms-badge--published' : 'ed-cms-badge ed-cms-badge--warn'}>
                {mediaOriginLabel(asset)}
              </span>
              <small>{asset.defaultAlt}</small>
              {asset.defaultCaption && <small>Chú thích: {asset.defaultCaption}</small>}
              {mediaOriginLabel(asset) === 'Ảnh ý niệm AI' && <small role="note">{AI_ILLUSTRATION_NOTICE}</small>}
              <small>{asset.width}×{asset.height}px · Đang dùng: {count} bài</small>
              <button type="button" onClick={() => selectAsset(asset.id)}>
                <ImageIcon size={15} aria-hidden="true"/> Xem &amp; sửa mặc định
              </button>
            </div>
          </li>;
        })}
      </ul>}

    {activeId && !activeAsset && <p role="status">Không tìm thấy ảnh trong phiên này.</p>}
    {mounted && activeAsset && <MediaDetailModal
      key={activeAsset.id}
      asset={activeAsset}
      usages={usageMap.get(activeAsset.id) ?? []}
      onClose={() => selectAsset(null)}
    />}
  </section>;
}
