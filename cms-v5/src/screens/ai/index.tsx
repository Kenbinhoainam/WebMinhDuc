import { useEffect, useMemo, useRef, useState, type FC } from "react";
import {
    AlertTriangle,
    BarChart01,
    CalendarPlus02,
    CheckCircle,
    Edit04,
    FileCheck02,
    Globe02,
    Image03,
    MessageChatCircle,
    RefreshCw01,
    Send01,
    Stars02,
} from "@untitledui/icons";
import { Radio as AriaRadio } from "react-aria-components";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { RadioButtonBase, RadioGroup } from "@/components/base/radio-buttons/radio-buttons";
import { Select } from "@/components/base/select/select";
import { TextArea } from "@/components/base/textarea/textarea";
import { Toggle } from "@/components/base/toggle/toggle";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";
import {
    Card,
    CardBody,
    CardHeader,
    InlineAlert,
    MdvDrawer,
    PageStateGate,
    ScopeBadge,
    SkeletonBlock,
    mdvToast,
} from "@/components/mdv";
import {
    AI_CHANNEL_PRESETS,
    DEMO_AI_SANDBOXES,
    LOCALE_META,
    type AiChannelPreset,
    type LocaleCode,
    type TranslationItem,
} from "@/data/fixture";
import { detectPiiInPrompt } from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { cx } from "@/utils/cx";

type AiTabKey = "studio" | "translate" | "demo";
type TargetLocale = Exclude<LocaleCode, "vi">;
type ToneKey = "professional" | "friendly" | "concise";
type CategoryKey = "LABOR_NEWS" | "CORPORATE_ACTIVITIES";

const TONE_OPTIONS: Array<{ id: ToneKey; label: string }> = [
    { id: "professional", label: "Chuyên nghiệp" },
    { id: "friendly", label: "Thân thiện" },
    { id: "concise", label: "Ngắn gọn" },
];

const CATEGORY_OPTIONS: Array<{ id: CategoryKey; label: string }> = [
    { id: "LABOR_NEWS", label: "Thông tin về lao động" },
    { id: "CORPORATE_ACTIVITIES", label: "Hoạt động doanh nghiệp" },
];

const TARGET_LOCALE_OPTIONS: Array<{ id: TargetLocale; label: string }> = [
    { id: "en", label: `EN — ${LOCALE_META.en.label}` },
    { id: "zh-Hans", label: `ZH — ${LOCALE_META["zh-Hans"].label}` },
    { id: "ko", label: `KO — ${LOCALE_META.ko.label}` },
    { id: "ja", label: `JA — ${LOCALE_META.ja.label}` },
];

const SANDBOX_ICONS: Record<string, FC<{ className?: string }>> = {
    "AI-03": MessageChatCircle,
    "AI-04": FileCheck02,
    "AI-07": BarChart01,
    "AI-08": Image03,
    "AI-09": CalendarPlus02,
    "AI-10": Send01,
};

function buildSimulatedTranslation(item: TranslationItem, locale: TargetLocale, toneNote: string) {
    const existing = item.locales[locale];
    if (existing.title.trim() && existing.summary.trim() && existing.body.trim()) {
        return {
            title: existing.title,
            summary: existing.summary,
            body: toneNote.trim() ? `${existing.body}\n\n[Ghi chú thuật ngữ áp dụng: ${toneNote.trim()}]` : existing.body,
            seoTitle: existing.seoTitle || existing.title.slice(0, 60),
        };
    }

    const fallbackByLocale: Record<TargetLocale, { title: string; summary: string; body: string; seoTitle: string }> = {
        en: {
            title: `[Draft EN] ${item.titleVi}`,
            summary: "Prepared translation draft preserving Minh Duc Vina terminology and structured sections for editorial review.",
            body: "Minh Duc Vina coordinates screening, 5S safety onboarding, and stable factory workforce deployment across Northern Vietnam industrial parks.",
            seoTitle: "Minh Duc Vina | Industrial Workforce Solutions",
        },
        "zh-Hans": {
            title: `[草稿 ZH] ${item.titleVi}`,
            summary: "依据明德Vina标准术语表生成的简体中文译文草稿，待编辑团队人工校对审核。",
            body: "明德Vina专注于越南北部工业园区制造企业的技能筛选、5S安全入职培训与稳定用工交付服务。",
            seoTitle: "明德Vina | 越南北部工业园区人力资源服务",
        },
        ko: {
            title: `[초안 KO] ${item.titleVi}`,
            summary: "민득비나(Minh Duc Vina) 표준 용어집을 반영하여 작성된 한국어 번역 초안으로, 관리자 검토 및 승인이 필요합니다.",
            body: "민득비나는 베트남 북부 산업단지 내 FDI 제조 기업을 대상으로 현장 숙련도 검증, 5S 안전 입직 교육 및 안정적 인력 공급을 지원합니다.",
            seoTitle: "민득비나 | 베트남 북부 산업단지 인력 솔루션",
        },
        ja: {
            title: `[下書き JA] ${item.titleVi}`,
            summary: "Minh Duc Vina標準用語集に基づいて作成された日本語翻訳ドラフトです。公開前に担当者による確認・承認が必要です。",
            body: "Minh Duc Vinaはベトナム北部工業団地の製造現場向けに、事前選考・5S安全導入教育・定着支援を一貫して提供しています。",
            seoTitle: "Minh Duc Vina | ベトナム北部工場向け人材供給",
        },
    };

    const base = fallbackByLocale[locale];
    return {
        ...base,
        body: toneNote.trim() ? `${base.body}\n(${toneNote.trim()})` : base.body,
    };
}

