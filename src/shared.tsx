import {createContext, useContext, useEffect, useRef, useId, type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {Link} from 'react-router-dom';
import {ArrowUpRight, X, ArrowRight, Info} from 'lucide-react';

export const MEDIA='/WebMinhDuc/mirror/www.hr2b.com/wp-content/uploads/';
export const ContactContext=createContext<(service?:string)=>void>(()=>{});
export const useContact=()=>useContext(ContactContext);
export function ButtonLink({to,children,secondary=false}:{to:string;children:ReactNode;secondary?:boolean}){return <Link to={to} className={`btn ${secondary?'btn-secondary':''}`}>{children}<ArrowUpRight size={18}/></Link>}
export function SectionHeading({eyebrow,title,description,id}:{eyebrow?:string;title:string;description?:string;id?:string}){return <div className="section-heading">{eyebrow&&<span className="eyebrow">{eyebrow}</span>}<h2 id={id}>{title}</h2>{description&&<p>{description}</p>}</div>}
export function PageHero({title,image,eyebrow,description}:{title:string;eyebrow?:string;description?:string;image?:string}){return <section className={`page-hero page-banner-main ${image?'with-image':''}`}>
  {image&&<div className="img"><img src={image} alt="" loading="eager" fetchPriority="high" sizes="100vw"/></div>}
  <div className="content container">{eyebrow&&<p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1>{description&&<p>{description}</p>}
    <nav className="global-breadcrumb" aria-label="Điều hướng trang"><div className="breadcrumb"><Link to="/">Trang chủ</Link><span aria-hidden="true">›</span><span aria-current="page">{title}</span></div></nav>
  </div>
</section>}
export function DemoNote(){return <p className="demo-note"><Info size={16}/><span>Nội dung minh họa cho prototype. Thông tin chính thức sẽ được Minh Đức cập nhật.</span></p>}
export function CTASection(){const contact=useContact();return <section className="cta-section"><div className="container cta-inner" data-reveal="up"><div><span className="eyebrow">CÙNG MINH ĐỨC TIẾN XA HƠN</span><h2>Đúng người. Đúng cơ hội.</h2><p>Kết nối nhu cầu của bạn với giải pháp nhân lực phù hợp.</p></div><button className="btn btn-white" onClick={()=>contact()}>Trao đổi cùng chúng tôi <ArrowUpRight size={20}/></button></div></section>}
export function Modal({title, onClose, children, variant = 'modal'}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  variant?: 'modal' | 'drawer';
}) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  const titleId = useId();
  const backdropPress = useRef(false);
  close.current = onClose;

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    const root = document.getElementById('root');
    const wasInert = root?.hasAttribute('inert');
    document.body.style.overflow = 'hidden';
    root?.setAttribute('inert', '');
    panel.current?.focus({preventScroll:true});

    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close.current();
        return;
      }
      if (event.key !== 'Tab' || !panel.current) return;
      const selector = 'button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),select:not(:disabled),summary,[tabindex]';
      const controls = Array.from(panel.current.querySelectorAll<HTMLElement>(selector))
        .filter(control => control.tabIndex >= 0 && !control.closest('[inert],[hidden]') && control.getClientRects().length);
      const first = controls[0], last = controls.at(-1);
      const active = document.activeElement;
      if (!first || !panel.current.contains(active) || active === panel.current ||
        active === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = overflow;
      if (!wasInert) root?.removeAttribute('inert');
      const target = previous?.isConnected && previous !== document.body &&
        !previous.closest('[hidden],[inert]') ? previous : document.querySelector<HTMLElement>('main[tabindex]');
      target?.focus({preventScroll:true});
    };
  }, []);

  return createPortal(<div className={`modal-backdrop ${variant === 'drawer' ? 'navigation-backdrop' : ''}`}
    onPointerDown={event => { backdropPress.current = event.target === event.currentTarget; }}
    onPointerCancel={() => { backdropPress.current = false; }}
    onClick={event => {
      if (backdropPress.current && event.target === event.currentTarget) onClose();
      backdropPress.current = false;
    }}>
    <div ref={panel} className={`modal-panel ${variant === 'drawer' ? 'navigation-panel' : ''}`}
      role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
      <div className="modal-heading">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-button" aria-label="Đóng cửa sổ" onClick={onClose}><X aria-hidden="true"/></button>
      </div>
      {children}
    </div>
  </div>, document.body);
}
export function NotFound(){return <><PageHero title="Không tìm thấy trang" eyebrow="404"/><section className="section container empty-page"><span className="eyebrow">404</span><h2>Trang bạn tìm chưa có ở đây.</h2><p>Hãy trở về trang chủ hoặc khám phá cơ hội việc làm.</p><ButtonLink to="/">Về trang chủ</ButtonLink><Link to="/jobs" className="text-link">Tìm việc làm <ArrowRight size={16}/></Link></section></>}
