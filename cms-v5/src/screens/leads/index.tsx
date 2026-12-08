import { useCallback, useEffect, useMemo, useState } from "react";
import { Copy03, Download01, SearchLg } from "@untitledui/icons";
import type { SortDescriptor } from "react-aria-components";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { EmptyState } from "@/components/application/empty-state/empty-state";
import { Table } from "@/components/application/table/table";
import { Tabs } from "@/components/application/tabs/tabs";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import {
    Card,
    DuplicateHoldBadge,
    FilterBar,
    FormBadge,
    InlineAlert,
    PageStateGate,
    PaginationCardMinimal,
    RelatedWarningBadge,
    RowCardList,
    StatusBadge,
    type ActiveFilterChip,
} from "@/components/mdv";
import { SYNTHETIC_FIXTURE_ANCHOR } from "@/data/clock";
import { maskPhone, type LeadRecord } from "@/data/fixture";
import { FORM_META, FORM_ORDER, getFilterableStatuses, getStatusMeta, type FormCode } from "@/data/lifecycles";
import { ROLE_SHORT_LABELS, SIMULATED_ROLE_ORDER, type SimulatedRole } from "@/data/piiPolicy";
import {
    computeClockOffsetDays,
    computeFormTabCounts,
    formatAgingHours,
    normalizeVietnamese,
    shiftIsoDate,
} from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { LeadDetailDrawer } from "./LeadDetailDrawer";

const PAGE_SIZE = 10;

type LeadPeriodFilter = "ALL" | "today" | "7d" | "30d";

const PERIOD_OPTIONS: Array<{ id: LeadPeriodFilter; label: string }> = [
    { id: "ALL", label: "Tất cả thời gian" },
    { id: "today", label: "Hôm nay" },
    { id: "7d", label: "7 ngày" },
    { id: "30d", label: "30 ngày" },
];

function isPeriodFilter(value: string | null): value is LeadPeriodFilter {
    return value === "today" || value === "7d" || value === "30d";
}

function isFormCode(value: string | null): value is FormCode {
    return value !== null && (FORM_ORDER as string[]).includes(value);
}

