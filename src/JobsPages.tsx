import {useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type Ref} from 'react';
import {Link, useLocation, useNavigate, useNavigationType, useParams, useSearchParams} from 'react-router-dom';
import {ArrowUpRight, Banknote, Bookmark, BriefcaseBusiness, CheckCircle2, ChevronLeft, ChevronRight, FileText, Gift, MapPin, MessageCircle, Phone, Search, ShieldCheck, SlidersHorizontal, X} from 'lucide-react';
import {company} from './company';
import {subnavigation} from './navigation';
import CareersSections, {JobLanguageNotice, JobTitle} from './CareersSections';
import {PageMasthead} from './PageMasthead';
import {responsiveImage} from './media';
import {Modal} from './shared';
import {RevealFrame} from './motion';
import {LocaleProvider, useLocale, useTranslation, type Locale} from './i18n';
import {translate} from './i18n-runtime/catalog';
import {jobs, type Job} from './jobs-data';
import {canSubmitForm, getCmsServerSnapshot, getCmsSnapshot, selectContentLocale, subscribeCms, type PublishedVersion} from './cms-demo-store';
import {isDemoPreviewMode, type BridgePublishedJob} from './cms-demo-bridge';
import {DemoPreviewBanner, useClientDemoBridge} from './DemoPreviewBanner';
import {useSavedJobs} from './saved-jobs';
import {createDemoSubmission} from './demo-submissions';
import {type FileSummary,validateDemoFiles,identityFieldError} from './sharedformvalidation';
import {AttachmentPicker} from './AttachmentPicker';
import './jobs.css';
export {jobs} from './jobs-data';
export type {Job} from './jobs-data';
export {useSavedJobs} from './saved-jobs';

const PAGE_SIZE = 6;
const EVENT_IMAGE = '/WebMinhDuc/assets/minhduc-v16/recruitment-event.webp';
const EVENT_ALT = 'Ảnh tập thể trên sân khấu giữa hai bảng thông tin tuyển dụng.';
const WORKER_SUPPORT_IMAGE = '/WebMinhDuc/assets/minhduc-r2/community-meeting.webp';
type JobSection = {
  heading: string;
  paragraphs: string[];
  headingLang?: string;
  paragraphsLang?: string;
};
type JobCopy = Omit<ReturnType<typeof selectContentLocale>, 'sections'> & {
  sections: JobSection[];
  partialFallback: boolean;
};
export type PublicJob = Job & {localized?: JobCopy; fromBridge?: boolean};

function mapBridgeJobToPublicJob(job: BridgePublishedJob): PublicJob {
  const parkClean = job.park && job.park !== '—' ? job.park : 'Bắc Ninh';
  return {
    id: job.code || job.id,
    slug: job.id,
    title: job.title,
    location: parkClean,
    type: 'Toàn thời gian',
    salary: job.perk || 'Thỏa thuận theo vị trí',
    category: job.category || 'Sản xuất',
    tags: [job.shift || 'Làm việc theo ca', 'CMS Demo'],
    internal: Boolean(job.internal),
    industrialPark: parkClean,
    skillLevel: 'Lao động phổ thông',
    employmentType: 'Chính thức',
    shift: job.shift || 'Ca ngày / Ca đêm',
    schedule: job.shift || 'Xoay ca',
    status: 'active',
    intro: job.summary || 'Vị trí được cập nhật từ CMS Demo V5.1.',
    tasks: [job.summary || 'Thực hiện công việc theo phân công tại dây chuyền.'],
    requirements: job.requirements?.length ? job.requirements : ['Tuân thủ nội quy an toàn tại nhà máy.'],
    benefits: [job.perk || 'Đào tạo ban đầu và phúc lợi đầy đủ theo chính sách.'],
    fromBridge: true,
  };
}

function canApplyPosition(job: PublicJob, formType: 'F03' | 'F04'): boolean {
  if (job.fromBridge) {
    return job.status !== 'closed' && Boolean(job.internal) === (formType === 'F04');
  }
  return canSubmitForm(formType, job.id);
}

function selectJobCopy(version: Extract<PublishedVersion, {kind: 'job'}>, locale: Locale): JobCopy {
  const selected = selectContentLocale(version, locale, 'published');
  const original = selected.lang === 'vi' ? selected : selectContentLocale(version, 'vi', 'published');
  const sections = original.sections.map((source, index) => {
    const translation = selected.sections[index];
    const heading = translation?.heading;
    const paragraphs = translation?.paragraphs.filter(text => text.trim()) ?? [];
    return {
      heading: heading?.trim() ? heading : source.heading,
      paragraphs: paragraphs.length ? paragraphs : source.paragraphs,
      headingLang: heading?.trim() ? selected.lang : 'vi',
      paragraphsLang: paragraphs.length ? selected.lang : 'vi',
    };
  });
  const partialFallback = selected.lang !== 'vi' &&
    sections.some(section => section.headingLang === 'vi' || section.paragraphsLang === 'vi');
  return {...selected, sections, partialFallback};
}

