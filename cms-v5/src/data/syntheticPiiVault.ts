import { INITIAL_LEADS, type LeadRecord } from "./fixture";
import {
    MASKED_ONLY_DEMO_MESSAGE,
    formatPhoneLocalPreserveZero,
    hasPiiPermission,
    type PiiAvailability,
    type PiiProvenance,
    type SimulatedRole,
} from "./piiPolicy";

export interface SyntheticPiiEntry {
    readonly phoneE164: string;
    readonly phoneLocal: string;
    readonly email: string | null;
}

export interface LeadPiiClassification {
    provenance: PiiProvenance;
    availability: PiiAvailability;
}

export type PiiResolveResult =
    | {
          ok: true;
          value: string;
          displayIntl: string;
          provenance: "SYNTHETIC_DEMO";
          availability: "AVAILABLE_SYNTHETIC";
      }
    | {
          ok: false;
          reason: "PERMISSION_DENIED" | "ERASED" | "MASKED_ONLY" | "UNAVAILABLE";
          provenance: PiiProvenance;
          availability: PiiAvailability;
          message: string;
      };

const SYNTHETIC_VAULT: ReadonlyMap<string, SyntheticPiiEntry> = (() => {
    const entries = new Map<string, SyntheticPiiEntry>();
    for (const lead of INITIAL_LEADS) {
        const key = `${lead.id}::${lead.referenceCode}`;
        entries.set(
            key,
            Object.freeze({
                phoneE164: lead.phoneE164,
                phoneLocal: formatPhoneLocalPreserveZero(lead.phoneE164),
                email: lead.email ?? null,
            }),
        );
    }
    return entries;
})();

export function vaultKeyForLead(id: string, referenceCode: string): string {
    return `${id}::${referenceCode}`;
}

export function isKeyInSyntheticVault(id: string, referenceCode: string): boolean {
    if (!id || id.startsWith("lead-bridge-") || id.startsWith("lead-demo-")) return false;
    return SYNTHETIC_VAULT.has(vaultKeyForLead(id, referenceCode));
}

export function classifyLeadPii(
    lead: Pick<LeadRecord, "id" | "referenceCode" | "erasedAt">,
): LeadPiiClassification {
    if (lead.erasedAt) {
        return { provenance: "ERASED_RECORD", availability: "ERASED" };
    }
    if (isKeyInSyntheticVault(lead.id, lead.referenceCode)) {
        return { provenance: "SYNTHETIC_DEMO", availability: "AVAILABLE_SYNTHETIC" };
    }
    return { provenance: "REDACTED_SUBMISSION", availability: "MASKED_ONLY" };
}

export function resolveSyntheticPiiField(
    lead: Pick<LeadRecord, "id" | "referenceCode" | "erasedAt" | "email">,
    field: "phone" | "email",
    role: SimulatedRole,
    permission: "PII_VIEW" | "PII_COPY" | "PII_EXPORT",
): PiiResolveResult {
    const classification = classifyLeadPii(lead);
    if (!hasPiiPermission(role, permission)) {
        return {
            ok: false,
            reason: "PERMISSION_DENIED",
            provenance: classification.provenance,
            availability: classification.availability,
            message: `Vai trò ${role} không có quyền ${permission} đối với dữ liệu PII.`,
        };
    }

    if (classification.provenance === "ERASED_RECORD") {
        return {
            ok: false,
            reason: "ERASED",
            provenance: "ERASED_RECORD",
            availability: "ERASED",
            message: "Hồ sơ đã ẩn danh hóa dữ liệu cá nhân theo Nghị định 13/2023.",
        };
    }

    if (classification.provenance !== "SYNTHETIC_DEMO") {
        return {
            ok: false,
            reason: "MASKED_ONLY",
            provenance: "REDACTED_SUBMISSION",
            availability: "MASKED_ONLY",
            message: MASKED_ONLY_DEMO_MESSAGE,
        };
    }

    const entry = SYNTHETIC_VAULT.get(vaultKeyForLead(lead.id, lead.referenceCode));
    if (!entry) {
        return {
            ok: false,
            reason: "MASKED_ONLY",
            provenance: "REDACTED_SUBMISSION",
            availability: "MASKED_ONLY",
            message: MASKED_ONLY_DEMO_MESSAGE,
        };
    }

    if (field === "email") {
        if (!entry.email) {
            return {
                ok: false,
                reason: "UNAVAILABLE",
                provenance: "SYNTHETIC_DEMO",
                availability: "UNAVAILABLE",
                message: "Hồ sơ mẫu không có địa chỉ email.",
            };
        }
        return {
            ok: true,
            value: entry.email,
            displayIntl: entry.email,
            provenance: "SYNTHETIC_DEMO",
            availability: "AVAILABLE_SYNTHETIC",
        };
    }

    return {
        ok: true,
        value: entry.phoneLocal,
        displayIntl: entry.phoneE164,
        provenance: "SYNTHETIC_DEMO",
        availability: "AVAILABLE_SYNTHETIC",
    };
}
