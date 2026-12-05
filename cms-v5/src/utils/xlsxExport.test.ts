import { describe, expect, it } from "vitest";
import {
    buildCsvContent,
    buildXlsxUint8Array,
    neutralizeSpreadsheetString,
} from "./xlsxExport";

function parseZipEntries(bytes: Uint8Array): Map<string, { crc: number; content: string }> {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const decoder = new TextDecoder("utf-8");
    const entries = new Map<string, { crc: number; content: string }>();
    let offset = 0;

    while (offset + 4 <= bytes.length) {
        const sig = view.getUint32(offset, true);
        if (sig !== 0x04034b50) break;
        const crc = view.getUint32(offset + 14, true);
        const compSize = view.getUint32(offset + 18, true);
        const nameLen = view.getUint16(offset + 26, true);
        const extraLen = view.getUint16(offset + 28, true);
        const nameStart = offset + 30;
        const dataStart = nameStart + nameLen + extraLen;
        const name = decoder.decode(bytes.subarray(nameStart, nameStart + nameLen));
        const content = decoder.decode(bytes.subarray(dataStart, dataStart + compSize));
        entries.set(name, { crc, content });
        offset = dataStart + compSize;
    }
    return entries;
}

describe("xlsxExport", () => {
    it("neutralizes spreadsheet formula injection prefixes cleanly", () => {
        expect(neutralizeSpreadsheetString("=CMD|'/C calc'!A0")).toBe("'=CMD|'/C calc'!A0");
        expect(neutralizeSpreadsheetString("+SUM(A1:A2)")).toBe("'+SUM(A1:A2)");
        expect(neutralizeSpreadsheetString("-2+3")).toBe("'-2+3");
        expect(neutralizeSpreadsheetString("@SUM(1,2)")).toBe("'@SUM(1,2)");
        expect(neutralizeSpreadsheetString("\t=1+1")).toBe("'\t=1+1");
        expect(neutralizeSpreadsheetString(" =1+1")).toBe("' =1+1");
        expect(neutralizeSpreadsheetString("\n+SUM(1,2)")).toBe("'\n+SUM(1,2)");
        expect(neutralizeSpreadsheetString("Nguyễn Văn A")).toBe("Nguyễn Văn A");
    });

    it("produces UTF-8 BOM CSV with escaped quotes and neutralized formulas", () => {
        const csv = buildCsvContent(
            ["code", "name", "note"],
            [["MDV-01", '=Evil("test")', 'Contains, "comma"']],
        );
        expect(csv.startsWith("\uFEFF")).toBe(true);
        expect(csv).toContain(`"'=Evil(""test"")"`);
        expect(csv).toContain(`"Contains, ""comma"""`);
    });

    it("builds a valid multi-sheet OOXML .xlsx ZIP archive", () => {
        const xlsx = buildXlsxUint8Array([
            {
                name: "F01 / Doanh nghiệp (Rất dài tên bảng tính)",
                headers: ["Mã", "Tên", "Số lượng"],
                rows: [
                    ["MDV-F01-1", "=HYPERLINK(\"bad\")", 120],
                    ["MDV-F01-2", "Công ty Minh Đức", -5],
                ],
            },
            {
                name: "F01 / Doanh nghiệp (Rất dài tên bảng tính)",
                headers: ["Mã"],
                rows: [["MDV-F01-3"]],
            },
        ]);

        // Valid ZIP local file signature PK\x03\x04
        expect(Array.from(xlsx.subarray(0, 4))).toEqual([0x50, 0x4b, 0x03, 0x04]);

        const entries = parseZipEntries(xlsx);
        expect(entries.has("[Content_Types].xml")).toBe(true);
        expect(entries.has("_rels/.rels")).toBe(true);
        expect(entries.has("xl/workbook.xml")).toBe(true);
        expect(entries.has("xl/_rels/workbook.xml.rels")).toBe(true);
        expect(entries.has("xl/styles.xml")).toBe(true);
        expect(entries.has("xl/worksheets/sheet1.xml")).toBe(true);
        expect(entries.has("xl/worksheets/sheet2.xml")).toBe(true);

        const workbook = entries.get("xl/workbook.xml")!.content;
        expect(workbook).toContain("sheetId=\"1\"");
        expect(workbook).toContain("sheetId=\"2\"");
        // Deduped sheet names stay distinct without illegal / characters
        const sheetNames = [...workbook.matchAll(/name="([^"]+)"/g)].map((m) => m[1]);
        expect(sheetNames.length).toBe(2);
        expect(new Set(sheetNames).size).toBe(2);
        for (const sName of sheetNames) {
            expect(sName.length).toBeLessThanOrEqual(31);
            expect(sName).not.toMatch(/[\[\]:*?/\\]/);
        }

        const sheet1 = entries.get("xl/worksheets/sheet1.xml")!.content;
        expect(sheet1).toContain("&apos;=HYPERLINK(&quot;bad&quot;)");
        expect(sheet1).toContain("<v>120</v>");
        expect(sheet1).toContain("<v>-5</v>");
    });
});
