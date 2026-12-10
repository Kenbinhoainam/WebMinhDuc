import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowDown, ArrowUp, FileCheck02, ShieldTick } from "@untitledui/icons";
import { useNavigate } from "react-router";
import { Tabs } from "@/components/application/tabs/tabs";
import { BadgeWithIcon } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { TextArea } from "@/components/base/textarea/textarea";
import {
    DuplicateHoldBadge,
    FormBadge,
    InlineAlert,
    MdvDrawer,
    MdvModal,
    RelatedWarningBadge,
    StatusBadge,
    Timeline,
    mdvToast,
} from "@/components/mdv";
import { maskPhone, type AdminUser, type LeadHistoryEntry, type LeadRecord } from "@/data/fixture";
import {
    AVAILABILITY_LABELS,
    MASKED_ONLY_DEMO_MESSAGE,
    PROVENANCE_LABELS,
    ROLE_SHORT_LABELS,
    hasPiiPermission,
} from "@/data/piiPolicy";
import { classifyLeadPii } from "@/data/syntheticPiiVault";
import {
    CLOSE_REASON_LABELS,
    DEPARTMENT_LABELS,
    FORM_META,
    getAllowedTransitions,
    getStatusMeta,
    type CloseReason,
} from "@/data/lifecycles";
import { formatAgingHours } from "@/data/selectors";
import { useCmsStore } from "@/data/store";

