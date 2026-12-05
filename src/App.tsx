import {lazy,Suspense,useEffect,useLayoutEffect,useState,useRef} from 'react';
import {Routes,Route,useLocation,useNavigationType,Navigate} from 'react-router-dom';
import {SupportTools} from './SupportTools';
import Home from './Home';
import Footer from './Footer';
import {ContactForm} from './ContactForm';
const ContactPage=lazy(()=>import('./Contact').then(m=>({default:m.ContactPage})));
import {ContactContext,Modal,NotFound} from './shared';
const JobsPage=lazy(()=>import('./JobsPages').then(m=>({default:m.JobsPage})));
const JobDetailPage=lazy(()=>import('./JobsPages').then(m=>({default:m.JobDetailPage})));
const CareersPage=lazy(()=>import('./JobsPages').then(m=>({default:m.CareersPage})));
const SavedJobsPage=lazy(()=>import('./JobsPages').then(m=>({default:m.SavedJobsPage})));
const AboutPage=lazy(()=>import('./pages/info/AboutPage').then(m=>({default:m.AboutPage})));
const ServicesPage=lazy(()=>import('./pages/info/ServicesPages').then(m=>({default:m.ServicesPage})));
const ServicePage=lazy(()=>import('./pages/info/ServicesPages').then(m=>({default:m.ServicePage})));
const NewsPage=lazy(()=>import('./EditorialPages').then(m=>({default:m.NewsPage})));
const ArticlePage=lazy(()=>import('./EditorialPages').then(m=>({default:m.ArticlePage})));
const EventsPage=lazy(()=>import('./EditorialPages').then(m=>({default:m.EventsPage})));
const EventPage=lazy(()=>import('./EditorialPages').then(m=>({default:m.EventPage})));
const PolicyPage=lazy(()=>import('./EditorialPages').then(m=>({default:m.PolicyPage})));
const PartnersPage=lazy(()=>import('./pages/info/PartnersPage').then(m=>({default:m.PartnersPage})));
import {MotionController} from './motion';
import {Header} from './Header';
import {LocaleProvider} from './i18n';
import {isAdminPath} from './i18n-runtime/paths';
export {Header} from './Header';
const ConsultationPage=lazy(()=>import('./Consultation'));
const EducationPage=lazy(()=>import('./Education').then(m=>({default:m.EducationPage})));
const EducationDetailPage=lazy(()=>import('./Education').then(m=>({default:m.EducationDetailPage})));
const AdminDemo=lazy(()=>import('./AdminDemo').then(m=>({default:m.AdminDemo})));
import './sprint-navigation.css';
const popGuardKey=Symbol.for('minhduc.popstate-guard');
const popHostKey=Symbol.for('minhduc.popstate-host');
const useIsomorphicLayoutEffect=typeof window!=='undefined'?useLayoutEffect:useEffect;
const scrollPositions=new Map<string,number>();
export function PageTransition(){
  const location=useLocation(), navigationType=useNavigationType();
  const previous=useRef<{pathname:string;hash:string;search:string}|null>(null);
  useEffect(()=>{const original=window.history.scrollRestoration;window.history.scrollRestoration='manual';return()=>{window.history.scrollRestoration=original}},[]);
  useEffect(()=>{
    const {key,hash,pathname,search}=location;
    const prior=previous.current;
    const pathChanged=prior!==null&&prior.pathname!==pathname;
    const queryEdit = prior?.pathname === pathname && prior.hash === hash && prior.search !== search;
    let frame=0, observer:MutationObserver|undefined;
    const cancelAnchor = () => { cancelAnimationFrame(frame); observer?.disconnect(); };
    if(navigationType==='POP'&&prior!==null&&scrollPositions.has(key)){
      window.scrollTo({top:scrollPositions.get(key),behavior:'instant'});
    }else if(hash && !queryEdit){
      let id:string;
      try { id=decodeURIComponent(hash.slice(1)); } catch { id=hash.slice(1); }
      const findAnchor=()=>{
        const target=document.getElementById(id);
        if (!target) return false;
        observer?.disconnect();
        target.scrollIntoView();
        if(navigationType==='PUSH' && !target.contains(document.activeElement)){
          // Sections and headings can receive fragment focus without becoming a Tab stop.
          if(target.tabIndex < 0 && !target.hasAttribute('tabindex')) target.tabIndex = -1;
          target.focus({preventScroll:true});
        }
        return true;
      };
      frame=requestAnimationFrame(()=>{
        if(!findAnchor() && typeof MutationObserver !== 'undefined') {
          observer=new MutationObserver(findAnchor);
          observer.observe(document.getElementById('main') ?? document.body,{childList:true,subtree:true});
        }
      });
      window.addEventListener('wheel',cancelAnchor,{passive:true,once:true});
      window.addEventListener('pointerdown',cancelAnchor,{passive:true,once:true});
      window.addEventListener('keydown',cancelAnchor,{once:true});
    }else if(pathChanged){
      if(navigationType==='POP')window.scrollTo({top:scrollPositions.get(key)??0,behavior:'instant'});
      else{window.scrollTo({top:0,behavior:'instant'});frame=requestAnimationFrame(()=>document.querySelector<HTMLElement>('main')?.focus({preventScroll:true}))}
    }
    previous.current={pathname,hash,search};
    const savePosition=()=>scrollPositions.set(key,window.scrollY);
    window.addEventListener('scroll',savePosition,{passive:true});
    return()=>{
      cancelAnchor();
      savePosition();
      window.removeEventListener('scroll',savePosition);
      window.removeEventListener('wheel',cancelAnchor);
      window.removeEventListener('pointerdown',cancelAnchor);
      window.removeEventListener('keydown',cancelAnchor);
    };
  },[location.key,location.pathname,location.hash,location.search,navigationType]);
  return null;
}
function LoadingRoute() {
  return <div className="section route-loading" role="status">Đang tải nội dung…</div>;
}

