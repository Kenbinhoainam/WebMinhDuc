import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type TextareaHTMLAttributes,
} from "react";
import {
    AlignLeft,
    Archive,
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    Calendar,
    CheckCircle,
    ChevronDown,
    Edit03,
    Eye,
    Heading02,
    Image03,
    InfoCircle,
    LayoutRight,
    List,
    Maximize01,
    MessageSquare01,
    Minimize01,
    Minus,
    Moon01,
    Plus,
    Save01,
    Send01,
    Sun,
    Trash01,
    XClose,
} from "@untitledui/icons";
import { useNavigate, useParams } from "react-router";
import { EmptyState } from "@/components/application/empty-state/empty-state";
import { Badge } from "@/components/base/badges/badges";
import { ButtonGroup, ButtonGroupItem } from "@/components/base/button-group/button-group";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Dropdown } from "@/components/base/dropdown/dropdown";
import { InlineAlert, MdvDrawer, MdvModal, StatusBadge, mdvToast } from "@/components/mdv";
import type { ArticleRecord, EditorialBlock, EditorialBlockType, MediaAsset } from "@/data/fixture";
import { useCmsStore } from "@/data/store";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { cx } from "@/utils/cx";
import { EditorInspector, type InspectorTabKey } from "./EditorInspector";
import { MediaPickerModal } from "./MediaPickerModal";
import { PublicPreviewModal } from "./PublicPreviewModal";
import { MEDIA_ORIGIN_META, isBrandAsset } from "../media/mediaHelpers";
import { cmsAsset } from "@/utils/asset";
import {
    ARTICLE_STATUS_META,
    computeWordStats,
    createNewArticleDraft,
    formatScheduledDisplay,
    fromLocalDateTimeInputValue,
    slugifyVietnamese,
    toLocalDateTimeInputValue,
    type ArticlePublishIssue,
} from "./editorialHelpers";
import {
    type ArticleLifecycleStatus,
    getAllowedArticleTransitions,
    hasLivePublishedSnapshot,
    isApprovalValidForCurrentContent,
    validateArticleSaveAndTransition,
} from "./editorialWorkflow";

interface AutoResizeTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    value: string;
}

