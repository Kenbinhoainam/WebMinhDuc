import { describe, expect, it } from "vitest";
import {
    CMS_DEMO_SCHEMA_VERSION,
    createDefaultPersistedCmsState,
    parsePersistedCmsState,
} from "./demoAdapter";
import {
    createDefaultStructuredContentState,
    sanitizeStructuredAssetPath,
    sanitizeStructuredContentState,
    toBridgeStructuredContentPayload,
} from "./structuredContent";

describe("Structured Content Schema v2 & Lossless Migration (CMS-CONTENT-V2)", () => {
    it("migrates legacy v1 persisted CMS state to v2 losslessly while preserving leads, jobs, articles and profile", () => {
        const baseline = createDefaultPersistedCmsState(3, 3);
        const legacyV1: Record<string, unknown> = {
            ...baseline,
            version: 1,
            simulatedRole: "MANAGER",
            corporateProfile: {
                ...baseline.corporateProfile,
                heading: "Hồ sơ năng lực Minh Đức V1 Bảo Toàn",
                summary: "Tóm tắt cấu hình từ schema v1.",
            },
        };
        delete legacyV1.structuredContent;

        const parsed = parsePersistedCmsState(JSON.stringify(legacyV1));
        expect(parsed.recoveredFromError).toBe(false);
        expect(parsed.warning).toBeNull();
        expect(parsed.state.version).toBe(CMS_DEMO_SCHEMA_VERSION);
        expect(parsed.state.simulatedRole).toBe("MANAGER");
        expect(parsed.state.leads.length).toBe(baseline.leads.length);
        expect(parsed.state.jobs.length).toBe(baseline.jobs.length);
        expect(parsed.state.articles.length).toBe(baseline.articles.length);
        expect(parsed.state.structuredContent.historyTimeline.published.items).toHaveLength(4);
        expect(parsed.state.structuredContent.aboutCorporate.published.corporateProfile.heading).toBe(
            "Hồ sơ năng lực Minh Đức V1 Bảo Toàn",
        );
        expect(parsed.state.structuredContent.aboutCorporate.published.leadership.members).toHaveLength(3);
    });

    it("rejects unsafe scripts, SVG uploads, external URLs, path traversal, and control characters", () => {
        const forbiddenScheme = ["java", "script:alert(1)"].join("");
        const fallbackImg = "/WebMinhDuc/assets/minhduc-meeting-10s.webp";

        expect(sanitizeStructuredAssetPath(forbiddenScheme, fallbackImg)).toBe(fallbackImg);
        expect(sanitizeStructuredAssetPath("data:text/html,<script>alert(1)</script>", fallbackImg)).toBe(fallbackImg);
        expect(sanitizeStructuredAssetPath("https://evil.example/banner.png", fallbackImg)).toBe(fallbackImg);
        expect(sanitizeStructuredAssetPath("../secret/avatar.webp", fallbackImg)).toBe(fallbackImg);
        expect(sanitizeStructuredAssetPath("/WebMinhDuc/assets/../secret.webp", fallbackImg)).toBe(fallbackImg);
        expect(sanitizeStructuredAssetPath("/WebMinhDuc/assets/icon.svg", fallbackImg)).toBe(fallbackImg);
        expect(sanitizeStructuredAssetPath("https://evil.example/media/approved-photo.webp", fallbackImg)).toBe(fallbackImg);
        expect(sanitizeStructuredAssetPath("/WebMinhDuc/admin-demo/media/approved-photo.webp", fallbackImg)).toBe(
            "/media/approved-photo.webp",
        );

        const defaults = createDefaultStructuredContentState();
        const dirtyInput = structuredClone(defaults);
        dirtyInput.historyTimeline.draft.items[0].image = forbiddenScheme;
        dirtyInput.historyTimeline.draft.items[0].yearOrStage = "2016\u0000\u0007";
        // Hide every milestone to confirm minimum-one-visible invariant holds
        dirtyInput.historyTimeline.draft.items = dirtyInput.historyTimeline.draft.items.map((item) => ({
            ...item,
            visible: false,
        }));
        dirtyInput.aboutCorporate.draft.corporateProfile.summary =
            "Gọi 0901234567 hoặc email candidate@private.example CCCD 001095001234";
        // Attempt to inject a 4th leader or swap approved leader name/cutout
        dirtyInput.aboutCorporate.draft.leadership.members.push({
            id: "rogue-leader",
            name: "Rogue Entry",
            role: { vi: "X", en: "X", zh: "X", ko: "X", ja: "X" },
            branch: { vi: "X", en: "X", zh: "X", ko: "X", ja: "X" },
            image: "/WebMinhDuc/assets/evil.svg",
            alt: { vi: "X", en: "X", zh: "X", ko: "X", ja: "X" },
            bio: { vi: "X", en: "X", zh: "X", ko: "X", ja: "X" },
        });
        dirtyInput.aboutCorporate.draft.leadership.members[0].name = "Impersonator Name";
        dirtyInput.aboutCorporate.draft.leadership.members[0].image = "/WebMinhDuc/assets/rogue.webp";

        const cleaned = sanitizeStructuredContentState(dirtyInput);
        expect(cleaned.historyTimeline.draft.items[0].image).toBe(fallbackImg);
        expect(cleaned.historyTimeline.draft.items[0].yearOrStage).toBe("2016");
        expect(cleaned.historyTimeline.draft.items.some((item) => item.visible)).toBe(true);
        expect(cleaned.aboutCorporate.draft.corporateProfile.summary).not.toContain("0901234567");
        expect(cleaned.aboutCorporate.draft.corporateProfile.summary).not.toContain("candidate@private.example");
        expect(cleaned.aboutCorporate.draft.corporateProfile.summary).not.toContain("001095001234");
        expect(cleaned.aboutCorporate.draft.leadership.members).toHaveLength(3);
        expect(cleaned.aboutCorporate.draft.leadership.members[0].name).toBe(
            defaults.aboutCorporate.published.leadership.members[0].name,
        );
        expect(cleaned.aboutCorporate.draft.leadership.members[0].image).toBe(
            defaults.aboutCorporate.published.leadership.members[0].image,
        );
    });

    it("builds lean bridge payload with draft & published variants and zero revision history bloat", () => {
        const state = createDefaultStructuredContentState();
        const bridgePayload = toBridgeStructuredContentPayload(state);
        const serialized = JSON.stringify(bridgePayload);

        expect(bridgePayload.historyTimeline.published.items).toHaveLength(4);
        expect(bridgePayload.aboutCorporate.published.leadership.members).toHaveLength(3);
        expect(bridgePayload.homePage.published.metrics).toHaveLength(4);
        expect(bridgePayload.contactPage.published.offices).toHaveLength(3);
        expect("revisions" in bridgePayload.historyTimeline).toBe(false);
        expect("revisions" in bridgePayload.aboutCorporate).toBe(false);
        expect(serialized).not.toContain('"revisions"');
    });

    it("reconciles ADD-01 default two-line heading per locale while preserving user-authored CMS headings", () => {
        const fresh = createDefaultStructuredContentState();
        expect(fresh.homePage.published.about.heading.vi).toBe("KẾT NỐI NHÂN LỰC\nKIẾN TẠO TƯƠNG LAI");
        expect(fresh.homePage.published.about.heading.en).toBe("CONNECTING WORKFORCE\nSHAPING THE FUTURE");
        expect(fresh.homePage.published.about.heading.zh).toBe("连接优质人力\n共创美好未来");
        expect(fresh.homePage.published.about.heading.ko).toBe("인재를 연결하고\n미래를 창조합니다");
        expect(fresh.homePage.published.about.heading.ja).toBe("人材をつなぎ\n未来を創造する");

        // Legacy VI + legacy EN + empty ZH/KO/JA upgrades cleanly to all 5 ADD-01 defaults
        const legacyDefault = structuredClone(fresh);
        legacyDefault.homePage.draft.about.heading = {
            vi: "MỘT DOANH NGHIỆP LÀM THẬT, HIỂU BÀI TOÁN CỦA DOANH NGHIỆP",
            en: "A practical partner that understands factory operations",
            zh: "",
            ko: "",
            ja: "",
        };
        legacyDefault.homePage.published.about.heading = structuredClone(legacyDefault.homePage.draft.about.heading);
        const migrated = sanitizeStructuredContentState(legacyDefault);
        expect(migrated.homePage.draft.about.heading.vi).toBe("KẾT NỐI NHÂN LỰC\nKIẾN TẠO TƯƠNG LAI");
        expect(migrated.homePage.draft.about.heading.en).toBe("CONNECTING WORKFORCE\nSHAPING THE FUTURE");
        expect(migrated.homePage.draft.about.heading.zh).toBe("连接优质人力\n共创美好未来");
        expect(migrated.homePage.draft.about.heading.ko).toBe("인재를 연결하고\n미래를 창조합니다");
        expect(migrated.homePage.draft.about.heading.ja).toBe("人材をつなぎ\n未来を創造する");
        expect(migrated.homePage.published.about.heading.vi).toBe("KẾT NỐI NHÂN LỰC\nKIẾN TẠO TƯƠNG LAI");

        // Legacy VI with custom user-authored EN/ZH preserves non-VI custom translations
        const partialCustom = structuredClone(fresh);
        partialCustom.homePage.draft.about.heading = {
            vi: "MỘT DOANH NGHIỆP LÀM THẬT, HIỂU BÀI TOÁN CỦA DOANH NGHIỆP",
            en: "CUSTOM ENGLISH LINE 1\nCUSTOM ENGLISH LINE 2",
            zh: "自定义标题第一行\n自定义标题第二行",
            ko: "",
            ja: "",
        };
        const migratedPartial = sanitizeStructuredContentState(partialCustom);
        expect(migratedPartial.homePage.draft.about.heading.vi).toBe("KẾT NỐI NHÂN LỰC\nKIẾN TẠO TƯƠNG LAI");
        expect(migratedPartial.homePage.draft.about.heading.en).toBe("CUSTOM ENGLISH LINE 1\nCUSTOM ENGLISH LINE 2");
        expect(migratedPartial.homePage.draft.about.heading.zh).toBe("自定义标题第一行\n自定义标题第二行");
        expect(migratedPartial.homePage.draft.about.heading.ko).toBe("인재를 연결하고\n미래를 창조합니다");

        // Custom VI heading preserved; multi-line HTML tags, PII, and >2 lines sanitized
        const customEdited = structuredClone(fresh);
        customEdited.homePage.draft.about.heading.vi = "<script\n>alert(1)</script>Dòng một 0901234567\nDòng hai\nDòng ba thừa";
        const preserved = sanitizeStructuredContentState(customEdited);
        expect(preserved.homePage.draft.about.heading.vi).not.toContain("<script");
        expect(preserved.homePage.draft.about.heading.vi).not.toContain("0901234567");
        expect(preserved.homePage.draft.about.heading.vi.split("\n")).toHaveLength(2);
        expect(preserved.homePage.draft.about.heading.vi).not.toContain("Dòng ba thừa");
    });
});
