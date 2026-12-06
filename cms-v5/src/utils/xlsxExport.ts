/**
 * Dependency-free browser-local OOXML (.xlsx) and formula-safe CSV export utilities.
 * Produces valid binary ZIP/OOXML packages with IEEE 802.3 CRC-32 checksums and
 * spreadsheet formula-injection neutralization.
 */

export interface XlsxSheetInput {
    name: string;
    headers: string[];
    rows: Array<Array<string | number | boolean | null | undefined>>;
}

const FORMULA_TRIGGER_RE = /^(?:[\t\r\n]|\s*[=+\-@])/;
const XML_CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

export function neutralizeSpreadsheetString(raw: unknown): string {
    if (raw === null || raw === undefined) return "";
    const str = String(raw).replace(XML_CONTROL_RE, " ");
    if (!str) return "";
    return FORMULA_TRIGGER_RE.test(str) ? `'${str}` : str;
}

export function escapeCsvCell(raw: unknown): string {
    const safe =
        typeof raw === "number" && Number.isFinite(raw)
            ? String(raw)
            : typeof raw === "boolean"
              ? raw
                  ? "true"
                  : "false"
              : neutralizeSpreadsheetString(raw);
    if (/[",\n\r]/.test(safe)) {
        return `"${safe.replaceAll('"', '""')}"`;
    }
    return safe;
}

export function buildCsvContent(
    headers: string[],
    rows: Array<Array<string | number | boolean | null | undefined>>,
): string {
    const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(","));
    return `\uFEFF${lines.join("\r\n")}`;
}

function escapeXml(text: string): string {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&apos;");
}

function columnLetters(indexZeroBased: number): string {
    let col = indexZeroBased + 1;
    let out = "";
    while (col > 0) {
        const rem = (col - 1) % 26;
        out = String.fromCharCode(65 + rem) + out;
        col = Math.floor((col - 1) / 26);
    }
    return out;
}

function sanitizeSheetNames(sheets: XlsxSheetInput[]): string[] {
    const used = new Set<string>();
    return sheets.map((sheet, idx) => {
        const baseClean =
            sheet.name
                .replace(/[\[\]:*?/\\]/g, " ")
                .replace(XML_CONTROL_RE, "")
                .trim()
                .slice(0, 27) || `Sheet${idx + 1}`;
        let candidate = baseClean.slice(0, 31);
        let suffix = 2;
        while (used.has(candidate.toLowerCase())) {
            const tag = `_${suffix++}`;
            candidate = `${baseClean.slice(0, 31 - tag.length)}${tag}`;
        }
        used.add(candidate.toLowerCase());
        return candidate;
    });
}

function renderCellXml(ref: string, value: string | number | boolean | null | undefined, isHeader = false): string {
    const styleAttr = isHeader ? ' s="1"' : "";
    if (!isHeader && typeof value === "number" && Number.isFinite(value)) {
        return `<c r="${ref}"${styleAttr}><v>${value}</v></c>`;
    }
    if (!isHeader && typeof value === "boolean") {
        return `<c r="${ref}" t="b"${styleAttr}><v>${value ? 1 : 0}</v></c>`;
    }
    const text = neutralizeSpreadsheetString(value);
    const preserve = /^\s|\s$/.test(text) ? ' xml:space="preserve"' : "";
    return `<c r="${ref}" t="inlineStr"${styleAttr}><is><t${preserve}>${escapeXml(text)}</t></is></c>`;
}

