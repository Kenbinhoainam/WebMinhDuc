import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle, Copy03, Inbox01 } from "@untitledui/icons";
import { Link, useNavigate } from "react-router";
import { Table } from "@/components/application/table/table";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { RadioButton, RadioGroup } from "@/components/base/radio-buttons/radio-buttons";
import { Select } from "@/components/base/select/select";
import {
    Card,
    CardBody,
    CardHeader,
    DuplicateHoldBadge,
    FormBadge,
    InlineAlert,
    MdvModal,
    PageStateGate,
    RelatedWarningBadge,
    RowCardList,
    StatusBadge,
    mdvToast,
    type CompareRow,
} from "@/components/mdv";
import { maskPhone, type LeadRecord } from "@/data/fixture";
import { getFilterableStatuses } from "@/data/lifecycles";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { cx } from "@/utils/cx";

interface DuplicateCompareTableProps {
    leftCode: string;
    leftMeta: string;
    rightCode: string;
    rightMeta: string;
    rows: CompareRow[];
}

function DuplicateCompareTable({ leftCode, leftMeta, rightCode, rightMeta, rows }: DuplicateCompareTableProps) {
    return (
        <div className="overflow-hidden rounded-xl bg-[var(--mdv-surface-bg)] shadow-xs ring-1 ring-secondary ring-inset">
            <div className="hidden md:block">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b border-secondary bg-[var(--mdv-surface-subtle)]">
                            <th
                                scope="col"
                                className="w-[164px] px-4 py-2.5 text-[12px] leading-[18px] font-medium text-tertiary"
                            >
                                Trường dữ liệu
                            </th>
                            <th scope="col" className="px-4 py-2.5">
                                <div className="flex flex-col gap-0.5">
                                    <span className="font-mono-code text-[12px] leading-[18px] font-medium whitespace-nowrap text-primary">
                                        {leftCode}
                                    </span>
                                    <span className="text-[12px] leading-[16px] font-normal text-tertiary">
                                        {leftMeta}
                                    </span>
                                </div>
                            </th>
                            <th scope="col" className="px-4 py-2.5">
                                <div className="flex flex-col gap-0.5">
                                    <span className="font-mono-code text-[12px] leading-[18px] font-medium whitespace-nowrap text-primary">
                                        {rightCode}
                                    </span>
                                    <span className="text-[12px] leading-[16px] font-normal text-tertiary">
                                        {rightMeta}
                                    </span>
                                </div>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary">
                        {rows.map((row) => (
                            <tr key={row.key}>
                                <th
                                    scope="row"
                                    className="px-4 py-2 align-top text-[13px] leading-[18px] font-medium text-secondary"
                                >
                                    <div className="flex items-center gap-2">
                                        {row.isDifferent ? (
                                            <span aria-hidden="true" title="Khác biệt" className="size-1.5 shrink-0 rounded-full bg-warning-500" />
                                        ) : null}
                                        <span>{row.label}</span>
                                    </div>
                                </th>
                                <td
                                    className={cx(
                                        "px-4 py-2 align-top text-[13px] leading-[18px] text-primary",
                                        row.isDifferent && "bg-[var(--mdv-alert-warning-bg)]",
                                    )}
                                >
                                    {row.left}
                                </td>
                                <td
                                    className={cx(
                                        "px-4 py-2 align-top text-[13px] leading-[18px] text-primary",
                                        row.isDifferent && "bg-[var(--mdv-alert-warning-bg)]",
                                    )}
                                >
                                    {row.right}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="divide-y divide-secondary md:hidden">
                {rows.map((row) => (
                    <div key={row.key} className="flex flex-col gap-2.5 p-4">
                        <div className="flex items-center gap-2 text-[13px] font-medium text-secondary">
                            {row.isDifferent ? <span aria-hidden="true" className="size-1.5 rounded-full bg-warning-500" /> : null}
                            <span>{row.label}</span>
                        </div>
                        <div className={cx("rounded-lg p-3 ring-1 ring-secondary ring-inset", row.isDifferent && "bg-[var(--mdv-alert-warning-bg)]")}>
                            <p className="text-[12px] font-medium text-tertiary">
                                <span className="font-mono-code whitespace-nowrap">{leftCode}</span>{" "}
                                <span className="text-tertiary">{leftMeta}</span>
                            </p>
                            <div className="mt-1 text-[14px] text-primary">{row.left}</div>
                        </div>
                        <div className={cx("rounded-lg p-3 ring-1 ring-secondary ring-inset", row.isDifferent && "bg-[var(--mdv-alert-warning-bg)]")}>
                            <p className="text-[12px] font-medium text-tertiary">
                                <span className="font-mono-code whitespace-nowrap">{rightCode}</span>{" "}
                                <span className="text-tertiary">{rightMeta}</span>
                            </p>
                            <div className="mt-1 text-[14px] text-primary">{row.right}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function DuplicatesScreen() {
    const navigate = useNavigate();
    const {
        leads,
        duplicateGroups,
        admins,
        mergeDuplicateGroup,
        keepSeparateDuplicateGroup,
    } = useCmsStore();

    const [selectedGroupId, setSelectedGroupId] = useState<string>(() => duplicateGroups[0]?.id ?? "");
    const [mergeModalOpen, setMergeModalOpen] = useState(false);
    const [keepSeparateModalOpen, setKeepSeparateModalOpen] = useState(false);

    const [survivorRef, setSurvivorRef] = useState("");
    const [resolvedName, setResolvedName] = useState("");
    const [resolvedStatus, setResolvedStatus] = useState("CONTACTED");
    const [resolvedAssigneeId, setResolvedAssigneeId] = useState("UNASSIGNED");

    const pendingGroups = useMemo(
        () => duplicateGroups.filter((g) => g.reviewStatus === "PENDING_REVIEW"),
        [duplicateGroups],
    );
    const resolvedGroups = useMemo(
        () => duplicateGroups.filter((g) => g.reviewStatus === "RESOLVED"),
        [duplicateGroups],
    );

    const selectedGroup = useMemo(
        () => duplicateGroups.find((g) => g.id === selectedGroupId) ?? duplicateGroups[0] ?? null,
        [duplicateGroups, selectedGroupId],
    );

    const groupLeads = useMemo(() => {
        if (!selectedGroup) return [];
        return selectedGroup.leadRefs
            .map((ref) => leads.find((l) => l.referenceCode === ref))
            .filter((l): l is NonNullable<typeof l> => Boolean(l));
    }, [selectedGroup, leads]);

    const leadA = groupLeads[0] ?? null;
    const leadB = groupLeads[1] ?? null;

    const nonF03RelatedLeads = useMemo(
        () => leads.filter((l) => !l.erasedAt && l.formCode !== "F03" && l.relatedLeadRefs.length > 0),
        [leads],
    );

    const f03StatusOptions = useMemo(
        () =>
            getFilterableStatuses("F03")
                .filter((s) => s.code !== "MERGED")
                .map((s) => ({ id: s.code, label: s.label })),
        [],
    );

    const assigneeOptions = useMemo(
        () => [
            { id: "UNASSIGNED", label: "Chưa phân công" },
            ...admins.map((a) => ({ id: a.id, label: a.name })),
        ],
        [admins],
    );

    useEffect(() => {
        if (!selectedGroup && duplicateGroups[0]) {
            setSelectedGroupId(duplicateGroups[0].id);
        }
    }, [selectedGroup, duplicateGroups]);

    const openMergeDialog = (preferredLead?: LeadRecord | null) => {
        const picked = preferredLead ?? leadA;
        if (!picked) return;
        setSurvivorRef(picked.referenceCode);
        setResolvedName(picked.contactName);
        setResolvedStatus(picked.status === "MERGED" ? "CONTACTED" : picked.status);
        setResolvedAssigneeId(picked.assigneeId ?? "UNASSIGNED");
        setMergeModalOpen(true);
    };

    const handleSurvivorChange = (nextRef: string) => {
        setSurvivorRef(nextRef);
        const picked = groupLeads.find((l) => l.referenceCode === nextRef);
        if (picked) {
            setResolvedName(picked.contactName);
            setResolvedStatus(picked.status === "MERGED" ? "CONTACTED" : picked.status);
            setResolvedAssigneeId(picked.assigneeId ?? "UNASSIGNED");
        }
    };

    const handleConfirmMerge = () => {
        if (!selectedGroup || !survivorRef || !resolvedName.trim()) {
            mdvToast.error("Thiếu thông tin gộp", "Vui lòng chọn hồ sơ gốc và nhập họ tên hiển thị.");
            return;
        }
        mergeDuplicateGroup(
            selectedGroup.id,
            survivorRef,
            resolvedName.trim(),
            resolvedStatus,
            resolvedAssigneeId === "UNASSIGNED" ? null : resolvedAssigneeId,
        );
        setMergeModalOpen(false);
        mdvToast.success(
            "Đã gộp hồ sơ F03",
            `Hồ sơ ${survivorRef} đã được chọn làm bản gốc và mở khóa xuất dữ liệu.`,
        );
    };

    const handleConfirmKeepSeparate = () => {
        if (!selectedGroup) return;
        keepSeparateDuplicateGroup(selectedGroup.id);
        setKeepSeparateModalOpen(false);
        mdvToast.success(
            "Đã gỡ giữ xuất dữ liệu",
            `Các hồ sơ trong nhóm ${selectedGroup.jobCode} được giữ tách biệt và hợp lệ để xuất.`,
        );
    };

    const compareRows: CompareRow[] = useMemo(() => {
        if (!leadA || !leadB) return [];
        const ownerA = admins.find((a) => a.id === leadA.assigneeId)?.name ?? "Chưa phân công";
        const ownerB = admins.find((a) => a.id === leadB.assigneeId)?.name ?? "Chưa phân công";
        const emailA = leadA.email ?? "Không cung cấp";
        const emailB = leadB.email ?? "Không cung cấp";

        return [
            {
                key: "code",
                label: "Mã hồ sơ",
                left: <span className="font-mono-code text-[13px] font-medium">{leadA.referenceCode}</span>,
                right: <span className="font-mono-code text-[13px] font-medium">{leadB.referenceCode}</span>,
                isDifferent: false,
            },
            {
                key: "contactName",
                label: "Họ và tên",
                left: leadA.contactName,
                right: leadB.contactName,
                isDifferent: leadA.contactName !== leadB.contactName,
            },
            {
                key: "phone",
                label: "Số điện thoại (che)",
                left: <span className="tabular">{maskPhone(leadA.phoneE164)}</span>,
                right: <span className="tabular">{maskPhone(leadB.phoneE164)}</span>,
                isDifferent: false,
            },
            {
                key: "email",
                label: "Email",
                left: emailA,
                right: emailB,
                isDifferent: emailA !== emailB,
            },
            {
                key: "received",
                label: "Thời gian tiếp nhận",
                left: <span className="tabular">{leadA.receivedDisplay}</span>,
                right: <span className="tabular">{leadB.receivedDisplay}</span>,
                isDifferent: leadA.receivedDisplay !== leadB.receivedDisplay,
            },
            {
                key: "status",
                label: "Trạng thái xử lý",
                left: <StatusBadge formCode="F03" status={leadA.status} />,
                right: <StatusBadge formCode="F03" status={leadB.status} />,
                isDifferent: leadA.status !== leadB.status,
            },
            {
                key: "exportHold",
                label: "Tình trạng giữ xuất",
                left:
                    leadA.exportHold === "DUPLICATE_REVIEW" ? (
                        <DuplicateHoldBadge />
                    ) : (
                        <Badge type="pill-color" size="sm" color="gray">
                            {leadA.exportHold === "MERGED_SKIP" ? "Bỏ qua (Đã gộp)" : "Không giữ"}
                        </Badge>
                    ),
                right:
                    leadB.exportHold === "DUPLICATE_REVIEW" ? (
                        <DuplicateHoldBadge />
                    ) : (
                        <Badge type="pill-color" size="sm" color="gray">
                            {leadB.exportHold === "MERGED_SKIP" ? "Bỏ qua (Đã gộp)" : "Không giữ"}
                        </Badge>
                    ),
                isDifferent: leadA.exportHold !== leadB.exportHold,
            },
            {
                key: "assignee",
                label: "Người phụ trách",
                left: ownerA,
                right: ownerB,
                isDifferent: ownerA !== ownerB,
            },
            {
                key: "note",
                label: "Ghi chú tiếp nhận",
                left: <p className="whitespace-pre-line text-[13px] text-secondary">{leadA.note || "—"}</p>,
                right: <p className="whitespace-pre-line text-[13px] text-secondary">{leadB.note || "—"}</p>,
                isDifferent: leadA.note !== leadB.note,
            },
        ];
    }, [leadA, leadB, admins]);

    return (
        <div className="flex flex-col gap-4">
            <PageHeader
                className="mb-0"
                title="Hồ sơ trùng lặp"
                subtitle="Đối chiếu thủ công các hồ sơ F03 trùng số điện thoại và mã vị trí tuyển dụng (tạm giữ trước khi xuất)."
                actions={
                    <Button color="secondary" size="sm" iconLeading={Inbox01} onClick={() => navigate("/leads?form=F03")}>
                        Mở Hộp thư F03
                    </Button>
                }
            />

            <PageStateGate
                kind="table"
                emptyTitle="Không có nhóm trùng lặp nào"
                emptyDescription="Khôi phục dữ liệu mẫu để kiểm tra quy trình đối chiếu thủ công F03."
            >
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_1fr] xl:grid-cols-[320px_1fr]">
                    {/* Left 320px Group List */}
                    <Card className="h-max overflow-hidden">
                        <CardHeader
                            title="Nhóm đối chiếu F03"
                            subtitle={`${pendingGroups.length} chờ rà soát · ${resolvedGroups.length} đã xử lý`}
                        />

                        <div className="divide-y divide-secondary">
                            {[
                                { heading: "Chờ rà soát", items: pendingGroups },
                                { heading: "Đã xử lý", items: resolvedGroups },
                            ].map((section) =>
                                section.items.length > 0 ? (
                                    <div key={section.heading}>
                                        <p className="bg-[var(--mdv-surface-subtle)] px-4 py-1.5 text-[12px] leading-[18px] font-medium text-tertiary">
                                            {section.heading} ({section.items.length})
                                        </p>
                                        <ul className="divide-y divide-secondary">
                                            {section.items.map((group) => {
                                                const isActive = selectedGroup?.id === group.id;
                                                return (
                                                    <li key={group.id}>
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedGroupId(group.id)}
                                                            className={cx(
                                                                "flex w-full cursor-pointer flex-col gap-1.5 px-4 py-3 text-left transition hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand",
                                                                isActive && "bg-[var(--mdv-surface-selected)]",
                                                            )}
                                                        >
                                                            <div className="flex items-center justify-between gap-2">
                                                                <span className="font-mono-code text-[12px] font-medium text-primary">
                                                                    {group.jobCode}
                                                                </span>
                                                                {group.reviewStatus === "PENDING_REVIEW" ? (
                                                                    <Badge type="pill-color" size="sm" color="warning">
                                                                        Chờ rà soát
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge type="pill-color" size="sm" color="success">
                                                                        {group.resolution === "MERGED" ? "Đã gộp" : "Giữ tách biệt"}
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            <p className="line-clamp-2 text-[13px] leading-[18px] font-medium text-primary">
                                                                {group.jobTitle}
                                                            </p>
                                                            <div className="flex items-center justify-between gap-2 text-[12px] leading-[18px] text-tertiary">
                                                                <span className="tabular">{maskPhone(group.phoneE164)}</span>
                                                                <span>{group.leadRefs.length} hồ sơ</span>
                                                            </div>
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                ) : null,
                            )}
                        </div>
                    </Card>

                    {/* Right Comparison & Action Zone */}
                    <div className="flex min-w-0 flex-col gap-3">
                        {selectedGroup && leadA && leadB ? (
                            <>
                                <Card>
                                    <CardBody className="flex flex-col gap-1 py-3">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <Copy03 className="size-4 text-tertiary" aria-hidden="true" />
                                                <span className="text-[14px] leading-[20px] font-semibold text-primary">
                                                    {selectedGroup.jobCode} — {selectedGroup.jobTitle}
                                                </span>
                                            </div>
                                            <span className="tabular text-[13px] text-tertiary">
                                                SĐT đối chiếu: {maskPhone(selectedGroup.phoneE164)}
                                            </span>
                                        </div>
                                        <p className="text-[12.5px] leading-[18px] text-tertiary">
                                            Quy tắc khớp tất định: Cùng số điện thoại chuẩn hóa và cùng mã tin tuyển dụng ({selectedGroup.jobCode}). Hệ thống không tự động gộp; quản trị viên quyết định thủ công.
                                        </p>
                                    </CardBody>
                                </Card>

                                <DuplicateCompareTable
                                    leftCode={leadA.referenceCode}
                                    leftMeta="(Nộp trước)"
                                    rightCode={leadB.referenceCode}
                                    rightMeta="(Nộp sau)"
                                    rows={compareRows}
                                />

                                {selectedGroup.reviewStatus === "PENDING_REVIEW" ? (
                                    <Card>
                                        <CardBody className="flex flex-col gap-2.5 py-3 sm:flex-row sm:items-center sm:justify-between">
                                            <p className="text-[13px] leading-[18px] text-secondary">
                                                Quyết định xử lý cặp hồ sơ:
                                            </p>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Button
                                                    color="primary"
                                                    size="sm"
                                                    onClick={() => openMergeDialog(leadA)}
                                                >
                                                    Gộp vào hồ sơ A
                                                </Button>
                                                <Button
                                                    color="secondary"
                                                    size="sm"
                                                    onClick={() => openMergeDialog(leadB)}
                                                >
                                                    Gộp vào hồ sơ B
                                                </Button>
                                                <Button
                                                    color="secondary"
                                                    size="sm"
                                                    onClick={() => setKeepSeparateModalOpen(true)}
                                                >
                                                    Giữ tách biệt &amp; gỡ giữ xuất
                                                </Button>
                                            </div>
                                        </CardBody>
                                    </Card>
                                ) : (
                                    <InlineAlert
                                        variant="success"
                                        title={
                                            selectedGroup.resolution === "MERGED"
                                                ? `Đã gộp thủ công vào hồ sơ gốc ${selectedGroup.survivorRef ?? leadA.referenceCode}`
                                                : "Đã xác nhận giữ tách biệt & gỡ giữ xuất dữ liệu"
                                        }
                                        description={
                                            selectedGroup.resolution === "MERGED"
                                                ? "Hồ sơ phụ đã chuyển sang trạng thái MERGED (khóa chỉ đọc, bỏ qua khi xuất) và toàn bộ ghi chú đã được tổng hợp vào hồ sơ gốc."
                                                : "Cả hai hồ sơ giữ nguyên độc lập và đã đủ điều kiện xuất CSV/XLSX."
                                        }
                                        actions={
                                            <Button
                                                color="secondary"
                                                size="sm"
                                                onClick={() =>
                                                    navigate(`/leads?open=${selectedGroup.survivorRef ?? leadA.referenceCode}`)
                                                }
                                            >
                                                Mở hồ sơ trong Hộp thư
                                            </Button>
                                        }
                                    />
                                )}
                            </>
                        ) : (
                            <Card>
                                <CardBody>
                                    <p className="text-[14px] text-tertiary">Chọn một nhóm trùng lặp ở danh sách bên trái để đối chiếu.</p>
                                </CardBody>
                            </Card>
                        )}
                    </div>
                </div>

                {/* Passive Non-F03 Cross-Form Related Leads Section */}
                <Card className="overflow-hidden">
                    <CardHeader
                        title="Cảnh báo hồ sơ liên quan khác biểu mẫu (F01, F02, F04, F05, F06)"
                        subtitle="Cảnh báo tham khảo — không chặn quy trình xử lý hoặc xuất dữ liệu"
                        badge={
                            <Badge type="pill-color" size="sm" color="gray">
                                {nonF03RelatedLeads.length} hồ sơ
                            </Badge>
                        }
                    />

                    <div className="mdv-table-64 hidden md:block">
                        <Table aria-label="Danh sách hồ sơ khác biểu mẫu có liên quan" size="md" selectionMode="none">
                            <Table.Header>
                                <Table.Head id="code" label="Mã hồ sơ" isRowHeader className="px-3.5 min-[1400px]:px-5" />
                                <Table.Head id="form" label="Biểu mẫu" className="hidden px-3.5 lg:table-cell min-[1400px]:px-5" />
                                <Table.Head id="contact" label="Người liên hệ & SĐT" className="px-3.5 min-[1400px]:px-5" />
                                <Table.Head id="related" label="Hồ sơ liên quan" className="px-3.5 min-[1400px]:px-5" />
                                <Table.Head id="policy" label="Chính sách xuất" className="px-3.5 min-[1400px]:px-5" />
                            </Table.Header>
                            <Table.Body items={nonF03RelatedLeads}>
                                {(lead) => (
                                    <Table.Row id={lead.referenceCode}>
                                        <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-5">
                                            <Link
                                                to={`/leads?open=${lead.referenceCode}`}
                                                className="font-mono-code text-[13px] font-medium whitespace-nowrap text-brand-secondary hover:underline"
                                            >
                                                {lead.referenceCode}
                                            </Link>
                                        </Table.Cell>
                                        <Table.Cell className="hidden px-3.5 whitespace-nowrap lg:table-cell min-[1400px]:px-5">
                                            <FormBadge formCode={lead.formCode} />
                                        </Table.Cell>
                                        <Table.Cell className="px-3.5 min-[1400px]:px-5">
                                            <p className="text-[14px] font-medium text-primary">{lead.contactName}</p>
                                            <p className="tabular text-[12px] text-tertiary">
                                                {maskPhone(lead.phoneE164)} · {lead.company}
                                            </p>
                                        </Table.Cell>
                                        <Table.Cell className="px-3.5 min-[1400px]:px-5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <RelatedWarningBadge count={lead.relatedLeadRefs.length} />
                                                {lead.relatedLeadRefs.map((ref) => (
                                                    <Link
                                                        key={ref}
                                                        to={`/leads?open=${ref}`}
                                                        className="font-mono-code text-[12px] font-medium whitespace-nowrap text-brand-secondary hover:underline"
                                                    >
                                                        {ref}
                                                    </Link>
                                                ))}
                                            </div>
                                        </Table.Cell>
                                        <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-5">
                                            <Badge type="pill-color" size="sm" color="success">
                                                Không giữ xuất
                                            </Badge>
                                        </Table.Cell>
                                    </Table.Row>
                                )}
                            </Table.Body>
                        </Table>
                    </div>

                    <div className="md:hidden">
                        <RowCardList
                            items={nonF03RelatedLeads.map((lead) => ({
                                id: lead.referenceCode,
                                code: lead.referenceCode,
                                title: lead.contactName,
                                subtitle: `${maskPhone(lead.phoneE164)} · Liên quan: ${lead.relatedLeadRefs.join(", ")}`,
                                badge: <RelatedWarningBadge count={lead.relatedLeadRefs.length} />,
                                metaLeft: "Không giữ xuất",
                                metaRight: lead.receivedDisplay,
                                onClick: () => navigate(`/leads?open=${lead.referenceCode}`),
                            }))}
                        />
                    </div>
                </Card>
            </PageStateGate>

            {/* Merge Confirmation Modal */}
            <MdvModal
                isOpen={mergeModalOpen}
                onOpenChange={setMergeModalOpen}
                size="md"
                icon={AlertTriangle}
                iconColor="warning"
                title="Xác nhận gộp thủ công hồ sơ F03"
                subtitle="Hồ sơ không được chọn làm bản gốc sẽ chuyển sang trạng thái MERGED (chỉ đọc, không thể hoàn tác)"
                footer={
                    <>
                        <Button color="secondary" size="md" onClick={() => setMergeModalOpen(false)}>
                            Hủy
                        </Button>
                        <Button color="primary" size="md" onClick={handleConfirmMerge}>
                            Xác nhận gộp vào hồ sơ gốc
                        </Button>
                    </>
                }
            >
                <div className="flex flex-col gap-4" data-mdv-field>
                    <RadioGroup
                        aria-label="Chọn hồ sơ gốc giữ lại"
                        value={survivorRef}
                        onChange={handleSurvivorChange}
                    >
                        {groupLeads.map((item) => (
                            <RadioButton
                                key={item.referenceCode}
                                value={item.referenceCode}
                                label={`${item.referenceCode} — ${item.contactName}`}
                                hint={`Tiếp nhận ${item.receivedDisplay} · Trạng thái hiện tại: ${item.status}`}
                            />
                        ))}
                    </RadioGroup>

                    <Input
                        label="Họ và tên giữ lại trên hồ sơ gốc"
                        size="sm"
                        isRequired
                        value={resolvedName}
                        onChange={setResolvedName}
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Select
                            label="Trạng thái sau khi gộp"
                            size="sm"
                            selectedKey={resolvedStatus}
                            onSelectionChange={(k) => setResolvedStatus(String(k))}
                            items={f03StatusOptions}
                        >
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>

                        <Select
                            label="Phụ trách sau khi gộp"
                            size="sm"
                            selectedKey={resolvedAssigneeId}
                            onSelectionChange={(k) => setResolvedAssigneeId(String(k))}
                            items={assigneeOptions}
                        >
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>
                    </div>
                </div>
            </MdvModal>

            {/* Keep Separate Confirmation Modal */}
            <MdvModal
                isOpen={keepSeparateModalOpen}
                onOpenChange={setKeepSeparateModalOpen}
                size="sm"
                icon={CheckCircle}
                iconColor="brand"
                title="Giữ tách biệt & gỡ giữ xuất dữ liệu"
                subtitle={
                    selectedGroup ? (
                        <>
                            Nhóm{" "}
                            <span className="font-mono-code whitespace-nowrap">{selectedGroup.jobCode}</span> ·{" "}
                            {selectedGroup.leadRefs.map((ref, idx) => (
                                <span key={ref}>
                                    {idx > 0 ? " & " : null}
                                    <span className="font-mono-code whitespace-nowrap">{ref}</span>
                                </span>
                            ))}
                        </>
                    ) : undefined
                }
                footer={
                    <>
                        <Button color="secondary" size="md" onClick={() => setKeepSeparateModalOpen(false)}>
                            Hủy
                        </Button>
                        <Button color="primary" size="md" onClick={handleConfirmKeepSeparate}>
                            Xác nhận giữ tách biệt
                        </Button>
                    </>
                }
            >
                <p className="text-[14px] leading-[22px] text-secondary">
                    Cả hai hồ sơ sẽ được giữ nguyên độc lập trong Hộp thư hồ sơ và trạng thái <span className="font-mono-code text-[12px]">DUPLICATE_REVIEW</span> sẽ được gỡ để cho phép xuất CSV/XLSX.
                </p>
            </MdvModal>
        </div>
    );
}