function usePublishedJobs(): {positions: PublicJob[]; demoPreview: boolean} {
  const snapshot = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const locale = useLocale();
  const {demoPreview, bridge} = useClientDemoBridge();
  const positions = useMemo(() => {
    const base = jobs.flatMap<PublicJob>(job => {
      const version = snapshot.entities[job.id]?.publishedVersion;
      if (version?.kind !== 'job') return [];
      if (version.revisionId === 'REV-SEED') return [job];
      return [{...version, localized: selectJobCopy(version, locale)}];
    });
    if (!demoPreview || !bridge?.publishedJobs?.length) return base;
    const bridged = bridge.publishedJobs.map(mapBridgeJobToPublicJob);
    const baseSlugs = new Set(bridged.map(item => item.slug));
    return [...bridged, ...base.filter(item => !baseSlugs.has(item.slug))];
  }, [snapshot, locale, demoPreview, bridge]);
  return {positions, demoPreview};
}
type FilterKey = 'location' | 'type' | 'industrialPark' | 'skillLevel' | 'employmentType' | 'shift' | 'schedule' | 'status';
const FIELD_LABELS: Record<FilterKey,string> = {
  location:'Địa điểm', type:'Loại công việc', industrialPark:'Khu công nghiệp', skillLevel:'Trình độ',
  employmentType:'Hình thức tuyển', shift:'Ca làm việc', schedule:'Lịch ca', status:'Trạng thái',
};
const FACTORY_FIELDS: FilterKey[] = ['type','industrialPark','skillLevel','employmentType','shift','schedule','status'];
const TEAM_FIELDS: FilterKey[] = ['type','status'];
function useJobStatusLabel() {
  const t = useTranslation();
  return (status: string) => status === 'closed'
    ? t({vi:'Đã đóng',en:'Closed',zh:'已关闭',ko:'모집 마감',ja:'募集終了'})
    : t({vi:'Đang tuyển',en:'Open',zh:'招聘中',ko:'채용 중',ja:'募集中'});
}
function choices(field: FilterKey, audience: readonly PublicJob[]): string[] {
  if (field === 'status') return ['active','closed'];
  return [...new Set(audience.map(job => job[field]).filter((value): value is string => !!value))];
}
function audienceFor(positions: readonly PublicJob[], internal: boolean, savedOnly: boolean) {
  return savedOnly ? positions : positions.filter(job => Boolean(job.internal) === internal);
}
function normalized(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim().replace(/\s+/g, ' '); }

export function filterJobs(params: URLSearchParams, internal = false, savedOnly = false, savedIds: string[] = [], locale: Locale = 'vi', positions: readonly PublicJob[] = jobs) {
  const audience = audienceFor(positions,internal,savedOnly);
  const fields: FilterKey[] = ['location', ...(internal ? TEAM_FIELDS : FACTORY_FIELDS)];
  const conditions = fields.map(field => {
    const value = params.get(field) || '';
    if (choices(field,audience).includes(value)) return [field,value] as const;
    return [field,field === 'status' && !savedOnly ? 'active' : ''] as const;
  });
  const query = normalized(params.get('q') || '');
  return audience.filter(job => {
    if ((savedOnly && !savedIds.includes(job.id)) || conditions.some(([field,value]) => value && value !== job[field])) return false;
    if (!query) return true;
    const terms = [job.category, job.location, job.industrialPark || '', ...job.tags];
    const title = job.localized?.title ?? translate(job.title,locale);
    return normalized([job.id, job.title, title, ...terms, ...terms.map(term => translate(term,locale))].join(' ')).includes(query);
  });
}

/** Only an ordinary in-tab click can create a browser history entry to return to. */
function plainClick(event: React.MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey;
}
type ListOrigin = {pathname: string; search: string; hash: string; steps: number};
function readOrigin(state: unknown): ListOrigin | undefined {
  const origin = (state as {jobOrigin?: ListOrigin} | null)?.jobOrigin;
  if (!origin || !['/jobs','/careers','/saved-jobs'].includes(origin.pathname) || typeof origin.search !== 'string' || typeof origin.hash !== 'string' || !Number.isSafeInteger(origin.steps) || origin.steps < 1) return;
  return origin;
}
// Assigned when following a list link, used only for focus after a history POP.
let lastOpened: {entryKey: string; jobId: string} | undefined;

function SaveButton({job, labelled, afterRemove}: {job: PublicJob; labelled?: boolean; afterRemove?: () => void}) {
  const {isSaved,toggleSaved} = useSavedJobs();
  const locale = useLocale();
  const saved = isSaved(job.id);
  const label = translate('Lưu việc làm',locale);
  return <button type="button" data-job-save={job.id} className={`job-save${saved ? ' is-saved' : ''}${labelled ? ' has-label' : ''}`} aria-pressed={saved}
    aria-label={`${label} · ${job.localized?.title ?? translate(job.title,locale)}`} title={saved ? 'Bỏ lưu việc làm' : 'Lưu việc làm'}
    onClick={() => {if (saved) afterRemove?.(); toggleSaved(job.id);}}>
    <Bookmark size={20} fill={saved ? 'currentColor' : 'none'} aria-hidden="true"/>{labelled && <span>Lưu việc làm</span>}
  </button>;
}
function JobCard({job, origin, remember, afterRemove, savedIndex, cardRef}: {job:PublicJob; origin?:ListOrigin; remember?:()=>void; afterRemove?:()=>void; savedIndex?:number; cardRef?:Ref<HTMLElement>}) {
  const jobStatusLabel = useJobStatusLabel();
  const demoPreview = isDemoPreviewMode(useLocation().search);
  const cardHref = `/jobs/${job.slug}${demoPreview ? '?demoPreview=1' : ''}`;
  const codeParts = job.id.match(/^([A-Z]+)(\d+)$/);
  return <article className="job-card" ref={cardRef} data-saved-index={savedIndex}>
    <div className="job-card-top">
      <div className="job-card-emblem" aria-hidden="true">
        <span>{codeParts?.[1] ?? 'MD'}</span>
        <strong>{codeParts?.[2] ?? job.id.slice(-3)}</strong>
      </div>
      <div className="job-card-heading">
        <div className="job-card-meta"><span className="sr-only">{job.id}</span><span className={job.status === 'closed' ? 'job-status closed' : 'job-status'}>{jobStatusLabel(job.status || 'active')}</span>{job.internal && <span>Tuyển dụng nội bộ</span>}</div>
        <h3><Link to={cardHref} state={origin ? {jobOrigin:origin} : undefined} data-job-link={job.id} onClick={event => {if (plainClick(event)) remember?.();}}><span className="job-card-title-text"><JobTitle job={job}/></span><ArrowUpRight size={17} aria-hidden="true"/></Link></h3>
        <JobLanguageNotice job={job}/>
        <p className="job-locality"><MapPin size={16} aria-hidden="true"/>{job.industrialPark && <><span>{job.industrialPark}</span> · </>}<span>{job.location}</span></p>
      </div>
      <SaveButton job={job} afterRemove={afterRemove}/>
    </div>
    <div className="job-row-terms"><span>{job.type}</span>{!job.internal && (job.shift || job.schedule) && <span><span>{job.shift}</span>{job.shift && job.schedule && ' · '}<span>{job.schedule}</span></span>}</div>
    <div className="job-row-pay"><span>Thu nhập tham khảo</span><strong>{job.salary}</strong></div>
  </article>;
}
function EmptyJobs({saved,teamClosed,onReset,onClosed}: {saved?: boolean;teamClosed?: boolean;onReset:()=>void;onClosed:()=>void}) {
  return <div className="jobs-empty">
    {saved ? <Bookmark aria-hidden="true"/> : <Search aria-hidden="true"/>}
    <h3>{saved ? 'Bạn chưa lưu việc làm nào' : teamClosed ? 'Hiện chưa có vị trí nội bộ đang tuyển' : 'Chưa tìm thấy việc làm phù hợp'}</h3>
    <p>{saved ? 'Chạm biểu tượng đánh dấu ở vị trí bạn quan tâm để xem lại tại đây.' : 'Thử từ khóa khác hoặc mở rộng địa điểm và loại công việc.'}</p>
    {saved ? <Link className="btn" to="/jobs#job-listings">Khám phá việc làm</Link> : <button className="jobs-quiet-button" type="button" onClick={teamClosed ? onClosed : onReset}>{teamClosed ? 'Xem vị trí đã đóng' : 'Xóa bộ lọc'}</button>}
  </div>;
}