function buildWorksheetXml(sheet: XlsxSheetInput): string {
    const widths = sheet.headers.map((h, colIdx) => {
        let maxLen = neutralizeSpreadsheetString(h).length;
        for (const row of sheet.rows) {
            const val = row[colIdx];
            const len = neutralizeSpreadsheetString(val).length;
            if (len > maxLen) maxLen = len;
        }
        return Math.min(48, Math.max(10, maxLen + 3));
    });

    const colsXml = widths
        .map((w, idx) => `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`)
        .join("");

    const allRows: Array<{ cells: Array<string | number | boolean | null | undefined>; header: boolean }> = [
        { cells: sheet.headers, header: true },
        ...sheet.rows.map((row) => ({ cells: row, header: false })),
    ];

    const rowsXml = allRows
        .map((rowObj, rowIdx) => {
            const rowNum = rowIdx + 1;
            const cellsXml = rowObj.cells
                .map((val, colIdx) => renderCellXml(`${columnLetters(colIdx)}${rowNum}`, val, rowObj.header))
                .join("");
            return `<row r="${rowNum}">${cellsXml}</row>`;
        })
        .join("");

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
</worksheet>`;
}

const CRC32_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) {
            c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        }
        table[i] = c >>> 0;
    }
    return table;
})();

function crc32(bytes: Uint8Array): number {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
        crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
}

interface ZipEntry {
    name: string;
    data: Uint8Array;
}

function buildZipStore(entries: ZipEntry[]): Uint8Array {
    const encoder = new TextEncoder();
    const localParts: Uint8Array[] = [];
    const centralParts: Uint8Array[] = [];
    let offset = 0;

    // Fixed deterministic DOS timestamp (2026-12-05 12:00:00)
    const dosTime = (12 << 11) | (0 << 5) | 0;
    const dosDate = ((2026 - 1980) << 9) | (12 << 5) | 5;

    for (const entry of entries) {
        const nameBytes = encoder.encode(entry.name);
        const data = entry.data;
        const crc = crc32(data);

        const local = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(local.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
        lv.setUint16(8, 0, true); // STORE (no compression)
        lv.setUint16(10, dosTime, true);
        lv.setUint16(12, dosDate, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, data.length, true);
        lv.setUint32(22, data.length, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        local.set(nameBytes, 30);

        localParts.push(local, data);

        const central = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(central.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, dosTime, true);
        cv.setUint16(14, dosDate, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, data.length, true);
        cv.setUint32(24, data.length, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        central.set(nameBytes, 46);

        centralParts.push(central);
        offset += local.length + data.length;
    }

    const centralOffset = offset;
    const centralSize = centralParts.reduce((acc, part) => acc + part.length, 0);

    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, centralOffset, true);
    ev.setUint16(20, 0, true);

    const totalLength = centralOffset + centralSize + eocd.length;
    const archive = new Uint8Array(totalLength);
    let cursor = 0;
    for (const part of localParts) {
        archive.set(part, cursor);
        cursor += part.length;
    }
    for (const part of centralParts) {
        archive.set(part, cursor);
        cursor += part.length;
    }
    archive.set(eocd, cursor);
    return archive;
}

export function buildXlsxUint8Array(sheetsInput: XlsxSheetInput[]): Uint8Array {
    const sheets = sheetsInput.length > 0 ? sheetsInput : [{ name: "Data", headers: ["Empty"], rows: [] }];
    const sheetNames = sanitizeSheetNames(sheets);
    const encoder = new TextEncoder();

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${sheets
      .map(
          (_, idx) =>
              `<Override PartName="/xl/worksheets/sheet${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
      )
      .join("\n  ")}
</Types>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

    const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${sheetNames
        .map((name, idx) => `<sheet name="${escapeXml(name)}" sheetId="${idx + 1}" r:id="rId${idx + 1}"/>`)
        .join("\n    ")}
  </sheets>
</workbook>`;

    const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${sheets
      .map(
          (_, idx) =>
              `<Relationship Id="rId${idx + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${idx + 1}.xml"/>`,
      )
      .join("\n  ")}
  <Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="2">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
  </fills>
  <borders count="1">
    <border><left/><right/><top/><bottom/><diagonal/></border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
  </cellXfs>
</styleSheet>`;

    const entries: ZipEntry[] = [
        { name: "[Content_Types].xml", data: encoder.encode(contentTypes) },
        { name: "_rels/.rels", data: encoder.encode(rootRels) },
        { name: "xl/workbook.xml", data: encoder.encode(workbookXml) },
        { name: "xl/_rels/workbook.xml.rels", data: encoder.encode(workbookRels) },
        { name: "xl/styles.xml", data: encoder.encode(stylesXml) },
        ...sheets.map((sheet, idx) => ({
            name: `xl/worksheets/sheet${idx + 1}.xml`,
            data: encoder.encode(buildWorksheetXml(sheet)),
        })),
    ];

    return buildZipStore(entries);
}

export function createXlsxBlob(sheets: XlsxSheetInput[]): Blob {
    const bytes = buildXlsxUint8Array(sheets);
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return new Blob([copy], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
}
