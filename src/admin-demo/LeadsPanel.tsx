import {useEffect, useMemo, useRef, useState, useSyncExternalStore} from 'react';
import {TriangleAlert} from 'lucide-react';
import {useSearchParams} from 'react-router-dom';
import {duplicates, normalizePhone, queueNames, toCsv, type DemoRecord} from '../admin-demo-data';
import {
  getSubmissionsServerSnapshot,
  getSubmissionsSnapshot,
  subscribeSubmissions,
  updateDemoSubmission,
} from '../demo-submissions';
import {Modal} from '../shared';
import './jobs-leads.css';

const all = 'Tất cả';
const owners = ['Chưa phân công', 'Lan (mẫu)', 'Mai (mẫu)'];
const statuses = ['Mới', 'Đang xử lý', 'Đã đóng'];
const fieldLabels: Record<string, string> = {
  company: 'Doanh nghiệp',
  email: 'Email',
  location: 'Địa điểm làm việc',
  jobrole: 'Vị trí cần tuyển',
  quantity: 'Số lượng',
  shift: 'Ca làm việc',
  needdate: 'Ngày cần người',
  service: 'Dịch vụ quan tâm',
  notes: 'Ghi chú',
  message: 'Nội dung liên hệ',
  position: 'Vị trí ứng tuyển',
  program: 'Chương trình quan tâm',
  question: 'Nội dung cần tư vấn',
};

function LeadDetails({record, matches, close}: {
  record: DemoRecord;
  matches: DemoRecord[];
  close: () => void;
}) {
  const [notice, setNotice] = useState('');
  function update(patch: Partial<Pick<DemoRecord, 'owner' | 'status' | 'result'>>) {
    updateDemoSubmission(record.id, patch);
    setNotice('Đã cập nhật hồ sơ trong phiên.');
  }
  const fields = Object.entries(record.fields ?? {}).filter(([, value]) => value);
  return <Modal title={`Chi tiết ${record.id} · ${record.type}`} onClose={close} variant="drawer">
    <div className="admin-detail cms-leads-detail">
      <p><strong>{record.name}</strong><br/>{queueNames[record.type]} · {record.source}</p>
      {matches.length > 0 && <div className="admin-warning">
        Số mẫu trùng sau khi chuẩn hóa với {matches.map(match => match.id).join(', ')}. Cảnh báo minh họa, không chặn xử lý.
      </div>}
      <h3>Thông tin tiếp nhận</h3>
      <p>Số mẫu: {record.phone}</p>
      <p>Mã liên kết: {record.linkId} · Ngày tiếp nhận: {record.received}</p>
      {record.detail && <p>{record.detail}</p>}
      {fields.length > 0 && <dl>{fields.map(([key, value]) => <div key={key}>
        <dt>{fieldLabels[key] ?? key}</dt>
        <dd>{key === 'program' && value === 'other' ? 'Khác / Chưa rõ' : value}</dd>
      </div>)}</dl>}
      <h3>Xử lý hồ sơ</h3>
      <label>Người phụ trách
        <select value={record.owner} onChange={event => update({owner: event.target.value})}>
          {owners.map(owner => <option key={owner}>{owner}</option>)}
        </select>
      </label>
      <label>Trạng thái
        <select value={record.status} onChange={event => update({status: event.target.value})}>
          {statuses.map(status => <option key={status}>{status}</option>)}
        </select>
      </label>
      <label>Kết quả xử lý
        <textarea rows={3} value={record.result}
          onChange={event => update({result: event.target.value})}/>
      </label>
      <p className="admin-count" role="status">{notice}</p>
    </div>
  </Modal>;
}

