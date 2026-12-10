import { type LeadRecord } from "./fixture";
import { FORM_META, FORM_ORDER, getStatusMeta, type FormCode } from "./lifecycles";
import {
    hasPiiPermission,
    maskEmailForStorage,
    maskPhoneForStorage,
    type PiiAvailability,
    type PiiProvenance,
    type SimulatedRole,
} from "./piiPolicy";
import { classifyLeadPii, resolveSyntheticPiiField } from "./syntheticPiiVault";
import { buildCsvContent, createXlsxBlob, type XlsxSheetInput } from "@/utils/xlsxExport";

export type ExportDatasetScope = "ALL" | FormCode;
export type ExportPiiMode = "MASKED" | "FULL_SYNTHETIC";

export const MASKED_EXPORT_HEADERS = [
    "reference_code",
    "form_code",
    "contact_name",
    "phone_masked",
    "email_masked",
    "company",
    "status",
    "received_at",
    "context",
    "note",
    "pii_provenance",
    "pii_availability",
];

export const FULL_SYNTHETIC_EXPORT_HEADERS = [
    "reference_code",
    "form_code",
    "contact_name",
    "phone_value",
    "email_value",
    "company",
    "status",
    "received_at",
    "context",
    "note",
    "pii_provenance",
    "pii_availability",
];

export interface ExportLeadClassificationSummary {
    exportableCount: number;
    syntheticCount: number;
    maskedOnlyCount: number;
    erasedExcluded: number;
    heldDuplicateCount: number;
    mergedSkippedCount: number;
}

export function summarizeLeadExportScope(leads: readonly LeadRecord[], scope: ExportDatasetScope): {
    summary: ExportLeadClassificationSummary;
    exportableLeads: LeadRecord[];
    heldDuplicateLeads: LeadRecord[];
    mergedSkippedLeads: LeadRecord[];
} {
    const scopedAll = leads.filter((l) => scope === "ALL" || l.formCode === scope);
    const nonErased = scopedAll.filter((l) => !l.erasedAt);
    const heldDuplicateLeads = nonErased.filter((l) => l.exportHold === "DUPLICATE_REVIEW");
    const mergedSkippedLeads = nonErased.filter(
        (l) => l.status === "MERGED" || l.exportHold === "MERGED_SKIP",
    );
    const exportableLeads = nonErased.filter(
        (l) =>
            l.exportHold !== "DUPLICATE_REVIEW" &&
            l.status !== "MERGED" &&
            l.exportHold !== "MERGED_SKIP",
    );

    let syntheticCount = 0;
    let maskedOnlyCount = 0;
    for (const lead of exportableLeads) {
        const cls = classifyLeadPii(lead);
        if (cls.provenance === "SYNTHETIC_DEMO") syntheticCount += 1;
        else maskedOnlyCount += 1;
    }

    return {
        exportableLeads,
        heldDuplicateLeads,
        mergedSkippedLeads,
        summary: {
            exportableCount: exportableLeads.length,
            syntheticCount,
            maskedOnlyCount,
            erasedExcluded: scopedAll.length - nonErased.length,
            heldDuplicateCount: heldDuplicateLeads.length,
            mergedSkippedCount: mergedSkippedLeads.length,
        },
    };
}

export function buildLeadExportRow(
    lead: LeadRecord,
    mode: ExportPiiMode,
    role: SimulatedRole,
): { row: string[]; provenance: PiiProvenance; availability: PiiAvailability } {
    const classification = classifyLeadPii(lead);
    const maskedPhone = maskPhoneForStorage(lead.phoneE164);
    const maskedEmail = maskEmailForStorage(lead.email) ?? "";

    let phoneCell = maskedPhone;
    let emailCell = maskedEmail;

    if (mode === "FULL_SYNTHETIC") {
        const phoneRes = resolveSyntheticPiiField(lead, "phone", role, "PII_EXPORT");
        if (phoneRes.ok) {
            phoneCell = phoneRes.value;
        }
        const emailRes = resolveSyntheticPiiField(lead, "email", role, "PII_EXPORT");
        if (emailRes.ok) {
            emailCell = emailRes.value;
        }
    }

    return {
        provenance: classification.provenance,
        availability: classification.availability,
        row: [
            lead.referenceCode,
            lead.formCode,
            lead.contactName,
            phoneCell,
            emailCell,
            lead.company,
            getStatusMeta(lead.formCode, lead.status).label,
            lead.receivedDisplay,
            lead.context,
            lead.note,
            classification.provenance,
            classification.availability,
        ],
    };
}

export type BuildLeadExportResult =
    | {
          ok: true;
          mode: ExportPiiMode;
          headers: string[];
          rows: string[][];
          sheets: XlsxSheetInput[];
          csvContent: string;
          xlsxBlob: Blob;
          summary: ExportLeadClassificationSummary;
      }
    | {
          ok: false;
          reason: "PERMISSION_DENIED";
          message: string;
      };

export function buildLeadExportPayload(params: {
    leads: readonly LeadRecord[];
    scope: ExportDatasetScope;
    mode: ExportPiiMode;
    role: SimulatedRole;
}): BuildLeadExportResult {
    const { leads, scope, mode, role } = params;
    if (mode === "FULL_SYNTHETIC" && !hasPiiPermission(role, "PII_EXPORT")) {
        return {
            ok: false,
            reason: "PERMISSION_DENIED",
            message: `Vai trò ${role} không được phép xuất dữ liệu PII đầy đủ (yêu cầu PII_EXPORT).`,
        };
    }

    const { exportableLeads, summary } = summarizeLeadExportScope(leads, scope);
    const headers = mode === "FULL_SYNTHETIC" ? FULL_SYNTHETIC_EXPORT_HEADERS : MASKED_EXPORT_HEADERS;
    const rows = exportableLeads.map((lead) => buildLeadExportRow(lead, mode, role).row);
    const sheets: XlsxSheetInput[] =
        scope === "ALL"
            ? FORM_ORDER.map((fc) => ({
                  name: `${fc}_${FORM_META[fc].shortLabel}`,
                  headers,
                  rows: exportableLeads
                      .filter((l) => l.formCode === fc)
                      .map((l) => buildLeadExportRow(l, mode, role).row),
              }))
            : [
                  {
                      name: `${scope}_${FORM_META[scope].shortLabel}`,
                      headers,
                      rows,
                  },
              ];

    return {
        ok: true,
        mode,
        headers,
        rows,
        sheets,
        csvContent: buildCsvContent(headers, rows),
        xlsxBlob: createXlsxBlob(sheets),
        summary,
    };
}