function AutoResizeTextarea({ value, className, style, ...rest }: AutoResizeTextareaProps) {
    const ref = useRef<HTMLTextAreaElement | null>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight}px`;
    }, [value]);

    return (
        <textarea
            ref={ref}
            rows={1}
            value={value}
            style={style}
            className={cx("w-full resize-none overflow-hidden bg-transparent focus:outline-hidden", className)}
            {...rest}
        />
    );
}

interface MediaPickerTarget {
    kind: "cover" | "og" | "insert-after" | "replace-block";
    afterBlockId?: string | null;
    blockId?: string;
}

export function ArticleEditorScreen() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isDesktopXl = useBreakpoint("xl"); // >= 1280px
    const {
        articles,
        media,
        clock,
        darkMode,
        toggleDarkMode,
        saveArticle,
        saveAndTransitionArticle,
        restoreArticleRevision,
    } = useCmsStore();

    const isNewRoute = !id || id === "new";
    const storedArticle = useMemo(
        () => (isNewRoute ? null : articles.find((a) => a.id === id) ?? null),
        [isNewRoute, articles, id],
    );

    const [draft, setDraft] = useState<ArticleRecord>(() =>
        isNewRoute ? createNewArticleDraft() : storedArticle ?? createNewArticleDraft(),
    );
    const [loadedRouteKey, setLoadedRouteKey] = useState<string>(id ?? "new");
    const [isDirty, setIsDirty] = useState(false);
    const [lastSavedAt, setLastSavedAt] = useState(() => clock.timeHm());

    // Layout & overlays (collapse inspector drawer by default below 1280px so mobile writing canvas is immediately visible)
    const [inspectorOpen, setInspectorOpen] = useState(() =>
        typeof window !== "undefined" ? window.innerWidth >= 1280 : true,
    );
    const [inspectorTab, setInspectorTab] = useState<InspectorTabKey>("settings");
    const [focusMode, setFocusMode] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
    const [scheduleInput, setScheduleInput] = useState(() => clock.defaultScheduleInputLocal());
    const [unsavedLeaveModalOpen, setUnsavedLeaveModalOpen] = useState(false);

    // Block editing UI state
    const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
    const [openInsertAfterId, setOpenInsertAfterId] = useState<string | "TOP" | null>(null);
    const [mediaPickerTarget, setMediaPickerTarget] = useState<MediaPickerTarget | null>(null);
    const [validationIssues, setValidationIssues] = useState<ArticlePublishIssue[]>([]);

    const toolbarRef = useRef<HTMLDivElement | null>(null);
    const altInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

    // Re-sync draft when route :id changes or clean store updates arrive
    const currentRouteKey = id ?? "new";
    if (currentRouteKey !== loadedRouteKey) {
        setLoadedRouteKey(currentRouteKey);
        setDraft(isNewRoute ? createNewArticleDraft() : storedArticle ?? createNewArticleDraft());
        setIsDirty(false);
        setValidationIssues([]);
        setActiveBlockId(null);
        setOpenInsertAfterId(null);
    }

    useEffect(() => {
        if (!isNewRoute && storedArticle && !isDirty) {
            setDraft(storedArticle);
        }
    }, [isNewRoute, storedArticle, isDirty]);

    const mediaById = useMemo(() => new Map(media.map((m) => [m.id, m])), [media]);
    const wordStats = useMemo(() => computeWordStats(draft), [draft]);
    const isApprovalStale = useMemo(
        () =>
            (draft.status === "APPROVED" || draft.status === "SCHEDULED") &&
            !isApprovalValidForCurrentContent(draft),
        [draft],
    );
    const allowedTransitions = useMemo<ArticleLifecycleStatus[]>(
        () =>
            isApprovalStale
                ? ["IN_REVIEW", "APPROVED", "DRAFT", "ARCHIVED"]
                : getAllowedArticleTransitions(draft),
        [draft, isApprovalStale],
    );

    const updateDraft = useCallback((updater: (prev: ArticleRecord) => ArticleRecord) => {
        setDraft((prev) => updater(prev));
        setIsDirty(true);
    }, []);

    const handleSaveDraft = useCallback(
        (summary = "Lưu bản nháp bài viết") => {
            const stampHm = clock.timeHm();
            const nextArticle: ArticleRecord = {
                ...draft,
                slug: draft.slug.trim() || slugifyVietnamese(draft.title) || `bai-viet-${Date.now()}`,
            };
            const saved = saveArticle(nextArticle, summary);
            setDraft(saved.article);
            setIsDirty(false);
            setLastSavedAt(stampHm);
            if (saved.demotedFromStatus === "APPROVED" || saved.demotedFromStatus === "SCHEDULED") {
                mdvToast.info(
                    "Đã lưu thay đổi & chuyển về Bản nháp",
                    "Nội dung đã thay đổi sau khi phê duyệt nên cần phê duyệt lại trước khi xuất bản.",
                );
            } else {
                mdvToast.success("Đã lưu bản nháp bài viết", `Cập nhật lúc ${stampHm} · ${wordStats.words} từ`);
            }
            if (isNewRoute) {
                navigate(`/articles/${saved.article.id}`, { replace: true });
            }
        },
        [clock, draft, saveArticle, wordStats.words, isNewRoute, navigate],
    );

    const focusAltInput = useCallback((blockId: string) => {
        const input = altInputRefs.current[blockId];
        if (input) {
            input.scrollIntoView({ behavior: "smooth", block: "center" });
            input.focus();
        }
    }, []);

    const handleWorkflowTransition = useCallback(
        (targetStatus: ArticleLifecycleStatus, scheduledOverride?: string) => {
            const candidate: ArticleRecord = {
                ...draft,
                slug: draft.slug.trim() || slugifyVietnamese(draft.title) || `bai-viet-${Date.now()}`,
                scheduledAt:
                    targetStatus === "SCHEDULED"
                        ? scheduledOverride ?? draft.scheduledAt ?? clock.defaultScheduleIso()
                        : draft.scheduledAt,
            };

            const precheck = validateArticleSaveAndTransition(
                storedArticle ?? undefined,
                candidate,
                targetStatus,
                {
                    scheduledAt: candidate.scheduledAt,
                    referenceNowMs: clock.nowMs(),
                    mediaById,
                },
            );
            if (!precheck.ok) {
                setValidationIssues(precheck.issues);
                const firstMissingAlt = precheck.issues.find((i) => i.blockId);
                mdvToast.error(
                    "Không thể hoàn tất thao tác",
                    firstMissingAlt
                        ? "Có hình ảnh chưa có văn bản thay thế (alt text). Bắt buộc bổ sung trước khi xuất bản."
                        : precheck.errors[0] ?? "Không thể chuyển trạng thái bài viết.",
                );
                if (firstMissingAlt?.blockId) {
                    setActiveBlockId(firstMissingAlt.blockId);
                    window.setTimeout(() => focusAltInput(firstMissingAlt.blockId!), 50);
                }
                return false;
            }

            setValidationIssues([]);
            // Atomic save + state transition (reads live store ref, prevents stale-closure & dirty-approval bypass)
            const result = saveAndTransitionArticle(candidate, targetStatus, {
                scheduledAt: candidate.scheduledAt,
            });
            if (!result.ok || !result.article) {
                mdvToast.error("Không thể chuyển trạng thái", result.error ?? "Không thể chuyển trạng thái bài viết.");
                return false;
            }
            setDraft(result.article);
            setIsDirty(false);
            setLastSavedAt(clock.timeHm());

            if (targetStatus === "IN_REVIEW") {
                mdvToast.success("Đã gửi duyệt bài viết");
            } else if (targetStatus === "APPROVED") {
                mdvToast.success(
                    draft.status === "SCHEDULED" && !result.approvalDemotedByEdit
                        ? "Đã hủy lịch xuất bản → Đã duyệt (APPROVED)"
                        : result.approvalDemotedByEdit
                          ? "Đã phê duyệt lại phiên bản mới (APPROVED)"
                          : "Đã phê duyệt bài viết",
                );
            } else if (targetStatus === "SCHEDULED") {
                mdvToast.success("Đã hẹn giờ xuất bản (GMT+7)", formatScheduledDisplay(result.article.scheduledAt));
            } else if (targetStatus === "PUBLISHED") {
                mdvToast.success("Đã xuất bản bài viết", `/${result.article.slug}`);
            } else if (targetStatus === "DRAFT") {
                mdvToast.info(
                    draft.status === "PUBLISHED"
                        ? "Đã mở bản nháp mới (bản đã xuất bản vẫn hiển thị)"
                        : "Đã chuyển bài viết về Bản nháp",
                );
            } else {
                mdvToast.info("Đã lưu trữ bài viết");
            }

            if (isNewRoute) {
                navigate(`/articles/${result.article.id}`, { replace: true });
            }
            return true;
        },
        [clock, draft, focusAltInput, isNewRoute, mediaById, navigate, saveAndTransitionArticle, storedArticle],
    );

    const handleToggleFocusMode = useCallback(() => {
        setFocusMode((prev) => {
            const next = !prev;
            if (next) {
                setInspectorOpen(false);
            }
            return next;
        });
    }, []);

    // Global editor shortcuts: Ctrl/Cmd+S, Ctrl/Cmd+Shift+P, Ctrl/Cmd+., Alt+F10
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            const mod = e.ctrlKey || e.metaKey;
            const key = e.key.toLowerCase();

            if (mod && !e.shiftKey && key === "s") {
                e.preventDefault();
                handleSaveDraft();
                return;
            }
            if (mod && e.shiftKey && key === "p") {
                e.preventDefault();
                setPreviewOpen((prev) => !prev);
                return;
            }
            if (mod && e.key === ".") {
                e.preventDefault();
                setFocusMode(false);
                setInspectorOpen((prev) => !prev);
                return;
            }
            if (e.altKey && e.key === "F10") {
                e.preventDefault();
                if (!activeBlockId && draft.blocks.length > 0) {
                    setActiveBlockId(draft.blocks[0].id);
                }
                window.setTimeout(() => {
                    const firstBtn = toolbarRef.current?.querySelector<HTMLButtonElement>("button:not([disabled])");
                    firstBtn?.focus();
                }, 0);
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [activeBlockId, draft.blocks, handleSaveDraft]);

    // Block manipulation helpers
    const updateBlock = (blockId: string, updater: (block: EditorialBlock) => EditorialBlock) => {
        updateDraft((prev) => ({
            ...prev,
            blocks: prev.blocks.map((blk) => (blk.id === blockId ? updater(blk) : blk)),
        }));
    };

    const convertBlockType = (blockId: string, nextType: EditorialBlockType) => {
        updateBlock(blockId, (blk) => {
            const baseText =
                blk.type === "list"
                    ? (blk.items ?? []).join("\n")
                    : blk.text ?? "";
            if (nextType === "list") {
                const items = baseText
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean);
                return {
                    id: blk.id,
                    type: "list",
                    ordered: false,
                    items: items.length > 0 ? items : [""],
                };
            }
            if (nextType === "heading") {
                return {
                    id: blk.id,
                    type: "heading",
                    level: 2,
                    text: baseText,
                };
            }
            if (nextType === "callout") {
                return {
                    id: blk.id,
                    type: "callout",
                    tone: "INFO",
                    text: baseText,
                };
            }
            return {
                id: blk.id,
                type: nextType,
                text: baseText,
            };
        });
    };

    const moveBlock = (blockId: string, direction: -1 | 1) => {
        updateDraft((prev) => {
            const idx = prev.blocks.findIndex((b) => b.id === blockId);
            if (idx < 0) return prev;
            const targetIdx = idx + direction;
            if (targetIdx < 0 || targetIdx >= prev.blocks.length) return prev;
            const copy = [...prev.blocks];
            const [item] = copy.splice(idx, 1);
            copy.splice(targetIdx, 0, item);
            return { ...prev, blocks: copy };
        });
    };

    const deleteBlock = (blockId: string) => {
        updateDraft((prev) => {
            const nextBlocks = prev.blocks.filter((b) => b.id !== blockId);
            return {
                ...prev,
                blocks:
                    nextBlocks.length > 0
                        ? nextBlocks
                        : [{ id: `blk-${Date.now()}`, type: "paragraph", text: "" }],
            };
        });
        setValidationIssues((prev) => prev.filter((i) => i.blockId !== blockId));
        if (activeBlockId === blockId) setActiveBlockId(null);
    };

    const insertBlockAfter = (afterBlockId: string | "TOP" | null, newBlock: EditorialBlock) => {
        updateDraft((prev) => {
            if (afterBlockId === "TOP") {
                return { ...prev, blocks: [newBlock, ...prev.blocks] };
            }
            if (!afterBlockId) {
                return { ...prev, blocks: [...prev.blocks, newBlock] };
            }
            const idx = prev.blocks.findIndex((b) => b.id === afterBlockId);
            if (idx < 0) return { ...prev, blocks: [...prev.blocks, newBlock] };
            const copy = [...prev.blocks];
            copy.splice(idx + 1, 0, newBlock);
            return { ...prev, blocks: copy };
        });
        setActiveBlockId(newBlock.id);
        setOpenInsertAfterId(null);
    };

    const handleInsertType = (afterId: string | "TOP" | null, type: EditorialBlockType) => {
        if (type === "image") {
            setOpenInsertAfterId(null);
            setMediaPickerTarget({
                kind: "insert-after",
                afterBlockId: afterId === "TOP" ? "TOP" : afterId,
            });
            return;
        }
        const newId = `blk-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        if (type === "heading") {
            insertBlockAfter(afterId, { id: newId, type: "heading", level: 2, text: "" });
        } else if (type === "list") {
            insertBlockAfter(afterId, { id: newId, type: "list", ordered: false, items: [""] });
        } else if (type === "quote") {
            insertBlockAfter(afterId, { id: newId, type: "quote", text: "" });
        } else if (type === "callout") {
            insertBlockAfter(afterId, { id: newId, type: "callout", tone: "INFO", text: "" });
        } else if (type === "divider") {
            insertBlockAfter(afterId, { id: newId, type: "divider" });
        } else {
            insertBlockAfter(afterId, { id: newId, type: "paragraph", text: "" });
        }
    };

    const handleMediaPicked = (asset: MediaAsset) => {
        if (!mediaPickerTarget) return;
        if (mediaPickerTarget.kind === "cover") {
            updateDraft((prev) => ({ ...prev, coverAssetId: asset.id }));
            mdvToast.success("Đã cập nhật ảnh đại diện bài viết");
        } else if (mediaPickerTarget.kind === "og") {
            updateDraft((prev) => ({ ...prev, ogMode: "MANUAL", ogAssetId: asset.id }));
            mdvToast.success("Đã cập nhật ảnh chia sẻ Open Graph (1200×630)");
        } else if (mediaPickerTarget.kind === "replace-block" && mediaPickerTarget.blockId) {
            updateBlock(mediaPickerTarget.blockId, (blk) => ({
                ...blk,
                assetId: asset.id,
                src: asset.src,
                alt: asset.defaultAlt,
                caption: asset.defaultCaption,
            }));
            setValidationIssues((prev) => prev.filter((i) => i.blockId !== mediaPickerTarget.blockId));
        } else if (mediaPickerTarget.kind === "insert-after") {
            const newId = `blk-img-${Date.now()}`;
            insertBlockAfter(mediaPickerTarget.afterBlockId ?? null, {
                id: newId,
                type: "image",
                assetId: asset.id,
                src: asset.src,
                alt: asset.defaultAlt,
                caption: asset.defaultCaption,
                displaySize: "STANDARD",
            });
        }
        setMediaPickerTarget(null);
    };

    const handleRestoreRevision = (revisionId: string) => {
        const rev = draft.revisions.find((r) => r.id === revisionId);
        if (!rev) return;
        restoreArticleRevision(draft.id, revisionId);
        setIsDirty(false);
        mdvToast.success(`Đã khôi phục v${rev.version} về Bản nháp (tạo sao lưu PRE_RESTORE)`);
    };

    const handleBackToIndex = () => {
        if (isDirty) {
            setUnsavedLeaveModalOpen(true);
        } else {
            navigate("/articles");
        }
    };

    // Missing article state on invalid :id
    if (!isNewRoute && !storedArticle) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-[var(--mdv-editor-bg)] p-6">
                <div className="max-w-[440px]">
                    <EmptyState size="md">
                        <EmptyState.Header pattern="grid" patternSize="md">
                            <EmptyState.FeaturedIcon icon={AlignLeft} color="gray" theme="light" />
                        </EmptyState.Header>
                        <EmptyState.Content>
                            <EmptyState.Title>Không tìm thấy bài viết</EmptyState.Title>
                            <EmptyState.Description>
                                Bài viết bạn yêu cầu không tồn tại hoặc chưa được tạo trong phiên làm việc hiện tại.
                            </EmptyState.Description>
                        </EmptyState.Content>
                        <EmptyState.Footer>
                            <Button color="primary" size="md" onClick={() => navigate("/articles")}>
                                Quay lại Bài viết &amp; Tin tức
                            </Button>
                        </EmptyState.Footer>
                    </EmptyState>
                </div>
            </div>
        );
    }

    const statusMeta = ARTICLE_STATUS_META[draft.status];
    const coverAsset = draft.coverAssetId ? mediaById.get(draft.coverAssetId) : undefined;
    const missingAltCount = draft.blocks.filter((b) => b.type === "image" && !b.alt?.trim()).length;

    const primaryWorkflowAction: { target: ArticleLifecycleStatus; label: string } =
        isApprovalStale
            ? { target: "APPROVED", label: "Phê duyệt lại" }
            : draft.status === "DRAFT"
              ? { target: "IN_REVIEW", label: "Gửi duyệt" }
              : draft.status === "IN_REVIEW"
                ? { target: "APPROVED", label: "Duyệt bài" }
                : draft.status === "APPROVED"
                  ? { target: "PUBLISHED", label: "Xuất bản" }
                  : draft.status === "SCHEDULED"
                    ? { target: "PUBLISHED", label: "Xuất bản ngay" }
                    : draft.status === "PUBLISHED"
                      ? { target: "DRAFT", label: "Chỉnh bản nháp" }
                      : { target: "DRAFT", label: "Khôi phục nháp" };

    return (
        <div className="flex min-h-dvh flex-col bg-[var(--mdv-editor-bg)] text-primary">
            {/* Sticky 56px Editor Top Bar */}
            <header
                className={cx(
                    "sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-secondary bg-[var(--mdv-header-bg)] px-3 backdrop-blur-xs transition-opacity duration-200 md:px-5",
                    focusMode && "opacity-40 hover:opacity-100 focus-within:opacity-100 motion-reduce:opacity-100",
                )}
            >
                {/* Left cluster */}
                <div className="flex min-w-0 items-center gap-2 md:gap-3">
                    <Button
                        color="tertiary"
                        size="sm"
                        iconLeading={ArrowLeft}
                        aria-label="Quay lại Bài viết"
                        onClick={handleBackToIndex}
                    >
                        <span className="max-sm:hidden">Bài viết</span>
                    </Button>

                    <span className="hidden h-5 w-px bg-[var(--mdv-border-subtle)] sm:block" aria-hidden="true" />

                    <div className="hidden sm:inline-flex">
                        <StatusBadge
                            status={draft.status}
                            labelOverride={statusMeta.label}
                            toneOverride={statusMeta.tone}
                        />
                    </div>

                    <div
                        aria-live="polite"
                        className="hidden items-center gap-2 text-[13px] leading-[18px] text-tertiary md:flex"
                    >
                        {isDirty ? (
                            <span className="inline-flex items-center gap-1.5 font-medium text-warning-primary">
                                <span aria-hidden="true" className="size-1.5 rounded-full bg-warning-500" />
                                Có thay đổi chưa lưu
                            </span>
                        ) : (
                            <span className="tabular">Đã lưu lúc {lastSavedAt}</span>
                        )}
                        <span className="text-quaternary">·</span>
                        <span className="tabular text-tertiary">
                            {wordStats.words} từ · ~{wordStats.readMinutes} phút đọc
                        </span>
                    </div>
                </div>

                {/* Right cluster */}
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    <ButtonUtility
                        size="sm"
                        color="tertiary"
                        data-testid="editor-theme-toggle"
                        icon={darkMode ? Sun : Moon01}
                        tooltip={darkMode ? "Giao diện sáng (bản mẫu)" : "Giao diện tối (bản mẫu)"}
                        aria-label={darkMode ? "Chuyển sang giao diện sáng (bản mẫu)" : "Chuyển sang giao diện tối (bản mẫu)"}
                        aria-pressed={darkMode}
                        onClick={toggleDarkMode}
                    />

                    <Button
                        color={focusMode ? "secondary" : "tertiary"}
                        size="sm"
                        iconLeading={focusMode ? Minimize01 : Maximize01}
                        aria-pressed={focusMode}
                        onClick={handleToggleFocusMode}
                        className="hidden sm:inline-flex"
                    >
                        {focusMode ? "Thoát tập trung" : "Tập trung"}
                    </Button>

                    <Button
                        color="secondary"
                        size="sm"
                        iconLeading={Eye}
                        aria-label="Xem trước (Ctrl+Shift+P)"
                        onClick={() => setPreviewOpen(true)}
                        className="hidden sm:inline-flex"
                    >
                        Xem trước
                    </Button>

                    {/* Canonical Editorial Workflow Split Action */}
                    <div className="inline-flex items-center">
                        <Button
                            color="primary"
                            size="sm"
                            aria-label={primaryWorkflowAction.label}
                            onClick={() => handleWorkflowTransition(primaryWorkflowAction.target)}
                            className="rounded-r-none"
                        >
                            {primaryWorkflowAction.label}
                        </Button>
                        <Dropdown.Root>
                            <Button
                                color="primary"
                                size="sm"
                                iconLeading={ChevronDown}
                                aria-label="Thêm tùy chọn quy trình biên tập"
                                className="-ml-px rounded-l-none border-l border-white/25 px-2"
                            />
                            <Dropdown.Popover className="w-64">
                                <Dropdown.Menu
                                    onAction={(key) => {
                                        if (key === "save-draft") {
                                            handleSaveDraft();
                                        } else if (key === "send-review") {
                                            handleWorkflowTransition("IN_REVIEW");
                                        } else if (key === "approve") {
                                            handleWorkflowTransition("APPROVED");
                                        } else if (key === "schedule") {
                                            setScheduleInput(toLocalDateTimeInputValue(draft.scheduledAt));
                                            setScheduleModalOpen(true);
                                        } else if (key === "publish") {
                                            handleWorkflowTransition("PUBLISHED");
                                        } else if (key === "return-draft") {
                                            handleWorkflowTransition("DRAFT");
                                        } else if (key === "archive") {
                                            handleWorkflowTransition("ARCHIVED");
                                        } else if (key === "preview") {
                                            setPreviewOpen(true);
                                        } else if (key === "focus") {
                                            handleToggleFocusMode();
                                        }
                                    }}
                                >
                                    <Dropdown.Item id="save-draft" icon={Save01} addon="Ctrl+S">
                                        Lưu nháp
                                    </Dropdown.Item>
                                    {allowedTransitions.includes("IN_REVIEW") ? (
                                        <Dropdown.Item id="send-review" icon={Send01}>
                                            Gửi duyệt biên tập
                                        </Dropdown.Item>
                                    ) : null}
                                    {allowedTransitions.includes("APPROVED") ? (
                                        <Dropdown.Item id="approve" icon={draft.status === "SCHEDULED" && !isApprovalStale ? XClose : CheckCircle}>
                                            {draft.status === "SCHEDULED" && !isApprovalStale
                                                ? "Hủy lịch → Đã duyệt"
                                                : isApprovalStale
                                                  ? "Phê duyệt lại (APPROVED)"
                                                  : "Phê duyệt (APPROVED)"}
                                        </Dropdown.Item>
                                    ) : null}
                                    {allowedTransitions.includes("SCHEDULED") ? (
                                        <Dropdown.Item id="schedule" icon={Calendar}>
                                            Hẹn giờ xuất bản (GMT+7)
                                        </Dropdown.Item>
                                    ) : null}
                                    {allowedTransitions.includes("PUBLISHED") ? (
                                        <Dropdown.Item id="publish" icon={CheckCircle}>
                                            Xuất bản ngay
                                        </Dropdown.Item>
                                    ) : null}
                                    {allowedTransitions.includes("DRAFT") ? (
                                        <Dropdown.Item id="return-draft" icon={Edit03}>
                                            {draft.status === "PUBLISHED" ? "Mở bản nháp mới" : "Trả về Bản nháp"}
                                        </Dropdown.Item>
                                    ) : null}
                                    {allowedTransitions.includes("ARCHIVED") ? (
                                        <Dropdown.Item id="archive" icon={Archive}>
                                            Lưu trữ bài viết
                                        </Dropdown.Item>
                                    ) : null}
                                    <Dropdown.Separator className="sm:hidden" />
                                    <Dropdown.Item id="preview" icon={Eye} className="sm:hidden">
                                        Xem trước bài viết
                                    </Dropdown.Item>
                                    <Dropdown.Item id="focus" icon={Maximize01} className="sm:hidden">
                                        {focusMode ? "Thoát chế độ tập trung" : "Chế độ tập trung"}
                                    </Dropdown.Item>
                                </Dropdown.Menu>
                            </Dropdown.Popover>
                        </Dropdown.Root>
                    </div>

                    <ButtonUtility
                        size="sm"
                        color="secondary"
                        icon={LayoutRight}
                        tooltip="Bảng thiết lập (Ctrl+.)"
                        aria-pressed={inspectorOpen && !focusMode}
                        onClick={() => {
                            setFocusMode(false);
                            setInspectorOpen((prev) => !prev);
                        }}
                    />
                </div>
            </header>

            {/* Main Workspace: Writing Canvas + 360px Right Inspector */}
            <div className="flex flex-1 items-start">
                <main className="min-w-0 flex-1">
                    <h1 className="sr-only">
                        Trình soạn thảo bài viết: {draft.title || "Bài viết mới"}
                    </h1>
                    <div className="mx-auto w-full max-w-[720px] px-5 pt-5 pb-28 md:px-6 md:pt-7 md:pb-36">
                        {isApprovalStale ? (
                            <div className="mb-5" data-testid="stale-approval-banner">
                                <InlineAlert
                                    variant="warning"
                                    title="Nội dung đã thay đổi sau khi phê duyệt"
                                    description="Dấu phê duyệt trước đó không còn hiệu lực cho bản chỉnh sửa hiện tại. Bạn cần lưu nháp hoặc phê duyệt lại phiên bản mới trước khi lên lịch hoặc xuất bản."
                                />
                            </div>
                        ) : null}

                        {/* Inline Validation Error Summary (E5 alt text gate) */}
                        {validationIssues.length > 0 ? (
                            <div className="mb-5">
                                <InlineAlert
                                    variant="error"
                                    title="Chưa thể chuyển bước quy trình bài viết"
                                    onDismiss={() => setValidationIssues([])}
                                    description={
                                        <ul className="mt-1 flex list-disc flex-col gap-1 pl-4">
                                            {validationIssues.map((issue) => (
                                                <li key={issue.id} className="text-[13px] leading-[19px]">
                                                    <span>{issue.message}</span>
                                                    {issue.blockId ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => focusAltInput(issue.blockId!)}
                                                            className="ml-2 cursor-pointer font-semibold text-error-primary underline"
                                                        >
                                                            Đi tới ô nhập Alt
                                                        </button>
                                                    ) : null}
                                                </li>
                                            ))}
                                        </ul>
                                    }
                                />
                            </div>
                        ) : null}

                        {/* Subtle metadata bar above Title */}
                        <div className="mb-3 flex flex-wrap items-center gap-2 text-[13px] text-tertiary">
                            <div className="sm:hidden">
                                <StatusBadge
                                    status={draft.status}
                                    labelOverride={statusMeta.label}
                                    toneOverride={statusMeta.tone}
                                />
                            </div>
                            <Badge type="pill-color" size="sm" color={draft.categoryId === "LABOR_NEWS" ? "brand" : "gray"}>
                                {draft.categoryLabel}
                            </Badge>
                            {draft.approvedBy ? (
                                <span className="text-[12px] text-secondary">
                                    · Duyệt bởi {draft.approvedBy}
                                    {isApprovalStale ? " (chưa duyệt bản sửa)" : ""}
                                </span>
                            ) : null}
                            {draft.hasUnpublishedChanges && hasLivePublishedSnapshot(draft) && draft.publishedSnapshot ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--mdv-surface-selected)] px-2 py-0.5 text-[11.5px] font-medium text-brand-secondary ring-1 ring-[var(--mdv-border-brand-subtle)] ring-inset">
                                    Bản xuất bản v{draft.publishedSnapshot.version} vẫn live
                                </span>
                            ) : null}
                            {draft.scheduledAt && draft.status === "SCHEDULED" ? (
                                <span className="tabular text-[12px] text-tertiary">
                                    · Hẹn xuất bản: {formatScheduledDisplay(draft.scheduledAt)}
                                </span>
                            ) : null}
                            {missingAltCount > 0 ? (
                                <span className="text-[12px] font-medium text-error-primary">
                                    · {missingAltCount} ảnh thiếu mô tả alt
                                </span>
                            ) : null}
                        </div>

                        {/* Optional Cover Image Slot */}
                        {coverAsset ? (
                            <figure
                                className={cx(
                                    "group relative mb-5 overflow-hidden rounded-xl border border-secondary",
                                    isBrandAsset(coverAsset) ? "mdv-brand-plate" : "bg-[var(--mdv-surface-subtle)]",
                                )}
                            >
                                <img
                                    src={coverAsset.src}
                                    alt={coverAsset.defaultAlt}
                                    className={cx(
                                        "max-h-[210px] w-full",
                                        isBrandAsset(coverAsset) ? "mdv-brand-plate object-contain p-4" : "object-cover",
                                    )}
                                />
                                <div className="absolute top-3 right-3 flex items-center gap-2 opacity-90 transition group-hover:opacity-100">
                                    <Button
                                        color="secondary"
                                        size="xs"
                                        onClick={() => setMediaPickerTarget({ kind: "cover" })}
                                    >
                                        Đổi ảnh bìa
                                    </Button>
                                </div>
                            </figure>
                        ) : null}

                        {/* Editable Article Title (.font-editorial 32/40px weight 600) */}
                        <AutoResizeTextarea
                            aria-label="Tiêu đề bài viết"
                            placeholder="Nhập tiêu đề bài viết..."
                            value={draft.title}
                            onChange={(e) => {
                                const nextTitle = e.target.value;
                                updateDraft((prev) => ({
                                    ...prev,
                                    title: nextTitle,
                                    slug:
                                        !prev.isSlugLocked && prev.status === "DRAFT"
                                            ? slugifyVietnamese(nextTitle) || prev.slug
                                            : prev.slug,
                                }));
                            }}
                            className="font-editorial text-[30px] leading-[1.24] font-semibold tracking-[-0.015em] text-primary placeholder:text-placeholder md:text-[36px]"
                        />

                        {/* Editable Sapo (.font-editorial 18/19px) */}
                        <div className="mt-3 border-l-2 border-brand pl-4">
                            <AutoResizeTextarea
                                aria-label="Đoạn mở đầu (Sapo)"
                                placeholder="Viết đoạn mở đầu ngắn gọn (Sapo 1–2 câu)..."
                                value={draft.sapo}
                                onChange={(e) => {
                                    const nextSapo = e.target.value;
                                    updateDraft((prev) => ({ ...prev, sapo: nextSapo }));
                                }}
                                className="font-editorial text-[17px] leading-[1.55] font-normal text-secondary placeholder:text-placeholder md:text-[18px]"
                            />
                        </div>

                        <hr className="my-5 border-secondary" />

                        {/* Inline Insert Trigger at top */}
                        <div
                            data-testid="editorial-body-start"
                            className="mb-3 flex items-center justify-between gap-4 text-[12px] text-tertiary"
                        >
                            <span>
                                Nội dung bài viết
                                <span className="hidden md:inline"> (Source Serif 4 · Khung 720px)</span>
                            </span>
                            <span className="hidden md:inline">
                                Nhấn Alt+F10 trên khối đang chọn để mở thanh công cụ
                            </span>
                        </div>

                        {/* Structured Block Editor */}
                        <div className="flex flex-col gap-5">
                            {draft.blocks.map((block, index) => {
                                const isActive = activeBlockId === block.id;
                                const isMissingAlt = block.type === "image" && (!block.alt || !block.alt.trim());

                                return (
                                    <div
                                        key={block.id}
                                        onFocusCapture={() => setActiveBlockId(block.id)}
                                        className={cx(
                                            "group relative rounded-xl transition",
                                            isActive && "ring-1 ring-[var(--mdv-border-brand-subtle)] ring-offset-4 ring-offset-[var(--mdv-editor-bg)]",
                                        )}
                                    >
                                        {/* Contextual Floating Block Toolbar */}
                                        {isActive ? (
                                            <div
                                                ref={toolbarRef}
                                                role="toolbar"
                                                aria-label={`Thanh công cụ khối ${index + 1}`}
                                                className="mb-2 flex flex-wrap items-center gap-1 rounded-lg bg-[var(--mdv-surface-elevated)] p-1 shadow-lg ring-1 ring-secondary"
                                            >
                                                {block.type !== "image" && block.type !== "divider" ? (
                                                    <>
                                                        <Button
                                                            color={block.type === "paragraph" ? "secondary" : "tertiary"}
                                                            size="xs"
                                                            iconLeading={AlignLeft}
                                                            onClick={() => convertBlockType(block.id, "paragraph")}
                                                        >
                                                            Đoạn văn
                                                        </Button>
                                                        <Button
                                                            color={block.type === "heading" ? "secondary" : "tertiary"}
                                                            size="xs"
                                                            iconLeading={Heading02}
                                                            onClick={() => convertBlockType(block.id, "heading")}
                                                        >
                                                            H2
                                                        </Button>
                                                        <Button
                                                            color={block.type === "quote" ? "secondary" : "tertiary"}
                                                            size="xs"
                                                            iconLeading={MessageSquare01}
                                                            onClick={() => convertBlockType(block.id, "quote")}
                                                        >
                                                            Trích dẫn
                                                        </Button>
                                                        <Button
                                                            color={block.type === "list" ? "secondary" : "tertiary"}
                                                            size="xs"
                                                            iconLeading={List}
                                                            onClick={() => convertBlockType(block.id, "list")}
                                                        >
                                                            Danh sách
                                                        </Button>
                                                        <Button
                                                            color={block.type === "callout" ? "secondary" : "tertiary"}
                                                            size="xs"
                                                            iconLeading={InfoCircle}
                                                            onClick={() => convertBlockType(block.id, "callout")}
                                                        >
                                                            Ghi chú
                                                        </Button>
                                                    </>
                                                ) : block.type === "image" ? (
                                                    <>
                                                        <Button
                                                            color="tertiary"
                                                            size="xs"
                                                            iconLeading={Image03}
                                                            onClick={() =>
                                                                setMediaPickerTarget({
                                                                    kind: "replace-block",
                                                                    blockId: block.id,
                                                                })
                                                            }
                                                        >
                                                            Thay ảnh
                                                        </Button>
                                                        <ButtonGroup
                                                            size="sm"
                                                            aria-label="Kích thước hiển thị hình ảnh"
                                                            selectedKeys={new Set([block.displaySize ?? "STANDARD"])}
                                                            disallowEmptySelection
                                                            onSelectionChange={(keys) => {
                                                                const sel = Array.from(keys)[0];
                                                                if (sel === "STANDARD" || sel === "WIDE") {
                                                                    updateBlock(block.id, (b) => ({
                                                                        ...b,
                                                                        displaySize: sel,
                                                                    }));
                                                                }
                                                            }}
                                                        >
                                                            <ButtonGroupItem id="STANDARD">Chuẩn (720px)</ButtonGroupItem>
                                                            <ButtonGroupItem id="WIDE">Rộng (840px)</ButtonGroupItem>
                                                        </ButtonGroup>
                                                    </>
                                                ) : (
                                                    <span className="px-2 text-[12px] text-tertiary">
                                                        Đường kẻ phân cách
                                                    </span>
                                                )}

                                                <span className="mx-1 h-4 w-px bg-[var(--mdv-border-subtle)]" aria-hidden="true" />

                                                <ButtonUtility
                                                    size="xs"
                                                    color="tertiary"
                                                    icon={ArrowUp}
                                                    tooltip="Di chuyển lên"
                                                    isDisabled={index === 0}
                                                    onClick={() => moveBlock(block.id, -1)}
                                                />
                                                <ButtonUtility
                                                    size="xs"
                                                    color="tertiary"
                                                    icon={ArrowDown}
                                                    tooltip="Di chuyển xuống"
                                                    isDisabled={index === draft.blocks.length - 1}
                                                    onClick={() => moveBlock(block.id, 1)}
                                                />
                                                <ButtonUtility
                                                    size="xs"
                                                    color="tertiary"
                                                    icon={Trash01}
                                                    tooltip="Xóa khối"
                                                    onClick={() => deleteBlock(block.id)}
                                                />
                                            </div>
                                        ) : null}

                                        {/* Block Body Renderer */}
                                        {block.type === "heading" ? (
                                            <AutoResizeTextarea
                                                aria-label={`Tiêu đề mục khối ${index + 1}`}
                                                placeholder="Nhập tiêu đề mục (H2)..."
                                                value={block.text ?? ""}
                                                onChange={(e) =>
                                                    updateBlock(block.id, (b) => ({ ...b, text: e.target.value }))
                                                }
                                                className="font-editorial text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-primary placeholder:text-placeholder md:text-[26px] md:leading-[34px]"
                                            />
                                        ) : block.type === "quote" ? (
                                            <div className="border-l-3 border-brand py-1 pl-5">
                                                <AutoResizeTextarea
                                                    aria-label={`Trích dẫn khối ${index + 1}`}
                                                    placeholder="Nhập câu trích dẫn nổi bật..."
                                                    value={block.text ?? ""}
                                                    onChange={(e) =>
                                                        updateBlock(block.id, (b) => ({ ...b, text: e.target.value }))
                                                    }
                                                    className="font-editorial text-[18px] leading-[30px] italic text-secondary placeholder:text-placeholder"
                                                />
                                            </div>
                                        ) : block.type === "callout" ? (
                                            <div className="rounded-xl border border-[var(--mdv-border-brand-subtle)] bg-[var(--mdv-surface-selected)] px-5 py-4">
                                                <AutoResizeTextarea
                                                    aria-label={`Khối ghi chú ${index + 1}`}
                                                    placeholder="Nhập nội dung ghi chú nổi bật..."
                                                    value={block.text ?? ""}
                                                    onChange={(e) =>
                                                        updateBlock(block.id, (b) => ({ ...b, text: e.target.value }))
                                                    }
                                                    className="font-editorial text-[17px] leading-[29px] text-primary placeholder:text-placeholder md:text-[18px] md:leading-[31px]"
                                                />
                                            </div>
                                        ) : block.type === "list" ? (
                                            <div className="flex flex-col gap-2 pl-2">
                                                {(block.items ?? [""]).map((item, itemIdx) => (
                                                    <div key={itemIdx} className="flex items-start gap-2.5">
                                                        <span
                                                            aria-hidden="true"
                                                            className="mt-3 size-1.5 shrink-0 rounded-full bg-quaternary"
                                                        />
                                                        <AutoResizeTextarea
                                                            aria-label={`Mục danh sách ${itemIdx + 1}`}
                                                            placeholder="Nhập nội dung mục..."
                                                            value={item}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                updateBlock(block.id, (b) => {
                                                                    const nextItems = [...(b.items ?? [])];
                                                                    nextItems[itemIdx] = val;
                                                                    return { ...b, items: nextItems };
                                                                });
                                                            }}
                                                            onKeyDown={(e) => {
                                                                if (e.key === "Enter" && !e.shiftKey) {
                                                                    e.preventDefault();
                                                                    updateBlock(block.id, (b) => {
                                                                        const nextItems = [...(b.items ?? [])];
                                                                        nextItems.splice(itemIdx + 1, 0, "");
                                                                        return { ...b, items: nextItems };
                                                                    });
                                                                }
                                                            }}
                                                            className="font-editorial text-[17px] leading-[29px] text-primary placeholder:text-placeholder md:text-[18px] md:leading-[31px]"
                                                        />
                                                    </div>
                                                ))}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateBlock(block.id, (b) => ({
                                                            ...b,
                                                            items: [...(b.items ?? []), ""],
                                                        }))
                                                    }
                                                    className="self-start cursor-pointer pl-4 text-[13px] font-medium text-brand-secondary hover:underline"
                                                >
                                                    + Thêm dòng danh sách
                                                </button>
                                            </div>
                                        ) : block.type === "divider" ? (
                                            <button
                                                type="button"
                                                onClick={() => setActiveBlockId(block.id)}
                                                aria-label="Đường kẻ phân cách"
                                                className="w-full cursor-pointer py-4"
                                            >
                                                <hr className="border-secondary" />
                                            </button>
                                        ) : block.type === "image" ? (() => {
                                            const blockAsset = block.assetId ? mediaById.get(block.assetId) : undefined;
                                            const blockOrigin = blockAsset
                                                ? MEDIA_ORIGIN_META[blockAsset.originType]
                                                : MEDIA_ORIGIN_META.ILLUSTRATION;
                                            const blockBrandAsset = blockAsset
                                                ? isBrandAsset(blockAsset)
                                                : false;
                                            return (
                                            <figure
                                                className={cx(
                                                    "flex flex-col gap-3 rounded-xl bg-[var(--mdv-surface-subtle)] p-3 ring-1 ring-inset transition md:p-4",
                                                    isMissingAlt
                                                        ? "ring-error-500"
                                                        : "ring-secondary",
                                                    block.displaySize === "WIDE" && "lg:-mx-[60px] lg:w-[calc(100%+120px)] lg:max-w-[840px]",
                                                )}
                                            >
                                                <div
                                                    className={cx(
                                                        "relative overflow-hidden rounded-lg border border-secondary",
                                                        blockBrandAsset ? "mdv-brand-plate" : "bg-[var(--mdv-surface-bg)]",
                                                    )}
                                                >
                                                    <img
                                                        src={cmsAsset(block.src || "/media/admissions-seminar.webp")}
                                                        alt={block.alt || "Hình ảnh bài viết"}
                                                        className={cx(
                                                            "max-h-[380px] w-full",
                                                            blockBrandAsset ? "mdv-brand-plate object-contain p-4" : "object-cover",
                                                        )}
                                                    />
                                                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                                                        <Badge type="pill-color" size="sm" color={blockOrigin.badgeColor}>
                                                            {blockOrigin.label}
                                                        </Badge>
                                                        <Badge type="pill-color" size="sm" color="gray">
                                                            {block.displaySize === "WIDE" ? "Rộng (840px)" : "Tiêu chuẩn (720px)"}
                                                        </Badge>
                                                    </div>
                                                </div>

                                                {/* Editable Caption */}
                                                <input
                                                    type="text"
                                                    aria-label={`Chú thích ảnh khối ${index + 1}`}
                                                    placeholder="Nhập chú thích hiển thị bên dưới ảnh (tùy chọn)..."
                                                    value={block.caption ?? ""}
                                                    onChange={(e) =>
                                                        updateBlock(block.id, (b) => ({
                                                            ...b,
                                                            caption: e.target.value,
                                                        }))
                                                    }
                                                    className="w-full rounded-md bg-transparent px-2 py-1 text-center text-[13px] leading-[20px] text-secondary placeholder:text-placeholder focus:bg-[var(--mdv-input-bg)] focus:ring-1 focus:ring-brand focus:outline-hidden"
                                                />

                                                {/* Required Alt Text Field (E5) */}
                                                <div className="flex flex-col gap-1 rounded-lg bg-[var(--mdv-surface-bg)] p-3 ring-1 ring-secondary ring-inset">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <label
                                                            htmlFor={`alt-input-${block.id}`}
                                                            className="text-[12px] leading-[18px] font-medium text-secondary"
                                                        >
                                                            Văn bản thay thế (Alt text — bắt buộc)
                                                        </label>
                                                        <span className="text-[11px] text-tertiary">
                                                            {(block.alt ?? "").length}/240
                                                        </span>
                                                    </div>
                                                    <input
                                                        id={`alt-input-${block.id}`}
                                                        ref={(el) => {
                                                            altInputRefs.current[block.id] = el;
                                                        }}
                                                        type="text"
                                                        maxLength={240}
                                                        placeholder="Mô tả nội dung hình ảnh cho trình đọc màn hình..."
                                                        value={block.alt ?? ""}
                                                        onChange={(e) => {
                                                            const nextAlt = e.target.value;
                                                            updateBlock(block.id, (b) => ({ ...b, alt: nextAlt }));
                                                            if (nextAlt.trim()) {
                                                                setValidationIssues((prev) =>
                                                                    prev.filter((i) => i.blockId !== block.id),
                                                                );
                                                            }
                                                        }}
                                                        className={cx(
                                                            "h-9 w-full rounded-lg bg-[var(--mdv-input-bg)] px-3 text-[13px] text-primary ring-1 ring-inset focus:outline-hidden",
                                                            isMissingAlt
                                                                ? "ring-error-500 focus:ring-2 focus:ring-error-600"
                                                                : "ring-primary focus:ring-2 focus:ring-brand",
                                                        )}
                                                    />
                                                    {isMissingAlt ? (
                                                        <p role="alert" className="text-[12px] leading-[18px] font-medium text-error-primary">
                                                            Bắt buộc nhập văn bản thay thế (alt) trước khi xuất bản
                                                        </p>
                                                    ) : null}
                                                </div>
                                            </figure>
                                            );
                                        })() : (
                                            <AutoResizeTextarea
                                                aria-label={`Đoạn văn khối ${index + 1}`}
                                                placeholder="Viết nội dung đoạn văn bản tại đây..."
                                                value={block.text ?? ""}
                                                onChange={(e) =>
                                                    updateBlock(block.id, (b) => ({ ...b, text: e.target.value }))
                                                }
                                                className="font-editorial text-[17px] leading-[29px] font-normal text-primary placeholder:text-placeholder md:text-[18px] md:leading-[31px]"
                                            />
                                        )}

                                        {/* [+] Inline Insert Trigger after each block */}
                                        <div className="mt-2 flex flex-col items-start">
                                            <button
                                                type="button"
                                                aria-label={`Chèn khối mới sau khối ${index + 1}`}
                                                onClick={() =>
                                                    setOpenInsertAfterId((prev) =>
                                                        prev === block.id ? null : block.id,
                                                    )
                                                }
                                                className={cx(
                                                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-secondary bg-[var(--mdv-surface-subtle)] px-2.5 py-1 text-[12px] font-medium text-tertiary shadow-2xs transition hover:border-brand hover:bg-[var(--mdv-surface-bg)] hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-brand",
                                                    openInsertAfterId === block.id &&
                                                        "border-[var(--mdv-border-brand-subtle)] bg-[var(--mdv-surface-selected)] text-brand-secondary",
                                                )}
                                            >
                                                <Plus className="size-3.5" aria-hidden="true" />
                                                <span>Chèn khối</span>
                                            </button>

                                            {openInsertAfterId === block.id ? (
                                                <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-xl bg-[var(--mdv-surface-elevated)] p-2 shadow-lg ring-1 ring-secondary">
                                                    <Button
                                                        color="tertiary"
                                                        size="xs"
                                                        iconLeading={AlignLeft}
                                                        onClick={() => handleInsertType(block.id, "paragraph")}
                                                    >
                                                        Đoạn văn
                                                    </Button>
                                                    <Button
                                                        color="tertiary"
                                                        size="xs"
                                                        iconLeading={Heading02}
                                                        onClick={() => handleInsertType(block.id, "heading")}
                                                    >
                                                        Tiêu đề H2
                                                    </Button>
                                                    <Button
                                                        color="tertiary"
                                                        size="xs"
                                                        iconLeading={MessageSquare01}
                                                        onClick={() => handleInsertType(block.id, "quote")}
                                                    >
                                                        Trích dẫn
                                                    </Button>
                                                    <Button
                                                        color="tertiary"
                                                        size="xs"
                                                        iconLeading={List}
                                                        onClick={() => handleInsertType(block.id, "list")}
                                                    >
                                                        Danh sách
                                                    </Button>
                                                    <Button
                                                        color="tertiary"
                                                        size="xs"
                                                        iconLeading={InfoCircle}
                                                        onClick={() => handleInsertType(block.id, "callout")}
                                                    >
                                                        Ghi chú
                                                    </Button>
                                                    <Button
                                                        color="secondary"
                                                        size="xs"
                                                        iconLeading={Image03}
                                                        onClick={() => handleInsertType(block.id, "image")}
                                                    >
                                                        Hình ảnh
                                                    </Button>
                                                    <Button
                                                        color="tertiary"
                                                        size="xs"
                                                        iconLeading={Minus}
                                                        onClick={() => handleInsertType(block.id, "divider")}
                                                    >
                                                        Đường kẻ
                                                    </Button>
                                                </div>
                                            ) : null}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </main>

                {/* Desktop >=1280px Fixed 360px Right Inspector */}
                {isDesktopXl && inspectorOpen && !focusMode ? (
                    <aside
                        aria-label="Bảng thiết lập bài viết"
                        className="sticky top-14 hidden h-[calc(100dvh-56px)] w-[360px] shrink-0 border-l border-secondary bg-[var(--mdv-surface-bg)] xl:block"
                    >
                        <EditorInspector
                            article={draft}
                            activeTab={inspectorTab}
                            onTabChange={setInspectorTab}
                            onChange={updateDraft}
                            onOpenCoverPicker={() => setMediaPickerTarget({ kind: "cover" })}
                            onOpenOgPicker={() => setMediaPickerTarget({ kind: "og" })}
                            onRestoreRevision={handleRestoreRevision}
                            mediaById={mediaById}
                        />
                    </aside>
                ) : null}
            </div>

            {/* <1280px Drawer Inspector */}
            {!isDesktopXl ? (
                <MdvDrawer
                    isOpen={inspectorOpen && !focusMode}
                    onOpenChange={setInspectorOpen}
                    width={360}
                    title="Thiết lập bài viết"
                    noBodyPadding
                >
                    <EditorInspector
                        article={draft}
                        activeTab={inspectorTab}
                        onTabChange={setInspectorTab}
                        onChange={updateDraft}
                        onOpenCoverPicker={() => setMediaPickerTarget({ kind: "cover" })}
                        onOpenOgPicker={() => setMediaPickerTarget({ kind: "og" })}
                        onRestoreRevision={handleRestoreRevision}
                        mediaById={mediaById}
                    />
                </MdvDrawer>
            ) : null}

            {/* 960px Media Picker Modal */}
            <MediaPickerModal
                isOpen={mediaPickerTarget !== null}
                onOpenChange={(open) => {
                    if (!open) setMediaPickerTarget(null);
                }}
                title={
                    mediaPickerTarget?.kind === "cover"
                        ? "Chọn ảnh đại diện bài viết"
                        : mediaPickerTarget?.kind === "og"
                          ? "Chọn ảnh chia sẻ Open Graph (1200×630)"
                          : "Chèn hình ảnh vào bài viết"
                }
                confirmLabel={
                    mediaPickerTarget?.kind === "cover"
                        ? "Đặt làm ảnh bìa"
                        : mediaPickerTarget?.kind === "og"
                          ? "Đặt làm ảnh OG"
                          : "Chèn ảnh"
                }
                initialAssetId={
                    mediaPickerTarget?.kind === "cover"
                        ? draft.coverAssetId
                        : mediaPickerTarget?.kind === "og"
                          ? draft.ogAssetId
                          : null
                }
                onSelect={handleMediaPicked}
            />

            {/* Public Preview Full-Screen Modal (E9) */}
            <PublicPreviewModal
                isOpen={previewOpen}
                onOpenChange={setPreviewOpen}
                article={draft}
                mediaById={mediaById}
            />

            {/* Schedule GMT+7 Modal (E8) */}
            <MdvModal
                isOpen={scheduleModalOpen}
                onOpenChange={setScheduleModalOpen}
                size="sm"
                title="Hẹn giờ xuất bản bài viết"
                subtitle="Múi giờ áp dụng: Asia/Ho_Chi_Minh (GMT+7)"
                icon={Calendar}
                iconColor="brand"
                footer={
                    <>
                        <Button color="secondary" size="md" onClick={() => setScheduleModalOpen(false)}>
                            Hủy
                        </Button>
                        <Button
                            color="primary"
                            size="md"
                            onClick={() => {
                                const iso = fromLocalDateTimeInputValue(scheduleInput);
                                const ok = handleWorkflowTransition("SCHEDULED", iso);
                                if (ok) setScheduleModalOpen(false);
                            }}
                        >
                            Xác nhận hẹn giờ
                        </Button>
                    </>
                }
            >
                <div className="flex flex-col gap-3">
                    <label
                        htmlFor="modal-schedule-datetime"
                        className="text-[13px] font-medium text-secondary"
                    >
                        Thời điểm xuất bản dự kiến (GMT+7)
                    </label>
                    <input
                        id="modal-schedule-datetime"
                        type="datetime-local"
                        value={scheduleInput}
                        onChange={(e) => setScheduleInput(e.target.value)}
                        className="tabular h-10 w-full rounded-lg bg-[var(--mdv-input-bg)] px-3 text-[14px] text-primary shadow-xs ring-1 ring-primary ring-inset focus:ring-2 focus:ring-brand focus:outline-hidden"
                    />
                    <p className="text-[13px] leading-[19px] text-tertiary">
                        Hệ thống sẽ kiểm tra dấu phê duyệt hợp lệ và văn bản thay thế (alt) trên tất cả ảnh trước khi đặt lịch.
                    </p>
                    {clock.mode === "SYNTHETIC_FIXTURE" ? (
                        <p className="text-[12px] leading-[18px] text-tertiary">
                            Đồng hồ dữ liệu giả lập: {clock.displayTimestamp()} (GMT+7) · Bản mẫu không chạy bộ lập lịch nền tự động (Production sử dụng đồng hồ máy chủ backend).
                        </p>
                    ) : null}
                </div>
            </MdvModal>

            {/* Unsaved Changes Guard Modal (R5) */}
            <MdvModal
                isOpen={unsavedLeaveModalOpen}
                onOpenChange={setUnsavedLeaveModalOpen}
                size="sm"
                role="alertdialog"
                title="Bạn có thay đổi chưa lưu"
                subtitle="Lưu bản nháp trước khi quay lại danh sách bài viết?"
                footer={
                    <>
                        <Button color="secondary" size="md" onClick={() => setUnsavedLeaveModalOpen(false)}>
                            Tiếp tục chỉnh sửa
                        </Button>
                        <Button
                            color="tertiary-destructive"
                            size="md"
                            onClick={() => {
                                setUnsavedLeaveModalOpen(false);
                                navigate("/articles");
                            }}
                        >
                            Bỏ thay đổi
                        </Button>
                        <Button
                            color="primary"
                            size="md"
                            onClick={() => {
                                saveArticle(draft, "Lưu bản nháp trước khi rời trình soạn thảo");
                                setUnsavedLeaveModalOpen(false);
                                navigate("/articles");
                            }}
                        >
                            Lưu nháp &amp; rời đi
                        </Button>
                    </>
                }
            >
                <p className="text-[14px] leading-[20px] text-tertiary">
                    Các chỉnh sửa hiện tại trong phiên làm việc sẽ bị mất nếu bạn rời trang mà không lưu nháp.
                </p>
            </MdvModal>
        </div>
    );
}
