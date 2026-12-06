import {sampleRecords, type DemoRecord} from './admin-demo-data';
import {appendPublicBridgeSubmission, clearBridgeSubmissions, peekNextBridgeSequence} from './cms-demo-bridge';

type SubmissionInput = Pick<DemoRecord, 'type' | 'name' | 'phone' | 'source'> &
  Partial<Pick<DemoRecord, 'linkId' | 'detail' | 'fields'>>;

function immutableRecord(record: DemoRecord): DemoRecord {
  return Object.freeze({
    ...record,
    fields: record.fields && Object.freeze({...record.fields}),
  });
}

const seed = sampleRecords.map(immutableRecord);
Object.freeze(seed);
const listeners = new Set<() => void>();
let records: DemoRecord[] = [];
let edits = new Map<string, Partial<DemoRecord>>();
let snapshot = seed;
let sequence = 0;

export function subscribeSubmissions(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export const getSubmissionsSnapshot = () => snapshot;
export const getSubmissionsServerSnapshot = () => seed;

function notify() {
  for (const listener of listeners) listener();
}

function refresh() {
  const samples = seed.map(row => {
    const patch = edits.get(row.id);
    return patch ? immutableRecord({...row, ...patch}) : row;
  });
  snapshot = [...records].reverse().concat(samples);
  Object.freeze(snapshot);
  notify();
}

export function createDemoSubmission(input: SubmissionInput): DemoRecord {
  const nextSeq = Math.max(sequence, typeof window !== 'undefined' ? peekNextBridgeSequence() - 1 : 0) + 1;
  sequence = nextSeq;
  const record = immutableRecord({
    ...input,
    id: `DEMO-${String(sequence).padStart(4, '0')}`,
    name: input.name.trim(),
    phone: input.phone.trim(),
    linkId: input.linkId || '—',
    detail: input.detail || '',
    owner: 'Chưa phân công',
    status: 'Mới',
    result: '',
    received: new Date().toLocaleDateString('vi-VN'),
  });
  records = [...records, record];
  const docLang = typeof document !== 'undefined' ? (document.documentElement.lang || 'vi') : 'vi';
  appendPublicBridgeSubmission(record, docLang.startsWith('zh') ? 'zh' : docLang.slice(0, 2) || 'vi');
  refresh();
  return record;
}

// Legacy callers use this list for receipts in insertion order.
export function getDemoSubmissions() {
  return records.map(row => ({...row, fields: row.fields && {...row.fields}}));
}

export function getSampleEdit(id: string) {
  return edits.get(id);
}

export function updateDemoSubmission(id: string, patch: Partial<DemoRecord>) {
  if (records.some(row => row.id === id)) {
    records = records.map(row => row.id === id ? immutableRecord({...row, ...patch, id}) : row);
  } else if (seed.some(row => row.id === id)) {
    const next = {...edits.get(id), ...patch};
    if (next.fields) next.fields = Object.freeze({...next.fields});
    edits.set(id, Object.freeze(next));
  } else {
    return;
  }
  refresh();
}

export function resetDemoSubmissions(afterReset?: () => void) {
  records = [];
  edits = new Map();
  sequence = 0;
  clearBridgeSubmissions();
  const changed = snapshot !== seed;
  snapshot = seed;
  afterReset?.();
  if (changed) notify();
}