export function LeadsScreen() {
    const navigate = useNavigate();
    const isMd = useBreakpoint("md");
    const { leadId } = useParams<{ leadId?: string }>();
    const [searchParams, setSearchParams] = useSearchParams();
    const { leads, duplicateGroups, admins, clock, bridgeSubmissionMap, simulatedRole, setSimulatedRole } = useCmsStore();

    const simulatedRoleOptions = useMemo(
        () => SIMULATED_ROLE_ORDER.map((r) => ({ id: r, label: `Vai trò PII: ${ROLE_SHORT_LABELS[r]}` })),
        [],
    );

    const activeFormParam = searchParams.get("form");
    const activeForm: "ALL" | FormCode = isFormCode(activeFormParam) ? activeFormParam : "ALL";
    const statusParam = searchParams.get("status") ?? "";
    const queryParam = searchParams.get("q") ?? "";
    const ownerParam = searchParams.get("owner") ?? "ALL";
    const periodRaw = searchParams.get("period");
    const periodParam: LeadPeriodFilter = isPeriodFilter(periodRaw) ? periodRaw : "ALL";
    const warningOnly = searchParams.get("warning") === "1";
    const pageParam = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
    const rawHighlight = leadId ?? searchParams.get("open") ?? searchParams.get("highlight") ?? "";
    const openRefParam = (rawHighlight && bridgeSubmissionMap[rawHighlight]) || rawHighlight;

    const [searchDraft, setSearchDraft] = useState(queryParam);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "receivedAt",
        direction: "descending",
    });

    useEffect(() => {
        setSearchDraft(queryParam);
    }, [queryParam]);

    const updateParams = useCallback(
        (mutator: (next: URLSearchParams) => void, replace = false) => {
            const next = new URLSearchParams(searchParams);
            mutator(next);
            setSearchParams(next, { replace });
        },
        [searchParams, setSearchParams],
    );

    // Debounce search input 200ms into URL ?q=...
    useEffect(() => {
        if (searchDraft === queryParam) return undefined;
        const timer = window.setTimeout(() => {
            updateParams((next) => {
                const trimmed = searchDraft.trim();
                if (trimmed) next.set("q", trimmed);
                else next.delete("q");
                next.set("page", "1");
            }, true);
        }, 200);
        return () => window.clearTimeout(timer);
    }, [searchDraft, queryParam, updateParams]);

    const formCounts = useMemo(() => computeFormTabCounts(leads), [leads]);
    const pendingDuplicates = useMemo(
        () => duplicateGroups.filter((g) => g.reviewStatus === "PENDING_REVIEW").length,
        [duplicateGroups],
    );

    const statusOptions = useMemo(() => {
        if (activeForm === "ALL") return [];
        return [
            { id: "ALL", label: "Tất cả trạng thái" },
            ...getFilterableStatuses(activeForm).map((s) => ({
                id: s.code,
                label: s.label,
            })),
        ];
    }, [activeForm]);

    const ownerOptions = useMemo(
        () => [
            { id: "ALL", label: "Mọi phụ trách" },
            { id: "UNASSIGNED", label: "Chưa phân công" },
            ...admins.map((a) => ({ id: a.id, label: a.name })),
        ],
        [admins],
    );

    const effectiveStatusFilter = useMemo(() => {
        if (activeForm === "ALL") {
            return statusParam === "open" ? "open" : "";
        }
        if (!statusParam || statusParam === "ALL") return "";
        const valid = getFilterableStatuses(activeForm).some((s) => s.code === statusParam);
        return valid ? statusParam : "";
    }, [activeForm, statusParam]);

    const filteredLeads = useMemo(() => {
        const normQ = normalizeVietnamese(queryParam);
        const digitQ = queryParam.replace(/\D/g, "");

        return leads.filter((lead) => {
            if (lead.erasedAt) return false;
            if (activeForm !== "ALL" && lead.formCode !== activeForm) return false;

            if (effectiveStatusFilter === "open") {
                if (!getStatusMeta(lead.formCode, lead.status).isOpen) return false;
            } else if (effectiveStatusFilter) {
                if (lead.status !== effectiveStatusFilter) return false;
            }

            if (ownerParam === "UNASSIGNED") {
                if (lead.assigneeId !== null) return false;
            } else if (ownerParam !== "ALL") {
                if (lead.assigneeId !== ownerParam) return false;
            }

            const todayIso = clock.todayIso();
            const offset = computeClockOffsetDays(todayIso);
            if (periodParam === "today") {
                if (!lead.receivedAt.startsWith(todayIso)) return false;
            } else if (periodParam === "7d") {
                const day = lead.receivedAt.slice(0, 10);
                if (
                    day < shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window7dStartIso, offset) ||
                    day > todayIso
                )
                    return false;
            } else if (periodParam === "30d") {
                const day = lead.receivedAt.slice(0, 10);
                if (
                    day < shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window30dStartIso, offset) ||
                    day > todayIso
                )
                    return false;
            }

            if (warningOnly) {
                const hasWarn = lead.exportHold === "DUPLICATE_REVIEW" || lead.relatedLeadRefs.length > 0;
                if (!hasWarn) return false;
            }

            if (normQ) {
                const haystack = normalizeVietnamese(
                    `${lead.referenceCode} ${lead.contactName} ${lead.company} ${lead.jobCode ?? ""} ${lead.context}`,
                );
                const phoneDigits = lead.phoneE164.replace(/\D/g, "");
                const phoneTail4 = phoneDigits.slice(-4);
                const matchesText = haystack.includes(normQ);
                const matchesTail = digitQ.length > 0 && phoneTail4.includes(digitQ);
                if (!matchesText && !matchesTail) return false;
            }

            return true;
        });
    }, [leads, activeForm, effectiveStatusFilter, ownerParam, periodParam, warningOnly, queryParam, clock]);

    const sortedLeads = useMemo(() => {
        const list = [...filteredLeads];
        const col = sortDescriptor.column ?? "receivedAt";
        const dir = sortDescriptor.direction === "ascending" ? 1 : -1;

        list.sort((a, b) => {
            if (col === "referenceCode") {
                return a.referenceCode.localeCompare(b.referenceCode) * dir;
            }
            if (col === "status") {
                const la = getStatusMeta(a.formCode, a.status).label;
                const lb = getStatusMeta(b.formCode, b.status).label;
                return la.localeCompare(lb, "vi") * dir;
            }
            return a.receivedAt.localeCompare(b.receivedAt) * dir;
        });

        return list;
    }, [filteredLeads, sortDescriptor]);

    const totalPages = Math.max(1, Math.ceil(sortedLeads.length / PAGE_SIZE));
    const safePage = Math.min(pageParam, totalPages);
    const paginatedLeads = useMemo(
        () => sortedLeads.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
        [sortedLeads, safePage],
    );

    const selectedLead: LeadRecord | null = useMemo(() => {
        if (!openRefParam) return null;
        return leads.find((l) => l.referenceCode === openRefParam || l.id === openRefParam) ?? null;
    }, [leads, openRefParam]);

    const selectedSortedIndex = useMemo(() => {
        if (!selectedLead) return -1;
        return sortedLeads.findIndex((l) => l.id === selectedLead.id);
    }, [sortedLeads, selectedLead]);

    const openDrawer = useCallback(
        (refCode: string) => {
            if (leadId) {
                const next = new URLSearchParams(searchParams);
                next.delete("open");
                const qs = next.toString();
                navigate(`/leads/${encodeURIComponent(refCode)}${qs ? `?${qs}` : ""}`);
                return;
            }
            updateParams((next) => {
                next.set("open", refCode);
            });
        },
        [leadId, navigate, searchParams, updateParams],
    );

    const closeDrawer = useCallback(() => {
        if (leadId) {
            const next = new URLSearchParams(searchParams);
            next.delete("open");
            const qs = next.toString();
            navigate(`/leads${qs ? `?${qs}` : ""}`);
            return;
        }
        updateParams((next) => {
            next.delete("open");
        });
    }, [leadId, navigate, searchParams, updateParams]);

    const handleFormChange = (nextForm: "ALL" | FormCode) => {
        updateParams((next) => {
            if (nextForm === "ALL") next.delete("form");
            else next.set("form", nextForm);
            next.delete("status");
            next.set("page", "1");
        });
    };

    const handleClearAll = () => {
        setSearchDraft("");
        updateParams((next) => {
            next.delete("q");
            next.delete("status");
            next.delete("owner");
            next.delete("period");
            next.delete("warning");
            next.set("page", "1");
        });
    };

    const activeChips: ActiveFilterChip[] = [];
    if (queryParam) {
        activeChips.push({
            key: "q",
            label: `Từ khóa: ${queryParam}`,
            onRemove: () => {
                setSearchDraft("");
                updateParams((next) => {
                    next.delete("q");
                    next.set("page", "1");
                });
            },
        });
    }
    if (effectiveStatusFilter) {
        const stLabel =
            effectiveStatusFilter === "open"
                ? "Đang xử lý / Mở"
                : getStatusMeta(activeForm === "ALL" ? "F01" : activeForm, effectiveStatusFilter).label;
        activeChips.push({
            key: "status",
            label: `Trạng thái: ${stLabel}`,
            onRemove: () =>
                updateParams((next) => {
                    next.delete("status");
                    next.set("page", "1");
                }),
        });
    }
    if (ownerParam !== "ALL") {
        const ownerName =
            ownerParam === "UNASSIGNED"
                ? "Chưa phân công"
                : (admins.find((a) => a.id === ownerParam)?.name ?? ownerParam);
        activeChips.push({
            key: "owner",
            label: `Phụ trách: ${ownerName}`,
            onRemove: () =>
                updateParams((next) => {
                    next.delete("owner");
                    next.set("page", "1");
                }),
        });
    }
    if (periodParam !== "ALL") {
        const periodLabel = PERIOD_OPTIONS.find((p) => p.id === periodParam)?.label ?? periodParam;
        activeChips.push({
            key: "period",
            label: `Thời gian: ${periodLabel}`,
            onRemove: () =>
                updateParams((next) => {
                    next.delete("period");
                    next.set("page", "1");
                }),
        });
    }
    if (warningOnly) {
        activeChips.push({
            key: "warning",
            label: "Giữ trùng / Cảnh báo",
            onRemove: () =>
                updateParams((next) => {
                    next.delete("warning");
                    next.set("page", "1");
                }),
        });
    }

    const mobileFilterCount =
        (effectiveStatusFilter ? 1 : 0) +
        (ownerParam !== "ALL" ? 1 : 0) +
        (periodParam !== "ALL" ? 1 : 0) +
        (warningOnly ? 1 : 0);

    const pageSubtitle =
        activeForm === "ALL"
            ? `${formCounts.ALL} hồ sơ trên 6 luồng biểu mẫu F01–F06 · dữ liệu minh họa`
            : `${FORM_META[activeForm].fullLabel} · ${formCounts[activeForm]} hồ sơ · dữ liệu minh họa`;

    return (
        <div className="flex flex-col gap-2.5">
            <Tabs
                selectedKey={activeForm}
                onSelectionChange={(k) => handleFormChange(String(k) as "ALL" | FormCode)}
                className="gap-2"
            >
            <PageHeader
                title="Hộp thư hồ sơ"
                subtitle={pageSubtitle}
                className="mb-1.5 md:mb-2"
                actions={
                    <>
                        <div className="w-[196px]" data-mdv-field>
                            <Select
                                size="sm"
                                aria-label="Vai trò mô phỏng PII"
                                selectedKey={simulatedRole}
                                onSelectionChange={(k) => setSimulatedRole(String(k) as SimulatedRole)}
                                items={simulatedRoleOptions}
                            >
                                {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                            </Select>
                        </div>
                        {pendingDuplicates > 0 ? (
                            <Button
                                color="secondary"
                                size="sm"
                                iconLeading={Copy03}
                                onClick={() => navigate("/leads/duplicates")}
                            >
                                Rà soát trùng lặp ({pendingDuplicates})
                            </Button>
                        ) : null}
                        <Button
                            color="primary"
                            size="sm"
                            iconLeading={Download01}
                            onClick={() => navigate("/exports")}
                        >
                            Xuất dữ liệu
                        </Button>
                    </>
                }
                tabs={
                    <Tabs.List type="button-border" size="sm" className="w-max min-w-full pr-2 md:w-auto md:pr-0 max-2xl:gap-0.5">
                        <Tabs.Item id="ALL" badge={formCounts.ALL} className="max-2xl:px-2">
                            Tất cả
                        </Tabs.Item>
                        {FORM_ORDER.map((fc) => (
                            <Tabs.Item key={fc} id={fc} badge={formCounts[fc]} className="max-2xl:px-2">
                                <span title={FORM_META[fc].fullLabel}>
                                    {fc} {FORM_META[fc].shortLabel}
                                </span>
                            </Tabs.Item>
                        ))}
                    </Tabs.List>
                }
            />

            <Tabs.Panel id={activeForm} className="flex flex-col gap-2.5 outline-none">

            {pendingDuplicates > 0 ? (
                <InlineAlert
                    compact
                    variant="warning"
                    title={`${pendingDuplicates} cặp F03 nghi trùng đang giữ trước khi xuất`}
                    description="Tự động khóa xuất đối với hồ sơ trùng SĐT + mã tin tuyển dụng để chờ đối chiếu thủ công."
                    actions={
                        <Button color="secondary" size="sm" onClick={() => navigate("/leads/duplicates")}>
                            Đối chiếu trùng lặp
                        </Button>
                    }
                />
            ) : null}

            <PageStateGate
                kind="table"
                emptyTitle="Chưa có hồ sơ tiếp nhận"
                emptyDescription="Khôi phục bộ dữ liệu mẫu 60 hồ sơ F01–F06 để tiếp tục kiểm thử hộp thư."
            >
                <Card className="overflow-hidden">
                    <FilterBar
                        singleRowXl
                        mobileFilterCount={mobileFilterCount}
                        activeFilters={activeChips}
                        onClearAll={activeChips.length > 0 ? handleClearAll : undefined}
                        searchSlot={
                            <div data-mdv-field>
                                <Input
                                    size="sm"
                                    icon={SearchLg}
                                    aria-label="Tìm kiếm hồ sơ"
                                    placeholder={isMd ? "Tìm mã MDV, tên, SĐT..." : "Tìm mã, tên..."}
                                    value={searchDraft}
                                    onChange={setSearchDraft}
                                />
                            </div>
                        }
                        filtersSlot={
                            <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center" data-mdv-field>
                                <div
                                    className="w-full md:w-[196px]"
                                    title={activeForm === "ALL" ? "Chọn biểu mẫu để lọc trạng thái" : undefined}
                                >
                                    <Select
                                        size="sm"
                                        aria-label="Lọc theo trạng thái"
                                        isDisabled={activeForm === "ALL"}
                                        placeholder="Trạng thái (chọn mẫu)"
                                        selectedKey={activeForm === "ALL" ? null : effectiveStatusFilter || "ALL"}
                                        onSelectionChange={(k) => {
                                            const val = String(k);
                                            updateParams((next) => {
                                                if (val === "ALL") next.delete("status");
                                                else next.set("status", val);
                                                next.set("page", "1");
                                            });
                                        }}
                                        items={statusOptions}
                                    >
                                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                    </Select>
                                </div>

                                <div className="w-full md:w-[148px]">
                                    <Select
                                        size="sm"
                                        aria-label="Lọc theo người phụ trách"
                                        selectedKey={ownerParam}
                                        onSelectionChange={(k) => {
                                            const val = String(k);
                                            updateParams((next) => {
                                                if (val === "ALL") next.delete("owner");
                                                else next.set("owner", val);
                                                next.set("page", "1");
                                            });
                                        }}
                                        items={ownerOptions}
                                    >
                                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                    </Select>
                                </div>

                                <div className="w-full md:w-[162px]">
                                    <Select
                                        size="sm"
                                        aria-label="Lọc theo thời gian"
                                        selectedKey={periodParam}
                                        onSelectionChange={(k) => {
                                            const val = String(k);
                                            updateParams((next) => {
                                                if (val === "ALL") next.delete("period");
                                                else next.set("period", val);
                                                next.set("page", "1");
                                            });
                                        }}
                                        items={PERIOD_OPTIONS}
                                    >
                                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                    </Select>
                                </div>

                                <Checkbox
                                    size="sm"
                                    isSelected={warningOnly}
                                    onChange={(selected) => {
                                        updateParams((next) => {
                                            if (selected) next.set("warning", "1");
                                            else next.delete("warning");
                                            next.set("page", "1");
                                        });
                                    }}
                                    label="Giữ trùng / cảnh báo"
                                />
                            </div>
                        }
                    />

                    {paginatedLeads.length === 0 ? (
                        <div className="px-6 py-12">
                            <EmptyState size="sm">
                                <EmptyState.Header pattern="grid" patternSize="sm">
                                    <EmptyState.FeaturedIcon icon={SearchLg} color="gray" theme="light" />
                                </EmptyState.Header>
                                <EmptyState.Content>
                                    <EmptyState.Title>Không tìm thấy hồ sơ phù hợp</EmptyState.Title>
                                    <EmptyState.Description>
                                        Thử điều chỉnh từ khóa tìm kiếm hoặc xóa bớt điều kiện lọc hiện tại.
                                    </EmptyState.Description>
                                </EmptyState.Content>
                                <EmptyState.Footer>
                                    <Button color="secondary" size="sm" onClick={handleClearAll}>
                                        Xóa bộ lọc
                                    </Button>
                                </EmptyState.Footer>
                            </EmptyState>
                        </div>
                    ) : (
                        <>
                            <div className="mdv-table-64 hidden md:block">
                                <Table
                                    aria-label="Danh sách hồ sơ tiếp nhận"
                                    size="md"
                                    selectionMode="none"
                                    sortDescriptor={sortDescriptor}
                                    onSortChange={setSortDescriptor}
                                    onRowAction={(key) => openDrawer(String(key))}
                                >
                                    <Table.Header>
                                        <Table.Head
                                            id="referenceCode"
                                            label="Mã hồ sơ"
                                            isRowHeader
                                            allowsSorting
                                            className="px-3.5 min-[1400px]:px-5"
                                        />
                                        <Table.Head
                                            id="formCode"
                                            label="Biểu mẫu"
                                            className="hidden px-3.5 lg:table-cell min-[1400px]:px-5"
                                        />
                                        <Table.Head
                                            id="contact"
                                            label="Người liên hệ & Đơn vị"
                                            className="px-3.5 min-[1400px]:px-5"
                                        />
                                        <Table.Head
                                            id="status"
                                            label="Trạng thái"
                                            allowsSorting
                                            className="px-3.5 min-[1400px]:px-5"
                                        />
                                        <Table.Head
                                            id="assignee"
                                            label="Phụ trách"
                                            className="hidden px-3.5 lg:table-cell min-[1400px]:px-5"
                                        />
                                        <Table.Head
                                            id="receivedAt"
                                            label="Tiếp nhận"
                                            allowsSorting
                                            className="px-3.5 min-[1400px]:px-5"
                                        />
                                    </Table.Header>
                                    <Table.Body items={paginatedLeads}>
                                        {(lead) => {
                                            const owner = admins.find((a) => a.id === lead.assigneeId);
                                            const isRowSelected = selectedLead?.id === lead.id;

                                            return (
                                                <Table.Row
                                                    id={lead.referenceCode}
                                                    className={
                                                        isRowSelected
                                                            ? "cursor-pointer bg-[var(--mdv-surface-selected)]"
                                                            : "cursor-pointer"
                                                    }
                                                >
                                                    <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-5">
                                                        <span className="font-mono-code text-[13px] leading-[20px] font-medium whitespace-nowrap text-primary">
                                                            {lead.referenceCode}
                                                        </span>
                                                    </Table.Cell>

                                                    <Table.Cell className="hidden px-3.5 whitespace-nowrap lg:table-cell min-[1400px]:px-5">
                                                        <FormBadge formCode={lead.formCode} />
                                                    </Table.Cell>

                                                    <Table.Cell className="max-w-[180px] px-3.5 lg:max-w-[200px] min-[1400px]:max-w-[240px] min-[1400px]:px-5">
                                                        <div className="max-w-[152px] lg:max-w-[172px] min-[1400px]:max-w-[200px]">
                                                            <p
                                                                title={lead.contactName}
                                                                className="truncate text-[14px] leading-[20px] font-medium text-primary"
                                                            >
                                                                {lead.contactName}
                                                            </p>
                                                            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] leading-[18px] text-tertiary">
                                                                <span className="tabular shrink-0">{maskPhone(lead.phoneE164)}</span>
                                                                <span aria-hidden="true">·</span>
                                                                <span title={lead.company} className="truncate">
                                                                    {lead.company}
                                                                </span>
                                                            </p>
                                                        </div>
                                                    </Table.Cell>

                                                    <Table.Cell className="px-3.5 py-2.5 min-[1400px]:px-5">
                                                        <div className="flex flex-col items-start gap-1">
                                                            <StatusBadge formCode={lead.formCode} status={lead.status} />
                                                            {lead.exportHold === "DUPLICATE_REVIEW" ? <DuplicateHoldBadge /> : null}
                                                            {lead.exportHold === "NONE" && lead.relatedLeadRefs.length > 0 ? (
                                                                <RelatedWarningBadge count={lead.relatedLeadRefs.length} />
                                                            ) : null}
                                                        </div>
                                                    </Table.Cell>

                                                    <Table.Cell className="hidden px-3.5 whitespace-nowrap lg:table-cell min-[1400px]:px-5">
                                                        {owner ? (
                                                            <div className="flex items-center gap-2">
                                                                <Avatar
                                                                    size="xs"
                                                                    initials={owner.initials}
                                                                    alt={owner.name}
                                                                    contentClassName="bg-[var(--mdv-surface-selected)] outline-[var(--mdv-border-brand-subtle)]"
                                                                    className="[&_span]:text-brand-secondary"
                                                                />
                                                                <span className="text-[13px] leading-[20px] text-secondary">
                                                                    {owner.name}
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-[13px] leading-[20px] text-tertiary">
                                                                Chưa phân công
                                                            </span>
                                                        )}
                                                    </Table.Cell>

                                                    <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-5">
                                                        <p className="tabular text-[13px] leading-[20px] font-medium text-secondary">
                                                            {formatAgingHours(lead.agingHours)} trước
                                                        </p>
                                                        <p className="tabular text-[12px] leading-[18px] text-tertiary">
                                                            {lead.receivedDisplay}
                                                        </p>
                                                    </Table.Cell>
                                                </Table.Row>
                                            );
                                        }}
                                    </Table.Body>
                                </Table>
                            </div>

                            <div className="md:hidden">
                                <RowCardList
                                    items={paginatedLeads.map((lead) => {
                                        const owner = admins.find((a) => a.id === lead.assigneeId);
                                        return {
                                            id: lead.referenceCode,
                                            code: lead.referenceCode,
                                            title: lead.contactName,
                                            subtitle: `${FORM_META[lead.formCode].shortLabel} · ${lead.company}`,
                                            badge:
                                                lead.exportHold === "DUPLICATE_REVIEW" ? (
                                                    <DuplicateHoldBadge />
                                                ) : (
                                                    <StatusBadge formCode={lead.formCode} status={lead.status} />
                                                ),
                                            metaLeft: owner ? owner.name : "Chưa phân công",
                                            metaRight: `${maskPhone(lead.phoneE164)} · ${lead.receivedDisplay}`,
                                            isSelected: selectedLead?.id === lead.id,
                                            onClick: () => openDrawer(lead.referenceCode),
                                        };
                                    })}
                                />
                            </div>
                        </>
                    )}

                    <PaginationCardMinimal
                        page={safePage}
                        pageSize={PAGE_SIZE}
                        totalItems={sortedLeads.length}
                        onPageChange={(nextPage) => {
                            updateParams((next) => {
                                next.set("page", String(nextPage));
                            });
                        }}
                    />
                </Card>
            </PageStateGate>
            </Tabs.Panel>
            </Tabs>

            <LeadDetailDrawer
                lead={selectedLead}
                isOpen={Boolean(selectedLead)}
                admins={admins}
                hasPrev={selectedSortedIndex > 0}
                hasNext={selectedSortedIndex >= 0 && selectedSortedIndex < sortedLeads.length - 1}
                onClose={closeDrawer}
                onPrev={() => {
                    if (selectedSortedIndex > 0) {
                        openDrawer(sortedLeads[selectedSortedIndex - 1].referenceCode);
                    }
                }}
                onNext={() => {
                    if (selectedSortedIndex >= 0 && selectedSortedIndex < sortedLeads.length - 1) {
                        openDrawer(sortedLeads[selectedSortedIndex + 1].referenceCode);
                    }
                }}
                onSelectLeadRef={(refCode) => openDrawer(refCode)}
            />
        </div>
    );
}
