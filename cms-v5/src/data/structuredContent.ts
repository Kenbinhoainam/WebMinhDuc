import { SYNTHETIC_FIXTURE_ANCHOR } from "./clock";
import type { CorporateProfileState } from "./demoAdapter";
import type { LocaleCode } from "./fixture";
import { redactFreeTextPii } from "./piiPolicy";

export type PublicLocaleKey = "vi" | "en" | "zh" | "ko" | "ja";

export const PUBLIC_LOCALE_ORDER: readonly PublicLocaleKey[] = ["vi", "en", "zh", "ko", "ja"];

export const PUBLIC_LOCALE_LABELS: Record<PublicLocaleKey, string> = {
    vi: "Tiếng Việt (VI)",
    en: "English (EN)",
    zh: "中文 (ZH)",
    ko: "한국어 (KO)",
    ja: "日本語 (JA)",
};

export type LocalizedText = Record<PublicLocaleKey, string>;

export type StructuredSectionKey = "historyTimeline" | "aboutCorporate" | "homePage" | "contactPage";

export const STRUCTURED_SECTION_LABELS: Record<StructuredSectionKey, string> = {
    historyTimeline: "Lịch sử hình thành (/about-us#history)",
    aboutCorporate: "Giới thiệu doanh nghiệp (/about-us)",
    homePage: "Trang chủ (/)",
    contactPage: "Trang Liên hệ (/contact)",
};

export type StructuredContentStatus = "DRAFT" | "PUBLISHED";

export interface HistoryMilestoneItem {
    id: string;
    order: number;
    yearOrStage: string;
    badge: LocalizedText;
    title: LocalizedText;
    summary: LocalizedText;
    detail: LocalizedText;
    image: string;
    imageAlt: LocalizedText;
    visible: boolean;
    featured: boolean;
}

export interface HistoryTimelineData {
    sectionHeading: LocalizedText;
    spotlightNote: LocalizedText;
    items: HistoryMilestoneItem[];
}

export interface AboutMissionPillar {
    id: string;
    title: LocalizedText;
    text: LocalizedText;
}

export interface AboutCoreValueItem {
    kind: "dedication" | "professional" | "dynamic" | "companion" | "sustainable";
    vi: string;
    en: string;
    text: LocalizedText;
}

export interface AboutLeaderItem {
    id: string;
    name: string;
    role: LocalizedText;
    branch: LocalizedText;
    image: string;
    alt: LocalizedText;
    bio: LocalizedText;
}

export interface AboutCorporateData {
    openLetter: {
        heading: LocalizedText;
        salutation: LocalizedText;
        paragraphs: LocalizedText[];
        signoff: LocalizedText;
        signature: LocalizedText;
    };
    vision: {
        heading: LocalizedText;
        body: LocalizedText;
    };
    mission: {
        heading: LocalizedText;
        pillars: AboutMissionPillar[];
    };
    coreValues: {
        heading: LocalizedText;
        items: AboutCoreValueItem[];
    };
    leadership: {
        heading: LocalizedText;
        members: AboutLeaderItem[];
    };
    corporateProfile: {
        eyebrow: LocalizedText;
        kicker: LocalizedText;
        heading: string;
        summary: string;
        brochureFile: string;
        ctaLabel: string;
    };
}

export interface HomeMetricItem {
    id: string;
    value: number;
    suffix?: string;
    pad?: number;
    label: LocalizedText;
    to: string;
}

export interface HomePageData {
    hero: {
        title: LocalizedText;
        subtitle: LocalizedText;
        primaryCtaLabel: LocalizedText;
        secondaryCtaLabel: LocalizedText;
    };
    about: {
        eyebrow: LocalizedText;
        heading: LocalizedText;
        lead: LocalizedText;
        detail: LocalizedText;
        primaryCtaLabel: LocalizedText;
        secondaryCtaLabel: LocalizedText;
    };
    metrics: HomeMetricItem[];
    contactCta: {
        eyebrow: LocalizedText;
        heading: LocalizedText;
        highlight: LocalizedText;
        lead: LocalizedText;
    };
}

export interface ContactOfficeItem {
    id: string;
    name: string;
    address: LocalizedText;
}

export interface ContactPageData {
    mastheadTitle: LocalizedText;
    mastheadDescription: LocalizedText;
    generalFormHeading: LocalizedText;
    f01FormHeading: LocalizedText;
    formLead: LocalizedText;
    offices: ContactOfficeItem[];
}

export interface StructuredContentRevision<T> {
    id: string;
    version: number;
    createdAt: string;
    author: string;
    summary: string;
    triggerKind: "INITIAL" | "PUBLISH" | "PRE_RESTORE";
    snapshot: T;
}

export interface StructuredSectionState<T> {
    status: StructuredContentStatus;
    version: number;
    hasUnpublishedChanges: boolean;
    updatedAt: string;
    publishedAt: string | null;
    draft: T;
    published: T;
    revisions: StructuredContentRevision<T>[];
}

export interface StructuredContentState {
    historyTimeline: StructuredSectionState<HistoryTimelineData>;
    aboutCorporate: StructuredSectionState<AboutCorporateData>;
    homePage: StructuredSectionState<HomePageData>;
    contactPage: StructuredSectionState<ContactPageData>;
}

export interface BridgeStructuredSectionSnapshot<T> {
    updatedAt: string;
    publishedAt: string | null;
    hasUnpublishedChanges: boolean;
    draft: T;
    published: T;
}

export interface BridgeStructuredContentPayload {
    historyTimeline: BridgeStructuredSectionSnapshot<HistoryTimelineData>;
    aboutCorporate: BridgeStructuredSectionSnapshot<AboutCorporateData>;
    homePage: BridgeStructuredSectionSnapshot<HomePageData>;
    contactPage: BridgeStructuredSectionSnapshot<ContactPageData>;
}

const SAFE_ASSET_PATH_RE = /^\/(?:WebMinhDuc\/assets\/|media\/)[a-z0-9/_\-.]+\.(?:webp|avif|png|jpg|jpeg)$/i;
const DEFAULT_SAFE_HISTORY_IMAGE = "/WebMinhDuc/assets/minhduc-meeting-10s.webp";