function SavedJobsLink() {
  const {count} = useSavedJobs();
  return <Link className="jobs-saved-link" to="/saved-jobs"><Bookmark size={18} aria-hidden="true"/>Việc đã lưu <span>{count}</span></Link>;
}

function JobBrowser({positions, internal = false, savedOnly = false}: {positions: readonly PublicJob[]; internal?:boolean; savedOnly?:boolean}) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();
  const locale = useLocale();
  const jobStatusLabel = useJobStatusLabel();
  const {savedIds,count,isTemporary,ready:clientReady} = useSavedJobs();
  const [advanced,setAdvanced] = useState(false);
  const publicFilters = !internal && !savedOnly;
  const composing = useRef(false);
  const confirmingComposition = useRef(false);
  const [draft,setDraft] = useState<string|null>(null);
  const browserRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLParagraphElement>(null);
  const nextFocus = useRef<{id:string; index:number; control:'save'|'link'; fromStorage:boolean} | null>(null);
  const restoredEntry = useRef<string | null>(null);
  const fields = internal ? TEAM_FIELDS : FACTORY_FIELDS;
  const audience = audienceFor(positions,internal,savedOnly);
  const filtered = filterJobs(params,internal,savedOnly,savedIds,locale,positions);
  const totalPages = Math.ceil(filtered.length/PAGE_SIZE);
  const requestedPage = Number(params.get('page'));
  const page = Math.min(Math.max(totalPages,1), Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1);
  const start = (page-1)*PAGE_SIZE;
  const query = params.get('q') || '';
  const isEmptySaved = savedOnly && count === 0;
  const origin = {pathname:location.pathname, search:location.search, hash:location.hash, steps:1};
  const activeFields = (['location',...fields] as FilterKey[]).filter(key => {
    const value = params.get(key) || '';
    return choices(key,audience).includes(value) && (savedOnly || key !== 'status' || value !== 'active');
  });
  const activeCount = activeFields.filter(key => key !== 'location').length;
  useEffect(() => {
    // A Back/Forward navigation takes precedence over an unfinished IME draft.
    composing.current = false;
    setDraft(null);
  },[location.key]);
  // Snapshot the active descendant in ref cleanup, before React removes its
  // card. A different subscriber may already be handling this storage event.
  const keepRemovedFocus = useCallback((card: HTMLElement | null) => {
    if (!card) return;
    return () => {
      const active = document.activeElement?.closest<HTMLElement>('[data-job-save], [data-job-link]');
      if (!active || !card.contains(active) || nextFocus.current?.fromStorage === false) return;
      const id = active.dataset.jobSave || active.dataset.jobLink;
      if (id) nextFocus.current = {id, index:Number(card.dataset.savedIndex), control:active.dataset.jobSave ? 'save' : 'link', fromStorage:true};
    };
  },[]);
  useEffect(() => {
    const pending = nextFocus.current;
    nextFocus.current = null;
    if (!pending || savedIds.includes(pending.id)) return;
    if (pending.fromStorage && document.activeElement && document.activeElement !== document.body) return;
    const list = browserRef.current;
    const controls = list?.querySelectorAll<HTMLElement>(pending.control === 'link' ? '[data-job-link]' : '[data-job-save]');
    const index = Math.min(Math.max(0,pending.index-start),(controls?.length ?? 0)-1);
    const target = controls?.[index] || list?.querySelector<HTMLElement>('.jobs-empty a, .jobs-empty button') || resultsRef.current;
    target?.focus();
  },[savedIds,start,location.key]);
  useEffect(() => {
    if (!clientReady || navigationType !== 'POP' || lastOpened?.entryKey !== location.key || restoredEntry.current === location.key) return;
    const id = lastOpened.jobId;
    const frame = requestAnimationFrame(() => {
      const list = browserRef.current;
      const original = list?.querySelector<HTMLElement>(`[data-job-link="${id}"]`);
      const target = original || list?.querySelector<HTMLElement>('[data-job-link], .jobs-empty a, .jobs-empty button') || resultsRef.current;
      if (target) {
        target.focus({preventScroll:!!original});
        restoredEntry.current = location.key;
      }
    });
    return () => cancelAnimationFrame(frame);
  },[clientReady,location.key,navigationType]);

  function setQueryParams(next: URLSearchParams, replace: boolean) {
    navigate({pathname:location.pathname,search:next.toString(),hash:location.hash},
      {replace,preventScrollReset:true});
  }
  function updateFilter(key: string, value: string) {
    if ((params.get(key) ?? '') === value) return;
    const next = new URLSearchParams(params);
    if (value && !(key === 'status' && !savedOnly && value === 'active')) next.set(key,value);
    else next.delete(key);
    next.delete('page');
    setQueryParams(next,true);
  }
  function reset() {
    composing.current = false;
    setDraft(null);
    setQueryParams(new URLSearchParams(),true);
    document.getElementById('jobs-query')?.focus({preventScroll:true});
  }
  function showResults() {
    resultsRef.current?.focus({preventScroll:true});
    resultsRef.current?.scrollIntoView({block:'start',behavior:'instant'});
  }
  function goToPage(number: number) {
    const next = new URLSearchParams(params);
    if (number === 1) next.delete('page'); else next.set('page',String(number));
    setQueryParams(next,false);
    showResults();
  }
  function filterSelect(key: FilterKey) {
    const available = choices(key,audience);
    const requested = params.get(key) || '';
    const value = available.includes(requested) ? requested : (key === 'status' && !savedOnly ? 'active' : '');
    return <div className="jobs-filter-field" key={key}>
      <label htmlFor={`jobs-${key}`}>{FIELD_LABELS[key]}</label>
      <select id={`jobs-${key}`} value={value} onChange={event => updateFilter(key,event.currentTarget.value)}>
        {(key !== 'status' || savedOnly) && <option value="">{key === 'status' ? 'Mọi trạng thái' : key === 'location' ? 'Tất cả địa điểm' : 'Tất cả'}</option>}
        {available.map(option => <option key={option} value={option}>{key === 'status' ? jobStatusLabel(option) : option}</option>)}
      </select>
    </div>;
  }
  function sidebarGroup(key: FilterKey) {
    const available = choices(key, audience);
    if (!available.length) return null;
    const current = params.get(key) || '';
    return <div className="jobs-sidebar-group" key={key}>
      <h2>{FIELD_LABELS[key]}</h2>
      <div className="jobs-sidebar-pills">
        {available.map(option => {
          const active = current === option;
          return <button
            key={option}
            type="button"
            className={`jobs-sidebar-pill${active ? ' is-active' : ''}`}
            aria-pressed={active}
            onClick={() => updateFilter(key, active ? '' : option)}
          >
            {key === 'status' ? jobStatusLabel(option) : option}
          </button>;
        })}
      </div>
    </div>;
  }
  const activeSkillParam = params.get('skillLevel') || '';
  if (savedOnly && !clientReady) return <p className="jobs-storage-note" role="status">Đang đọc danh sách đã lưu…</p>;
  return <div className={`jobs-browser${internal ? ' is-internal' : ''}`} ref={browserRef}>
    {(internal || savedOnly) && <div className="jobs-heading-row">
      <h2>{savedOnly ? 'Danh sách đã lưu' : 'Cơ hội trong đội ngũ Minh Đức'}</h2>
      {internal && <SavedJobsLink/>}
    </div>}
    {savedOnly && <p className="jobs-storage-note">{isTemporary ? 'Trình duyệt chỉ cho lưu tạm. Danh sách sẽ mất khi tải lại trang.' : 'Danh sách được lưu trên trình duyệt này. Bạn có thể bỏ lưu bất kỳ lúc nào.'}{positions.some(job=>job.status==='closed' && savedIds.includes(job.id)) && <>{' '}{translate('Bạn vẫn có thể xem thông tin của vị trí đã đóng.',locale)}</>}</p>}
    {!isEmptySaved && <form className="jobs-filters" role="search" aria-label="Tìm việc làm" onSubmit={event => {event.preventDefault(); if (!composing.current && !confirmingComposition.current) showResults();}}>
      <div className="jobs-filter-main"><div className="jobs-filter-field jobs-keyword"><label htmlFor="jobs-query">Từ khóa</label><div className="jobs-search-input"><Search size={18} aria-hidden="true"/><input id="jobs-query" type="search" placeholder="Tên công việc hoặc kỹ năng" value={draft ?? query}
          onKeyDown={event => {
            confirmingComposition.current = event.key === 'Enter' && (composing.current || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229);
          }}
          onKeyUp={()=>{confirmingComposition.current = false;}}
          onBlur={()=>{confirmingComposition.current = false;}}
          onCompositionStart={event => {composing.current = true;setDraft(event.currentTarget.value);}}
          onCompositionEnd={event => {
            if (!composing.current) return;
            composing.current = false;
            setDraft(null);
            updateFilter('q',event.currentTarget.value);
          }}
          onChange={event => {
            if (composing.current) setDraft(event.currentTarget.value);
            else updateFilter('q',event.currentTarget.value);
          }}/></div></div>
        {filterSelect('location')}
        <button type="button" className="jobs-quiet-button" aria-expanded={advanced} aria-controls="jobs-more-filters" onClick={() => setAdvanced(!advanced)}><SlidersHorizontal size={17} aria-hidden="true"/>Bộ lọc khác {activeCount > 0 && <span>({activeCount})</span>}</button>
        <button className="btn jobs-search-button" type="submit">Xem kết quả</button>
      </div>
      <div id="jobs-more-filters" className="jobs-filter-disclosure" data-public-filters={publicFilters || undefined}
        aria-hidden={!advanced} inert={!advanced} hidden={!publicFilters && !advanced}>
        <div className="jobs-filter-clip"><div className="jobs-filter-more">{fields.map(filterSelect)}</div></div>
      </div>
      {(query || activeFields.length > 0) && <div className="jobs-filter-selection">
        {[...(query ? ['q'] as const : []), ...activeFields].map(key => {
          const raw = params.get(key) || '';
          const label = String(translate(key === 'q' ? 'Từ khóa' : FIELD_LABELS[key],locale));
          const display = key === 'q' ? raw : key === 'status' ? jobStatusLabel(raw) : String(translate(raw,locale));
          return <button type="button" key={key} className="jobs-filter-chip" aria-label={`${translate('Gỡ bộ lọc',locale)} ${label}: ${display}`} onClick={event => {
            const chips = [...event.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('.jobs-filter-chip')];
            const index = chips.indexOf(event.currentTarget);
            const focus = chips[index+1] || chips[index-1] || document.getElementById('jobs-query');
            updateFilter(key,'');
            focus?.focus({preventScroll:true});
          }}>{label} · {display}<X size={14} aria-hidden="true"/></button>;
        })}
        <button type="button" className="jobs-reset" onClick={reset}>Xóa bộ lọc</button>
      </div>}
    </form>}
    {publicFilters && (
      <nav className="jobs-audience-links" aria-label="Việc làm">
        {subnavigation['/jobs'].map(([to, label]) => {
          const isActive =
            (to.includes('Ph%E1%BB%95') && activeSkillParam === 'Phổ thông') ||
            (to.includes('Tay') && activeSkillParam === 'Tay nghề');
          return (
            <Link key={to} to={to} aria-current={isActive ? 'page' : undefined}>
              {label}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          );
        })}
      </nav>
    )}
    <div className={publicFilters ? 'jobs-directory-split' : undefined}>
      {publicFilters && !isEmptySaved && (
        <aside className="jobs-sidebar" aria-label="Tìm việc làm">
          <div className="jobs-sidebar-card">
            <div className="jobs-sidebar-head">
              <h2>{FIELD_LABELS.location}</h2>
              {(query || activeFields.length > 0) && (
                <button type="button" className="jobs-sidebar-clear" onClick={reset}>Xóa bộ lọc</button>
              )}
            </div>
            <div className="jobs-sidebar-pills">
              {choices('location', audience).map(loc => {
                const active = (params.get('location') || '') === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    className={`jobs-sidebar-pill${active ? ' is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => updateFilter('location', active ? '' : loc)}
                  >
                    {loc}
                  </button>
                );
              })}
            </div>
            {(['skillLevel', 'shift', 'employmentType'] as const).map(sidebarGroup)}
          </div>
        </aside>
      )}
      <div className="jobs-main-column">
        <div className="jobs-result-bar">
          {!internal && !savedOnly && <h2>Cơ hội việc làm dành cho bạn</h2>}
          <p tabIndex={-1} ref={resultsRef} role="status" aria-live="polite"><strong>{filtered.length}</strong> {savedOnly ? 'việc làm đã lưu' : 'việc làm phù hợp'}{query && <> {String(translate('cho',locale))} “{query}”</>}</p>
        </div>
        {filtered.length ? <div className="jobs-grid">{filtered.slice(start,start+PAGE_SIZE).map((job,index) => <JobCard key={job.id} job={job} origin={origin} cardRef={savedOnly ? keepRemovedFocus : undefined} savedIndex={savedOnly ? start+index : undefined} remember={() => {lastOpened = {entryKey:location.key, jobId:job.id};}} afterRemove={savedOnly ? () => {nextFocus.current = {id:job.id, index:start+index, control:'save', fromStorage:false};} : undefined}/> )}</div>
          : <EmptyJobs saved={isEmptySaved} teamClosed={internal && !audience.some(job => job.status === 'active') && !query && activeFields.length === 0} onReset={reset} onClosed={() => updateFilter('status','closed')}/>}
        {totalPages > 1 && <nav className="jobs-pagination" aria-label="Phân trang việc làm"><button type="button" disabled={page === 1} aria-label="Trang trước" onClick={() => goToPage(page-1)}><ChevronLeft size={18}/></button>{Array.from({length:totalPages},(_,i)=>i+1).map(number => <button type="button" key={number} aria-label={`${translate('Trang',locale)} ${number}`} aria-current={number === page ? 'page' : undefined} onClick={() => goToPage(number)}>{number}</button>)}<button type="button" aria-label="Trang sau" disabled={page === totalPages} onClick={() => goToPage(page+1)}><ChevronRight size={18}/></button></nav>}
        {!isEmptySaved && <p className="jobs-data-note">Vị trí và thu nhập minh họa, chưa phải thông báo tuyển dụng.</p>}
      </div>
    </div>
  </div>;
}

const workerSupportItems = [
  {
    title: 'Tư vấn rõ điều kiện trước khi nhận việc',
    text: 'Đội ngũ tư vấn trao đổi rõ về khu công nghiệp, ca làm việc, mức thu nhập tham khảo, phụ cấp và hồ sơ cần chuẩn bị trước khi bạn quyết định.',
  },
  {
    title: 'Hướng dẫn hồ sơ & đón tiếp theo đợt',
    text: 'Có đầu mối hỗ trợ tập trung, hướng dẫn thủ tục phỏng vấn và tiếp nhận cho người lao động địa phương cũng như người lao động từ tỉnh xa đến làm việc.',
  },
  {
    title: 'Đồng hành & gắn kết lâu dài',
    text: 'Duy trì kênh liên hệ qua Hotline và Zalo để giải đáp câu hỏi trong quá trình nhận việc, đồng thời tổ chức hoạt động thăm hỏi, giao lưu tập thể.',
  },
] as const;

export function JobsPage() {
  const {positions, demoPreview} = usePublishedJobs();
  const [photoFailed, setPhotoFailed] = useState(false);
  return <div className="jobs-directory">
    {demoPreview && <DemoPreviewBanner cmsSection="jobs"/>}
    <PageMasthead eyebrow="VIỆC LÀM KHU CÔNG NGHIỆP MIỀN BẮC" title="Tìm việc làm" description="Chọn khu công nghiệp, ca làm và mức tay nghề phù hợp."><SavedJobsLink/></PageMasthead>
    <section className="jobs-section"><div className="container"><div id="job-listings" tabIndex={-1}><JobBrowser positions={positions}/></div><p className="jobs-education-link">Muốn nâng cao kỹ năng? <Link to="/education">Khám phá đào tạo</Link></p></div></section>
    <section className="jobs-worker-support" aria-labelledby="worker-support-heading">
      <div className="container jobs-worker-support-layout">
        <div className="jobs-worker-support-copy">
          <p className="pub-eyebrow">HỖ TRỢ NGƯỜI LAO ĐỘNG</p>
          <h2 id="worker-support-heading">Đồng hành &amp; hỗ trợ người lao động</h2>
          <p className="jobs-worker-support-lead">Từ lúc tìm hiểu công việc đến khi ổn định tại nhà máy, Minh Đức Vina duy trì đội ngũ tư vấn trực tiếp tại Bắc Ninh và Quảng Ninh.</p>
          <div className="jobs-worker-support-list">
            {workerSupportItems.map(item => <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>)}
          </div>
          <div className="jobs-worker-support-actions">
            <a className="btn" href={`tel:${company.tel}`}><Phone size={17} aria-hidden="true"/>Hotline {company.phone}</a>
            <a className="jobs-quiet-button" href={company.zalo} target="_blank" rel="noreferrer"><MessageCircle size={17} aria-hidden="true"/>Nhắn Zalo tư vấn</a>
          </div>
        </div>
        <div className="jobs-worker-support-media-col">
          <figure className="jobs-worker-support-media">
            <img src={WORKER_SUPPORT_IMAGE} {...responsiveImage(WORKER_SUPPORT_IMAGE, '(max-width: 767px) calc(100vw - 40px), 44vw')} alt="Đội ngũ Minh Đức Vina trao đổi và hỗ trợ người lao động" loading="lazy" decoding="async"/>
            <figcaption>Hoạt động gặp gỡ và tư vấn trực tiếp cùng người lao động</figcaption>
          </figure>
          {!photoFailed && <figure className="jobs-event-photo">
            <img src={EVENT_IMAGE} alt={EVENT_ALT} sizes="(max-width: 520px) calc(100vw - 40px), (max-width: 767px) 480px, (max-width: 1072px) calc(40.5vw - 26px), 408px" loading="lazy" onError={() => setPhotoFailed(true)}/>
            <figcaption>Gặp gỡ tại hội trường</figcaption>
          </figure>}
        </div>
      </div>
    </section>
  </div>;
}
export function SavedJobsPage() {
  const {positions, demoPreview} = usePublishedJobs();
  return <div className="jobs-saved-directory">{demoPreview && <DemoPreviewBanner cmsSection="jobs"/>}<PageMasthead eyebrow="DANH SÁCH ĐÃ LƯU" title="Việc làm đã lưu" description="Xem lại nhanh các vị trí bạn đang quan tâm trước khi trao đổi cùng tư vấn viên."><Link className="jobs-mast-link" to="/jobs#job-listings">Tất cả việc làm</Link></PageMasthead><section className="jobs-section"><div className="container"><JobBrowser positions={positions} savedOnly/></div></section></div>;
}
export function CareersPage() {
  const {positions, demoPreview} = usePublishedJobs();
  return <>{demoPreview && <DemoPreviewBanner cmsSection="jobs"/>}<CareersSections positions={positions} openings={<JobBrowser positions={positions} internal/>}/></>;
}

type ApplicationErrors = Partial<Record<'name'|'phone'|'email'|'cv',string>>;
function ApplicationDialog({job,onClose}: {job:PublicJob; onClose:()=>void}) {
  const [errors,setErrors] = useState<ApplicationErrors>({});
  const [blocked,setBlocked] = useState(false);
  const [receipt,setReceipt] = useState('');
  const [files,setFiles] = useState<FileSummary[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const attempted = useRef(false), submitted = useRef(false);
  const location = useLocation();
  const locale = useLocale();
  const formType = job.internal ? 'F04' : 'F03';
  useEffect(() => {if (receipt) successRef.current?.focus();},[receipt]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted.current) return;
    const canApply = canApplyPosition(job, formType);
    setBlocked(!canApply);
    if (!canApply) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') || '');
    const phone = String(data.get('phone') || '');
    const email = String(data.get('email') || '');
    const next: ApplicationErrors = {};
    attempted.current = true;
    for (const key of ['name', 'phone', 'email'] as const) {
      const error = identityFieldError(key, String(data.get(key) ?? ''));
      if (error) next[key] = error;
    }
    if (job.internal) {
      const fileError = validateDemoFiles(files);
      if (fileError) next.cv = fileError;
    }
    setErrors(next);
    const firstInvalid = Object.keys(next)[0];
    if (firstInvalid) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus());
      return;
    }
    submitted.current = true;
    const record = createDemoSubmission({
      type:formType,name,phone,source:location.pathname,linkId:job.id,detail:job.title,
      fields:job.internal ? {position:job.title,email} : undefined,
    });
    setReceipt(record.id);
  }
  function errorFor(field: keyof ApplicationErrors) {
    return errors[field] && <span className="application-error" id={`apply-${field}-error`} role="alert">{errors[field]}</span>;
  }
  function recheckField(event: FormEvent<HTMLFormElement>) {
    const {name, value} = event.target as HTMLInputElement;
    if (!attempted.current || (name !== 'name' && name !== 'phone' && name !== 'email')) return;
    const error = identityFieldError(name, value) || undefined;
    setErrors(previous => previous[name] === error ? previous : {...previous, [name]:error});
  }
  function restart() {
    submitted.current = false;
    attempted.current = false;
    setErrors({});
    setBlocked(false);
    setFiles([]);
    setReceipt('');
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus());
  }
  return <Modal title={receipt ? 'Hoàn tất trải nghiệm ứng tuyển' : 'Ứng tuyển vị trí'} onClose={onClose}>
    {receipt ? <div className="application-success">
      <CheckCircle2 size={48} aria-hidden="true"/>
      <h3 ref={successRef} tabIndex={-1}>Bạn đã hoàn tất bước ứng tuyển mô phỏng</h3>
      <p>Mã mô phỏng: <strong>{receipt}</strong> · {formType} · {job.id} · <JobTitle job={job}/></p>
      <p>Dữ liệu mẫu chỉ giữ trong bộ nhớ phiên trang; không gửi ra ngoài. Không dùng thông tin thật.</p>
      <Link to={`/admin-demo?type=${formType}&id=${receipt}`} onClick={onClose}>Xem hồ sơ mẫu</Link>
      <div className="application-success-actions">
        <button className="jobs-quiet-button" type="button" onClick={restart}>Tạo đơn thử mới</button>
        <button className="application-close-link" type="button" onClick={onClose}>Đóng cửa sổ</button>
      </div>
    </div> : <form className="application-form" ref={formRef} onInput={recheckField} onSubmit={submit} noValidate>
      <div className="application-job"><strong>{job.id}</strong><strong><JobTitle job={job}/></strong></div>
      {blocked && <p className="application-error" role="alert">Vị trí đã đóng, không nhận ứng tuyển.</p>}
      <p className="application-note">Chỉ dùng dữ liệu giả. Thông tin được giữ tạm trong bộ nhớ trang để xem ở ADMIN, không gửi ra ngoài.</p>
      <div className="application-field">
        <label htmlFor="apply-name">Họ và tên <span aria-hidden="true">*</span></label>
        <input id="apply-name" name="name" required autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'apply-name-error' : undefined}/>
        {errorFor('name')}
      </div>
      <div className="application-field">
        <label htmlFor="apply-phone">Số điện thoại <span aria-hidden="true">*</span></label>
        <input id="apply-phone" name="phone" type="tel" required autoComplete="tel" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'apply-phone-error' : undefined}/>
        {errorFor('phone')}
      </div>
      {job.internal && <>
        <div className="application-field">
          <label htmlFor="apply-position">Vị trí ứng tuyển <span aria-hidden="true">*</span></label>
          <input id="apply-position" name="position" lang={job.localized?.lang} value={job.localized?.title ?? String(translate(job.title,locale))} readOnly required/>
        </div>
        <div className="application-field">
          <label htmlFor="apply-email">Email (không bắt buộc)</label>
          <input id="apply-email" name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'apply-email-error' : undefined}/>
          {errorFor('email')}
        </div>
        <div className="application-field">
          <AttachmentPicker id="apply-cv" name="cv" label="CV của bạn (không bắt buộc)" helpId="apply-cv-help"
            errorId={errors.cv ? 'apply-cv-error' : undefined} files={files} onChange={next=>{
              setFiles(next);
              setErrors(previous=>({...previous,cv:validateDemoFiles(next) || undefined}));
            }}/>
          {errorFor('cv')}
        </div>
      </>}
      <button className="btn application-submit" type="submit">Gửi hồ sơ mô phỏng</button>
      <p className="application-required">Các trường có dấu * là bắt buộc.</p>
    </form>}
  </Modal>;
}

function JobDescription({sections}: {sections: JobSection[]}) {
  return sections.map(({heading,paragraphs,headingLang,paragraphsLang},index) => {
    const icon = index === 0
      ? <FileText size={19} strokeWidth={1.9}/>
      : index === 1
        ? <ShieldCheck size={19} strokeWidth={1.9}/>
        : <Gift size={19} strokeWidth={1.9}/>;
    return <section className={`job-description-block${index === 2 ? ' job-description-block--benefits' : ''}`} key={index}>
      <RevealFrame>
        <h2 lang={headingLang}>
          <span className="job-block-icon" aria-hidden="true">{icon}</span>
          <span>{heading}</span>
        </h2>
        <ul lang={paragraphsLang}>{paragraphs.map((item,itemIndex) => <li key={itemIndex}>{item}</li>)}</ul>
      </RevealFrame>
    </section>;
  });
}

export function JobDetailPage() {
  const {slug} = useParams();
  const {positions, demoPreview} = usePublishedJobs();
  const job = positions.find(item => item.slug === slug || item.id === slug);
  const closed = job?.status === 'closed';
  const jobStatusLabel = useJobStatusLabel();
  const [applying,setApplying] = useState(false);
  const inlineApply = useRef<HTMLButtonElement>(null);
  const mobileApply = useRef<HTMLButtonElement>(null);
  const fromMobileBar = useRef(false);
  const detail = useRef<HTMLElement>(null);
  const [pastAction,setPastAction] = useState(false);
  useEffect(() => {
    const action = inlineApply.current;
    const page = detail.current;
    if (!action || !page) {
      setPastAction(false);
      return;
    }
    const mobile = window.matchMedia('(max-width:767px)');
    const viewport = window.visualViewport;
    const header = document.querySelector('.site-header');
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (!mobile.matches) {
        setPastAction(false);
        return;
      }
      const headerBottom = Math.max(0,header?.getBoundingClientRect().bottom ?? 0);
      const editing = document.activeElement?.matches('input,textarea,select,[contenteditable="true"]');
      const keyboardOpen = viewport && window.innerHeight - viewport.height > 120;
      setPastAction(Boolean(!editing && !keyboardOpen &&
        action.getBoundingClientRect().bottom <= headerBottom &&
        page.getBoundingClientRect().bottom > window.innerHeight));
    };
    function update() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(page);
    if (header) observer?.observe(header);
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    viewport?.addEventListener('resize',update);
    document.addEventListener('focusin',update);
    document.addEventListener('focusout',update);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
      viewport?.removeEventListener('resize',update);
      document.removeEventListener('focusin',update);
      document.removeEventListener('focusout',update);
    };
  },[slug,closed]);
  const navigate = useNavigate();
  const location = useLocation();
  const origin = readOrigin(location.state);
  useEffect(() => {
    fromMobileBar.current = false;
    setApplying(false);
  },[slug,closed]);
  if (!job) return <PageMasthead title="Không tìm thấy việc làm" description="Vị trí này không có trong danh sách. Hãy khám phá những cơ hội khác."><Link className="btn" to="/jobs#job-listings">Xem tất cả việc làm</Link></PageMasthead>;
  const backPath = origin?.pathname || (job.internal ? '/careers' : '/jobs');
  const backLabel = backPath === '/saved-jobs' ? 'Việc làm đã lưu' : backPath === '/careers' ? 'Tuyển dụng nội bộ' : 'Tất cả việc làm';
  const backUrl = origin ? `${origin.pathname}${origin.search}${origin.hash}` : `${backPath}#${job.internal ? 'open-positions' : 'job-listings'}`;
  const related = positions.filter(item => item.id !== job.id && !!item.internal === !!job.internal)
    .sort((a,b) => Number(b.status === 'active')-Number(a.status === 'active') || Number(b.location === job.location)-Number(a.location === job.location)).slice(0,3);
  const formType = job.internal ? 'F04' : 'F03';
  function openApplication(mobile: boolean) {
    if (!job || !canApplyPosition(job, formType)) return;
    fromMobileBar.current = mobile;
    setApplying(true);
  }
  return <section ref={detail} className="jobs-detail-section">{demoPreview && <DemoPreviewBanner cmsSection="jobs"/>}<div className="container">
    <Link className="jobs-back" to={backUrl} onClick={event => {if (origin && plainClick(event)) {event.preventDefault(); navigate(-origin.steps);}}}><ChevronLeft size={18} aria-hidden="true"/>{backLabel}</Link>
    <div className="job-detail-layout">
      <header className="job-detail-intro">
        <div className="job-card-meta"><span className="job-code-tag">MÃ VỊ TRÍ {job.id}</span><span className={closed ? 'job-status closed' : 'job-status'}>{jobStatusLabel(job.status || 'active')}</span></div>
        <h1><JobTitle job={job}/></h1>
        <div className="job-intro-pills">
          <span><MapPin size={15} aria-hidden="true"/>{job.industrialPark && <><span>{job.industrialPark}</span> · </>}<span>{job.location}</span></span>
          <span><Banknote size={15} aria-hidden="true"/><span>{job.salary}</span></span>
          <span><BriefcaseBusiness size={15} aria-hidden="true"/><span>{job.type}</span></span>
        </div>
        <JobLanguageNotice job={job} includeBody/>
      </header>
      <aside className="job-summary">
        <div className="job-summary-primary">
          <h2>Thông tin vị trí</h2>
          <dl><div className="job-pay"><dt>Thu nhập tham khảo</dt><dd>{job.salary}</dd></div></dl>
          {(job.shift || job.schedule) && <p className="job-summary-shift"><strong>Ca làm việc</strong> {job.shift}{job.shift && job.schedule && ' · '}{job.schedule}</p>}
          <p className="job-summary-locality"><MapPin size={16} aria-hidden="true"/><span className="sr-only">Địa điểm</span> {job.location}</p>
        </div>
        <div className="job-summary-actions">
          {closed ? <>
            <p className="job-closed">Vị trí đã đóng, không nhận ứng tuyển.</p>
            <Link
              className="jobs-quiet-button"
              to={
                job.internal
                  ? '/careers#open-positions'
                  : demoPreview
                    ? '/jobs?status=active&demoPreview=1#job-listings'
                    : '/jobs?status=active#job-listings'
              }
            >
              Xem vị trí đang tuyển
            </Link>
          </> : <button ref={inlineApply} className="btn job-apply-button" aria-haspopup="dialog" type="button" onClick={() => openApplication(false)}>
            {job.internal ? 'Ứng tuyển vị trí này' : 'Ứng tuyển ngay'}
          </button>}
          <SaveButton job={job} labelled/>
        </div>
        <dl>
          {job.industrialPark && <div><dt>Khu công nghiệp</dt><dd>{job.industrialPark}</dd></div>}
          <div><dt>Hình thức</dt><dd>{job.type}</dd></div>
          {job.localized && job.employmentType && <div><dt>Hình thức tuyển</dt><dd>{job.employmentType}</dd></div>}
          {job.localized && job.skillLevel && <div><dt>Trình độ</dt><dd>{job.skillLevel}</dd></div>}
          <div><dt>Nhóm công việc</dt><dd>{job.category}</dd></div>
        </dl>
        <p className="jobs-data-note">Vị trí và thu nhập minh họa, chưa phải thông báo tuyển dụng.</p>
      </aside>
      <div className="job-detail-body">
        {job.localized ? <LocaleProvider value="vi">
          <p className="job-detail-summary" lang={job.localized.lang}>{job.localized.excerpt}</p>
        </LocaleProvider> : <p className="job-detail-summary">{job.intro}</p>}
        <ul className="job-tags">{job.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        {job.localized ? <LocaleProvider value="vi">
          <JobDescription sections={job.localized.sections}/>
        </LocaleProvider> : <JobDescription sections={[
          {heading:'Mô tả công việc',paragraphs:job.tasks},
          {heading:'Điều gì giúp bạn phù hợp?',paragraphs:job.requirements},
          {heading:'Quyền lợi & sự đồng hành',paragraphs:job.benefits},
        ]}/>}
        <section className="job-description-block"><h2>Ba bước để bắt đầu</h2><ol className="job-steps"><li><strong>Chia sẻ mong muốn</strong><p>{job.internal ? 'Chọn vị trí, nhập họ tên và số điện thoại. Bạn có thể đính kèm CV.' : 'Chọn vị trí, nhập họ tên và số điện thoại.'}</p></li><li><strong>Trao đổi với tư vấn viên</strong><p>Ở quy trình thực tế, đội tư vấn sẽ xác nhận yêu cầu và thông tin công việc.</p></li><li><strong>Sẵn sàng cho khởi đầu mới</strong><p>Hiểu rõ điều kiện làm việc trước khi quyết định nhận việc.</p></li></ol></section>
        <div className="job-help"><h2>Cần thêm thông tin?</h2><a href={`tel:${company.tel}`}><Phone size={18} aria-hidden="true"/>{company.phone}</a></div>
      </div>
    </div>
    {related.length > 0 && <section className="jobs-related"><h2>Có thể bạn quan tâm</h2><div className="jobs-grid">{related.map(item => <JobCard key={item.id} job={item} origin={origin && {...origin,steps:origin.steps+1}}/>)}</div></section>}
  </div>
    {!closed && <div className="job-mobile-apply" hidden={!pastAction || applying}>
      <button ref={mobileApply} className="btn" type="button" aria-haspopup="dialog" onClick={event => {
        event.currentTarget.focus({preventScroll:true});
        openApplication(true);
      }}>{job.internal ? 'Ứng tuyển vị trí này' : 'Ứng tuyển ngay'}</button>
    </div>}
    {applying && !closed && <ApplicationDialog job={job} onClose={() => {
      setApplying(false);
      if (fromMobileBar.current) {
        fromMobileBar.current = false;
        requestAnimationFrame(() => {
          const button = mobileApply.current;
          if (button && !button.parentElement?.hidden) button.focus({preventScroll:true});
          else inlineApply.current?.focus();
        });
      }
    }}/>}</section>;
}
