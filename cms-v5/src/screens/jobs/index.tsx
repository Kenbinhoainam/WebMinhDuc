import { useMemo, useState } from "react";
import { Copy03, Edit04, Globe02, Plus, SearchLg, SlashCircle01 } from "@untitledui/icons";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { EmptyState } from "@/components/application/empty-state/empty-state";
import { Table } from "@/components/application/table/table";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Dropdown } from "@/components/base/dropdown/dropdown";
import { Input } from "@/components/base/input/input";
import {
    Card,
    FilterBar,
    PageStateGate,
    RowCardList,
    StatusBadge,
    mdvToast,
    type ActiveFilterChip,
} from "@/components/mdv";
import type { JobRecord, JobStatus } from "@/data/fixture";
import { getEffectiveDaysUntilExpiry, normalizeVietnamese } from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { publicPreviewUrl } from "@/utils/publicUrls";
import { JOB_STATUS_META, JobEditorDrawer } from "./JobEditorDrawer";

type JobFilterTab = "ALL" | "ACTIVE" | "EXPIRING" | "SCHEDULED" | "DRAFT" | "CLOSED";

function isExpiringSoon(job: JobRecord, referenceDateIso?: string): boolean {
    const days = getEffectiveDaysUntilExpiry(job, referenceDateIso);
    return job.status === "ACTIVE" && days >= 0 && days <= 7;
}

