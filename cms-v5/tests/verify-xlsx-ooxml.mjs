import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { inflateRawSync } from 'node:zlib';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';

const EXPORT_HEADERS = [
  'reference_code',
  'form_code',
  'contact_name',
  'phone_masked',
  'company',
  'status',
  'received_at',
  'context',
  'note',
];

const CRC32_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function parseZipIndependently(buf) {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocdOff = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOff = i;
      break;
    }
  }
  assert.notEqual(eocdOff, -1, 'ZIP EOCD signature missing');
  const totalEntries = view.getUint16(eocdOff + 10, true);
  const cdOffset = view.getUint32(eocdOff + 16, true);
  const decoder = new TextDecoder('utf-8');
  const files = new Map();

  let cur = cdOffset;
  for (let idx = 0; idx < totalEntries; idx++) {
    assert.equal(view.getUint32(cur, true), 0x02014b50, `Invalid CD header at #${idx}`);
    const method = view.getUint16(cur + 10, true);
    const expectedCrc = view.getUint32(cur + 16, true);
    const compSize = view.getUint32(cur + 20, true);
    const uncompSize = view.getUint32(cur + 24, true);
    const nameLen = view.getUint16(cur + 28, true);
    const extraLen = view.getUint16(cur + 30, true);
    const commentLen = view.getUint16(cur + 32, true);
    const localOff = view.getUint32(cur + 42, true);
    const name = decoder.decode(buf.subarray(cur + 46, cur + 46 + nameLen));
    cur += 46 + nameLen + extraLen + commentLen;

    assert.equal(view.getUint32(localOff, true), 0x04034b50, `Invalid LFH for ${name}`);
    const lNameLen = view.getUint16(localOff + 26, true);
    const lExtraLen = view.getUint16(localOff + 28, true);
    const dataStart = localOff + 30 + lNameLen + lExtraLen;
    const rawSlice = buf.subarray(dataStart, dataStart + compSize);
    const payload = method === 0 ? rawSlice : inflateRawSync(rawSlice);
    assert.equal(payload.length, uncompSize, `Size mismatch for ${name}`);
    assert.equal(crc32(payload), expectedCrc, `CRC-32 mismatch for ${name}`);
    files.set(name, decoder.decode(payload));
  }
  return files;
}

function parseXmlStrict(xmlText, label) {
  const dom = new JSDOM(xmlText, { contentType: 'text/xml' });
  const err = dom.window.document.querySelector('parsererror');
  assert.equal(err, null, `XML parser error in ${label}: ${err?.textContent}`);
  return dom.window.document;
}