export function cmsLocaleToPublicKey(locale: LocaleCode | PublicLocaleKey | string): PublicLocaleKey {
    if (locale === "zh" || locale === "zh-Hans") return "zh";
    if (locale === "en" || locale === "ko" || locale === "ja") return locale;
    return "vi";
}

export function pickLocalizedText(
    value: Partial<LocalizedText> | string | undefined | null,
    locale: LocaleCode | PublicLocaleKey | string,
    fallback = "",
): string {
    if (!value) return fallback;
    if (typeof value === "string") return value;
    const key = cmsLocaleToPublicKey(locale);
    const chosen = value[key];
    if (typeof chosen === "string" && chosen.trim()) return chosen.trim();
    const viText = value.vi;
    if (typeof viText === "string" && viText.trim()) return viText.trim();
    return fallback;
}

export function makeLocalizedText(vi: string, partials: Partial<Record<Exclude<PublicLocaleKey, "vi">, string>> = {}): LocalizedText {
    return {
        vi,
        en: partials.en ?? "",
        zh: partials.zh ?? "",
        ko: partials.ko ?? "",
        ja: partials.ja ?? "",
    };
}

const UNCLOSED_HTML_TAG_START_RE = /^[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]*[a-zA-Z/!?]/;

/**
 * Strips complete, nested, multiline, and unclosed HTML markup plus any stray `<` / `>`
 * characters in a single linear O(n) pass without multi-character tag-stripping regexes.
 * Guarantees the returned string contains neither `<` nor `>`.
 */
function stripHtmlMarkup(raw: string): string {
    if (!raw.includes("<") && !raw.includes(">")) return raw;
    const stack: string[] = [""];
    for (let i = 0; i < raw.length; i += 1) {
        const ch = raw[i];
        if (ch === "<") {
            stack.push("");
        } else if (ch === ">") {
            if (stack.length > 1) {
                stack.pop();
            }
        } else {
            stack[stack.length - 1] += ch;
        }
    }
    let out = stack[0];
    for (let k = 1; k < stack.length; k += 1) {
        const tail = stack[k];
        if (tail && !UNCLOSED_HTML_TAG_START_RE.test(tail)) {
            out += tail;
        }
    }
    return out;
}

export function sanitizePublicCopy(raw: unknown, maxLen = 600, fallback = ""): string {
    if (typeof raw !== "string") return fallback;
    const cleaned = redactFreeTextPii(stripHtmlMarkup(redactFreeTextPii(raw)))
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, maxLen);
    return cleaned || fallback;
}

const LEGACY_HOME_ABOUT_HEADING_VI = "một doanh nghiệp làm thật, hiểu bài toán của doanh nghiệp";
const LEGACY_HOME_ABOUT_HEADINGS_EN = new Set([
    "a practical partner that understands factory operations",
    "a hands-on partner that understands factory workforce challenges",
]);

function normalizeHeadingCompare(value: unknown): string {
    return typeof value === "string" ? value.replace(/\s+/g, " ").trim().toLowerCase() : "";
}

