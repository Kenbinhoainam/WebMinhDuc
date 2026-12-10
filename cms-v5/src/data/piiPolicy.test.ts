import { describe, expect, it } from "vitest";
import { INITIAL_LEADS, type LeadRecord } from "./fixture";
import { buildLeadExportPayload, summarizeLeadExportScope } from "./exportPipeline";
import {
    MASKED_ONLY_DEMO_MESSAGE,
    formatPhoneLocalPreserveZero,
    hasPiiPermission,
    maskEmailForStorage,
    maskPhoneForStorage,
    stripPiiFromAuditDetail,
} from "./piiPolicy";
import { classifyLeadPii, isKeyInSyntheticVault, resolveSyntheticPiiField } from "./syntheticPiiVault";

describe("piiPolicy & syntheticPiiVault", () => {
    it("enforces the simulated 4-role permission matrix", () => {
        expect(hasPiiPermission("SUPER_ADMIN", "PII_VIEW")).toBe(true);
        expect(hasPiiPermission("SUPER_ADMIN", "PII_COPY")).toBe(true);
        expect(hasPiiPermission("SUPER_ADMIN", "PII_EXPORT")).toBe(true);
        expect(hasPiiPermission("SUPER_ADMIN", "PII_SYNC")).toBe(true);
        expect(hasPiiPermission("SUPER_ADMIN", "PII_AUDIT_VIEW")).toBe(true);
        expect(hasPiiPermission("SUPER_ADMIN", "PII_ERASE")).toBe(true);

        expect(hasPiiPermission("MANAGER", "PII_VIEW")).toBe(true);
        expect(hasPiiPermission("MANAGER", "PII_COPY")).toBe(true);
        expect(hasPiiPermission("MANAGER", "PII_EXPORT")).toBe(true);
        expect(hasPiiPermission("MANAGER", "PII_SYNC")).toBe(true);
        expect(hasPiiPermission("MANAGER", "PII_AUDIT_VIEW")).toBe(true);
        expect(hasPiiPermission("MANAGER", "PII_ERASE")).toBe(false);

        expect(hasPiiPermission("STAFF", "PII_VIEW")).toBe(true);
        expect(hasPiiPermission("STAFF", "PII_COPY")).toBe(true);
        expect(hasPiiPermission("STAFF", "PII_EXPORT")).toBe(false);
        expect(hasPiiPermission("STAFF", "PII_SYNC")).toBe(false);
        expect(hasPiiPermission("STAFF", "PII_AUDIT_VIEW")).toBe(false);
        expect(hasPiiPermission("STAFF", "PII_ERASE")).toBe(false);

        expect(hasPiiPermission("VIEWER", "PII_VIEW")).toBe(false);
        expect(hasPiiPermission("VIEWER", "PII_COPY")).toBe(false);
        expect(hasPiiPermission("VIEWER", "PII_EXPORT")).toBe(false);
        expect(hasPiiPermission("VIEWER", "PII_SYNC")).toBe(false);
        expect(hasPiiPermission("VIEWER", "PII_AUDIT_VIEW")).toBe(false);
        expect(hasPiiPermission("VIEWER", "PII_ERASE")).toBe(false);
    });

    it("resolves synthetic vault PII only in-memory for authentic synthetic pairs and blocks forgery", () => {
        const fx = INITIAL_LEADS[0];
        const maskedCopy: LeadRecord = {
            ...fx,
            phoneE164: maskPhoneForStorage(fx.phoneE164),
            email: maskEmailForStorage(fx.email),
        };

        expect(classifyLeadPii(maskedCopy)).toEqual({
            provenance: "SYNTHETIC_DEMO",
            availability: "AVAILABLE_SYNTHETIC",
        });

        const phoneRes = resolveSyntheticPiiField(maskedCopy, "phone", "STAFF", "PII_VIEW");
        expect(phoneRes.ok).toBe(true);
        if (phoneRes.ok) {
            expect(phoneRes.value).toBe("0900000001");
            expect(phoneRes.displayIntl).toBe("+84 900 000 001");
        }

        const emailRes = resolveSyntheticPiiField(maskedCopy, "email", "MANAGER", "PII_COPY");
        expect(emailRes.ok).toBe(true);
        if (emailRes.ok && fx.email) {
            expect(emailRes.value).toBe(fx.email);
        }

        // Public demo bridge prefix cannot impersonate a synthetic lead even with matching ref code
        const forgedBridge: LeadRecord = {
            ...maskedCopy,
            id: "lead-demo-999",
        };
        expect(isKeyInSyntheticVault(forgedBridge.id, forgedBridge.referenceCode)).toBe(false);
        expect(classifyLeadPii(forgedBridge)).toEqual({
            provenance: "REDACTED_SUBMISSION",
            availability: "MASKED_ONLY",
        });
        const publicRes = resolveSyntheticPiiField(forgedBridge, "phone", "SUPER_ADMIN", "PII_VIEW");
        expect(publicRes).toEqual({
            ok: false,
            reason: "MASKED_ONLY",
            provenance: "REDACTED_SUBMISSION",
            availability: "MASKED_ONLY",
            message: MASKED_ONLY_DEMO_MESSAGE,
        });

        // Mismatched referenceCode with authentic id also fails closed
        const forgedRef: LeadRecord = {
            ...maskedCopy,
            referenceCode: "MDV-F01-FAKE99",
        };
        expect(classifyLeadPii(forgedRef).provenance).toBe("REDACTED_SUBMISSION");

        // VIEWER cannot reveal or copy synthetic records
        const viewerDenied = resolveSyntheticPiiField(maskedCopy, "phone", "VIEWER", "PII_VIEW");
        expect(viewerDenied.ok).toBe(false);
        if (!viewerDenied.ok) {
            expect(viewerDenied.reason).toBe("PERMISSION_DENIED");
        }

        // Erased records stay erased
        const erased: LeadRecord = {
            ...maskedCopy,
            erasedAt: "08/12/2026 10:00",
        };
        const erasedRes = resolveSyntheticPiiField(erased, "phone", "SUPER_ADMIN", "PII_VIEW");
        expect(erasedRes.ok).toBe(false);
        if (!erasedRes.ok) {
            expect(erasedRes.reason).toBe("ERASED");
        }
    });

    it("preserves leading zeros and enforces mixed-dataset export permissions", () => {
        expect(formatPhoneLocalPreserveZero("+84 900 000 013")).toBe("0900000013");

        const synthLead: LeadRecord = {
            ...INITIAL_LEADS[0],
            id: INITIAL_LEADS[0].id,
            referenceCode: INITIAL_LEADS[0].referenceCode,
            phoneE164: maskPhoneForStorage(INITIAL_LEADS[0].phoneE164),
            email: maskEmailForStorage(INITIAL_LEADS[0].email),
            contactName: "=SUM(1,2)",
            exportHold: "NONE",
            erasedAt: null,
        };
        const publicLead: LeadRecord = {
            ...INITIAL_LEADS[1],
            id: "lead-demo-pub-01",
            referenceCode: "MDV-F01-PUB001",
            phoneE164: "+84 ••• ••• 889",
            email: "k***@company.example",
            exportHold: "NONE",
            erasedAt: null,
        };
        const heldLead: LeadRecord = {
            ...INITIAL_LEADS[2],
            exportHold: "DUPLICATE_REVIEW",
        };

        const leads = [synthLead, publicLead, heldLead];
        const summary = summarizeLeadExportScope(leads, "ALL").summary;
        expect(summary.syntheticCount).toBe(1);
        expect(summary.maskedOnlyCount).toBe(1);
        expect(summary.heldDuplicateCount).toBe(1);

        // STAFF & VIEWER blocked on FULL_SYNTHETIC
        const staffFull = buildLeadExportPayload({ leads, scope: "ALL", mode: "FULL_SYNTHETIC", role: "STAFF" });
        expect(staffFull.ok).toBe(false);
        const viewerFull = buildLeadExportPayload({ leads, scope: "ALL", mode: "FULL_SYNTHETIC", role: "VIEWER" });
        expect(viewerFull.ok).toBe(false);

        // SUPER_ADMIN gets FULL_SYNTHETIC for synthetic record while public submission stays masked
        const adminFull = buildLeadExportPayload({ leads, scope: "ALL", mode: "FULL_SYNTHETIC", role: "SUPER_ADMIN" });
        expect(adminFull.ok).toBe(true);
        if (adminFull.ok) {
            expect(adminFull.rows).toHaveLength(2);
            expect(adminFull.rows[0][3]).toBe("0900000001");
            expect(adminFull.rows[1][3]).toBe("+84 ••• ••• 889");
            expect(adminFull.rows[1][4]).toBe("k***@company.example");
            expect(adminFull.csvContent.startsWith("\uFEFF")).toBe(true);
            expect(adminFull.csvContent).toContain("'=SUM(1,2)");
        }
    });

    it("strips raw PII from structured audit detail strings and hardens email/phone patterns", () => {
        const sanitized = stripPiiFromAuditDetail(
            "Revealed 0900000001 / +84 (900) 000-002 / lan.nguyen@partner-demo.example CCCD 001099012345 for MDV-F01-0001",
        );
        expect(sanitized).not.toContain("0900000001");
        expect(sanitized).not.toContain("000-002");
        expect(sanitized).not.toContain("lan.nguyen@partner-demo.example");
        expect(sanitized).not.toContain("001099012345");
        expect(sanitized).toContain("[PHONE-REDACTED]");
        expect(sanitized).toContain("[EMAIL-REDACTED]");
        expect(sanitized).toContain("[ID-REDACTED]");
        expect(sanitized).toContain("MDV-F01-0001");

        // Spoofed multi-character prefix before ***@ must still be masked to 1 character
        expect(maskEmailForStorage("real.name***@corp.com")).toBe("r***@corp.com");
        expect(maskEmailForStorage("r***@corp.com")).toBe("r***@corp.com");
    });
});