export function LeadsPanel() {
  const [params, setParams] = useSearchParams();
  const rawType = params.get('type') ?? '';
  const queue = Object.hasOwn(queueNames, rawType) ? rawType : all;
  const selected = params.get('id');
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [source, setSource] = useState(all);
  const [owner, setOwner] = useState(all);
  const [status, setStatus] = useState(all);
  const [exportedCount, setExportedCount] = useState<number | null>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const recordTrigger = useRef<HTMLButtonElement>(null);
  const restoreListFocus = useRef(false);
  const records = useSyncExternalStore(subscribeSubmissions, getSubmissionsSnapshot, getSubmissionsServerSnapshot);

  const current = records.find(record => record.id === selected && (queue === all || record.type === queue));
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (current || !restoreListFocus.current) return;
    restoreListFocus.current = false;
    const frame = requestAnimationFrame(() => listHeading.current?.focus({preventScroll: true}));
    return () => cancelAnimationFrame(frame);
  }, [current]);

  const duplicateMatches = useMemo(() => new Map<string, DemoRecord[]>(records
    .filter(record => record.type === 'F03')
    .map(record => [record.id, duplicates(records, record)])), [records]);

  const sources = [...new Set(records.map(record => record.source))];
  const query = search.trim().toLocaleLowerCase('vi');
  const phoneQuery = /^[+\d\s().-]+$/.test(query) ? normalizePhone(query) : '';
  const filtered = records.filter(record => {
    if ((queue !== all && record.type !== queue) || (source !== all && record.source !== source) ||
        (owner !== all && record.owner !== owner) || (status !== all && record.status !== status)) return false;
    const searchable = [record.id, record.name, record.phone, record.linkId, record.detail].join(' ');
    return searchable.toLocaleLowerCase('vi').includes(query) ||
      Boolean(phoneQuery && normalizePhone(record.phone).includes(phoneQuery));
  });

  function setQueue(nextQueue: string, id?: string) {
    const next = new URLSearchParams(params);
    next.set('section', 'leads');
    if (nextQueue === all) next.delete('type');
    else next.set('type', nextQueue);
    if (id) next.set('id', id);
    else next.delete('id');
    setParams(next, {replace: true, preventScrollReset: true});
  }

  function closeRecord() {
    restoreListFocus.current = !recordTrigger.current?.isConnected;
    recordTrigger.current = null;
    setQueue(queue);
  }

  function clearFilters() {
    setQueue(all);
    setSearch('');
    setSource(all);
    setOwner(all);
    setStatus(all);
  }

  function exportCsv() {
    const url = URL.createObjectURL(new Blob([toCsv(filtered)], {type: 'text/csv;charset=utf-8'}));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'minh-duc-du-lieu-mau.csv';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportedCount(filtered.length);
  }

  const hasFilters = queue !== all || Boolean(search) || source !== all || owner !== all || status !== all;
  return <>
    {selected && !current && <p className="admin-empty" role="status">Không tìm thấy mã mô phỏng trong phiên này.</p>}
    <div className="admin-kpis cms-leads-kpis">
      <div><span>Tổng hồ sơ mẫu</span><strong>{String(records.length).padStart(2, '0')}</strong><small>6 nhóm tiếp nhận</small></div>
      {statuses.map(value => <div key={value}>
        <span>{value}</span><strong>{String(records.filter(record => record.status === value).length).padStart(2, '0')}</strong>
      </div>)}
    </div>
    <section className="admin-card cms-leads" aria-labelledby="admin-records-heading">
      <div className="admin-card-head">
        <div>
          <h2 id="admin-records-heading" ref={listHeading} tabIndex={-1}>Danh sách hồ sơ mẫu</h2>
          <p>Theo dõi, phân công và cập nhật kết quả xử lý.</p>
        </div>
        <div>
          <p className="admin-count" role="status">Hiển thị {filtered.length} hồ sơ mẫu</p>
          <button type="button" onClick={exportCsv}>Xuất CSV mẫu</button>
          <p className="cms-leads-csv-status" role="status">
            {exportedCount !== null && `Đã xuất ${exportedCount} hồ sơ mẫu.`}
          </p>
        </div>
      </div>
      <div className="admin-queues" role="group" aria-label="Hàng đợi hồ sơ">
        <button type="button" className={queue === all ? 'active' : undefined} aria-pressed={queue === all}
          onClick={() => setQueue(all)}>Tất cả <b>{records.length}</b></button>
        {Object.entries(queueNames).map(([type, name]) => <button type="button" key={type}
          className={queue === type ? 'active' : undefined} aria-pressed={queue === type}
          title={name} aria-label={`${type} · ${name}`} onClick={() => setQueue(type)}>
          <span>{type} · {name}</span> <b>{records.filter(record => record.type === type).length}</b>
        </button>)}
      </div>
      <div className="admin-filters">
        <label>Tìm kiếm<input type="search" value={search} placeholder="Mã, tên hoặc số mẫu"
          onChange={event => setSearch(event.target.value)}/></label>
        <label>Nguồn<select value={source} onChange={event => setSource(event.target.value)}>
          <option>{all}</option>
          {sources.map(value => <option key={value}>{value}</option>)}
        </select></label>
        <label>Phụ trách<select value={owner} onChange={event => setOwner(event.target.value)}>
          <option>{all}</option>
          {owners.map(value => <option key={value}>{value}</option>)}
        </select></label>
        <label>Trạng thái<select value={status} onChange={event => setStatus(event.target.value)}>
          <option>{all}</option>
          {statuses.map(value => <option key={value}>{value}</option>)}
        </select></label>
      </div>
      <div className="admin-table-wrap" role="region" aria-labelledby="admin-records-heading">
        <table>
          <thead><tr>
            <th scope="col">Hồ sơ</th><th scope="col">Nhóm</th><th scope="col">Nguồn</th>
            <th scope="col">Phụ trách</th><th scope="col">Trạng thái</th>
            <th scope="col"><span className="sr-only">Chi tiết</span></th>
          </tr></thead>
          <tbody>{filtered.map(record => <tr key={record.id}>
            <td>
              <strong>{record.name}</strong><small>{record.id} · {record.phone}</small>
              {!!duplicateMatches.get(record.id)?.length && <span className="cms-leads-duplicate">
                <TriangleAlert size={14} aria-hidden="true"/> Có hồ sơ trùng
              </span>}
            </td>
            <td data-label="Nhóm"><b>{record.type}</b><small>{queueNames[record.type]}</small></td>
            <td data-label="Nguồn">{record.source}</td>
            <td data-label="Phụ trách">{record.owner}</td>
            <td data-label="Trạng thái"><span className="admin-status">{record.status}</span></td>
            <td><button type="button" aria-haspopup="dialog" aria-label={`Xem hồ sơ ${record.id}`} onClick={event => {
              recordTrigger.current = event.currentTarget;
              event.currentTarget.focus();
              setQueue(queue, record.id);
            }}>Xem →</button></td>
          </tr>)}</tbody>
        </table>
      </div>
      {filtered.length === 0 && <p className="admin-empty">Không có hồ sơ mẫu phù hợp với bộ lọc.</p>}
      {hasFilters && <button type="button" onClick={clearFilters}>Xóa bộ lọc</button>}
    </section>
    {mounted && current && <LeadDetails key={current.id} record={current}
      matches={duplicateMatches.get(current.id) ?? []} close={closeRecord}/>}
  </>;
}