export function JobsScreen() {
    const navigate = useNavigate();
    const isMd = useBreakpoint("md");
    const { jobId } = useParams<{ jobId?: string }>();
    const [searchParams, setSearchParams] = useSearchParams();
    const { jobs, leads, clock, addJob, saveJob, updateJobStatus, cloneJob } = useCmsStore();

    const [activeTab, setActiveTab] = useState<JobFilterTab>("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [editingJobId, setEditingJobId] = useState<string | null>(null);
    const [createOpen, setCreateOpen] = useState(false);

    const allJobs = jobs;
    const referenceDateIso = clock.todayIso();

    const f03CountsByJobCode = useMemo(() => {
        const counts = new Map<string, number>();
        for (const lead of leads) {
            if (lead.formCode === "F03" && !lead.erasedAt && lead.jobCode) {
                counts.set(lead.jobCode, (counts.get(lead.jobCode) ?? 0) + 1);
            }
        }
        return counts;
    }, [leads]);

    const isNewFromQuery = searchParams.get("new") === "1";
    const activeDrawerJob = useMemo(() => {
        const targetId = jobId ?? editingJobId;
        if (!targetId) return null;
        return allJobs.find((j) => j.id === targetId || j.code === targetId) ?? null;
    }, [allJobs, jobId, editingJobId]);

    const drawerMode: "create" | "edit" | null = createOpen || isNewFromQuery ? "create" : activeDrawerJob ? "edit" : null;

    const counts = useMemo(
        () => ({
            ALL: allJobs.length,
            ACTIVE: allJobs.filter((j) => j.status === "ACTIVE").length,
            EXPIRING: allJobs.filter((j) => isExpiringSoon(j, referenceDateIso)).length,
            SCHEDULED: allJobs.filter((j) => j.status === "SCHEDULED").length,
            DRAFT: allJobs.filter((j) => j.status === "DRAFT").length,
            CLOSED: allJobs.filter((j) => j.status === "CLOSED" || j.status === "EXPIRED").length,
        }),
        [allJobs, referenceDateIso],
    );

    const filteredJobs = useMemo(() => {
        const normQ = normalizeVietnamese(searchQuery);
        return allJobs.filter((job) => {
            if (activeTab === "ACTIVE" && job.status !== "ACTIVE") return false;
            if (activeTab === "EXPIRING" && !isExpiringSoon(job, referenceDateIso)) return false;
            if (activeTab === "SCHEDULED" && job.status !== "SCHEDULED") return false;
            if (activeTab === "DRAFT" && job.status !== "DRAFT") return false;
            if (activeTab === "CLOSED" && job.status !== "CLOSED" && job.status !== "EXPIRED") return false;

            if (normQ) {
                const hay = normalizeVietnamese(`${job.code} ${job.title} ${job.park} ${job.category}`);
                if (!hay.includes(normQ)) return false;
            }
            return true;
        });
    }, [allJobs, activeTab, searchQuery, referenceDateIso]);

    const nextAutoCode = `JOB-2026-${String(allJobs.length + 1).padStart(2, "0")}`;

    const relatedJobs = useMemo(() => {
        if (!activeDrawerJob) return [];
        return allJobs
            .filter(
                (j) =>
                    j.id !== activeDrawerJob.id &&
                    (j.category === activeDrawerJob.category || j.park === activeDrawerJob.park),
            )
            .slice(0, 3);
    }, [allJobs, activeDrawerJob]);

    const closeDrawer = () => {
        setCreateOpen(false);
        setEditingJobId(null);
        if (isNewFromQuery) {
            const next = new URLSearchParams(searchParams);
            next.delete("new");
            setSearchParams(next, { replace: true });
        }
        if (jobId) {
            navigate("/jobs");
        }
    };

    const handleOpenEdit = (id: string) => {
        setCreateOpen(false);
        setEditingJobId(id);
    };

    const handleSaveExisting = (updated: JobRecord) => {
        saveJob(updated);
        mdvToast.success("Đã lưu tin tuyển dụng", `${updated.code} đã được cập nhật.`);
        closeDrawer();
    };

    const handleCreateNew = (created: JobRecord) => {
        const saved = addJob({
            code: created.code,
            title: created.title,
            perk: created.perk,
            park: created.park,
            shift: created.shift,
            category: created.category,
            positions: created.positions,
            deadline: created.deadline,
            status: created.status,
            summary: created.summary,
            requirements: created.requirements,
        });
        mdvToast.success("Đã tạo tin tuyển dụng mới", `${saved.code} đã lưu ở trạng thái ${JOB_STATUS_META[saved.status].label}.`);
        closeDrawer();
    };

    const handleClone = (targetId: string) => {
        const cloned = cloneJob(targetId);
        if (cloned) {
            mdvToast.success("Đã nhân bản tin tuyển dụng", `Bản nháp mới: ${cloned.code}`);
            setEditingJobId(cloned.id);
        }
    };

    const handleQuickStatusChange = (targetId: string, nextStatus: JobStatus) => {
        updateJobStatus(targetId, nextStatus);
        mdvToast.success("Đã cập nhật trạng thái tin", `Chuyển sang ${JOB_STATUS_META[nextStatus].label}`);
    };

    const activeChips: ActiveFilterChip[] = [];
    if (searchQuery.trim()) {
        activeChips.push({
            key: "q",
            label: `Từ khóa: ${searchQuery.trim()}`,
            onRemove: () => setSearchQuery(""),
        });
    }

    return (
        <div className="flex flex-col gap-5">
            <Tabs
                selectedKey={activeTab}
                onSelectionChange={(k) => setActiveTab(String(k) as JobFilterTab)}
                className="gap-5"
            >
            <PageHeader
                title="Tin tuyển dụng"
                subtitle={`${allJobs.length} vị trí tuyển dụng nhà máy khu vực phía Bắc · ${counts.EXPIRING} tin sắp hết hạn ≤ 7 ngày`}
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href={publicPreviewUrl("/jobs", { hash: "job-listings" })}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--mdv-surface-bg)] px-3 text-[13px] font-semibold text-secondary ring-1 ring-secondary transition hover:bg-primary_hover hover:text-primary"
                        >
                            <Globe02 className="size-4" aria-hidden="true" />
                            <span>Xem trên Website mẫu</span>
                        </a>
                        <Button
                            color="primary"
                            size="sm"
                            iconLeading={Plus}
                            onClick={() => {
                                setEditingJobId(null);
                                setCreateOpen(true);
                            }}
                        >
                            Tạo tin tuyển dụng
                        </Button>
                    </div>
                }
                tabs={
                    <Tabs.List type="button-border" size="sm" className="w-max min-w-full md:w-auto">
                        <Tabs.Item id="ALL" badge={counts.ALL}>
                            Tất cả
                        </Tabs.Item>
                        <Tabs.Item id="ACTIVE" badge={counts.ACTIVE}>
                            Đang tuyển
                        </Tabs.Item>
                        <Tabs.Item id="EXPIRING" badge={counts.EXPIRING}>
                            Sắp hết hạn ≤7 ngày
                        </Tabs.Item>
                        <Tabs.Item id="SCHEDULED" badge={counts.SCHEDULED}>
                            Đã lên lịch
                        </Tabs.Item>
                        <Tabs.Item id="DRAFT" badge={counts.DRAFT}>
                            Bản nháp
                        </Tabs.Item>
                        <Tabs.Item id="CLOSED" badge={counts.CLOSED}>
                            Đã đóng
                        </Tabs.Item>
                    </Tabs.List>
                }
            />

            <Tabs.Panel id={activeTab} className="outline-none">
            <PageStateGate
                kind="table"
                emptyTitle="Chưa có tin tuyển dụng"
                emptyDescription="Khôi phục bộ dữ liệu 14 tin tuyển dụng mẫu để kiểm thử quy trình vận hành."
            >
                <Card className="overflow-hidden">
                    <FilterBar
                        activeFilters={activeChips}
                        onClearAll={activeChips.length > 0 ? () => setSearchQuery("") : undefined}
                        searchSlot={
                            <div data-mdv-field>
                                <Input
                                    size="sm"
                                    icon={SearchLg}
                                    aria-label="Tìm kiếm tin tuyển dụng"
                                    placeholder={isMd ? "Tìm mã tin, vị trí, KCN..." : "Tìm mã tin, vị trí..."}
                                    value={searchQuery}
                                    onChange={setSearchQuery}
                                />
                            </div>
                        }
                        filtersSlot={
                            <span className="text-[13px] text-tertiary">
                                Hiển thị {filteredJobs.length} / {allJobs.length} tin
                            </span>
                        }
                    />

                    {filteredJobs.length === 0 ? (
                        <div className="px-6 py-12">
                            <EmptyState size="sm">
                                <EmptyState.Header pattern="grid" patternSize="sm">
                                    <EmptyState.FeaturedIcon icon={SearchLg} color="gray" theme="light" />
                                </EmptyState.Header>
                                <EmptyState.Content>
                                    <EmptyState.Title>Không có tin tuyển dụng phù hợp</EmptyState.Title>
                                    <EmptyState.Description>
                                        Thử chuyển tab trạng thái hoặc xóa từ khóa tìm kiếm.
                                    </EmptyState.Description>
                                </EmptyState.Content>
                                <EmptyState.Footer>
                                    <Button
                                        color="secondary"
                                        size="sm"
                                        onClick={() => {
                                            setActiveTab("ALL");
                                            setSearchQuery("");
                                        }}
                                    >
                                        Xóa bộ lọc
                                    </Button>
                                </EmptyState.Footer>
                            </EmptyState>
                        </div>
                    ) : (
                        <>
                            <div className="mdv-table-64 hidden md:block">
                                <Table
                                    aria-label="Danh sách tin tuyển dụng"
                                    size="md"
                                    selectionMode="none"
                                    onRowAction={(key) => handleOpenEdit(String(key))}
                                >
                                    <Table.Header>
                                        <Table.Head
                                            id="title"
                                            label="Vị trí tuyển dụng"
                                            isRowHeader
                                            className="px-3.5 min-[1400px]:px-4"
                                        />
                                        <Table.Head
                                            id="park"
                                            label="Khu công nghiệp & Ca"
                                            className="hidden px-3.5 lg:table-cell min-[1400px]:px-4"
                                        />
                                        <Table.Head
                                            id="positions"
                                            label="Chỉ tiêu"
                                            className="hidden px-3.5 lg:table-cell min-[1400px]:px-4"
                                        />
                                        <Table.Head id="deadline" label="Hạn nộp" className="px-3.5 min-[1400px]:px-4" />
                                        <Table.Head id="applicants" label="Hồ sơ F03" className="px-3.5 min-[1400px]:px-4" />
                                        <Table.Head id="status" label="Trạng thái" className="px-3.5 min-[1400px]:px-4" />
                                        <Table.Head id="actions" label="" className="w-12 px-2 min-[1400px]:px-3" />
                                    </Table.Header>
                                    <Table.Body items={filteredJobs}>
                                        {(job) => {
                                            const stMeta = JOB_STATUS_META[job.status];
                                            const expiring = isExpiringSoon(job, referenceDateIso);
                                            const effectiveDays = getEffectiveDaysUntilExpiry(job, referenceDateIso);
                                            const closedBanner = job.status === "CLOSED" || job.status === "EXPIRED";
                                            const f03Count = f03CountsByJobCode.get(job.code) ?? 0;

                                            return (
                                                <Table.Row id={job.id} className="cursor-pointer">
                                                    <Table.Cell className="max-w-[300px] px-3.5 xl:max-w-[360px] min-[1400px]:max-w-[420px] min-[1400px]:px-4">
                                                        <div className="max-w-[280px] xl:max-w-[340px] min-[1400px]:max-w-[400px]">
                                                            <p
                                                                title={job.title}
                                                                className="truncate text-[14px] leading-[20px] font-medium text-primary"
                                                            >
                                                                {job.title}
                                                            </p>
                                                            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] leading-[18px] text-tertiary">
                                                                <span className="font-mono-code shrink-0 font-medium whitespace-nowrap text-secondary">
                                                                    {job.code}
                                                                </span>
                                                                <span aria-hidden="true">·</span>
                                                                <span className="truncate">{job.category}</span>
                                                            </p>
                                                        </div>
                                                    </Table.Cell>

                                                    <Table.Cell className="hidden px-3.5 whitespace-nowrap lg:table-cell min-[1400px]:px-4">
                                                        <p className="text-[13px] font-medium text-primary">{job.park}</p>
                                                        <p className="text-[12px] text-tertiary">{job.shift}</p>
                                                    </Table.Cell>

                                                    <Table.Cell className="tabular hidden px-3.5 whitespace-nowrap lg:table-cell min-[1400px]:px-4">
                                                        <span className="text-[14px] font-medium text-primary">
                                                            {job.positions}
                                                        </span>{" "}
                                                        <span className="text-[12px] text-tertiary">người</span>
                                                    </Table.Cell>

                                                    <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-4">
                                                        <div className="flex flex-col gap-1">
                                                            <span className="tabular text-[13px] text-secondary">
                                                                {job.deadline}
                                                            </span>
                                                            {expiring ? (
                                                                <Badge
                                                                    type="pill-color"
                                                                    size="sm"
                                                                    color={effectiveDays <= 3 ? "warning" : "gray"}
                                                                >
                                                                    Còn {effectiveDays} ngày
                                                                </Badge>
                                                            ) : closedBanner ? (
                                                                <span className="text-[12px] text-tertiary">Không nhận hồ sơ</span>
                                                            ) : null}
                                                        </div>
                                                    </Table.Cell>

                                                    <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-4">
                                                        <Link
                                                            to={`/leads?form=F03&q=${encodeURIComponent(job.code)}`}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="tabular text-[13px] font-medium text-brand-secondary hover:underline"
                                                        >
                                                            {f03Count} hồ sơ
                                                        </Link>
                                                    </Table.Cell>

                                                    <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-4">
                                                        <StatusBadge
                                                            status={job.status}
                                                            labelOverride={stMeta.label}
                                                            toneOverride={stMeta.tone}
                                                        />
                                                    </Table.Cell>

                                                    <Table.Cell className="w-12 px-2 text-right min-[1400px]:px-3">
                                                        <div
                                                            className="inline-flex justify-end"
                                                            onClick={(e) => e.stopPropagation()}
                                                            onPointerDown={(e) => e.stopPropagation()}
                                                        >
                                                            <Dropdown.Root>
                                                                <Dropdown.DotsButton
                                                                    aria-label={`Thao tác ${job.code}`}
                                                                    className="inline-flex size-8 items-center justify-center"
                                                                />
                                                                <Dropdown.Popover className="w-48">
                                                                    <Dropdown.Menu
                                                                        onAction={(key) => {
                                                                            if (key === "edit") handleOpenEdit(job.id);
                                                                            else if (key === "clone") handleClone(job.id);
                                                                            else if (key === "close") handleQuickStatusChange(job.id, "CLOSED");
                                                                            else if (key === "activate") handleQuickStatusChange(job.id, "ACTIVE");
                                                                        }}
                                                                    >
                                                                        <Dropdown.Item id="edit" icon={Edit04}>
                                                                            Chỉnh sửa tin
                                                                        </Dropdown.Item>
                                                                        <Dropdown.Item id="clone" icon={Copy03}>
                                                                            Nhân bản tin
                                                                        </Dropdown.Item>
                                                                        {job.status !== "CLOSED" ? (
                                                                            <Dropdown.Item id="close" icon={SlashCircle01}>
                                                                                Đóng tin tuyển dụng
                                                                            </Dropdown.Item>
                                                                        ) : (
                                                                            <Dropdown.Item id="activate" icon={Plus}>
                                                                                Mở tuyển lại
                                                                            </Dropdown.Item>
                                                                        )}
                                                                    </Dropdown.Menu>
                                                                </Dropdown.Popover>
                                                            </Dropdown.Root>
                                                        </div>
                                                    </Table.Cell>
                                                </Table.Row>
                                            );
                                        }}
                                    </Table.Body>
                                </Table>
                            </div>

                            <div className="md:hidden">
                                <RowCardList
                                    items={filteredJobs.map((job) => {
                                        const stMeta = JOB_STATUS_META[job.status];
                                        const f03Count = f03CountsByJobCode.get(job.code) ?? 0;
                                        return {
                                            id: job.id,
                                            code: job.code,
                                            title: job.title,
                                            subtitle: `${job.park} · ${job.positions} chỉ tiêu`,
                                            badge: (
                                                <StatusBadge
                                                    status={job.status}
                                                    labelOverride={stMeta.label}
                                                    toneOverride={stMeta.tone}
                                                />
                                            ),
                                            metaLeft:
                                                job.status === "CLOSED" || job.status === "EXPIRED"
                                                    ? "Không nhận hồ sơ"
                                                    : `${f03Count} hồ sơ F03`,
                                            metaRight: `Hạn ${job.deadline}`,
                                            isSelected: activeDrawerJob?.id === job.id,
                                            onClick: () => handleOpenEdit(job.id),
                                        };
                                    })}
                                />
                            </div>
                        </>
                    )}
                </Card>
            </PageStateGate>
            </Tabs.Panel>
            </Tabs>

            <JobEditorDrawer
                mode={drawerMode}
                job={activeDrawerJob}
                f03Count={activeDrawerJob ? (f03CountsByJobCode.get(activeDrawerJob.code) ?? 0) : 0}
                nextAutoCode={nextAutoCode}
                relatedJobs={relatedJobs}
                onClose={closeDrawer}
                onSaveExisting={handleSaveExisting}
                onCreateNew={handleCreateNew}
                onClone={handleClone}
                onQuickStatusChange={handleQuickStatusChange}
            />
        </div>
    );
}