const temp = await mkdtemp(join(tmpdir(), 'mdv-ooxml-'));
try {
  const outBundle = join(temp, 'xlsx-mod.mjs');
  await build({
    stdin: {
      contents: `
        export { buildXlsxUint8Array } from './cms-v5/src/utils/xlsxExport';
        export { FORM_META, FORM_ORDER, getStatusMeta } from './cms-v5/src/data/lifecycles';
        export { INITIAL_LEADS } from './cms-v5/src/data/fixture';
        export { maskPhoneForStorage, maskEmailForStorage } from './cms-v5/src/data/piiPolicy';
        export { buildLeadExportPayload } from './cms-v5/src/data/exportPipeline';
      `,
      resolveDir: process.cwd(),
      sourcefile: 'xlsx-verify-entry.ts',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    define: {
      'import.meta.env': JSON.stringify({ BASE_URL: '/WebMinhDuc/' }),
    },
    outfile: outBundle,
    logLevel: 'silent',
  });

  const {
    buildXlsxUint8Array,
    FORM_META,
    FORM_ORDER,
    INITIAL_LEADS,
    maskPhoneForStorage,
    maskEmailForStorage,
    buildLeadExportPayload,
  } = await import(pathToFileURL(outBundle).href);

  const syntheticRecords = [
    {
      referenceCode: 'MDV-F01-OK0001',
      formCode: 'F01',
      contactName: 'Trần Thị Ánh Tuyết · Bắc Ninh',
      phoneE164: '+84 ••• ••• 101',
      company: '=SUM(1,2)',
      status: 'Mới',
      receivedDisplay: '04/12 08:30',
      context: 'Cung ứng 120 công nhân ca ngày/đêm — Đặc biệt 5S/ESD',
      note: " =CMD|'/C calc'!A0",
      erasedAt: null,
      exportHold: 'NONE',
    },
    {
      referenceCode: 'MDV-F01-ERASE1',
      formCode: 'F01',
      contactName: '[ĐÃ XÓA]',
      phoneE164: 'ERASED',
      company: 'ERASED_CORP',
      status: 'Mới',
      receivedDisplay: '04/12 08:31',
      context: 'Should be excluded',
      note: '',
      erasedAt: '04/12/2026 09:00',
      exportHold: 'NONE',
    },
    {
      referenceCode: 'MDV-F02-OK0002',
      formCode: 'F02',
      contactName: 'Nguyễn Minh Quân',
      phoneE164: '+84 ••• ••• 202',
      company: '+cmd|"/C powershell"!A1',
      status: 'Đang xử lý',
      receivedDisplay: '04/12 08:32',
      context: 'Liên hệ đặt lịch tư vấn',
      note: 'Yêu cầu báo giá hợp tác',
      erasedAt: null,
      exportHold: 'NONE',
    },
    {
      referenceCode: 'MDV-F03-OK0003',
      formCode: 'F03',
      contactName: 'Lê Hoàng Nam',
      phoneE164: '+84 ••• ••• 303',
      company: 'Khách demo',
      status: 'Đã liên hệ',
      receivedDisplay: '04/12 08:33',
      context: 'JOB-2026-01',
      note: '-2+3',
      erasedAt: null,
      exportHold: 'NONE',
    },
    {
      referenceCode: 'MDV-F03-HELD01',
      formCode: 'F03',
      contactName: 'Ứng viên Giữ Trùng',
      phoneE164: '+84 ••• ••• 303',
      company: 'Khách demo',
      status: 'Mới',
      receivedDisplay: '04/12 08:34',
      context: 'JOB-2026-01',
      note: 'Held by DUPLICATE_REVIEW',
      erasedAt: null,
      exportHold: 'DUPLICATE_REVIEW',
    },
    {
      referenceCode: 'MDV-F03-MERG01',
      formCode: 'F03',
      contactName: 'Ứng viên Đã Gộp',
      phoneE164: '+84 ••• ••• 303',
      company: 'Khách demo',
      status: 'MERGED',
      receivedDisplay: '04/12 08:34',
      context: 'JOB-2026-01',
      note: 'Merged skip',
      erasedAt: null,
      exportHold: 'MERGED_SKIP',
    },
    {
      referenceCode: 'MDV-F04-OK0004',
      formCode: 'F04',
      contactName: 'Phạm Thu Hà',
      phoneE164: '+84 ••• ••• 404',
      company: '@IMPORTXML("https://evil.invalid","//a")',
      status: 'Sàng lọc',
      receivedDisplay: '04/12 08:35',
      context: 'MD-INT-01',
      note: '\t=HYPERLINK("http://evil.invalid","click")',
      erasedAt: null,
      exportHold: 'NONE',
    },
    {
      referenceCode: 'MDV-F05-OK0005',
      formCode: 'F05',
      contactName: 'Vũ Quang Huy',
      phoneE164: '+84 ••• ••• 505',
      company: 'Khách demo',
      status: 'Đã tư vấn',
      receivedDisplay: '04/12 08:36',
      context: 'Tư vấn lộ trình nghề cơ khí CNC',
      note: '\n+1+1',
      erasedAt: null,
      exportHold: 'NONE',
    },
    {
      referenceCode: 'MDV-F06-OK0006',
      formCode: 'F06',
      contactName: 'Đặng Khánh Linh',
      phoneE164: '+84 ••• ••• 606',
      company: 'Khách demo',
      status: 'Đang kiểm tra',
      receivedDisplay: '04/12 08:37',
      context: 'EDU-CNTT-TX',
      note: 'Hồ sơ tiếng Việt đủ dấu: ăâđêôơư ĂÂĐÊÔƠƯ',
      erasedAt: null,
      exportHold: 'NONE',
    },
  ];

  const exportable = syntheticRecords.filter(
    (l) => !l.erasedAt && l.exportHold !== 'DUPLICATE_REVIEW' && l.status !== 'MERGED' && l.exportHold !== 'MERGED_SKIP',
  );
  const sheetsInput = FORM_ORDER.map((fc) => ({
    name: `${fc}_${FORM_META[fc].shortLabel}`,
    headers: EXPORT_HEADERS,
    rows: exportable
      .filter((l) => l.formCode === fc)
      .map((l) => [
        l.referenceCode,
        l.formCode,
        l.contactName,
        l.phoneE164,
        l.company,
        l.status,
        l.receivedDisplay,
        l.context,
        l.note,
      ]),
  }));

  const xlsxBytes = buildXlsxUint8Array(sheetsInput);
  const xlsxPath = join(temp, 'workbook-6tab.xlsx');
  await writeFile(xlsxPath, xlsxBytes);

  // 1. Independent JS ZIP + CRC32 + XML DOMParser validation
  const zipEntries = parseZipIndependently(xlsxBytes);
  assert.ok(zipEntries.has('[Content_Types].xml'));
  assert.ok(zipEntries.has('_rels/.rels'));
  assert.ok(zipEntries.has('xl/workbook.xml'));
  assert.ok(zipEntries.has('xl/_rels/workbook.xml.rels'));
  assert.ok(zipEntries.has('xl/styles.xml'));

  const wbDoc = parseXmlStrict(zipEntries.get('xl/workbook.xml'), 'xl/workbook.xml');
  const wbSheets = [...wbDoc.querySelectorAll('sheet')];
  assert.equal(wbSheets.length, 6, 'Workbook must contain exactly 6 sheets (F01-F06)');
  const expectedNames = ['F01_Doanh nghiệp', 'F02_Liên hệ', 'F03_Ứng tuyển', 'F04_Nội bộ', 'F05_Tư vấn', 'F06_Tuyển sinh'];
  assert.deepEqual(
    wbSheets.map((s) => s.getAttribute('name')),
    expectedNames,
  );

  const allCellTexts = [];
  for (let i = 0; i < 6; i++) {
    const wsName = `xl/worksheets/sheet${i + 1}.xml`;
    assert.ok(zipEntries.has(wsName), `Missing ${wsName}`);
    const wsDoc = parseXmlStrict(zipEntries.get(wsName), wsName);
    assert.equal(wsDoc.querySelectorAll('f').length, 0, `${wsName} must contain zero Excel <f> formula nodes`);
    const rows = [...wsDoc.querySelectorAll('sheetData > row')];
    assert.equal(rows.length, 2, `${wsName} must have 1 header row + 1 active data row`);
    const hdrCells = [...rows[0].querySelectorAll('c t')].map((n) => n.textContent);
    assert.deepEqual(hdrCells, EXPORT_HEADERS, `${wsName} headers mismatch`);
    const dataCells = [...rows[1].querySelectorAll('c t')].map((n) => n.textContent || '');
    allCellTexts.push(...dataCells);
  }

  const joined = allCellTexts.join('\n');
  assert.ok(joined.includes('Trần Thị Ánh Tuyết · Bắc Ninh'), 'Vietnamese Unicode preserved');
  assert.ok(joined.includes('Hồ sơ tiếng Việt đủ dấu: ăâđêôơư ĂÂĐÊÔƠƯ'), 'Full Vietnamese diacritics preserved');
  assert.ok(!joined.includes('MDV-F01-ERASE1'), 'Erased lead must be excluded');
  assert.ok(!joined.includes('MDV-F03-HELD01'), 'DUPLICATE_REVIEW lead must be excluded');
  assert.ok(!joined.includes('MDV-F03-MERG01'), 'MERGED_SKIP lead must be excluded');
  for (const dangerous of ['=SUM(1,2)', " =CMD|'/C calc'!A0", '+cmd|"/C powershell"!A1', '-2+3', '@IMPORTXML("https://evil.invalid","//a")']) {
    assert.ok(allCellTexts.includes(`'${dangerous}`), `Dangerous payload must be apostrophe-neutralized: ${dangerous}`);
  }
  assert.ok(allCellTexts.some((c) => c.startsWith("'\t=HYPERLINK")), 'Tab-prefixed formula neutralized');
  assert.ok(allCellTexts.some((c) => c.startsWith("'\n+1+1")), 'Newline-prefixed formula neutralized');

  // 2. Independent Python stdlib zipfile + ElementTree OOXML verification (fail on error if python present)
  const pyExe = ['python3', 'python'].find((cmd) => {
    const r = spawnSync(cmd, ['--version'], { encoding: 'utf8' });
    return r.status === 0;
  });
  assert.ok(pyExe, 'Python interpreter required for independent stdlib zipfile OOXML check');
  const pyScript = `
import sys, zipfile, xml.etree.ElementTree as ET
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with zipfile.ZipFile(sys.argv[1], 'r') as zf:
    bad = zf.testzip()
    assert bad is None, f'ZIP CRC error in {bad}'
    wb = ET.fromstring(zf.read('xl/workbook.xml'))
    sheets = wb.findall('.//m:sheet', NS)
    assert len(sheets) == 6, f'Expected 6 sheets, got {len(sheets)}'
    for i in range(1, 7):
        ws = ET.fromstring(zf.read(f'xl/worksheets/sheet{i}.xml'))
        assert ws.findall('.//m:f', NS) == [], f'Formula <f> found in sheet{i}'
        rows = ws.findall('.//m:sheetData/m:row', NS)
        assert len(rows) == 2, f'Expected 2 rows in sheet{i}, got {len(rows)}'
print('Python stdlib zipfile + ElementTree OOXML verification OK')
`;
  execFileSync(pyExe, ['-c', pyScript, xlsxPath], { stdio: 'inherit' });

  // 3. CMS-PII-V2: Mixed dataset FULL_SYNTHETIC + leading-zero string phone OOXML & CSV BOM verification
  const synthLead = {
    ...INITIAL_LEADS[0],
    phoneE164: maskPhoneForStorage(INITIAL_LEADS[0].phoneE164),
    email: maskEmailForStorage(INITIAL_LEADS[0].email),
    contactName: '=CMD|"/C calc"!A0',
    exportHold: 'NONE',
    erasedAt: null,
  };
  const publicLead = {
    ...INITIAL_LEADS[1],
    id: 'lead-demo-public-ooxml',
    referenceCode: 'MDV-F02-PUBOOXML',
    formCode: 'F02',
    phoneE164: '+84 ••• ••• 998',
    email: 'k***@enterprise-demo.example',
    exportHold: 'NONE',
    erasedAt: null,
  };
  const deniedStaff = buildLeadExportPayload({
    leads: [synthLead, publicLead],
    scope: 'ALL',
    mode: 'FULL_SYNTHETIC',
    role: 'STAFF',
  });
  assert.equal(deniedStaff.ok, false, 'STAFF must be denied FULL_SYNTHETIC export');

  const mixedPayload = buildLeadExportPayload({
    leads: [synthLead, publicLead],
    scope: 'ALL',
    mode: 'FULL_SYNTHETIC',
    role: 'SUPER_ADMIN',
  });
  assert.equal(mixedPayload.ok, true, 'SUPER_ADMIN FULL_SYNTHETIC export must succeed');
  assert.ok(mixedPayload.csvContent.startsWith('\uFEFF'), 'CSV must start with UTF-8 BOM');
  assert.ok(mixedPayload.csvContent.includes('0900000001'), 'CSV must preserve leading zero synthetic phone');
  assert.ok(mixedPayload.csvContent.includes('+84 ••• ••• 998'), 'Mixed export must keep public submission masked');
  assert.ok(mixedPayload.csvContent.includes('\'=CMD'), 'CSV must neutralize formula contact_name');

  const mixedXlsxBytes = buildXlsxUint8Array(mixedPayload.sheets);
  const mixedZip = parseZipIndependently(mixedXlsxBytes);
  const sheetF01Xml = mixedZip.get('xl/worksheets/sheet1.xml');
  const sheetF02Xml = mixedZip.get('xl/worksheets/sheet2.xml');
  parseXmlStrict(sheetF01Xml, 'mixed F01 sheet');
  parseXmlStrict(sheetF02Xml, 'mixed F02 sheet');
  assert.ok(sheetF01Xml.includes('t="inlineStr"><is><t>0900000001</t>'), 'OOXML must store leading-zero synthetic phone as inlineStr');
  assert.ok(sheetF02Xml.includes('+84 ••• ••• 998'), 'OOXML must keep public submission phone masked');

  console.log('PASS verify-xlsx-ooxml: 6-sheet binary OOXML + CMS-PII-V2 mixed FULL_SYNTHETIC validated independently (CRC32, ZIP, XML, Unicode, leading zero string, zero erased/held, formula neutralization)');
} finally {
  await rm(temp, { recursive: true, force: true });
}
