import {useEffect, useState} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {Menu} from 'lucide-react';
import {resetCmsSession} from '../cms-demo-store';
import {Modal} from '../shared';
import {EditorGuard, GuardedLink} from './EditorGuard';
import {Overview, adminUrl} from './Overview';
import {AiPanel} from './AiPanel';
import {ContentPanel} from './ContentPanel';
import {JobsPanel} from './JobsPanel';
import {LeadsPanel} from './LeadsPanel';
import {MediaPanel} from './MediaPanel';

const sections = {
  overview: 'Tổng quan',
  content: 'Nội dung website',
  jobs: 'Việc làm & Tuyển sinh',
  media: 'Thư viện Media',
  leads: 'Hồ sơ & Nhu cầu',
  ai: 'Trợ lý nội dung AI',
} as const;

const panels = {
  overview: Overview,
  content: ContentPanel,
  jobs: JobsPanel,
  media: MediaPanel,
  leads: LeadsPanel,
  ai: AiPanel,
} as const;

export function AdminShell() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const raw = params.get('section');
  const section = raw && Object.hasOwn(sections, raw) ? raw as keyof typeof sections :
    !raw && (params.has('type') || params.has('id')) ? 'leads' : 'overview';
  const Panel = panels[section];
  const [drawer, setDrawer] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [generation, setGeneration] = useState(0);
  const [resetMessage, setResetMessage] = useState('');
  useEffect(() => {
    if (raw !== section) {
      const canonical = new URLSearchParams(params);
      canonical.set('section', section);
      setParams(canonical, {replace: true, preventScrollReset: true});
    }
  }, [params, raw, section, setParams]);
  useEffect(() => {
    if (!drawer || !window.matchMedia) return;
    const desktop = window.matchMedia('(min-width: 801px)');
    const closeOnDesktop = () => { if (desktop.matches) setDrawer(false); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, [drawer]);

  function reset() {
    resetCmsSession();
    setConfirmReset(false);
    setGeneration(value => value + 1);
    setResetMessage('Đã khôi phục dữ liệu mẫu về trạng thái ban đầu.');
    void navigate(adminUrl('overview'), {replace: true});
  }
  const navigation = <nav className="admin-menu" aria-label="Menu quản trị">
    {Object.entries(sections).map(([id, label]) => <GuardedLink key={id} to={adminUrl(id)}
      aria-current={section === id ? 'page' : undefined} onClick={() => setDrawer(false)}>{label}</GuardedLink>)}
  </nav>;
  return <EditorGuard onPrompt={() => { setDrawer(false); setConfirmReset(false); }}><div className="admin-demo" lang="vi">
    <aside className="admin-side"><div className="admin-brand">MINH ĐỨC VINA</div>{navigation}</aside>
    <div className="admin-main">
      <header className="admin-top">
        <button className="admin-menu-trigger" type="button" aria-haspopup="dialog" aria-expanded={drawer}
          onClick={event => { event.currentTarget.focus(); setDrawer(true); }}><Menu size={20} aria-hidden="true"/>Menu quản trị</button>
        <h1 id="admin-title">{sections[section]}</h1>
        <span className="admin-role">ADMIN mô phỏng</span>
        <GuardedLink to="/">Xem website mẫu</GuardedLink>
        <button type="button" aria-haspopup="dialog"
          onClick={event => { event.currentTarget.focus(); setResetMessage(''); setConfirmReset(true); }}>Khôi phục mẫu</button>
      </header>
      <div className="admin-notice">Giao diện ADMIN dùng tiếng Việt. CMS quản lý nội dung website bằng 5 ngôn ngữ. Dữ liệu mẫu chỉ lưu trong bộ nhớ phiên, không gửi ra ngoài.</div>
      <div className="admin-reset-status" role="status">{resetMessage}</div>
      <section key={generation} id="admin-panel" aria-labelledby="admin-title">
        <Panel/>
      </section>
    </div>
    {drawer && <Modal title="Menu quản trị" variant="drawer" onClose={() => setDrawer(false)}>{navigation}</Modal>}
    {confirmReset && <Modal title="Khôi phục mẫu" onClose={() => setConfirmReset(false)}>
      <p>Khôi phục dữ liệu ban đầu sẽ xóa hồ sơ gửi thử, chỉnh sửa nội dung, việc làm, tuyển sinh, Media, bản dịch và nháp AI trong phiên.</p>
      <div className="admin-dialog-actions">
        <button type="button" onClick={() => setConfirmReset(false)}>Hủy</button>
        <button type="button" className="admin-danger" onClick={reset}>Khôi phục mẫu</button>
      </div>
    </Modal>}
  </div></EditorGuard>;
}