export function AiStudioScreen() {
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { translations, createArticleFromAi, updateTranslationLocale, addAuditEvent } = useCmsStore();

    const activeTab: AiTabKey = useMemo(() => {
        if (location.pathname.startsWith("/ai/translate")) return "translate";
        if (searchParams.get("tab") === "demo") return "demo";
        return "studio";
    }, [location.pathname, searchParams]);

    const handleTabChange = (nextTab: AiTabKey) => {
        if (nextTab === "studio") {
            navigate("/ai/studio");
        } else if (nextTab === "translate") {
            navigate("/ai/translate");
        } else {
            navigate("/ai?tab=demo");
        }
    };

    // --- Tab 1: AI-01 Content Studio ---
    const [channel, setChannel] = useState<AiChannelPreset["id"]>("seo");
    const [tone, setTone] = useState<ToneKey>("professional");
    const [categoryId, setCategoryId] = useState<CategoryKey>("LABOR_NEWS");
    const [brief, setBrief] = useState(
        "Giới thiệu đợt tiếp nhận 120 nhân sự lắp ráp linh kiện điện tử tại KCN Yên Phong, nhấn mạnh quy trình hội nhập 5S và xe đưa đón.",
    );

    const [isGenerating, setIsGenerating] = useState(false);
    const [draftReady, setDraftReady] = useState(false);
    const [draftTitle, setDraftTitle] = useState("");
    const [draftSapo, setDraftSapo] = useState("");
    const [draftSec1H, setDraftSec1H] = useState("");
    const [draftSec1P, setDraftSec1P] = useState("");
    const [draftSec2H, setDraftSec2H] = useState("");
    const [draftSec2P, setDraftSec2P] = useState("");

    const [checkAccurate, setCheckAccurate] = useState(false);
    const [checkNoUnverified, setCheckNoUnverified] = useState(false);
    const [checkNoPii, setCheckNoPii] = useState(false);

    const studioTimerRef = useRef<number | null>(null);
    const translateTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (studioTimerRef.current !== null) window.clearTimeout(studioTimerRef.current);
            if (translateTimerRef.current !== null) window.clearTimeout(translateTimerRef.current);
        };
    }, []);

    const piiResult = useMemo(() => detectPiiInPrompt(brief), [brief]);

    const wordCount = useMemo(() => {
        if (!draftReady) return 0;
        const text = `${draftTitle} ${draftSapo} ${draftSec1H} ${draftSec1P} ${draftSec2H} ${draftSec2P}`.trim();
        return text ? text.split(/\s+/).length : 0;
    }, [draftReady, draftTitle, draftSapo, draftSec1H, draftSec1P, draftSec2H, draftSec2P]);

    const readMinutes = Math.max(1, Math.round(wordCount / 180));

    const handleGenerateDraft = () => {
        if (piiResult.hasPii || !brief.trim() || isGenerating) return;
        if (studioTimerRef.current !== null) window.clearTimeout(studioTimerRef.current);

        setIsGenerating(true);
        setDraftReady(false);
        setCheckAccurate(false);
        setCheckNoUnverified(false);
        setCheckNoPii(false);

        const preset = AI_CHANNEL_PRESETS[channel];
        const toneSuffix =
            tone === "friendly"
                ? " Thông tin được trình bày rõ ràng, thân thiện với ứng viên khu công nghiệp."
                : tone === "concise"
                  ? " Nội dung được cô đọng theo các điểm chính để phản hồi nhanh."
                  : "";

        studioTimerRef.current = window.setTimeout(() => {
            setDraftTitle(preset.draftTitle);
            setDraftSapo(preset.draftLead);
            setDraftSec1H(preset.sec1H);
            setDraftSec1P(`${preset.sec1P}${toneSuffix}`);
            setDraftSec2H(preset.sec2H);
            setDraftSec2P(preset.sec2P);
            setIsGenerating(false);
            setDraftReady(true);
            addAuditEvent("AI_DRAFT_SIMULATED", preset.id.toUpperCase(), `Mô phỏng tạo bản nháp AI-01 (${preset.title})`);
        }, 700);
    };

    const handleAdjustDraft = (mode: "expand" | "shorten") => {
        if (!draftReady) return;
        if (mode === "expand") {
            setDraftSec1P((prev) =>
                prev.includes("Điều phối viên hiện trường")
                    ? prev
                    : `${prev} Điều phối viên hiện trường đồng hành cùng nhân sự mới trong 14 ngày đầu tiên để ổn định ca làm việc.`,
            );
            mdvToast.info("Đã mở rộng đoạn nội dung mô phỏng");
        } else {
            setDraftSec1P((prev) => prev.split(".")[0] + ".");
            mdvToast.info("Đã rút gọn đoạn nội dung mô phỏng");
        }
    };

    const allReviewChecked = checkAccurate && checkNoUnverified && checkNoPii;
    const canTransferToEditorial = draftReady && !isGenerating && allReviewChecked;

    const handleTransferToEditorial = () => {
        if (!canTransferToEditorial) return;
        const created = createArticleFromAi({
            title: draftTitle.trim() || AI_CHANNEL_PRESETS[channel].draftTitle,
            sapo: draftSapo.trim() || AI_CHANNEL_PRESETS[channel].draftLead,
            bodyParagraphs: [`## ${draftSec1H}`, draftSec1P, `## ${draftSec2H}`, draftSec2P],
            categoryId,
        });
        mdvToast.success("Đã tạo bản nháp bài viết từ Xưởng AI", "Chuyển sang trình biên tập để hoàn thiện và lên lịch.");
        navigate(`/articles/${created.id}`);
    };

    // --- Tab 2: AI-02 Translation Assistant ---
    const [selectedTransId, setSelectedTransId] = useState<string>(translations[0]?.id ?? "tr-01");
    const [targetLocale, setTargetLocale] = useState<TargetLocale>("en");
    const [glossaryNote, setGlossaryNote] = useState("");
    const [isTranslating, setIsTranslating] = useState(false);
    const [translationReady, setTranslationReady] = useState(false);
    const [transTitle, setTransTitle] = useState("");
    const [transSummary, setTransSummary] = useState("");
    const [transBody, setTransBody] = useState("");
    const [transSeoTitle, setTransSeoTitle] = useState("");
    const [translationReviewed, setTranslationReviewed] = useState(false);
    const [savedTranslationRoute, setSavedTranslationRoute] = useState<string | null>(null);

    const selectedTransItem = useMemo(
        () => translations.find((t) => t.id === selectedTransId) ?? translations[0],
        [translations, selectedTransId],
    );

    const glossaryPii = useMemo(() => detectPiiInPrompt(glossaryNote), [glossaryNote]);

    const handleGenerateTranslation = () => {
        if (!selectedTransItem || glossaryPii.hasPii || isTranslating) return;
        if (translateTimerRef.current !== null) window.clearTimeout(translateTimerRef.current);

        setIsTranslating(true);
        setTranslationReady(false);
        setTranslationReviewed(false);
        setSavedTranslationRoute(null);

        translateTimerRef.current = window.setTimeout(() => {
            const draft = buildSimulatedTranslation(selectedTransItem, targetLocale, glossaryNote);
            setTransTitle(draft.title);
            setTransSummary(draft.summary);
            setTransBody(draft.body);
            setTransSeoTitle(draft.seoTitle);
            setIsTranslating(false);
            setTranslationReady(true);
        }, 700);
    };

    const handleSaveTranslationQueue = () => {
        if (!selectedTransItem || !translationReady || !translationReviewed) return;
        updateTranslationLocale(selectedTransItem.id, targetLocale, {
            status: "DRAFT",
            title: transTitle,
            summary: transSummary,
            body: transBody,
            seoTitle: transSeoTitle,
        });
        const targetRoute = `/translations/${selectedTransItem.entityType.toLowerCase()}/${selectedTransItem.id}`;
        setSavedTranslationRoute(targetRoute);
        mdvToast.success("Đã lưu bản dịch nháp vào hàng đợi Đa ngôn ngữ", `Ngôn ngữ ${LOCALE_META[targetLocale].short} đang ở trạng thái Bản nháp (DRAFT).`);
    };

    // --- Tab 3: DEMO Sandboxes (strictly AI-03, AI-04, AI-07, AI-08, AI-09, AI-10) ---
    const [activeSandboxCode, setActiveSandboxCode] = useState<string | null>(null);
    const [sandboxPrompt, setSandboxPrompt] = useState("");
    const [sandboxOutput, setSandboxOutput] = useState<string | null>(null);
    const [sandboxSimulatedError, setSandboxSimulatedError] = useState(false);
    const [autoPublishSafeSwitch, setAutoPublishSafeSwitch] = useState(true);

    const activeSandbox = useMemo(
        () => DEMO_AI_SANDBOXES.find((item) => item.code === activeSandboxCode) ?? null,
        [activeSandboxCode],
    );

    const openSandbox = (code: string) => {
        const found = DEMO_AI_SANDBOXES.find((item) => item.code === code);
        if (!found) return;
        setActiveSandboxCode(found.code);
        setSandboxPrompt(found.samplePrompt);
        setSandboxOutput(found.sampleOutput);
        setSandboxSimulatedError(false);
    };

    return (
        <div>
            <Tabs
                selectedKey={activeTab}
                onSelectionChange={(k) => handleTabChange(String(k) as AiTabKey)}
            >
                <PageHeader
                    title="Xưởng nội dung AI"
                    subtitle="Công cụ hỗ trợ soạn thảo, dịch thuật và thử nghiệm (chỉ mô phỏng nội bộ, không tự xuất bản)"
                    actions={<ScopeBadge kind="REAL" label="AI-01 & AI-02 · Phạm vi Wave 1" />}
                    tabs={
                        <Tabs.List type="underline" size="sm" className="w-max min-w-full max-sm:gap-2.5 max-sm:pr-2 max-sm:[&_button]:text-[13px]">
                            <Tabs.Item id="studio">Soạn thảo (AI-01)</Tabs.Item>
                            <Tabs.Item id="translate">Hỗ trợ dịch (AI-02)</Tabs.Item>
                            <Tabs.Item id="demo">Thử nghiệm</Tabs.Item>
                        </Tabs.List>
                    }
                />

                <Tabs.Panel id={activeTab} className="outline-none">
                    <PageStateGate kind="table">
                {activeTab === "studio" ? (
                    <div className="flex flex-col gap-3.5">
                        <InlineAlert
                            compact
                            variant="info"
                            title="Giới hạn an toàn AI-01: không tự xuất bản & không xử lý dữ liệu cá nhân"
                            description="Mặc định khóa an toàn (MDV_AI_ENABLED=false) ở chế độ demo; bản nháp giả lập cần rà soát 3 mục trước khi chuyển biên tập."
                        />

                        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[400px_minmax(0,1fr)_268px] 2xl:grid-cols-[418px_minmax(0,1fr)_296px]">
                            {/* Left zone: Config + PII Guard */}
                            <Card className="h-fit">
                                <CardHeader compact title="1. Thiết lập nội dung" badge={<ScopeBadge kind="REAL" label="AI-01" />} />
                                <CardBody className="flex flex-col gap-3 p-4" data-mdv-field>
                                    <div>
                                        <p className="mb-1.5 text-[13px] leading-[18px] font-medium text-secondary">
                                            Kênh xuất bản mục tiêu
                                        </p>
                                        <RadioGroup
                                            aria-label="Kênh xuất bản mục tiêu"
                                            value={channel}
                                            onChange={(val) => setChannel(val as AiChannelPreset["id"])}
                                            className="grid grid-cols-2 gap-2"
                                        >
                                            {(Object.values(AI_CHANNEL_PRESETS) as AiChannelPreset[]).map((preset) => (
                                                <AriaRadio
                                                    key={preset.id}
                                                    value={preset.id}
                                                    className={({ isSelected, isFocusVisible }) =>
                                                        cx(
                                                            "flex cursor-pointer items-start gap-2 rounded-lg p-2.5 ring-1 transition duration-100 ease-linear ring-inset",
                                                            isSelected
                                                                ? "bg-[var(--mdv-surface-selected)] ring-2 ring-brand-600"
                                                                : "bg-[var(--mdv-surface-bg)] ring-secondary hover:bg-primary_hover",
                                                            isFocusVisible && "outline-2 outline-offset-2 outline-brand",
                                                        )
                                                    }
                                                >
                                                    {({ isSelected, isFocusVisible }) => (
                                                        <>
                                                            <RadioButtonBase size="sm" isSelected={isSelected} isFocusVisible={isFocusVisible} className="mt-0.5 shrink-0" />
                                                            <div className="min-w-0 flex-1">
                                                                <p className="text-[13px] leading-[18px] font-medium text-primary">
                                                                    {preset.title}
                                                                </p>
                                                                <p className="text-[11px] leading-[15px] text-tertiary">
                                                                    {preset.subtitle}
                                                                </p>
                                                            </div>
                                                        </>
                                                    )}
                                                </AriaRadio>
                                            ))}
                                        </RadioGroup>
                                    </div>

                                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[152px_minmax(0,1fr)]">
                                        <Select
                                            label="Giọng văn"
                                            size="sm"
                                            selectedKey={tone}
                                            onSelectionChange={(k) => setTone(String(k) as ToneKey)}
                                            items={TONE_OPTIONS}
                                        >
                                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                        </Select>

                                        <Select
                                            label="Chuyên mục bài viết"
                                            size="sm"
                                            selectedKey={categoryId}
                                            onSelectionChange={(k) => setCategoryId(String(k) as CategoryKey)}
                                            items={CATEGORY_OPTIONS}
                                        >
                                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                        </Select>
                                    </div>

                                    <div>
                                        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                                            <span className="text-[11.5px] font-medium text-tertiary">Gợi ý nhanh:</span>
                                            {[
                                                {
                                                    label: "Tuyển KCN Bắc Ninh",
                                                    text: "Tổng hợp nhu cầu tuyển dụng công nhân lắp ráp SMT và kỹ thuật bảo trì tại KCN Quế Võ, Yên Phong quý I/2027.",
                                                },
                                                {
                                                    label: "Hội nhập 5S/ESD",
                                                    text: "Hướng dẫn quy chuẩn an toàn 5S, chống tĩnh điện ESD và kiểm tra tay nghề cho nhân sự nhà máy mới.",
                                                },
                                                {
                                                    label: "Đào tạo liên kết",
                                                    text: "Chương trình đào tạo nghề thực hành có lương cho học viên kỹ thuật cơ điện tử liên kết doanh nghiệp FDI.",
                                                },
                                            ].map((chip) => (
                                                <button
                                                    key={chip.label}
                                                    type="button"
                                                    onClick={() => setBrief(chip.text)}
                                                    className="cursor-pointer rounded-md bg-[var(--mdv-surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-secondary ring-1 ring-secondary ring-inset transition hover:bg-primary_hover hover:text-primary"
                                                >
                                                    {chip.label}
                                                </button>
                                            ))}
                                        </div>
                                        <TextArea
                                            label="Mục tiêu & tư liệu nguồn"
                                            rows={3}
                                            size="sm"
                                            value={brief}
                                            onChange={setBrief}
                                            placeholder="Mô tả nhu cầu tuyển dụng, khu công nghiệp, đối tượng độc giả..."
                                            hint="Không đưa CV, số điện thoại, email hoặc 12 số CCCD vào yêu cầu AI."
                                        />
                                    </div>

                                    {piiResult.hasPii ? (
                                        <InlineAlert
                                            variant="error"
                                            title="Chặn dữ liệu cá nhân (PII Guard)"
                                            description={
                                                <ul className="list-disc pl-4">
                                                    {piiResult.reasons.map((reason) => (
                                                        <li key={reason}>{reason}</li>
                                                    ))}
                                                </ul>
                                            }
                                        />
                                    ) : null}

                                    <Button
                                        color="primary"
                                        size="md"
                                        iconLeading={Stars02}
                                        isDisabled={piiResult.hasPii || isGenerating || !brief.trim()}
                                        isLoading={isGenerating}
                                        showTextWhileLoading
                                        onClick={handleGenerateDraft}
                                        className="w-full"
                                    >
                                        Tạo bản nháp mẫu
                                    </Button>
                                </CardBody>
                            </Card>

                            {/* Center zone: Generated Output */}
                            <Card className="flex flex-col">
                                <CardHeader
                                    compact
                                    title="2. Bản nháp AI đề xuất"
                                    subtitle={
                                        draftReady
                                            ? `${AI_CHANNEL_PRESETS[channel].badge} · ${wordCount} từ · ~${readMinutes} phút đọc`
                                            : "Nội dung mẫu hiển thị sau khi tạo"
                                    }
                                    badge={draftReady ? <Badge color="warning" type="pill-color" size="sm">Cần biên tập viên duyệt</Badge> : undefined}
                                    actions={
                                        draftReady ? (
                                            <div className="flex items-center gap-2">
                                                <Button color="secondary" size="sm" onClick={() => handleAdjustDraft("expand")}>
                                                    Mở rộng
                                                </Button>
                                                <Button color="secondary" size="sm" onClick={() => handleAdjustDraft("shorten")}>
                                                    Rút gọn
                                                </Button>
                                            </div>
                                        ) : undefined
                                    }
                                />
                                <CardBody className="flex flex-1 flex-col gap-3.5 p-4" data-mdv-field>
                                    {isGenerating ? (
                                        <div role="status" aria-busy="true" aria-label="Đang tạo bản nháp mẫu" className="flex flex-col gap-4">
                                            <SkeletonBlock className="h-5 w-44" />
                                            <SkeletonBlock className="h-10 w-full" />
                                            <SkeletonBlock className="h-20 w-full" />
                                            <SkeletonBlock className="h-6 w-2/3" />
                                            <SkeletonBlock className="h-24 w-full" />
                                            <SkeletonBlock className="h-6 w-1/2" />
                                            <SkeletonBlock className="h-24 w-full" />
                                        </div>
                                    ) : draftReady ? (
                                        <>
                                            <InlineAlert
                                                compact
                                                variant="info"
                                                title="Bản nháp do AI đề xuất — cần biên tập viên duyệt"
                                                description="Chỉnh sửa trực tiếp tiêu đề, sapo và nội dung bên dưới trước khi chuyển sang trình biên tập."
                                            />
                                            <Input
                                                label="Tiêu đề bài viết (H1)"
                                                size="sm"
                                                value={draftTitle}
                                                onChange={setDraftTitle}
                                            />
                                            <TextArea
                                                label="Đoạn mở đầu (Sapo)"
                                                size="sm"
                                                rows={3}
                                                value={draftSapo}
                                                onChange={setDraftSapo}
                                            />
                                            <div className="flex flex-col gap-3 border-t border-secondary pt-3.5">
                                                <Input
                                                    label="Tiêu đề phần 1 (H2)"
                                                    size="sm"
                                                    value={draftSec1H}
                                                    onChange={setDraftSec1H}
                                                />
                                                <TextArea
                                                    label="Nội dung phần 1"
                                                    size="sm"
                                                    rows={3}
                                                    value={draftSec1P}
                                                    onChange={setDraftSec1P}
                                                />
                                            </div>
                                            <div className="flex flex-col gap-3 border-t border-secondary pt-3.5">
                                                <Input
                                                    label="Tiêu đề phần 2 (H2)"
                                                    size="sm"
                                                    value={draftSec2H}
                                                    onChange={setDraftSec2H}
                                                />
                                                <TextArea
                                                    label="Nội dung phần 2"
                                                    size="sm"
                                                    rows={3}
                                                    value={draftSec2P}
                                                    onChange={setDraftSec2P}
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-secondary bg-[var(--mdv-surface-subtle)] px-6 py-12 text-center">
                                            <FeaturedIcon icon={Edit04} color="gray" theme="light" size="lg" />
                                            <p className="mt-4 text-[16px] leading-[24px] font-semibold text-primary">
                                                Chưa có bản nháp nào được tạo
                                            </p>
                                            <p className="mt-1 max-w-[380px] text-[14px] leading-[20px] text-tertiary">
                                                Chọn kênh xuất bản ở cột bên trái, kiểm tra mục tiêu không chứa dữ liệu cá nhân và nhấn &ldquo;Tạo bản nháp mẫu&rdquo;.
                                            </p>
                                        </div>
                                    )}
                                </CardBody>
                            </Card>

                            {/* Right zone: Human Review Gate */}
                            <Card className="h-fit">
                                <CardHeader
                                    compact
                                    title="3. Kiểm duyệt bắt buộc"
                                    subtitle="Xác nhận thủ công trước khi lưu bài viết"
                                />
                                <CardBody className="flex flex-col gap-3.5 p-4">
                                    <div className="rounded-lg bg-[var(--mdv-surface-subtle)] p-3.5 ring-1 ring-secondary ring-inset">
                                        <p className="text-[13px] leading-[18px] font-medium text-primary">
                                            Kiểm tra độ dài hiển thị
                                        </p>
                                        <ul className="mt-2 flex flex-col gap-1.5 text-[13px] leading-[18px] text-secondary">
                                            <li className="flex items-center justify-between gap-2">
                                                <span>Tiêu đề</span>
                                                <span className="tabular font-medium text-primary">
                                                    {draftTitle.length} ký tự
                                                </span>
                                            </li>
                                            <li className="flex items-center justify-between gap-2">
                                                <span>Sapo</span>
                                                <span className="tabular font-medium text-primary">
                                                    {draftSapo.length} ký tự
                                                </span>
                                            </li>
                                        </ul>
                                        <p className="mt-2 text-[12px] leading-[18px] text-tertiary">
                                            Gợi ý giúp nội dung rõ ràng hơn; không đảm bảo thứ hạng tìm kiếm.
                                        </p>
                                    </div>

                                    <div className="flex flex-col gap-2.5 border-t border-secondary pt-3.5">
                                        <p className="text-[14px] leading-[20px] font-semibold text-primary">
                                            Danh sách kiểm duyệt biên tập viên
                                        </p>
                                        <Checkbox
                                            size="sm"
                                            isSelected={checkAccurate}
                                            onChange={setCheckAccurate}
                                            label="Đã kiểm tra tính chính xác thông tin doanh nghiệp"
                                        />
                                        <Checkbox
                                            size="sm"
                                            isSelected={checkNoUnverified}
                                            onChange={setCheckNoUnverified}
                                            label="Không chứa cam kết hoặc số liệu chưa kiểm chứng"
                                        />
                                        <Checkbox
                                            size="sm"
                                            isSelected={checkNoPii}
                                            onChange={setCheckNoPii}
                                            label="Không chứa dữ liệu cá nhân (PII)"
                                        />
                                    </div>

                                    <Button
                                        color="primary"
                                        size="md"
                                        iconTrailing={CheckCircle}
                                        isDisabled={!canTransferToEditorial}
                                        onClick={handleTransferToEditorial}
                                        className="w-full"
                                    >
                                        Chuyển sang Biên tập
                                    </Button>
                                    {!canTransferToEditorial ? (
                                        <p className="text-[12px] leading-[18px] text-tertiary">
                                            Nút chỉ kích hoạt sau khi đã tạo bản nháp và đánh dấu đủ 3 mục kiểm duyệt.
                                        </p>
                                    ) : null}
                                </CardBody>
                            </Card>
                        </div>
                    </div>
                ) : null}

                {activeTab === "translate" ? (
                    <div className="flex flex-col gap-5">
                        <InlineAlert
                            variant="info"
                            title="Hỗ trợ dịch thuật AI-02 (chỉ xuất bản sau khi ADMIN duyệt)"
                            description="Bản dịch AI-02 luôn được lưu ở trạng thái Bản nháp (DRAFT), giữ nguyên cấu trúc khối và thuật ngữ Minh Đức Vina; không tự động chuyển sang Đã duyệt hay Đã xuất bản."
                        />

                        <Card>
                            <CardHeader title="Chọn nội dung nguồn & ngôn ngữ đích" badge={<ScopeBadge kind="REAL" label="AI-02" />} />
                            <CardBody className="flex flex-col gap-4" data-mdv-field>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    <Select
                                        label="Nội dung tiếng Việt (VI)"
                                        size="sm"
                                        selectedKey={selectedTransId}
                                        onSelectionChange={(k) => {
                                            setSelectedTransId(String(k));
                                            setTranslationReady(false);
                                            setTranslationReviewed(false);
                                            setSavedTranslationRoute(null);
                                        }}
                                        items={translations.map((t) => ({
                                            id: t.id,
                                            label: `${t.entityCode} — ${t.titleVi}`,
                                        }))}
                                    >
                                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                    </Select>

                                    <Select
                                        label="Ngôn ngữ đích"
                                        size="sm"
                                        selectedKey={targetLocale}
                                        onSelectionChange={(k) => {
                                            setTargetLocale(String(k) as TargetLocale);
                                            setTranslationReady(false);
                                            setTranslationReviewed(false);
                                            setSavedTranslationRoute(null);
                                        }}
                                        items={TARGET_LOCALE_OPTIONS}
                                    >
                                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                    </Select>

                                    <Input
                                        label="Ghi chú thuật ngữ (tùy chọn)"
                                        size="sm"
                                        value={glossaryNote}
                                        onChange={setGlossaryNote}
                                        placeholder="Ví dụ: giữ nguyên Minh Đức Vina, 5S, ESD..."
                                    />
                                </div>

                                {glossaryPii.hasPii ? (
                                    <InlineAlert
                                        variant="error"
                                        title="Phát hiện dữ liệu cá nhân trong ghi chú dịch"
                                        description={glossaryPii.reasons.join(" · ")}
                                    />
                                ) : null}

                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-[13px] leading-[18px] text-tertiary">
                                        Bảo toàn cấu trúc câu và thuật ngữ chuyên ngành tuyển dụng công nghiệp.
                                    </p>
                                    <Button
                                        color="primary"
                                        size="sm"
                                        iconLeading={Globe02}
                                        isDisabled={glossaryPii.hasPii || isTranslating || !selectedTransItem}
                                        isLoading={isTranslating}
                                        showTextWhileLoading
                                        onClick={handleGenerateTranslation}
                                    >
                                        Tạo bản dịch nháp (AI-02)
                                    </Button>
                                </div>
                            </CardBody>
                        </Card>

                        {selectedTransItem ? (
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                <Card>
                                    <CardHeader
                                        title="Bản gốc tiếng Việt (Chỉ đọc)"
                                        subtitle={`Mã ${selectedTransItem.entityCode} · Cập nhật ${selectedTransItem.sourceUpdatedAt}`}
                                    />
                                    <CardBody className="flex flex-col gap-4" lang="vi">
                                        <div>
                                            <p className="text-[12px] leading-[18px] font-medium text-tertiary">Tiêu đề gốc</p>
                                            <p className="mt-1 text-[16px] leading-[24px] font-semibold text-primary">
                                                {selectedTransItem.titleVi}
                                            </p>
                                        </div>
                                        <div className="border-t border-secondary pt-3">
                                            <p className="text-[12px] leading-[18px] font-medium text-tertiary">Tóm tắt &amp; nội dung tham chiếu</p>
                                            <p className="mt-1 text-[14px] leading-[22px] text-secondary">
                                                Minh Đức Vina triển khai quy trình sàng lọc tay nghề tại nguồn, đào tạo hội nhập an toàn 5S và điều phối nhân sự ổn định cho các nhà máy FDI tại khu công nghiệp phía Bắc.
                                            </p>
                                        </div>
                                    </CardBody>
                                </Card>

                                <Card>
                                    <CardHeader
                                        title={`Bản dịch nháp (${LOCALE_META[targetLocale].short})`}
                                        subtitle={LOCALE_META[targetLocale].label}
                                        badge={<Badge color="gray" type="pill-color" size="sm">DRAFT</Badge>}
                                    />
                                    <CardBody className="flex flex-col gap-4" lang={LOCALE_META[targetLocale].langAttr} data-mdv-field>
                                        {isTranslating ? (
                                            <div role="status" aria-busy="true" aria-label="Đang dịch bản nháp mẫu" className="flex flex-col gap-3">
                                                <SkeletonBlock className="h-10 w-full" />
                                                <SkeletonBlock className="h-20 w-full" />
                                                <SkeletonBlock className="h-24 w-full" />
                                            </div>
                                        ) : translationReady ? (
                                            <>
                                                <Input
                                                    label="Tiêu đề bản dịch"
                                                    size="sm"
                                                    value={transTitle}
                                                    onChange={setTransTitle}
                                                />
                                                <TextArea
                                                    label="Tóm tắt bản dịch"
                                                    size="sm"
                                                    rows={3}
                                                    value={transSummary}
                                                    onChange={setTransSummary}
                                                />
                                                <TextArea
                                                    label="Nội dung chi tiết"
                                                    size="sm"
                                                    rows={4}
                                                    value={transBody}
                                                    onChange={setTransBody}
                                                />
                                                <Input
                                                    label="Tiêu đề SEO bản dịch"
                                                    size="sm"
                                                    value={transSeoTitle}
                                                    onChange={setTransSeoTitle}
                                                />

                                                <div className="border-t border-secondary pt-3">
                                                    <Checkbox
                                                        size="sm"
                                                        isSelected={translationReviewed}
                                                        onChange={setTranslationReviewed}
                                                        label="Đã rà soát thuật ngữ, số liệu và ngữ nghĩa bản dịch trước khi lưu hàng đợi"
                                                    />
                                                </div>

                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    {savedTranslationRoute ? (
                                                        <Link
                                                            to={savedTranslationRoute}
                                                            className="text-[14px] leading-[20px] font-medium text-brand-secondary underline underline-offset-4"
                                                        >
                                                            Mở trong Đa ngôn ngữ →
                                                        </Link>
                                                    ) : (
                                                        <span className="text-[12px] text-tertiary">Lưu ở trạng thái Bản nháp (DRAFT)</span>
                                                    )}
                                                    <Button
                                                        color="primary"
                                                        size="sm"
                                                        isDisabled={!translationReviewed}
                                                        onClick={handleSaveTranslationQueue}
                                                    >
                                                        Lưu vào hàng đợi dịch
                                                    </Button>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-secondary bg-[var(--mdv-surface-subtle)] px-5 py-10 text-center">
                                                <p className="text-[14px] leading-[20px] font-medium text-primary">
                                                    Nhấn &ldquo;Tạo bản dịch nháp (AI-02)&rdquo; để sinh bản dịch mẫu
                                                </p>
                                                <p className="mt-1 text-[13px] leading-[18px] text-tertiary">
                                                    Hỗ trợ tiếng Anh, Trung giản thể, Hàn và Nhật với thuộc tính ngôn ngữ chuẩn.
                                                </p>
                                            </div>
                                        )}
                                    </CardBody>
                                </Card>
                            </div>
                        ) : null}
                    </div>
                ) : null}

                {activeTab === "demo" ? (
                    <div className="flex flex-col gap-6">
                        <InlineAlert
                            variant="demo"
                            title="Môi trường thử nghiệm mở rộng (DEMO)"
                            description="Các công cụ mở rộng dưới đây chỉ mô phỏng giao diện (DEMO) trong prototype — không kết nối API ngoài và chưa nằm trong phạm vi Wave 1."
                        />

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {DEMO_AI_SANDBOXES.map((sandbox) => {
                                const IconComp = SANDBOX_ICONS[sandbox.code] ?? Stars02;
                                return (
                                    <Card key={sandbox.code} className="flex flex-col">
                                        <CardBody className="flex flex-1 flex-col gap-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <FeaturedIcon icon={IconComp} color="gray" theme="light" size="md" />
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono-code rounded bg-[var(--mdv-surface-subtle)] px-2 py-0.5 text-[12px] font-medium text-secondary ring-1 ring-secondary ring-inset">
                                                        {sandbox.code}
                                                    </span>
                                                    <ScopeBadge kind="DEMO" />
                                                </div>
                                            </div>

                                            <div className="flex-1">
                                                <h2 className="text-[16px] leading-[24px] font-semibold text-primary">
                                                    {sandbox.title}
                                                </h2>
                                                <p className="mt-1 text-[14px] leading-[20px] text-tertiary">
                                                    {sandbox.desc}
                                                </p>
                                            </div>

                                            <div className="flex items-center justify-between border-t border-secondary pt-3">
                                                <span className="text-[12px] leading-[18px] text-tertiary">0 cuộc gọi API ngoài</span>
                                                <Button color="secondary" size="sm" onClick={() => openSandbox(sandbox.code)}>
                                                    Mở mô phỏng
                                                </Button>
                                            </div>
                                        </CardBody>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                ) : null}
            </PageStateGate>
                </Tabs.Panel>
            </Tabs>

            <MdvDrawer
                isOpen={activeSandbox !== null}
                onOpenChange={(open) => {
                    if (!open) setActiveSandboxCode(null);
                }}
                title={activeSandbox ? `${activeSandbox.code} — ${activeSandbox.title}` : "Mô phỏng AI"}
                subtitle="Hộp cát mô phỏng nội bộ (DEMO)"
                headerLeading={<ScopeBadge kind="DEMO" />}
                width={560}
                footer={
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-[12px] text-tertiary">Không phát sinh chi phí API</span>
                        <Button color="secondary" size="sm" onClick={() => setActiveSandboxCode(null)}>
                            Đóng mô phỏng
                        </Button>
                    </div>
                }
            >
                {activeSandbox ? (
                    <div className="flex flex-col gap-5" data-mdv-field>
                        <InlineAlert
                            variant="demo"
                            title="Mô phỏng: không gọi API bên ngoài, không đăng bài"
                            description="Kết quả được dựng sẵn trên dữ liệu tổng hợp nội bộ để minh họa luồng vận hành tương lai."
                        />

                        <TextArea
                            label="Đầu vào thử nghiệm"
                            rows={3}
                            size="sm"
                            value={sandboxPrompt}
                            onChange={setSandboxPrompt}
                        />

                        {activeSandbox.code === "AI-10" ? (
                            <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                                <Toggle
                                    size="sm"
                                    isSelected={autoPublishSafeSwitch}
                                    onChange={setAutoPublishSafeSwitch}
                                    label="Công tắc tạm dừng khẩn cấp (Kill switch an toàn)"
                                    hint="Luôn chặn đăng tự động ra Fanpage / Zalo OA / TikTok trong prototype."
                                />
                            </div>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                color="primary"
                                size="sm"
                                iconLeading={RefreshCw01}
                                onClick={() => {
                                    setSandboxSimulatedError(false);
                                    setSandboxOutput(activeSandbox.sampleOutput);
                                    mdvToast.info(`Đã chạy mô phỏng ${activeSandbox.code}`);
                                }}
                            >
                                Chạy thử (Mô phỏng thành công)
                            </Button>
                            <Button
                                color="secondary"
                                size="sm"
                                iconLeading={AlertTriangle}
                                onClick={() => {
                                    setSandboxSimulatedError(true);
                                    setSandboxOutput(null);
                                }}
                            >
                                Mô phỏng lỗi (429 / Timeout)
                            </Button>
                        </div>

                        {sandboxSimulatedError ? (
                            <InlineAlert
                                variant="error"
                                title="Mô phỏng giới hạn tần suất (429 Rate Limit)"
                                description="Mẫu xử lý sự cố: tạm hoãn yêu cầu, bảo toàn dữ liệu nháp hiện có và hướng dẫn thử lại sau."
                            />
                        ) : sandboxOutput ? (
                            <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                                <p className="text-[12px] leading-[18px] font-medium text-tertiary">Kết quả mô phỏng</p>
                                <p className="mt-1.5 text-[14px] leading-[22px] text-primary">{sandboxOutput}</p>
                            </div>
                        ) : null}
                    </div>
                ) : null}
            </MdvDrawer>
        </div>
    );
}