export function sanitizeMultilinePublicCopy(raw: unknown, maxLen = 200, fallback = "", maxLines = 2): string {
    if (typeof raw !== "string") return fallback;
    const preRedacted = raw
        .split(/\r?\n/)
        .map((line) => redactFreeTextPii(line))
        .join("\n");
    const stripped = stripHtmlMarkup(preRedacted);
    const lines = stripped
        .split(/\r?\n/)
        .map((line) => redactFreeTextPii(line).replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .slice(0, maxLines);
    const joined = lines.join("\n").slice(0, maxLen).trim();
    return joined || fallback;
}

function sanitizeMultilineLocalizedText(
    raw: unknown,
    fallback: LocalizedText,
    maxLen = 200,
    maxLines = 2,
): LocalizedText {
    if (!raw || typeof raw !== "object") return { ...fallback };
    const rec = raw as Partial<Record<PublicLocaleKey, unknown>>;
    return {
        vi: sanitizeMultilinePublicCopy(rec.vi, maxLen, fallback.vi, maxLines),
        en: typeof rec.en === "string" ? sanitizeMultilinePublicCopy(rec.en, maxLen, "", maxLines) : fallback.en,
        zh: typeof rec.zh === "string" ? sanitizeMultilinePublicCopy(rec.zh, maxLen, "", maxLines) : fallback.zh,
        ko: typeof rec.ko === "string" ? sanitizeMultilinePublicCopy(rec.ko, maxLen, "", maxLines) : fallback.ko,
        ja: typeof rec.ja === "string" ? sanitizeMultilinePublicCopy(rec.ja, maxLen, "", maxLines) : fallback.ja,
    };
}

export function sanitizeStructuredAssetPath(raw: unknown, fallback = DEFAULT_SAFE_HISTORY_IMAGE): string {
    if (typeof raw !== "string") return fallback;
    const trimmed = raw.replace(/[\u0000-\u001F\u007F]/g, "").trim();
    if (!trimmed || trimmed.includes("..") || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(trimmed)) {
        return fallback;
    }
    if (SAFE_ASSET_PATH_RE.test(trimmed)) return trimmed;
    const mediaIdx = trimmed.indexOf("/media/");
    if (mediaIdx >= 0) {
        const sliced = trimmed.slice(mediaIdx);
        if (!sliced.includes("..") && SAFE_ASSET_PATH_RE.test(sliced)) return sliced;
    }
    return fallback;
}

export function sanitizeLocalizedText(raw: unknown, fallback: LocalizedText, maxLen = 600): LocalizedText {
    if (!raw || typeof raw !== "object") return { ...fallback };
    const rec = raw as Partial<Record<PublicLocaleKey, unknown>>;
    return {
        vi: sanitizePublicCopy(rec.vi, maxLen, fallback.vi),
        en: typeof rec.en === "string" ? sanitizePublicCopy(rec.en, maxLen, "") : fallback.en,
        zh: typeof rec.zh === "string" ? sanitizePublicCopy(rec.zh, maxLen, "") : fallback.zh,
        ko: typeof rec.ko === "string" ? sanitizePublicCopy(rec.ko, maxLen, "") : fallback.ko,
        ja: typeof rec.ja === "string" ? sanitizePublicCopy(rec.ja, maxLen, "") : fallback.ja,
    };
}

export function createDefaultHistoryTimelineData(): HistoryTimelineData {
    return {
        sectionHeading: makeLocalizedText("LỊCH SỬ HÌNH THÀNH", {
            en: "OUR HISTORY",
            zh: "发展历程",
            ko: "연혁",
            ja: "沿革",
        }),
        spotlightNote: makeLocalizedText(
            "Các mốc năm chi tiết được đối chiếu theo hồ sơ doanh nghiệp chính thức.",
            {
                en: "Detailed annual milestones are cross-checked against official corporate records.",
            },
        ),
        items: [
            {
                id: "milestone-2016",
                order: 1,
                yearOrStage: "2016",
                badge: makeLocalizedText("Thành lập Minh Đức Vina", {
                    en: "Founding Minh Duc Vina",
                    zh: "成立明德维纳",
                    ko: "민득비나 설립",
                    ja: "ミン・ドゥック・ビナ設立",
                }),
                title: makeLocalizedText("Khởi đầu từ kết nối trực tiếp", {
                    en: "Starting from direct connections",
                }),
                summary: makeLocalizedText(
                    "Tiếp nhận nhu cầu tuyển dụng và kết nối việc làm tại Bắc Ninh với sự minh bạch, tận tâm.",
                    {
                        en: "Connecting factories and workers in Bac Ninh with transparency and dedication.",
                    },
                ),
                detail: makeLocalizedText(
                    "Doanh nghiệp mô tả vị trí, ca làm và nơi làm việc. Người lao động có thể hỏi kỹ về từng điều kiện trước khi quyết định nhận việc.",
                    {
                        en: "Employers specify positions, shifts, and worksites while candidates review every condition before accepting an assignment.",
                    },
                ),
                image: "/WebMinhDuc/assets/minhduc-meeting-10s.webp",
                imageAlt: makeLocalizedText("Nhóm Minh Đức trao đổi trong phòng họp", {
                    en: "Minh Duc Vina team discussing in meeting room",
                }),
                visible: true,
                featured: false,
            },
            {
                id: "milestone-02",
                order: 2,
                yearOrStage: "Giai đoạn 02",
                badge: makeLocalizedText("Chuẩn hóa quy trình", {
                    en: "Process standardization",
                    zh: "流程标准化",
                    ko: "프로세스 표준화",
                    ja: "プロセス標準化",
                }),
                title: makeLocalizedText("Chuẩn hóa quy trình đồng hành", {
                    en: "Standardizing onboarding & support",
                }),
                summary: makeLocalizedText(
                    "Hướng dẫn người lao động chuẩn bị hồ sơ, kiểm tra thông tin công việc và đồng hành nhận ca.",
                    {
                        en: "Guiding candidates with paperwork, job verification, and shift onboarding.",
                    },
                ),
                detail: makeLocalizedText(
                    "Đội ngũ tư vấn cùng người tìm việc rà soát quy trình tiếp nhận, lịch đào tạo an toàn và các bước phối hợp tại xưởng.",
                    {
                        en: "Consultants accompany workers through intake verification, safety training schedules, and factory floor coordination.",
                    },
                ),
                image: "/WebMinhDuc/assets/minhduc-working-60s.webp",
                imageAlt: makeLocalizedText("Nhân sự Minh Đức trao đổi và ghi chép trong buổi làm việc", {
                    en: "Minh Duc Vina staff taking notes during coordination briefing",
                }),
                visible: true,
                featured: false,
            },
            {
                id: "milestone-03",
                order: 3,
                yearOrStage: "Giai đoạn 03",
                badge: makeLocalizedText("Mở rộng khu công nghiệp", {
                    en: "Industrial park expansion",
                    zh: "拓展工业园区",
                    ko: "산업단지 확장",
                    ja: "工業団地ネットワーク拡大",
                }),
                title: makeLocalizedText("Mở rộng mạng lưới chi nhánh", {
                    en: "Expanding regional branch network",
                }),
                summary: makeLocalizedText(
                    "Phát triển điều phối nhân lực tại Hải Phòng và Quảng Ninh, phục vụ nhiều nhà máy FDI.",
                    {
                        en: "Expanding workforce coordination in Hai Phong and Quang Ninh for FDI factories.",
                    },
                ),
                detail: makeLocalizedText(
                    "Các chi nhánh địa bàn chủ động khảo sát hiện trường, phối hợp tuyển dụng theo đợt và duy trì đầu mối hỗ trợ ngay gần khu công nghiệp.",
                    {
                        en: "Local branches conduct site surveys, coordinate batch hiring drives, and maintain dedicated support points near industrial zones.",
                    },
                ),
                image: "/WebMinhDuc/assets/minhduc-v16/recruitment-event.webp",
                imageAlt: makeLocalizedText("Nhóm người giữa hai bảng thông tin tuyển dụng tại hội trường", {
                    en: "Minh Duc Vina recruitment orientation event at industrial hall",
                }),
                visible: true,
                featured: false,
            },
            {
                id: "milestone-present",
                order: 4,
                yearOrStage: "Hiện tại",
                badge: makeLocalizedText("Hệ sinh thái nhân lực", {
                    en: "Workforce ecosystem",
                    zh: "人力资源生态系统",
                    ko: "인력 생태계",
                    ja: "人材エコシステム",
                }),
                title: makeLocalizedText("Hệ sinh thái nhân lực toàn diện", {
                    en: "Comprehensive workforce solutions ecosystem",
                }),
                summary: makeLocalizedText(
                    "Kết nối cung ứng, cho thuê lại lao động, headhunt kỹ thuật, tuyển sinh và tư vấn doanh nghiệp.",
                    {
                        en: "Integrating labor supply, labor leasing, technical headhunting, vocational admissions, and HR consulting.",
                    },
                ),
                detail: makeLocalizedText(
                    "Khi bài toán nhân lực thay đổi theo mùa vụ hoặc kế hoạch mở rộng dây chuyền, doanh nghiệp có thể lựa chọn phương án phù hợp trên cùng một đầu mối.",
                    {
                        en: "As seasonal capacity or production expansion evolves, enterprises can select tailored staffing models through a single trusted partner.",
                    },
                ),
                image: "/WebMinhDuc/assets/minhduc-v18/field-team.webp",
                imageAlt: makeLocalizedText("Đội ngũ Minh Đức Vina trao đổi triển khai giải pháp nhân lực", {
                    en: "Minh Duc Vina field operations team collaborating",
                }),
                visible: true,
                featured: true,
            },
        ],
    };
}

export function createDefaultAboutCorporateData(profile?: Partial<CorporateProfileState>): AboutCorporateData {
    return {
        openLetter: {
            heading: makeLocalizedText("THƯ NGỎ", { en: "OPEN LETTER" }),
            salutation: makeLocalizedText("Kính gửi Quý Khách hàng và Quý Đối tác,", {
                en: "Dear Valued Clients and Partners,",
            }),
            paragraphs: [
                makeLocalizedText(
                    "Lời đầu tiên, thay mặt Công ty TNHH Nhân lực Minh Đức Vina, chúng tôi xin gửi tới Quý Khách hàng và Quý Đối tác lời chào trân trọng cùng lời chúc sức khỏe, an khang và thịnh vượng.",
                ),
                makeLocalizedText(
                    "Với vai trò là cầu nối tin cậy giữa doanh nghiệp sản xuất, doanh nghiệp FDI và người lao động tại Bắc Ninh, Hải Phòng, Quảng Ninh cùng các khu công nghiệp phía Bắc, Minh Đức Vina luôn lắng nghe bài toán vận hành thực tế của từng nhà máy để đề xuất phương án nhân sự phù hợp.",
                ),
                makeLocalizedText(
                    "Thấu hiểu rằng nhân sự là nguồn lực cốt lõi quyết định sự ổn định của dây chuyền sản xuất, chúng tôi kiên định với triết lý “Nhân lực là tài sản” — giữ vững sự minh bạch, tận tâm trong hỗ trợ và trách nhiệm trong từng kết nối.",
                ),
                makeLocalizedText(
                    "Rất hân hạnh được đồng hành và kiến tạo những giá trị thịnh vượng cùng Quý Khách hàng và Quý Đối tác.",
                ),
            ],
            signoff: makeLocalizedText("Trân trọng,", { en: "Sincerely," }),
            signature: makeLocalizedText("Công ty TNHH Nhân lực Minh Đức Vina", {
                en: "Minh Duc Vina Manpower Co., Ltd.",
            }),
        },
        vision: {
            heading: makeLocalizedText("TẦM NHÌN", { en: "VISION" }),
            body: makeLocalizedText(
                "Trở thành đối tác chiến lược tin cậy của doanh nghiệp trên cả nước, được người lao động tin tưởng và xã hội ghi nhận; dẫn đầu thị trường cung ứng lao động chất lượng cao, tạo giá trị bền vững cho doanh nghiệp và xã hội.",
            ),
        },
        mission: {
            heading: makeLocalizedText("SỨ MỆNH", { en: "MISSION" }),
            pillars: [
                {
                    id: "pillar-client",
                    title: makeLocalizedText("Với khách hàng", { en: "For clients" }),
                    text: makeLocalizedText(
                        "Cung ứng lao động chất lượng, kịp thời và đề xuất giải pháp nhân sự linh hoạt để doanh nghiệp an tâm phát triển.",
                    ),
                },
                {
                    id: "pillar-worker",
                    title: makeLocalizedText("Với người lao động", { en: "For workers" }),
                    text: makeLocalizedText(
                        "Kết nối việc làm, đào tạo nghề và đồng hành cùng người lao động cải thiện đời sống.",
                    ),
                },
                {
                    id: "pillar-society",
                    title: makeLocalizedText("Với xã hội", { en: "For society" }),
                    text: makeLocalizedText(
                        "Góp phần xây dựng thị trường lao động văn minh, hiện đại thông qua việc làm và tư vấn hướng nghiệp.",
                    ),
                },
            ],
        },
        coreValues: {
            heading: makeLocalizedText("GIÁ TRỊ CỐT LÕI", { en: "CORE VALUES" }),
            items: [
                {
                    kind: "dedication",
                    vi: "Tận tâm",
                    en: "Dedication",
                    text: makeLocalizedText("Lắng nghe thấu đáo, trách nhiệm trong từng kết nối"),
                },
                {
                    kind: "professional",
                    vi: "Chuyên nghiệp",
                    en: "Professionalism",
                    text: makeLocalizedText("Quy trình rõ ràng, chuẩn mực và đúng cam kết"),
                },
                {
                    kind: "dynamic",
                    vi: "Năng động",
                    en: "Dynamism",
                    text: makeLocalizedText("Phản hồi linh hoạt theo nhịp sản xuất công nghiệp"),
                },
                {
                    kind: "companion",
                    vi: "Đồng hành",
                    en: "Companionship",
                    text: makeLocalizedText("Sát cánh cùng doanh nghiệp và người lao động dài lâu"),
                },
                {
                    kind: "sustainable",
                    vi: "Bền vững",
                    en: "Sustainability",
                    text: makeLocalizedText("Hướng tới giá trị ổn định và phát triển thực chất"),
                },
            ],
        },
        leadership: {
            heading: makeLocalizedText("ĐỘI NGŨ LÃNH ĐẠO", { en: "LEADERSHIP TEAM" }),
            members: [
                {
                    id: "leader-trung",
                    name: "Ông Hà Ngọc Trung",
                    role: makeLocalizedText("Chủ tịch HĐTV kiêm Tổng Giám đốc", {
                        en: "Chairman & Chief Executive Officer",
                    }),
                    branch: makeLocalizedText("Trụ sở chính · Bắc Ninh", { en: "Headquarters · Bac Ninh" }),
                    image: "/WebMinhDuc/assets/minhduc-v6/leader-ha-ngoc-trung-cutout.webp",
                    alt: makeLocalizedText("Chân dung ông Hà Ngọc Trung — Chủ tịch HĐTV kiêm Tổng Giám đốc Minh Đức Vina"),
                    bio: makeLocalizedText(
                        "Định hướng chiến lược hợp tác dài hạn cùng các doanh nghiệp sản xuất và FDI, luôn lắng nghe nhu cầu vận hành thực tế của nhà máy để đề xuất phương án nhân lực phù hợp.",
                    ),
                },
                {
                    id: "leader-luyen",
                    name: "Bà Dương Thị Luyên",
                    role: makeLocalizedText("Giám đốc Chi nhánh Bắc Ninh (Bắc Giang cũ)", {
                        en: "Director — Bac Ninh Branch",
                    }),
                    branch: makeLocalizedText("Chi nhánh Bắc Ninh", { en: "Bac Ninh Branch" }),
                    image: "/WebMinhDuc/assets/minhduc-v6/leader-duong-thi-luyen-cutout.webp",
                    alt: makeLocalizedText("Chân dung bà Dương Thị Luyên — Giám đốc Chi nhánh Bắc Ninh (Bắc Giang cũ)"),
                    bio: makeLocalizedText(
                        "Điều phối trực tiếp hoạt động tuyển dụng, sàng lọc và đồng hành cùng người lao động tại các khu công nghiệp khu vực Bắc Ninh và vùng lân cận.",
                    ),
                },
                {
                    id: "leader-thu",
                    name: "Bà Đỗ Thị Thu",
                    role: makeLocalizedText("Giám đốc Chi nhánh Hải Phòng (Hải Dương cũ)", {
                        en: "Director — Hai Phong Branch",
                    }),
                    branch: makeLocalizedText("Chi nhánh Hải Phòng", { en: "Hai Phong Branch" }),
                    image: "/WebMinhDuc/assets/minhduc-v6/leader-do-thi-thu-cutout.webp",
                    alt: makeLocalizedText("Chân dung bà Đỗ Thị Thu — Giám đốc Chi nhánh Hải Phòng (Hải Dương cũ)"),
                    bio: makeLocalizedText(
                        "Phụ trách kết nối doanh nghiệp và mở rộng mạng lưới cung ứng nhân lực chất lượng cho các khu công nghiệp trục Hải Phòng – Quảng Ninh.",
                    ),
                },
            ],
        },
        corporateProfile: {
            eyebrow: makeLocalizedText("Hồ sơ năng lực", { en: "Corporate Profile" }),
            kicker: makeLocalizedText(
                "Đồng hành cùng doanh nghiệp trong tuyển dụng, cung ứng và quản lý nguồn nhân lực — nhanh chóng, chuyên nghiệp và bền vững.",
            ),
            heading: profile?.heading ?? "Hồ sơ năng lực Minh Đức Vina",
            summary:
                profile?.summary ??
                "Tổng quan pháp nhân, mạng lưới 3 chi nhánh (Bắc Ninh · Hải Phòng · Quảng Ninh) và năng lực cung ứng nhân lực nhà máy & FDI.",
            brochureFile: profile?.brochureFile ?? "minhducvina-ho-so-nang-luc-2026.pdf",
            ctaLabel: profile?.ctaLabel ?? "Xem các dịch vụ",
        },
    };
}

export function createDefaultHomePageData(): HomePageData {
    return {
        hero: {
            title: makeLocalizedText("Kết nối việc làm – kiến tạo tương lai", {
                en: "Connecting talent – shaping the future",
                zh: "连接就业机会 · 共创美好未来",
                ko: "일자리 연결 · 미래를 함께 만듭니다",
                ja: "仕事をつなぎ、未来を築く",
            }),
            subtitle: makeLocalizedText("Nhân lực là tài sản · Đồng hành cùng nhà máy và doanh nghiệp FDI miền Bắc.", {
                en: "Human capital is our greatest asset · Partnering with manufacturing & FDI plants across Northern Vietnam.",
            }),
            primaryCtaLabel: makeLocalizedText("Gửi nhu cầu nhân lực", {
                en: "Request workforce support",
                zh: "提交用工需求",
                ko: "인력 지원 요청",
                ja: "人材の相談を送る",
            }),
            secondaryCtaLabel: makeLocalizedText("Tìm việc", {
                en: "Find a job",
                zh: "找工作",
                ko: "일자리 찾기",
                ja: "仕事を探す",
            }),
        },
        about: {
            eyebrow: makeLocalizedText("Minh Đức Vina", { en: "Minh Duc Vina" }),
            heading: makeLocalizedText("KẾT NỐI NHÂN LỰC\nKIẾN TẠO TƯƠNG LAI", {
                en: "CONNECTING WORKFORCE\nSHAPING THE FUTURE",
                zh: "连接优质人力\n共创美好未来",
                ko: "인재를 연결하고\n미래를 창조합니다",
                ja: "人材をつなぎ\n未来を創造する",
            }),
            lead: makeLocalizedText(
                "Minh Đức Vina hoạt động trong lĩnh vực cung ứng nhân lực, tư vấn và giới thiệu việc làm, đồng hành cùng các nhà máy và doanh nghiệp FDI tại miền Bắc.",
            ),
            detail: makeLocalizedText(
                'Với triết lý "Nhân lực là tài sản", chúng tôi luôn nghiên cứu, trách nhiệm cùng doanh nghiệp để đề xuất phương án phù hợp.',
            ),
            primaryCtaLabel: makeLocalizedText("Xem hồ sơ năng lực", { en: "View corporate profile" }),
            secondaryCtaLabel: makeLocalizedText("Dịch vụ của chúng tôi", { en: "Our services" }),
        },
        metrics: [
            {
                id: "experience",
                value: 10,
                suffix: "+",
                label: makeLocalizedText("Năm kinh nghiệm", { en: "Years of experience" }),
                to: "/about-us",
            },
            {
                id: "clients",
                value: 500,
                suffix: "+",
                label: makeLocalizedText("Doanh nghiệp đồng hành", { en: "Partner enterprises" }),
                to: "/partners",
            },
            {
                id: "branches",
                value: 3,
                pad: 2,
                label: makeLocalizedText("Chi nhánh", {
                    en: "Branches",
                    zh: "分支机构",
                    ko: "지사",
                    ja: "拠点",
                }),
                to: "/contact",
            },
            {
                id: "partners",
                value: 10000,
                suffix: "+",
                label: makeLocalizedText("Đối tác & Khách hàng", { en: "Partners & Placements" }),
                to: "/partners",
            },
        ],
        contactCta: {
            eyebrow: makeLocalizedText("Liên hệ với chúng tôi", { en: "Contact us" }),
            heading: makeLocalizedText("Chuyển đổi vấn đề nhân sự thành", {
                en: "Turn workforce challenges into",
            }),
            highlight: makeLocalizedText("giải pháp", { en: "solutions" }),
            lead: makeLocalizedText(
                "Dù bạn đang tìm việc làm phù hợp hay cần tư vấn cung ứng nhân lực cho nhà máy, hãy để lại thông tin để Minh Đức Vina đồng hành và trao đổi phương án phù hợp.",
            ),
        },
    };
}

export function createDefaultContactPageData(): ContactPageData {
    return {
        mastheadTitle: makeLocalizedText("Liên hệ Minh Đức", { en: "Contact Minh Duc Vina" }),
        mastheadDescription: makeLocalizedText("Chúng tôi luôn sẵn sàng lắng nghe và kết nối cùng bạn.", {
            en: "We are ready to listen and connect with your team.",
        }),
        generalFormHeading: makeLocalizedText("Gửi lời nhắn đến Minh Đức", {
            en: "Send a message to Minh Duc Vina",
        }),
        f01FormHeading: makeLocalizedText("Nhu cầu nhân lực", { en: "Workforce request" }),
        formLead: makeLocalizedText("Để lại thông tin và nội dung bạn quan tâm để bắt đầu cuộc trao đổi.", {
            en: "Share your contact details and requirements to start a consultation.",
        }),
        offices: [
            {
                id: "office-phuc-long",
                name: "Phúc Long",
                address: makeLocalizedText("Khu dân cư dịch vụ TDP Phúc Long, Phường Nếnh, TP Bắc Ninh"),
            },
            {
                id: "office-rua-vang",
                name: "Rùa Vàng",
                address: makeLocalizedText("Khu đô thị Rùa Vàng, Lạng Giang, Bắc Ninh"),
            },
            {
                id: "office-dong-mai",
                name: "KCN Đông Mai",
                address: makeLocalizedText("KCN Đông Mai, Quảng Ninh"),
            },
        ],
    };
}

const FIXTURE_DISPLAY_TIMESTAMP = `${SYNTHETIC_FIXTURE_ANCHOR.displayDate} 08:35`;

function makeSectionState<T>(initial: T, summary: string): StructuredSectionState<T> {
    return {
        status: "PUBLISHED",
        version: 1,
        hasUnpublishedChanges: false,
        updatedAt: FIXTURE_DISPLAY_TIMESTAMP,
        publishedAt: FIXTURE_DISPLAY_TIMESTAMP,
        draft: structuredClone(initial),
        published: structuredClone(initial),
        revisions: [
            {
                id: `rev-${Date.now().toString(36)}-init`,
                version: 1,
                createdAt: FIXTURE_DISPLAY_TIMESTAMP,
                author: "Hệ thống (Bản gốc)",
                summary,
                triggerKind: "INITIAL",
                snapshot: structuredClone(initial),
            },
        ],
    };
}

export function createDefaultStructuredContentState(profile?: Partial<CorporateProfileState>): StructuredContentState {
    return {
        historyTimeline: makeSectionState(
            createDefaultHistoryTimelineData(),
            "Khởi tạo 4 mốc lịch sử hình thành từ trang Giới thiệu",
        ),
        aboutCorporate: makeSectionState(
            createDefaultAboutCorporateData(profile),
            "Khởi tạo nội dung doanh nghiệp (Thư ngỏ, Tầm nhìn, Sứ mệnh, Lãnh đạo, Hồ sơ năng lực)",
        ),
        homePage: makeSectionState(
            createDefaultHomePageData(),
            "Khởi tạo nội dung trang chủ (Hero, Giới thiệu, Chỉ số, Liên hệ)",
        ),
        contactPage: makeSectionState(
            createDefaultContactPageData(),
            "Khởi tạo thông tin hiển thị trang Liên hệ & 3 điểm liên hệ",
        ),
    };
}

function sanitizeHistoryData(raw: unknown, fallback: HistoryTimelineData): HistoryTimelineData {
    if (!raw || typeof raw !== "object") return structuredClone(fallback);
    const data = raw as Partial<HistoryTimelineData>;
    const rawItems = Array.isArray(data.items) && data.items.length > 0 ? data.items : fallback.items;
    const cleanedItems: HistoryMilestoneItem[] = rawItems
        .slice(0, 20)
        .map((item, idx) => {
            const fbItem = fallback.items[idx] ?? fallback.items[0];
            return {
                id: sanitizePublicCopy(item?.id, 64, `milestone-${idx + 1}`),
                order: typeof item?.order === "number" && Number.isFinite(item.order) ? item.order : idx + 1,
                yearOrStage: sanitizePublicCopy(item?.yearOrStage, 40, fbItem.yearOrStage),
                badge: sanitizeLocalizedText(item?.badge, fbItem.badge, 120),
                title: sanitizeLocalizedText(item?.title, fbItem.title, 180),
                summary: sanitizeLocalizedText(item?.summary, fbItem.summary, 400),
                detail: sanitizeLocalizedText(item?.detail, fbItem.detail, 800),
                image: sanitizeStructuredAssetPath(item?.image, fbItem.image),
                imageAlt: sanitizeLocalizedText(item?.imageAlt, fbItem.imageAlt, 200),
                visible: typeof item?.visible === "boolean" ? item.visible : true,
                featured: typeof item?.featured === "boolean" ? item.featured : false,
            };
        })
        .sort((a, b) => a.order - b.order)
        .map((item, idx) => ({ ...item, order: idx + 1 }));

    // Guarantee at least one visible milestone so the interactive tablist never renders empty.
    if (!cleanedItems.some((m) => m.visible) && cleanedItems[0]) {
        cleanedItems[0] = { ...cleanedItems[0], visible: true };
    }

    return {
        sectionHeading: sanitizeLocalizedText(data.sectionHeading, fallback.sectionHeading, 120),
        spotlightNote: sanitizeLocalizedText(data.spotlightNote, fallback.spotlightNote, 240),
        items: cleanedItems,
    };
}

function sanitizeAboutCorporateData(raw: unknown, fallback: AboutCorporateData): AboutCorporateData {
    if (!raw || typeof raw !== "object") return structuredClone(fallback);
    const data = raw as Partial<AboutCorporateData>;
    const rawParagraphs = Array.isArray(data.openLetter?.paragraphs) && data.openLetter.paragraphs.length > 0
        ? data.openLetter.paragraphs.slice(0, 8)
        : fallback.openLetter.paragraphs;

    return {
        openLetter: {
            heading: sanitizeLocalizedText(data.openLetter?.heading, fallback.openLetter.heading, 120),
            salutation: sanitizeLocalizedText(data.openLetter?.salutation, fallback.openLetter.salutation, 200),
            paragraphs: rawParagraphs.map((p, i) =>
                sanitizeLocalizedText(p, fallback.openLetter.paragraphs[i] ?? fallback.openLetter.paragraphs[0], 600),
            ),
            signoff: sanitizeLocalizedText(data.openLetter?.signoff, fallback.openLetter.signoff, 120),
            signature: sanitizeLocalizedText(data.openLetter?.signature, fallback.openLetter.signature, 160),
        },
        vision: {
            heading: sanitizeLocalizedText(data.vision?.heading, fallback.vision.heading, 120),
            body: sanitizeLocalizedText(data.vision?.body, fallback.vision.body, 600),
        },
        mission: {
            heading: sanitizeLocalizedText(data.mission?.heading, fallback.mission.heading, 120),
            pillars: fallback.mission.pillars.map((fb, idx) => {
                const src = data.mission?.pillars?.[idx];
                return {
                    id: fb.id,
                    title: sanitizeLocalizedText(src?.title, fb.title, 120),
                    text: sanitizeLocalizedText(src?.text, fb.text, 400),
                };
            }),
        },
        coreValues: {
            heading: sanitizeLocalizedText(data.coreValues?.heading, fallback.coreValues.heading, 120),
            items: fallback.coreValues.items.map((fb, idx) => {
                const src = data.coreValues?.items?.[idx];
                return {
                    kind: fb.kind,
                    vi: sanitizePublicCopy(src?.vi, 80, fb.vi),
                    en: sanitizePublicCopy(src?.en, 80, fb.en),
                    text: sanitizeLocalizedText(src?.text, fb.text, 240),
                };
            }),
        },
        leadership: {
            heading: sanitizeLocalizedText(data.leadership?.heading, fallback.leadership.heading, 120),
            // Enforce PO-cleared 3 leaders invariant — approved cutout portraits remain locked.
            members: fallback.leadership.members.map((fb, idx) => {
                const src = data.leadership?.members?.[idx];
                return {
                    id: fb.id,
                    name: fb.name,
                    role: sanitizeLocalizedText(src?.role, fb.role, 160),
                    branch: sanitizeLocalizedText(src?.branch, fb.branch, 120),
                    image: fb.image,
                    alt: sanitizeLocalizedText(src?.alt, fb.alt, 200),
                    bio: sanitizeLocalizedText(src?.bio, fb.bio, 500),
                };
            }),
        },
        corporateProfile: {
            eyebrow: sanitizeLocalizedText(data.corporateProfile?.eyebrow, fallback.corporateProfile.eyebrow, 120),
            kicker: sanitizeLocalizedText(data.corporateProfile?.kicker, fallback.corporateProfile.kicker, 300),
            heading: sanitizePublicCopy(data.corporateProfile?.heading, 160, fallback.corporateProfile.heading),
            summary: sanitizePublicCopy(data.corporateProfile?.summary, 500, fallback.corporateProfile.summary),
            brochureFile: sanitizePublicCopy(data.corporateProfile?.brochureFile, 120, fallback.corporateProfile.brochureFile),
            ctaLabel: sanitizePublicCopy(data.corporateProfile?.ctaLabel, 100, fallback.corporateProfile.ctaLabel),
        },
    };
}

function sanitizeHomePageData(raw: unknown, fallback: HomePageData): HomePageData {
    if (!raw || typeof raw !== "object") return structuredClone(fallback);
    const data = raw as Partial<HomePageData>;
    const baseAboutHeading = sanitizeMultilineLocalizedText(data.about?.heading, fallback.about.heading, 200, 2);
    const isLegacyVi = normalizeHeadingCompare(data.about?.heading?.vi) === LEGACY_HOME_ABOUT_HEADING_VI;
    const isLegacyEn = LEGACY_HOME_ABOUT_HEADINGS_EN.has(normalizeHeadingCompare(data.about?.heading?.en));
    const resolvedAboutHeading: LocalizedText = {
        vi: isLegacyVi ? fallback.about.heading.vi : baseAboutHeading.vi,
        en: isLegacyEn || (isLegacyVi && !baseAboutHeading.en) ? fallback.about.heading.en : baseAboutHeading.en,
        zh: isLegacyVi && !baseAboutHeading.zh ? fallback.about.heading.zh : baseAboutHeading.zh,
        ko: isLegacyVi && !baseAboutHeading.ko ? fallback.about.heading.ko : baseAboutHeading.ko,
        ja: isLegacyVi && !baseAboutHeading.ja ? fallback.about.heading.ja : baseAboutHeading.ja,
    };
    return {
        hero: {
            title: sanitizeLocalizedText(data.hero?.title, fallback.hero.title, 180),
            subtitle: sanitizeLocalizedText(data.hero?.subtitle, fallback.hero.subtitle, 300),
            primaryCtaLabel: sanitizeLocalizedText(data.hero?.primaryCtaLabel, fallback.hero.primaryCtaLabel, 80),
            secondaryCtaLabel: sanitizeLocalizedText(data.hero?.secondaryCtaLabel, fallback.hero.secondaryCtaLabel, 80),
        },
        about: {
            eyebrow: sanitizeLocalizedText(data.about?.eyebrow, fallback.about.eyebrow, 80),
            heading: resolvedAboutHeading,
            lead: sanitizeLocalizedText(data.about?.lead, fallback.about.lead, 400),
            detail: sanitizeLocalizedText(data.about?.detail, fallback.about.detail, 400),
            primaryCtaLabel: sanitizeLocalizedText(data.about?.primaryCtaLabel, fallback.about.primaryCtaLabel, 80),
            secondaryCtaLabel: sanitizeLocalizedText(data.about?.secondaryCtaLabel, fallback.about.secondaryCtaLabel, 80),
        },
        metrics: fallback.metrics.map((fb, idx) => {
            const src = data.metrics?.[idx];
            return {
                id: fb.id,
                value: typeof src?.value === "number" && Number.isFinite(src.value) ? Math.max(0, src.value) : fb.value,
                suffix: src?.suffix !== undefined ? sanitizePublicCopy(src.suffix, 8, fb.suffix ?? "") : fb.suffix,
                pad: fb.pad,
                label: sanitizeLocalizedText(src?.label, fb.label, 80),
                to: fb.to,
            };
        }),
        contactCta: {
            eyebrow: sanitizeLocalizedText(data.contactCta?.eyebrow, fallback.contactCta.eyebrow, 80),
            heading: sanitizeLocalizedText(data.contactCta?.heading, fallback.contactCta.heading, 180),
            highlight: sanitizeLocalizedText(data.contactCta?.highlight, fallback.contactCta.highlight, 60),
            lead: sanitizeLocalizedText(data.contactCta?.lead, fallback.contactCta.lead, 400),
        },
    };
}

function sanitizeContactPageData(raw: unknown, fallback: ContactPageData): ContactPageData {
    if (!raw || typeof raw !== "object") return structuredClone(fallback);
    const data = raw as Partial<ContactPageData>;
    return {
        mastheadTitle: sanitizeLocalizedText(data.mastheadTitle, fallback.mastheadTitle, 140),
        mastheadDescription: sanitizeLocalizedText(data.mastheadDescription, fallback.mastheadDescription, 280),
        generalFormHeading: sanitizeLocalizedText(data.generalFormHeading, fallback.generalFormHeading, 160),
        f01FormHeading: sanitizeLocalizedText(data.f01FormHeading, fallback.f01FormHeading, 160),
        formLead: sanitizeLocalizedText(data.formLead, fallback.formLead, 280),
        offices: fallback.offices.map((fb, idx) => {
            const src = data.offices?.[idx];
            return {
                id: fb.id,
                name: sanitizePublicCopy(src?.name, 80, fb.name),
                address: sanitizeLocalizedText(src?.address, fb.address, 220),
            };
        }),
    };
}

function sanitizeSectionState<T>(
    raw: unknown,
    fallback: StructuredSectionState<T>,
    sanitizeData: (d: unknown, fb: T) => T,
): StructuredSectionState<T> {
    if (!raw || typeof raw !== "object") return structuredClone(fallback);
    const rec = raw as Partial<StructuredSectionState<T>>;
    const safeDraft = sanitizeData(rec.draft, fallback.draft);
    const safePublished = sanitizeData(rec.published, fallback.published);
    const safeRevs: StructuredContentRevision<T>[] = Array.isArray(rec.revisions) && rec.revisions.length > 0
        ? rec.revisions.slice(0, 12).map((rev, idx) => ({
              id: sanitizePublicCopy(rev?.id, 64, `rev-${idx + 1}`),
              version: typeof rev?.version === "number" && Number.isFinite(rev.version) ? Math.max(1, rev.version) : idx + 1,
              createdAt: sanitizePublicCopy(rev?.createdAt, 40, FIXTURE_DISPLAY_TIMESTAMP),
              author: sanitizePublicCopy(rev?.author, 80, "Hệ thống"),
              summary: sanitizePublicCopy(rev?.summary, 200, "Lưu phiên bản"),
              triggerKind: rev?.triggerKind === "PUBLISH" || rev?.triggerKind === "PRE_RESTORE" ? rev.triggerKind : "INITIAL",
              snapshot: sanitizeData(rev?.snapshot, fallback.published),
          }))
        : structuredClone(fallback.revisions);

    return {
        status: rec.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
        version: typeof rec.version === "number" && Number.isFinite(rec.version) ? Math.max(1, rec.version) : 1,
        hasUnpublishedChanges: Boolean(rec.hasUnpublishedChanges),
        updatedAt: sanitizePublicCopy(rec.updatedAt, 40, fallback.updatedAt),
        publishedAt: typeof rec.publishedAt === "string" ? sanitizePublicCopy(rec.publishedAt, 40) : null,
        draft: safeDraft,
        published: safePublished,
        revisions: safeRevs,
    };
}

export function sanitizeStructuredContentState(
    raw: unknown,
    corporateProfile?: Partial<CorporateProfileState>,
): StructuredContentState {
    const fallback = createDefaultStructuredContentState(corporateProfile);
    if (!raw || typeof raw !== "object") return fallback;
    const rec = raw as Partial<StructuredContentState>;
    return {
        historyTimeline: sanitizeSectionState(rec.historyTimeline, fallback.historyTimeline, sanitizeHistoryData),
        aboutCorporate: sanitizeSectionState(rec.aboutCorporate, fallback.aboutCorporate, sanitizeAboutCorporateData),
        homePage: sanitizeSectionState(rec.homePage, fallback.homePage, sanitizeHomePageData),
        contactPage: sanitizeSectionState(rec.contactPage, fallback.contactPage, sanitizeContactPageData),
    };
}

export function toBridgeStructuredContentPayload(state: StructuredContentState): BridgeStructuredContentPayload {
    return {
        historyTimeline: {
            updatedAt: state.historyTimeline.updatedAt,
            publishedAt: state.historyTimeline.publishedAt,
            hasUnpublishedChanges: state.historyTimeline.hasUnpublishedChanges,
            draft: state.historyTimeline.draft,
            published: state.historyTimeline.published,
        },
        aboutCorporate: {
            updatedAt: state.aboutCorporate.updatedAt,
            publishedAt: state.aboutCorporate.publishedAt,
            hasUnpublishedChanges: state.aboutCorporate.hasUnpublishedChanges,
            draft: state.aboutCorporate.draft,
            published: state.aboutCorporate.published,
        },
        homePage: {
            updatedAt: state.homePage.updatedAt,
            publishedAt: state.homePage.publishedAt,
            hasUnpublishedChanges: state.homePage.hasUnpublishedChanges,
            draft: state.homePage.draft,
            published: state.homePage.published,
        },
        contactPage: {
            updatedAt: state.contactPage.updatedAt,
            publishedAt: state.contactPage.publishedAt,
            hasUnpublishedChanges: state.contactPage.hasUnpublishedChanges,
            draft: state.contactPage.draft,
            published: state.contactPage.published,
        },
    };
}
