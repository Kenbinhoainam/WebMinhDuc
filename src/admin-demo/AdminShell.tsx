import {useEffect, useRef, useState} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {ArrowUpRight, BriefcaseBusiness, ContactRound, FileText, Globe2, Image, Info, LayoutDashboard, Menu, RotateCcw, ShieldCheck, Sparkles} from 'lucide-react';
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

const sectionIcons = {overview: LayoutDashboard, content: FileText, jobs: BriefcaseBusiness, media: Image, leads: ContactRound, ai: Sparkles};
const groups = [
  {label: '', items: ['overview']},
  {label: 'Nội dung', items: ['content', 'media', 'ai']},
  {label: 'Vận hành', items: ['jobs', 'leads']},
] as const;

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
  const title = useRef<HTMLHeadingElement>(null);
  const previousView = useRef({section, generation});
  useEffect(() => {
    const previous = previousView.current;
    previousView.current = {section, generation};
    if (section === previous.section && generation === previous.generation) return;
    // Opening a record from its receipt can move directly into a modal detail.
    if (!document.querySelector('[role="dialog"]')) title.current?.focus();
  }, [section, generation]);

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
    {groups.map(group => <div className="admin-nav-group" key={group.items[0]}>
      {group.label && <div className="admin-nav-label">{group.label}</div>}
      {group.items.map(id => {
        const Icon = sectionIcons[id];
        return <GuardedLink key={id} to={adminUrl(id)} aria-current={section === id ? 'page' : undefined}
          onClick={() => setDrawer(false)}><Icon size={19} aria-hidden="true"/>{sections[id]}</GuardedLink>;
      })}
    </div>)}
  </nav>;
  return <EditorGuard onPrompt={() => { setDrawer(false); setConfirmReset(false); }}><div className="admin-demo" lang="vi">
    <a className="admin-skip" href="#admin-title">Đến nội dung quản trị</a>
    <aside className="admin-side"><div className="admin-rail">
      <div className="admin-brand">
        <img src="/WebMinhDuc/assets/minh-duc-logo-transparent.webp" alt="" width="48" height="42"/>
        <div><strong>Minh Đức Vina</strong><small>Quản trị nội dung</small></div>
      </div>
      {navigation}
    </div></aside>
    <div className="admin-main">
      <header className="admin-top">
        <button className="admin-menu-trigger" type="button" aria-haspopup="dialog" aria-expanded={drawer}
          onClick={event => { event.currentTarget.focus(); setDrawer(true); }}><Menu size={19} aria-hidden="true"/>Menu quản trị</button>
        <span className="admin-role"><ShieldCheck size={17} aria-hidden="true"/>ADMIN mô phỏng</span>
        <div className="admin-utilities">
          <GuardedLink to="/"><Globe2 size={16} aria-hidden="true"/>Xem website mẫu<ArrowUpRight size={14} aria-hidden="true"/></GuardedLink>
          <button type="button" aria-haspopup="dialog"
            onClick={event => { event.currentTarget.focus(); setResetMessage(''); setConfirmReset(true); }}>
            <RotateCcw size={16} aria-hidden="true"/>Khôi phục mẫu
          </button>
        </div>
      </header>
      <div className="admin-workspace">
        <h1 ref={title} tabIndex={-1} id="admin-title">{sections[section]}</h1>
        <div className="admin-notice"><Info size={16} aria-hidden="true"/><span>Giao diện ADMIN dùng tiếng Việt. CMS quản lý nội dung website bằng 5 ngôn ngữ. Dữ liệu mẫu chỉ lưu trong bộ nhớ phiên, không gửi ra ngoài.</span></div>
        <div className="admin-reset-status" role="status">{resetMessage}</div>
        <section key={generation} id="admin-panel" aria-labelledby="admin-title"><Panel/></section>
      </div>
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