function formatFileSize(bytes: number): string {
    if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1_000))} KB`;
}

function mapHistoryTone(kind: LeadHistoryEntry["kind"]): "brand" | "warning" | "error" | "gray" {
    if (kind === "ERASED") return "error";
    if (kind === "DUPLICATE_FLAGGED") return "warning";
    if (kind === "STATUS_CHANGED" || kind === "ASSIGNED" || kind === "MERGED") return "brand";
    return "gray";
}

export interface LeadDetailDrawerProps {
    lead: LeadRecord | null;
    isOpen: boolean;
    admins: AdminUser[];
    hasPrev: boolean;
    hasNext: boolean;
    onClose: () => void;
    onPrev: () => void;
    onNext: () => void;
    onSelectLeadRef: (referenceCode: string) => void;
}

export function LeadDetailDrawer({
    lead,
    isOpen,
    admins,
    hasPrev,
    hasNext,
    onClose,
    onPrev,
    onNext,
    onSelectLeadRef,
}: LeadDetailDrawerProps) {
    const navigate = useNavigate();
    const {
        updateLead,
        eraseLead,
        conflictModalOpen,
        simulatedRole,
        authSession,
        revealLeadPii,
        copyLeadPii,
    } = useCmsStore();

    const [nextStatus, setNextStatus] = useState<string>("");
    const [assigneeId, setAssigneeId] = useState<string>("UNASSIGNED");
    const [closeReason, setCloseReason] = useState<CloseReason | "">("");
    const [note, setNote] = useState<string>("");
    const [formError, setFormError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<"info" | "attachments" | "history">("info");

    const [erasureOpen, setErasureOpen] = useState(false);
    const [confirmCode, setConfirmCode] = useState("");
    const [eraseReason, setEraseReason] = useState("Yêu cầu chủ thể dữ liệu (Nghị định 13/2023)");

    // In-memory-only PII reveal state — NEVER persisted to state/localStorage
    const [revealedPhone, setRevealedPhone] = useState<{ local: string; intl: string } | null>(null);
    const [revealedEmail, setRevealedEmail] = useState<string | null>(null);
    const [piiFeedback, setPiiFeedback] = useState<{ tone: "info" | "warning" | "error"; message: string } | null>(null);

    useEffect(() => {
        if (!lead) return;
        setNextStatus(lead.status);
        setAssigneeId(lead.assigneeId ?? "UNASSIGNED");
        setCloseReason(lead.closeReason ?? "");
        setNote("");
        setFormError(null);
    }, [lead]);

    useEffect(() => {
        setRevealedPhone(null);
        setRevealedEmail(null);
        setPiiFeedback(null);
    }, [lead?.id, isOpen, simulatedRole, authSession.authenticated]);

    useEffect(() => {
        if (!revealedPhone && !revealedEmail) return undefined;
        const timer = window.setTimeout(() => {
            setRevealedPhone(null);
            setRevealedEmail(null);
            setPiiFeedback({
                tone: "info",
                message: "Đã tự động che lại dữ liệu nhạy cảm sau 30 giây.",
            });
        }, 30_000);
        return () => window.clearTimeout(timer);
    }, [revealedPhone, revealedEmail]);

    useEffect(() => {
        if (!isOpen) {
            setErasureOpen(false);
            setConfirmCode("");
            setRevealedPhone(null);
            setRevealedEmail(null);
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen || erasureOpen || conflictModalOpen) return undefined;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            const target = e.target;
            if (target instanceof HTMLElement) {
                const tag = target.tagName;
                if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) return;
                if (target.closest('[role="listbox"]')) return;
            }
            if ((e.key === "ArrowUp" || e.key.toLowerCase() === "k") && hasPrev) {
                e.preventDefault();
                onPrev();
            } else if ((e.key === "ArrowDown" || e.key.toLowerCase() === "j") && hasNext) {
                e.preventDefault();
                onNext();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, erasureOpen, conflictModalOpen, hasPrev, hasNext, onPrev, onNext]);

    const allowedTransitions = useMemo(
        () => (lead ? getAllowedTransitions(lead.formCode, lead.status) : []),
        [lead],
    );

    const statusOptions = useMemo(() => {
        if (!lead) return [];
        const currentMeta = getStatusMeta(lead.formCode, lead.status);
        return [
            { id: lead.status, label: `Giữ nguyên: ${currentMeta.label}` },
            ...allowedTransitions.map((rule) => {
                const targetMeta = getStatusMeta(lead.formCode, rule.to);
                const suffix = rule.labelHint ? ` (${rule.labelHint})` : "";
                return { id: rule.to, label: `${targetMeta.label}${suffix}` };
            }),
        ];
    }, [lead, allowedTransitions]);

    const selectedRule = useMemo(() => {
        if (!lead || nextStatus === lead.status) return undefined;
        return allowedTransitions.find((r) => r.to === nextStatus);
    }, [lead, nextStatus, allowedTransitions]);

    const closeReasonOptions = useMemo(() => {
        const list = selectedRule?.allowedCloseReasons ?? [];
        return list.map((reason) => ({
            id: reason,
            label: CLOSE_REASON_LABELS[reason],
        }));
    }, [selectedRule]);

    const assigneeOptions = useMemo(
        () => [
            { id: "UNASSIGNED", label: "Chưa phân công" },
            ...admins.map((a) => ({ id: a.id, label: a.name })),
        ],
        [admins],
    );

    if (!lead) return null;

    const isReadOnly = lead.status === "MERGED" || Boolean(lead.erasedAt);
    const requiresCloseReason = Boolean(selectedRule?.requiresCloseReason || closeReasonOptions.length > 0);
    const requiresNote = Boolean(selectedRule?.requiresNote);
    const ownerName = admins.find((a) => a.id === lead.assigneeId)?.name ?? "Chưa phân công";

    const handleSaveUpdate = () => {
        setFormError(null);
        if (requiresCloseReason && !closeReason) {
            const msg = "Vui lòng chọn lý do đóng hồ sơ trước khi lưu.";
            setFormError(msg);
            mdvToast.error("Thiếu thông tin bắt buộc", msg);
            return;
        }
        if (requiresNote && !note.trim()) {
            const msg = "Trạng thái này yêu cầu nhập ghi chú xử lý.";
            setFormError(msg);
            mdvToast.error("Thiếu ghi chú xử lý", msg);
            return;
        }

        const result = updateLead({
            leadId: lead.id,
            expectedVersion: lead.version,
            nextStatus,
            assigneeId: assigneeId === "UNASSIGNED" ? null : assigneeId,
            closeReason: closeReason ? (closeReason as CloseReason) : null,
            note,
        });

        if (!result.ok) {
            setFormError(result.message);
            if (result.code !== "CONFLICT_412") {
                mdvToast.error("Không thể lưu cập nhật", result.message);
            }
            return;
        }

        mdvToast.success("Đã cập nhật hồ sơ", `${lead.referenceCode} (v${result.lead.version})`);
        setNote("");
    };

    const piiClassification = classifyLeadPii(lead);
    const canErasePii = hasPiiPermission(simulatedRole, "PII_ERASE");

    const handleRevealField = (field: "phone" | "email") => {
        const res = revealLeadPii(lead, field);
        if (!res.ok) {
            setPiiFeedback({ tone: res.reason === "PERMISSION_DENIED" ? "error" : "warning", message: res.message });
            mdvToast.error("Không thể hiển thị PII", res.message);
            return;
        }
        setPiiFeedback(null);
        if (field === "phone") {
            setRevealedPhone({ local: res.value, intl: res.displayIntl });
        } else {
            setRevealedEmail(res.value);
        }
    };

    const handleCopyField = (field: "phone" | "email") => {
        const res = copyLeadPii(lead, field);
        if (!res.ok) {
            setPiiFeedback({ tone: res.reason === "PERMISSION_DENIED" ? "error" : "warning", message: res.message });
            mdvToast.error("Không thể sao chép PII", res.message);
            return;
        }
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(res.value).catch(() => {
                // ignore clipboard permission denial in headless browsers
            });
        }
        setPiiFeedback({
            tone: "info",
            message: `Đã sao chép ${field === "phone" ? "số điện thoại" : "email"} tổng hợp (${lead.referenceCode}).`,
        });
        mdvToast.success(
            "Đã sao chép dữ liệu tổng hợp",
            field === "phone" ? `${lead.referenceCode} · ${res.value}` : `${lead.referenceCode}`,
        );
    };

    const handleConfirmErasure = () => {
        if (!canErasePii) {
            eraseLead(lead.id, "", eraseReason);
            const deniedMsg = `Vai trò ${ROLE_SHORT_LABELS[simulatedRole]} không có quyền xóa/ẩn danh hóa PII (PII_ERASE).`;
            setPiiFeedback({ tone: "error", message: deniedMsg });
            mdvToast.error("Không đủ quyền thực thi", deniedMsg);
            return;
        }
        const ok = eraseLead(lead.id, confirmCode, eraseReason);
        if (!ok) {
            mdvToast.error("Mã xác nhận chưa khớp", `Vui lòng nhập chính xác ${lead.referenceCode}.`);
            return;
        }
        setRevealedPhone(null);
        setRevealedEmail(null);
        setErasureOpen(false);
        setConfirmCode("");
        mdvToast.success("Đã ẩn danh hóa dữ liệu", `Hồ sơ ${lead.referenceCode} đã xóa PII và ghi nhận dấu vết kiểm toán.`);
    };

    return (
        <>
            <MdvDrawer
                isOpen={isOpen}
                onOpenChange={(open) => {
                    if (!open) onClose();
                }}
                width={560}
                title={lead.referenceCode}
                subtitle={`${lead.contactName} · Tiếp nhận ${lead.receivedDisplay}`}
                headerLeading={
                    <div className="flex flex-wrap items-center gap-1.5">
                        <FormBadge formCode={lead.formCode} />
                        <StatusBadge formCode={lead.formCode} status={lead.status} />
                        {lead.exportHold === "DUPLICATE_REVIEW" ? <DuplicateHoldBadge /> : null}
                        {lead.exportHold === "NONE" && lead.relatedLeadRefs.length > 0 ? (
                            <RelatedWarningBadge count={lead.relatedLeadRefs.length} />
                        ) : null}
                    </div>
                }
                headerActions={
                    <div className="flex items-center gap-1">
                        <ButtonUtility
                            size="xs"
                            color="secondary"
                            icon={ArrowUp}
                            tooltip="Hồ sơ trước (↑ hoặc k)"
                            isDisabled={!hasPrev}
                            onClick={onPrev}
                        />
                        <ButtonUtility
                            size="xs"
                            color="secondary"
                            icon={ArrowDown}
                            tooltip="Hồ sơ tiếp (↓ hoặc j)"
                            isDisabled={!hasNext}
                            onClick={onNext}
                        />
                    </div>
                }
                footer={
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Button
                            color="secondary-destructive"
                            size="sm"
                            isDisabled={Boolean(lead.erasedAt)}
                            onClick={() => {
                                if (!canErasePii) {
                                    eraseLead(lead.id, "", eraseReason);
                                    const deniedMsg = `Vai trò ${ROLE_SHORT_LABELS[simulatedRole]} không có quyền xóa/ẩn danh hóa PII (PII_ERASE).`;
                                    setPiiFeedback({ tone: "error", message: deniedMsg });
                                    mdvToast.error("Không đủ quyền thực thi", deniedMsg);
                                    return;
                                }
                                setConfirmCode("");
                                setErasureOpen(true);
                            }}
                        >
                            Ẩn danh hóa dữ liệu…
                        </Button>
                        <Button color="secondary" size="sm" onClick={onClose}>
                            Đóng
                        </Button>
                    </div>
                }
            >
                <div className="flex flex-col gap-5">
                    {lead.erasedAt ? (
                        <InlineAlert
                            variant="demo"
                            title={`Dữ liệu cá nhân đã được ẩn danh hóa lúc ${lead.erasedAt}`}
                            description="Tên, số điện thoại, email, ghi chú và tệp đính kèm đã bị xóa; giữ lại mã tham chiếu và dấu vết kiểm toán không chứa PII."
                        />
                    ) : null}

                    {lead.status === "MERGED" ? (
                        <InlineAlert
                            variant="demo"
                            title="Hồ sơ đã được gộp (chỉ đọc)"
                            description={
                                lead.mergedIntoRef ? (
                                    <>
                                        Hồ sơ này đã gộp vào{" "}
                                        <span className="font-mono-code font-medium whitespace-nowrap text-primary">
                                            {lead.mergedIntoRef}
                                        </span>{" "}
                                        và bị khóa chỉnh sửa trực tiếp{" "}
                                        <span className="whitespace-nowrap">(422 LEAD_IS_MERGED)</span>.
                                    </>
                                ) : (
                                    "Hồ sơ đã gộp không thể chỉnh sửa trực tiếp."
                                )
                            }
                            actions={
                                lead.mergedIntoRef ? (
                                    <Button color="secondary" size="sm" onClick={() => onSelectLeadRef(lead.mergedIntoRef ?? "")}>
                                        Mở hồ sơ gốc{" "}
                                        <span className="font-mono-code whitespace-nowrap">{lead.mergedIntoRef}</span>
                                    </Button>
                                ) : undefined
                            }
                        />
                    ) : null}

                    {lead.exportHold === "DUPLICATE_REVIEW" ? (
                        <InlineAlert
                            variant="warning"
                            title="Tạm giữ xuất dữ liệu (Trùng lặp F03)"
                            description={
                                <>
                                    Phát hiện trùng số điện thoại và mã tin{" "}
                                    <span className="font-mono-code whitespace-nowrap">
                                        {lead.jobCode ?? "tuyển dụng"}
                                    </span>{" "}
                                    với{" "}
                                    {lead.relatedLeadRefs.length > 0 ? (
                                        lead.relatedLeadRefs.map((ref, idx) => (
                                            <span key={ref}>
                                                {idx > 0 ? ", " : null}
                                                <span className="font-mono-code font-medium whitespace-nowrap text-primary">
                                                    {ref}
                                                </span>
                                            </span>
                                        ))
                                    ) : (
                                        "hồ sơ khác"
                                    )}
                                    . Cần đối chiếu thủ công trước khi đồng bộ/xuất.
                                </>
                            }
                            actions={
                                <Button
                                    color="secondary"
                                    size="sm"
                                    onClick={() => {
                                        onClose();
                                        navigate("/leads/duplicates");
                                    }}
                                >
                                    So sánh &amp; gộp hồ sơ
                                </Button>
                            }
                        />
                    ) : null}

                    {lead.exportHold === "NONE" && lead.relatedLeadRefs.length > 0 && lead.status !== "MERGED" ? (
                        <InlineAlert
                            variant="info"
                            title={`Có ${lead.relatedLeadRefs.length} hồ sơ liên quan khác luồng`}
                            description={
                                <>
                                    Mã liên quan:{" "}
                                    {lead.relatedLeadRefs.map((ref, idx) => (
                                        <span key={ref}>
                                            {idx > 0 ? ", " : null}
                                            <span className="font-mono-code font-medium whitespace-nowrap text-primary">
                                                {ref}
                                            </span>
                                        </span>
                                    ))}
                                    . Đây là cảnh báo tham khảo cho điều phối viên, không chặn xử lý hoặc xuất dữ liệu.
                                </>
                            }
                            actions={
                                <Button
                                    color="secondary"
                                    size="sm"
                                    onClick={() => onSelectLeadRef(lead.relatedLeadRefs[0])}
                                >
                                    Xem{" "}
                                    <span className="font-mono-code whitespace-nowrap">{lead.relatedLeadRefs[0]}</span>
                                </Button>
                            }
                        />
                    ) : null}

                    {/* Action-first update panel */}
                    <section
                        aria-label="Cập nhật xử lý hồ sơ"
                        data-mdv-field
                        className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset"
                    >
                        <div className="mb-3 flex items-center justify-between gap-2">
                            <h3 className="text-[14px] leading-[20px] font-semibold text-primary">
                                Cập nhật xử lý
                            </h3>
                            <span className="font-mono-code text-[12px] text-tertiary">
                                ETag v{lead.version}
                            </span>
                        </div>

                        {isReadOnly ? (
                            <p className="text-[13px] leading-[20px] text-secondary">
                                Hồ sơ đang ở trạng thái khóa chỉ đọc nên không thể chuyển trạng thái hoặc phân công lại.
                            </p>
                        ) : (
                            <div className="flex flex-col gap-3.5">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <Select
                                        label="Trạng thái tiếp theo"
                                        size="sm"
                                        selectedKey={nextStatus}
                                        onSelectionChange={(k) => {
                                            const val = String(k);
                                            setNextStatus(val);
                                            setCloseReason("");
                                            setFormError(null);
                                        }}
                                        items={statusOptions}
                                    >
                                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                    </Select>

                                    <Select
                                        label="Người phụ trách"
                                        size="sm"
                                        selectedKey={assigneeId}
                                        onSelectionChange={(k) => {
                                            setAssigneeId(String(k));
                                            setFormError(null);
                                        }}
                                        items={assigneeOptions}
                                    >
                                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                    </Select>
                                </div>

                                {closeReasonOptions.length > 0 ? (
                                    <Select
                                        label="Lý do đóng hồ sơ"
                                        size="sm"
                                        placeholder="Chọn lý do đóng..."
                                        isRequired={Boolean(selectedRule?.requiresCloseReason)}
                                        selectedKey={closeReason || null}
                                        onSelectionChange={(k) => {
                                            setCloseReason(String(k) as CloseReason);
                                            setFormError(null);
                                        }}
                                        items={closeReasonOptions}
                                    >
                                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                    </Select>
                                ) : null}

                                <TextArea
                                    label={requiresNote ? "Ghi chú xử lý (bắt buộc)" : "Ghi chú xử lý"}
                                    size="sm"
                                    rows={3}
                                    isRequired={requiresNote}
                                    placeholder={
                                        requiresNote
                                            ? "Nhập lý do mở lại hoặc kết quả xử lý (bắt buộc)..."
                                            : "Ghi chú kết quả trao đổi, lịch hẹn hoặc lưu ý..."
                                    }
                                    value={note}
                                    onChange={(val) => {
                                        setNote(val);
                                        if (formError) setFormError(null);
                                    }}
                                />

                                {formError ? (
                                    <p role="alert" className="text-[13px] leading-[18px] font-medium text-error-primary">
                                        {formError}
                                    </p>
                                ) : null}

                                <div className="flex items-center justify-end gap-2 pt-1">
                                    <Button color="primary" size="sm" onClick={handleSaveUpdate}>
                                        Lưu cập nhật
                                    </Button>
                                </div>
                            </div>
                        )}
                    </section>

                    {/* Details / Attachments / History Tabs */}
                    <Tabs
                        selectedKey={activeTab}
                        onSelectionChange={(k) => setActiveTab(k as "info" | "attachments" | "history")}
                    >
                        <Tabs.List type="underline" size="sm">
                            <Tabs.Item id="info">Thông tin</Tabs.Item>
                            <Tabs.Item id="attachments" badge={lead.attachments.length || undefined}>
                                Tệp đính kèm
                            </Tabs.Item>
                            <Tabs.Item id="history" badge={lead.history.length}>
                                Lịch sử
                            </Tabs.Item>
                        </Tabs.List>

                        <Tabs.Panel id="info" className="pt-4">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--mdv-surface-subtle)] px-3 py-2 ring-1 ring-secondary ring-inset">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <BadgeWithIcon
                                        type="pill-color"
                                        size="sm"
                                        color={
                                            piiClassification.provenance === "SYNTHETIC_DEMO"
                                                ? "brand"
                                                : piiClassification.provenance === "ERASED_RECORD"
                                                  ? "error"
                                                  : "warning"
                                        }
                                        iconLeading={ShieldTick}
                                    >
                                        {PROVENANCE_LABELS[piiClassification.provenance]}
                                    </BadgeWithIcon>
                                    <BadgeWithIcon
                                        type="pill-color"
                                        size="sm"
                                        color={
                                            piiClassification.availability === "AVAILABLE_SYNTHETIC"
                                                ? "success"
                                                : piiClassification.availability === "ERASED"
                                                  ? "error"
                                                  : "gray"
                                        }
                                        iconLeading={AlertTriangle}
                                    >
                                        {AVAILABILITY_LABELS[piiClassification.availability]}
                                    </BadgeWithIcon>
                                </div>
                                <span className="text-[12px] text-tertiary">
                                    Vai trò: <strong className="text-secondary">{ROLE_SHORT_LABELS[simulatedRole]}</strong>
                                </span>
                            </div>

                            {piiClassification.availability === "MASKED_ONLY" ? (
                                <div className="mb-3">
                                    <InlineAlert
                                        compact
                                        variant="info"
                                        title={MASKED_ONLY_DEMO_MESSAGE}
                                        description="Biểu mẫu công khai chỉ lưu số điện thoại che 3 số cuối và bản băm chống trùng trong bộ nhớ trình duyệt."
                                    />
                                </div>
                            ) : null}

                            {piiFeedback ? (
                                <div className="mb-3">
                                    <InlineAlert
                                        compact
                                        variant={piiFeedback.tone}
                                        title={piiFeedback.message}
                                    />
                                </div>
                            ) : null}

                            <dl className="divide-y divide-secondary">
                                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4">
                                    <dt className="text-[13px] leading-[20px] text-tertiary">Biểu mẫu</dt>
                                    <dd className="text-[14px] leading-[20px] font-medium text-primary">
                                        {lead.formCode} — {FORM_META[lead.formCode].fullLabel}
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4">
                                    <dt className="text-[13px] leading-[20px] text-tertiary">Nhu cầu / Ngữ cảnh</dt>
                                    <dd className="text-[14px] leading-[20px] text-primary">{lead.context}</dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4">
                                    <dt className="text-[13px] leading-[20px] text-tertiary">Đơn vị / Nhóm</dt>
                                    <dd className="text-[14px] leading-[20px] text-primary">{lead.company}</dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4">
                                    <dt className="text-[13px] leading-[20px] text-tertiary">Số điện thoại</dt>
                                    <dd className="flex flex-wrap items-center justify-between gap-2 text-[14px] leading-[20px] font-medium text-primary">
                                        <span className="tabular font-mono-code">
                                            {lead.erasedAt
                                                ? "[ĐÃ XÓA]"
                                                : revealedPhone
                                                  ? `${revealedPhone.intl} (${revealedPhone.local})`
                                                  : maskPhone(lead.phoneE164)}
                                        </span>
                                        {!lead.erasedAt ? (
                                            <span className="flex items-center gap-1.5">
                                                <Button
                                                    color="secondary"
                                                    size="sm"
                                                    onClick={() => {
                                                        if (revealedPhone) {
                                                            setRevealedPhone(null);
                                                            setPiiFeedback(null);
                                                        } else {
                                                            handleRevealField("phone");
                                                        }
                                                    }}
                                                >
                                                    {revealedPhone ? "Ẩn SĐT" : "Hiện SĐT"}
                                                </Button>
                                                <Button
                                                    color="secondary"
                                                    size="sm"
                                                    onClick={() => handleCopyField("phone")}
                                                >
                                                    Sao chép SĐT
                                                </Button>
                                            </span>
                                        ) : null}
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4">
                                    <dt className="text-[13px] leading-[20px] text-tertiary">Email</dt>
                                    <dd className="flex flex-wrap items-center justify-between gap-2 text-[14px] leading-[20px] text-primary">
                                        <span className="break-all">
                                            {lead.erasedAt
                                                ? "[ĐÃ XÓA]"
                                                : revealedEmail ?? lead.email ?? "Không cung cấp"}
                                        </span>
                                        {!lead.erasedAt && lead.email ? (
                                            <span className="flex items-center gap-1.5">
                                                <Button
                                                    color="secondary"
                                                    size="sm"
                                                    onClick={() => {
                                                        if (revealedEmail) {
                                                            setRevealedEmail(null);
                                                            setPiiFeedback(null);
                                                        } else {
                                                            handleRevealField("email");
                                                        }
                                                    }}
                                                >
                                                    {revealedEmail ? "Ẩn email" : "Hiện email"}
                                                </Button>
                                                <Button
                                                    color="secondary"
                                                    size="sm"
                                                    onClick={() => handleCopyField("email")}
                                                >
                                                    Sao chép email
                                                </Button>
                                            </span>
                                        ) : null}
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4">
                                    <dt className="text-[13px] leading-[20px] text-tertiary">Nguồn tiếp nhận</dt>
                                    <dd className="font-mono-code text-[13px] leading-[20px] text-secondary">
                                        {lead.sourcePath}
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4">
                                    <dt className="text-[13px] leading-[20px] text-tertiary">Thời gian tồn đọng</dt>
                                    <dd className="tabular text-[14px] leading-[20px] text-primary">
                                        {formatAgingHours(lead.agingHours)} ({lead.agingHours} giờ)
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4">
                                    <dt className="text-[13px] leading-[20px] text-tertiary">Điều phối</dt>
                                    <dd className="text-[14px] leading-[20px] text-primary">
                                        {ownerName} · {DEPARTMENT_LABELS[lead.departmentTag]}
                                    </dd>
                                </div>
                                {lead.closeReason ? (
                                    <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4">
                                        <dt className="text-[13px] leading-[20px] text-tertiary">Lý do đóng</dt>
                                        <dd className="text-[14px] leading-[20px] text-primary">
                                            {CLOSE_REASON_LABELS[lead.closeReason]}
                                        </dd>
                                    </div>
                                ) : null}
                                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4">
                                    <dt className="text-[13px] leading-[20px] text-tertiary">Ghi chú gần nhất</dt>
                                    <dd className="whitespace-pre-line text-[14px] leading-[20px] text-secondary">
                                        {lead.erasedAt ? "[ĐÃ XÓA]" : (lead.note || "Chưa có ghi chú")}
                                    </dd>
                                </div>
                            </dl>
                        </Tabs.Panel>

                        <Tabs.Panel id="attachments" className="pt-4">
                            {lead.attachments.length === 0 ? (
                                <p className="rounded-xl bg-[var(--mdv-surface-subtle)] px-4 py-6 text-center text-[14px] text-tertiary ring-1 ring-secondary ring-inset">
                                    {lead.erasedAt
                                        ? "Tệp đính kèm đã bị xóa khi ẩn danh hóa dữ liệu."
                                        : "Hồ sơ này không có tệp đính kèm."}
                                </p>
                            ) : (
                                <ul className="divide-y divide-secondary rounded-xl ring-1 ring-secondary ring-inset">
                                    {lead.attachments.map((att) => (
                                        <li key={att.id} className="flex items-center justify-between gap-3 px-4 py-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <FileCheck02 className="size-5 shrink-0 text-tertiary" aria-hidden="true" />
                                                <div className="min-w-0">
                                                    <p className="truncate text-[14px] leading-[20px] font-medium text-primary">
                                                        {att.name}
                                                    </p>
                                                    <p className="tabular text-[12px] leading-[18px] text-tertiary">
                                                        {formatFileSize(att.sizeBytes)} · {att.mimeType}
                                                    </p>
                                                </div>
                                            </div>
                                            <BadgeWithIcon type="pill-color" size="sm" color="success" iconLeading={ShieldTick}>
                                                {att.scanStatus}
                                            </BadgeWithIcon>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Tabs.Panel>

                        <Tabs.Panel id="history" className="pt-4">
                            <Timeline
                                items={lead.history.map((h) => ({
                                    id: h.id,
                                    time: h.time,
                                    actor: h.actor,
                                    summary: h.summary,
                                    tone: mapHistoryTone(h.kind),
                                }))}
                            />
                        </Tabs.Panel>
                    </Tabs>
                </div>
            </MdvDrawer>

            {/* Erasure Confirmation Modal */}
            <MdvModal
                isOpen={erasureOpen}
                onOpenChange={setErasureOpen}
                size="sm"
                role="alertdialog"
                icon={AlertTriangle}
                iconColor="error"
                title="Ẩn danh hóa dữ liệu cá nhân"
                subtitle={
                    <>
                        Xác nhận xóa PII cho hồ sơ{" "}
                        <span className="font-mono-code font-medium whitespace-nowrap text-primary">
                            {lead.referenceCode}
                        </span>
                    </>
                }
                footer={
                    <>
                        <Button color="secondary" size="md" onClick={() => setErasureOpen(false)}>
                            Hủy
                        </Button>
                        <Button
                            color="primary-destructive"
                            size="md"
                            isDisabled={confirmCode.trim() !== lead.referenceCode}
                            onClick={handleConfirmErasure}
                        >
                            Xác nhận ẩn danh hóa
                        </Button>
                    </>
                }
            >
                <div className="flex flex-col gap-4" data-mdv-field>
                    <p className="text-[14px] leading-[22px] text-secondary">
                        Họ tên, số điện thoại, email, ghi chú và tệp đính kèm sẽ bị ghi đè thành{" "}
                        <span className="font-mono-code font-medium text-primary">[ĐÃ XÓA]</span>. Lịch sử trạng thái và nhật ký kiểm toán không chứa PII được giữ nguyên để tuân thủ kiểm soát nội bộ.
                    </p>
                    <Input
                        label={`Nhập mã hồ sơ (${lead.referenceCode}) để xác nhận`}
                        size="sm"
                        placeholder={lead.referenceCode}
                        value={confirmCode}
                        onChange={setConfirmCode}
                    />
                    <Input
                        label="Lý do ẩn danh hóa"
                        size="sm"
                        value={eraseReason}
                        onChange={setEraseReason}
                    />
                </div>
            </MdvModal>
        </>
    );
}