export default function App() {
  const [contact, setContact] = useState<string | null>(null);
  const location = useLocation();
  const admin = isAdminPath(location.pathname);
  useEffect(() => setContact(null), [location.pathname]);
  useIsomorphicLayoutEffect(() => {
    const store = window as unknown as Record<symbol, unknown>;
    const onPopState = (event: PopStateEvent) => {
      const handler = store[popGuardKey] as ((e: PopStateEvent) => void) | undefined;
      handler?.(event);
    };
    store[popHostKey] = true;
    window.addEventListener('popstate', onPopState, true);
    return () => {
      delete store[popHostKey];
      window.removeEventListener('popstate', onPopState, true);
    };
  }, []);

  return <>
    <PageTransition/>
    {admin ? <LocaleProvider value="vi">
      <a className="skip-link" href="#main">Bỏ qua đến nội dung</a>
      <main id="main" tabIndex={-1} lang="vi">
        <Suspense fallback={<LoadingRoute/>}><AdminDemo/></Suspense>
      </main>
    </LocaleProvider> : <ContactContext.Provider value={service => setContact(service || 'Cung ứng nhân lực')}>
      <a className="skip-link" href="#main">Bỏ qua đến nội dung</a>
      <Header/>
      <MotionController/>
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<LoadingRoute/>}>
          <Routes>
          <Route path="/" element={<Home/>}/>
          <Route path="/about-us" element={<AboutPage/>}/>
          <Route path="/services" element={<ServicesPage/>}/>
          <Route path="/services/:slug" element={<ServicePage/>}/>
          <Route path="/jobs" element={<JobsPage/>}/>
          <Route path="/jobs/:slug" element={<JobDetailPage/>}/>
          <Route path="/saved-jobs" element={<SavedJobsPage/>}/>
          <Route path="/careers" element={<CareersPage/>}/>
          <Route path="/education" element={<EducationPage/>}/>
          <Route path="/education/:slug" element={<EducationDetailPage/>}/>
          <Route path="/news" element={<NewsPage/>}/>
          <Route path="/news/:slug" element={<ArticlePage/>}/>
          <Route path="/events" element={<EventsPage/>}/>
          <Route path="/events/:slug" element={<EventPage/>}/>
          <Route path="/partners" element={<PartnersPage/>}/>
          <Route path="/testimonials" element={<PartnersPage/>}/>
          <Route path="/contact" element={<ContactPage/>}/>
          <Route path="/consultation" element={<ConsultationPage/>}/>
          <Route path="/e-brochure" element={<Navigate to="/about-us#profile" replace/>}/>
          <Route path="/privacy-policy" element={<PolicyPage kind="privacy"/>}/>
          <Route path="/terms-of-use" element={<PolicyPage kind="terms"/>}/>
          <Route path="/job-seekers" element={<Navigate to={{pathname:"/jobs",search:location.search,hash:location.hash}} replace/>}/>
          <Route path="/vi" element={<Navigate to="/" replace/>}/>
          <Route path="*" element={<NotFound/>}/>
        </Routes>
        </Suspense>
      </main>
      <Footer/>
      <SupportTools onConsultation={() => setContact('Cung ứng nhân lực')}/>
      {contact !== null && <Modal title="Yêu cầu tư vấn" onClose={() => setContact(null)}>
        <ContactForm initialService={contact} onNavigate={() => setContact(null)}/>
      </Modal>}
    </ContactContext.Provider>}
  </>;
}
