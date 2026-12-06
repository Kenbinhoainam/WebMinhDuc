import { useMemo, useState } from "react";
import { ArrowRight, GraduationHat02, Plus, SearchLg, Users01 } from "@untitledui/icons";
import { Link, useNavigate } from "react-router";
import { EmptyState } from "@/components/application/empty-state/empty-state";
import { Table } from "@/components/application/table/table";
import { Tabs } from "@/components/application/tabs/tabs";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import {
    Card,
    FilterBar,
    MdvDrawer,
    PageStateGate,
    RowCardList,
    StatusBadge,
    mdvToast,
} from "@/components/mdv";
import { maskPhone, type AdmissionsProgram } from "@/data/fixture";
import { normalizeVietnamese } from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { PageHeader } from "@/shell";

type AdmissionsTab = "TRAINING_PROGRAM" | "INTERNAL_OPENING";

const PROGRAM_STATUS_META: Record<
    AdmissionsProgram["status"],
    { label: string; tone: "brand" | "warning" | "gray" | "success" | "error" }
> = {
    ACTIVE: { label: "Đang tiếp nhận", tone: "success" },
    DRAFT: { label: "Bản nháp", tone: "gray" },
    CLOSED: { label: "Đã đóng", tone: "gray" },
};

const PROGRAM_STATUS_OPTIONS: Array<{ id: AdmissionsProgram["status"]; label: string }> = [
    { id: "ACTIVE", label: "Đang tiếp nhận" },
    { id: "DRAFT", label: "Bản nháp" },
    { id: "CLOSED", label: "Đã đóng" },
];

export function AdmissionsScreen() {
    const navigate = useNavigate();
    const isMd = useBreakpoint("md");
    const { admissions, leads, addAdmissionProgram, updateAdmissionProgram } = useCmsStore();

    const [activeTab, setActiveTab] = useState<AdmissionsTab>("TRAINING_PROGRAM");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedProgram, setSelectedProgram] = useState<AdmissionsProgram | null>(null);

    const [createOpen, setCreateOpen] = useState(false);
    const [draftTitle, setDraftTitle] = useState("");
    const [draftPartner, setDraftPartner] = useState("");
    const [draftLocation, setDraftLocation] = useState("");
    const [draftWindow, setDraftWindow] = useState("");
    const [draftSlots, setDraftSlots] = useState("60");
    const [draftStatus, setDraftStatus] = useState<AdmissionsProgram["status"]>("ACTIVE");
    const [draftError, setDraftError] = useState<string | null>(null);

    const allAdmissions = admissions;

    const trainingCount = useMemo(
        () => allAdmissions.filter((a) => a.kind === "TRAINING_PROGRAM").length,
        [allAdmissions],
    );
    const internalCount = useMemo(
        () => allAdmissions.filter((a) => a.kind === "INTERNAL_OPENING").length,
        [allAdmissions],
    );

    const filteredItems = useMemo(() => {
        const normQ = normalizeVietnamese(searchQuery);
        return allAdmissions.filter((item) => {
            if (item.kind !== activeTab) return false;
            if (!normQ) return true;
            const hay = normalizeVietnamese(`${item.code} ${item.title} ${item.partnerOrUnit} ${item.location}`);
            return hay.includes(normQ);
        });
    }, [allAdmissions, activeTab, searchQuery]);

    const activeFormCode = activeTab === "TRAINING_PROGRAM" ? "F06" : "F04";
    const nextAutoCode =
        activeTab === "TRAINING_PROGRAM"
            ? `EDU-2027-${String(trainingCount + 1).padStart(2, "0")}`
            : `INT-MDV-${String(internalCount + 1).padStart(2, "0")}`;

    const openCreateDrawer = () => {
        setSelectedProgram(null);
        setDraftTitle("");
        setDraftPartner(
            activeTab === "TRAINING_PROGRAM"
                ? "Trường Cao đẳng Công nghiệp Liên kết Bắc Bộ"
                : "Văn phòng Minh Đức Vina Bắc Ninh",
        );
        setDraftLocation(activeTab === "TRAINING_PROGRAM" ? "Thái Nguyên · Bắc Ninh" : "Bắc Ninh · Hà Nội");
        setDraftWindow(activeTab === "TRAINING_PROGRAM" ? "01/01/2027 – 30/04/2027" : "Đang tuyển Q1/2027");
        setDraftSlots(activeTab === "TRAINING_PROGRAM" ? "60" : "2");
        setDraftStatus("ACTIVE");
        setDraftError(null);
        setCreateOpen(true);
    };

    const handleCreateSubmit = () => {
        if (!draftTitle.trim() || !draftPartner.trim()) {
            setDraftError("Vui lòng nhập đầy đủ tên và đơn vị tổ chức / liên kết.");
            mdvToast.error("Thiếu thông tin bắt buộc", "Vui lòng kiểm tra tiêu đề và đơn vị phụ trách.");
            return;
        }
        const parsedSlots = Math.max(1, Number.parseInt(draftSlots, 10) || 1);
        const created = addAdmissionProgram({
            code: nextAutoCode,
            kind: activeTab,
            title: draftTitle.trim(),
            partnerOrUnit: draftPartner.trim(),
            location: draftLocation.trim() || "Bắc Ninh",
            intakeWindow: draftWindow.trim() || "Đang tuyển Q1/2027",
            slots: parsedSlots,
            status: draftStatus,
        });
        mdvToast.success(
            activeTab === "TRAINING_PROGRAM" ? "Đã tạo chương trình đào tạo" : "Đã tạo vị trí nội bộ",
            `${created.code} đã được thêm vào danh sách và lưu bền vững.`,
        );
        setCreateOpen(false);
    };

    const matchingLeads = useMemo(() => {
        if (!selectedProgram) return [];
        const formCode = selectedProgram.kind === "TRAINING_PROGRAM" ? "F06" : "F04";
        return leads
            .filter((l) => !l.erasedAt && l.formCode === formCode)
            .filter((l) => !l.programCode || l.programCode === selectedProgram.code)
            .slice(0, 5);
    }, [selectedProgram, leads]);

    return (
        <div className="flex flex-col gap-5">
            <Tabs
                selectedKey={activeTab}
                onSelectionChange={(k) => {
                    setActiveTab(String(k) as AdmissionsTab);
                    setSelectedProgram(null);
                }}
                className="gap-5"
            >
            <PageHeader
                title="Tuyển sinh & Nội bộ"
                subtitle="Chương trình đào tạo nghề liên kết (F06) và vị trí tuyển dụng nội bộ Minh Đức Vina (F04)"
                actions={
                    <>
                        <Button
                            color="secondary"
                            size="sm"
                            iconLeading={activeTab === "TRAINING_PROGRAM" ? GraduationHat02 : Users01}
                            onClick={() => navigate(`/leads?form=${activeFormCode}`)}
                        >
                            {activeTab === "TRAINING_PROGRAM" ? "Hồ sơ F06 (Tuyển sinh)" : "Hồ sơ F04 (Nội bộ)"}
                        </Button>
                        <Button
                            color="primary"
                            size="sm"
                            iconLeading={Plus}
                            onClick={openCreateDrawer}
                        >
                            {activeTab === "TRAINING_PROGRAM" ? "Tạo chương trình" : "Tạo vị trí"}
                        </Button>
                    </>
                }
                tabs={
                    <Tabs.List type="button-border" size="sm">
                        <Tabs.Item id="TRAINING_PROGRAM" badge={trainingCount}>
                            Đào tạo nghề (F06)
                        </Tabs.Item>
                        <Tabs.Item id="INTERNAL_OPENING" badge={internalCount}>
                            Tuyển dụng nội bộ (F04)
                        </Tabs.Item>
                    </Tabs.List>
                }
            />

            <Tabs.Panel id={activeTab} className="outline-none">
                <PageStateGate
                kind="table"
                emptyTitle="Chưa có chương trình hoặc vị trí nào"
                emptyDescription="Khôi phục dữ liệu mẫu để xem chương trình đào tạo nghề (F06) và tuyển dụng nội bộ (F04)."
            >
                <Card className="overflow-hidden">
                    <FilterBar
                        activeFilters={
                            searchQuery.trim()
                                ? [{ key: "q", label: `Từ khóa: ${searchQuery.trim()}`, onRemove: () => setSearchQuery("") }]
                                : []
                        }
                        onClearAll={searchQuery.trim() ? () => setSearchQuery("") : undefined}
                        searchSlot={
                            <div data-mdv-field>
                                <Input
                                    size="sm"
                                    icon={SearchLg}
                                    aria-label="Tìm chương trình hoặc vị trí"
                                    placeholder={
                                        !isMd
                                            ? "Tìm mã, tên..."
                                            : activeTab === "TRAINING_PROGRAM"
                                              ? "Tìm mã ngành, trường liên kết..."
                                              : "Tìm mã vị trí, bộ phận..."
                                    }
                                    value={searchQuery}
                                    onChange={setSearchQuery}
                                />
                            </div>
                        }
                        filtersSlot={
                            <Link
                                to={`/leads?form=${activeFormCode}`}
                                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-brand-secondary hover:underline"
                            >
                                <span>Xem toàn bộ hồ sơ {activeFormCode}</span>
                                <ArrowRight className="size-4" aria-hidden="true" />
                            </Link>
                        }
                    />

                    {filteredItems.length === 0 ? (
                        <div className="px-6 py-12">
                            <EmptyState size="sm">
                                <EmptyState.Header pattern="grid" patternSize="sm">
                                    <EmptyState.FeaturedIcon icon={SearchLg} color="gray" theme="light" />
                                </EmptyState.Header>
                                <EmptyState.Content>
                                    <EmptyState.Title>Không tìm thấy mục phù hợp</EmptyState.Title>
                                    <EmptyState.Description>Thử nhập từ khóa khác hoặc xóa bộ lọc.</EmptyState.Description>
                                </EmptyState.Content>
                                <EmptyState.Footer>
                                    <Button color="secondary" size="sm" onClick={() => setSearchQuery("")}>
                                        Xóa tìm kiếm
                                    </Button>
                                </EmptyState.Footer>
                            </EmptyState>
                        </div>
                    ) : (
                        <>
                            <div className="mdv-table-64 hidden md:block">
                                <Table
                                    aria-label={
                                        activeTab === "TRAINING_PROGRAM"
                                            ? "Danh sách chương trình đào tạo nghề F06"
                                            : "Danh sách vị trí tuyển dụng nội bộ F04"
                                    }
                                    size="md"
                                    selectionMode="none"
                                    onRowAction={(key) => {
                                        const found = allAdmissions.find((a) => a.id === String(key));
                                        if (found) setSelectedProgram(found);
                                    }}
                                >
                                    <Table.Header>
                                        <Table.Head
                                            id="title"
                                            isRowHeader
                                            label={activeTab === "TRAINING_PROGRAM" ? "Chương trình & Đơn vị liên kết" : "Vị trí & Đơn vị"}
                                            className="px-3.5 min-[1400px]:px-5"
                                        />
                                        <Table.Head
                                            id="location"
                                            label="Địa điểm"
                                            className="hidden px-3.5 lg:table-cell min-[1400px]:px-5"
                                        />
                                        <Table.Head
                                            id="window"
                                            label="Đợt tiếp nhận"
                                            className="hidden px-3.5 lg:table-cell min-[1400px]:px-5"
                                        />
                                        <Table.Head
                                            id="slots"
                                            label="Chỉ tiêu & Hồ sơ"
                                            className="px-3.5 min-[1400px]:px-5"
                                        />
                                        <Table.Head
                                            id="status"
                                            label="Trạng thái"
                                            className="px-3.5 min-[1400px]:px-5"
                                        />
                                        <Table.Head
                                            id="link"
                                            label="Hồ sơ liên quan"
                                            className="px-3.5 min-[1400px]:px-5"
                                        />
                                    </Table.Header>
                                    <Table.Body items={filteredItems}>
                                        {(item) => {
                                            const st = PROGRAM_STATUS_META[item.status];
                                            const formCode = item.kind === "TRAINING_PROGRAM" ? "F06" : "F04";
                                            return (
                                                <Table.Row id={item.id} className="cursor-pointer">
                                                    <Table.Cell className="max-w-[230px] px-3.5 xl:max-w-[260px] min-[1400px]:max-w-[300px] min-[1400px]:px-5">
                                                        <div className="max-w-[202px] xl:max-w-[232px] min-[1400px]:max-w-[260px]">
                                                            <p
                                                                title={item.title}
                                                                className="truncate text-[14px] leading-[20px] font-medium text-primary"
                                                            >
                                                                {item.title}
                                                            </p>
                                                            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] leading-[18px] text-tertiary">
                                                                <span className="font-mono-code shrink-0 font-medium whitespace-nowrap text-secondary">
                                                                    {item.code}
                                                                </span>
                                                                <span aria-hidden="true">·</span>
                                                                <span title={item.partnerOrUnit} className="truncate">
                                                                    {item.partnerOrUnit}
                                                                </span>
                                                            </p>
                                                        </div>
                                                    </Table.Cell>

                                                    <Table.Cell className="hidden max-w-[140px] px-3.5 text-[13px] leading-[18px] text-secondary lg:table-cell min-[1400px]:px-5">
                                                        {item.location}
                                                    </Table.Cell>

                                                    <Table.Cell className="tabular hidden max-w-[160px] px-3.5 text-[13px] leading-[18px] text-secondary lg:table-cell min-[1400px]:px-5">
                                                        {item.intakeWindow}
                                                    </Table.Cell>

                                                    <Table.Cell className="tabular px-3.5 whitespace-nowrap min-[1400px]:px-5">
                                                        <p className="text-[13px] leading-[18px] font-medium text-primary">
                                                            {item.slots} chỉ tiêu
                                                        </p>
                                                        <p className="text-[12px] leading-[18px] text-tertiary">
                                                            ({item.leadCount} hồ sơ)
                                                        </p>
                                                    </Table.Cell>

                                                    <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-5">
                                                        <StatusBadge
                                                            status={item.status}
                                                            labelOverride={st.label}
                                                            toneOverride={st.tone}
                                                        />
                                                    </Table.Cell>

                                                    <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-5">
                                                        <Link
                                                            to={`/leads?form=${formCode}`}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="text-[13px] font-medium text-brand-secondary hover:underline"
                                                        >
                                                            Xem hồ sơ {formCode} →
                                                        </Link>
                                                    </Table.Cell>
                                                </Table.Row>
                                            );
                                        }}
                                    </Table.Body>
                                </Table>
                            </div>

                            <div className="md:hidden">
                                <RowCardList
                                    items={filteredItems.map((item) => {
                                        const st = PROGRAM_STATUS_META[item.status];
                                        return {
                                            id: item.id,
                                            code: item.code,
                                            title: item.title,
                                            subtitle: `${item.partnerOrUnit} · ${item.location}`,
                                            badge: (
                                                <StatusBadge
                                                    status={item.status}
                                                    labelOverride={st.label}
                                                    toneOverride={st.tone}
                                                />
                                            ),
                                            metaLeft: `${item.slots} chỉ tiêu · ${item.leadCount} hồ sơ`,
                                            metaRight: item.intakeWindow,
                                            isSelected: selectedProgram?.id === item.id,
                                            onClick: () => setSelectedProgram(item),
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

            <MdvDrawer
                isOpen={Boolean(selectedProgram)}
                onOpenChange={(open) => {
                    if (!open) setSelectedProgram(null);
                }}
                width={560}
                title={selectedProgram?.code ?? ""}
                subtitle={selectedProgram?.title}
                headerLeading={
                    selectedProgram ? (
                        <StatusBadge
                            status={selectedProgram.status}
                            labelOverride={PROGRAM_STATUS_META[selectedProgram.status].label}
                            toneOverride={PROGRAM_STATUS_META[selectedProgram.status].tone}
                        />
                    ) : undefined
                }
                footer={
                    selectedProgram ? (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <Button color="secondary" size="sm" onClick={() => setSelectedProgram(null)}>
                                Đóng
                            </Button>
                            <Button
                                color="primary"
                                size="sm"
                                iconTrailing={ArrowRight}
                                onClick={() =>
                                    navigate(
                                        `/leads?form=${selectedProgram.kind === "TRAINING_PROGRAM" ? "F06" : "F04"}`,
                                    )
                                }
                            >
                                Mở hồ sơ {selectedProgram.kind === "TRAINING_PROGRAM" ? "F06" : "F04"}
                            </Button>
                        </div>
                    ) : undefined
                }
            >
                {selectedProgram ? (
                    <div className="flex flex-col gap-5">
                        <dl className="divide-y divide-secondary rounded-xl bg-[var(--mdv-surface-subtle)] px-4 ring-1 ring-secondary ring-inset">
                            <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[150px_1fr] sm:gap-3">
                                <dt className="text-[13px] text-tertiary">Phân luồng biểu mẫu</dt>
                                <dd className="text-[14px] font-medium text-primary">
                                    {selectedProgram.kind === "TRAINING_PROGRAM"
                                        ? "F06 — Hồ sơ tuyển sinh đào tạo nghề"
                                        : "F04 — Tuyển dụng nội bộ Minh Đức Vina"}
                                </dd>
                            </div>
                            <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[150px_1fr] sm:gap-3">
                                <dt className="text-[13px] text-tertiary">Đơn vị tổ chức</dt>
                                <dd className="text-[14px] font-medium text-primary">
                                    {selectedProgram.partnerOrUnit}
                                </dd>
                            </div>
                            <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[150px_1fr] sm:gap-3">
                                <dt className="text-[13px] text-tertiary">Địa điểm</dt>
                                <dd className="text-[14px] text-primary">{selectedProgram.location}</dd>
                            </div>
                            <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[150px_1fr] sm:gap-3">
                                <dt className="text-[13px] text-tertiary">Đợt tiếp nhận</dt>
                                <dd className="tabular text-[14px] font-medium text-primary">
                                    {selectedProgram.intakeWindow}
                                </dd>
                            </div>
                            <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[150px_1fr] sm:gap-3">
                                <dt className="text-[13px] text-tertiary">Chỉ tiêu dự kiến</dt>
                                <dd className="tabular text-[14px] font-medium text-primary">
                                    {selectedProgram.slots} chỉ tiêu · {selectedProgram.leadCount} hồ sơ đã tiếp nhận
                                </dd>
                            </div>
                        </dl>

                        <div className="flex flex-wrap items-end gap-3 rounded-xl bg-[var(--mdv-surface-subtle)] p-3.5 ring-1 ring-secondary ring-inset" data-mdv-field>
                            <div className="min-w-[180px] flex-1">
                                <Select
                                    label="Cập nhật trạng thái tiếp nhận"
                                    size="sm"
                                    selectedKey={selectedProgram.status}
                                    onSelectionChange={(k) => {
                                        const nextStatus = String(k) as AdmissionsProgram["status"];
                                        const updated = { ...selectedProgram, status: nextStatus };
                                        updateAdmissionProgram(updated);
                                        setSelectedProgram(updated);
                                        mdvToast.success("Đã cập nhật trạng thái chương trình", `${updated.code} -> ${PROGRAM_STATUS_META[nextStatus].label}`);
                                    }}
                                    items={PROGRAM_STATUS_OPTIONS}
                                >
                                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                </Select>
                            </div>
                        </div>

                        <div>
                            <div className="mb-2 flex items-center justify-between gap-2">
                                <h3 className="text-[14px] font-semibold text-primary">
                                    Hồ sơ tiếp nhận gần đây
                                </h3>
                                <Link
                                    to={`/leads?form=${selectedProgram.kind === "TRAINING_PROGRAM" ? "F06" : "F04"}`}
                                    className="text-[13px] font-medium text-brand-secondary hover:underline"
                                >
                                    Xem tất cả →
                                </Link>
                            </div>

                            {matchingLeads.length === 0 ? (
                                <p className="rounded-xl bg-[var(--mdv-surface-subtle)] px-4 py-5 text-center text-[13px] text-tertiary ring-1 ring-secondary ring-inset">
                                    Chưa có hồ sơ mẫu gắn trực tiếp mã này.
                                </p>
                            ) : (
                                <ul className="divide-y divide-secondary rounded-xl ring-1 ring-secondary ring-inset">
                                    {matchingLeads.map((lead) => (
                                        <li key={lead.id}>
                                            <Link
                                                to={`/leads?form=${lead.formCode}&open=${lead.referenceCode}`}
                                                className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-primary_hover"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-mono-code text-[12px] font-medium whitespace-nowrap text-secondary">
                                                        {lead.referenceCode}
                                                    </p>
                                                    <p className="truncate text-[14px] font-medium text-primary">
                                                        {lead.contactName}
                                                    </p>
                                                    <p className="tabular text-[12px] text-tertiary">
                                                        {maskPhone(lead.phoneE164)} · {lead.receivedDisplay}
                                                    </p>
                                                </div>
                                                <StatusBadge formCode={lead.formCode} status={lead.status} />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                ) : null}
            </MdvDrawer>

            <MdvDrawer
                isOpen={createOpen}
                onOpenChange={setCreateOpen}
                width={560}
                title={
                    activeTab === "TRAINING_PROGRAM"
                        ? `Tạo chương trình đào tạo (${nextAutoCode})`
                        : `Tạo vị trí nội bộ (${nextAutoCode})`
                }
                subtitle={
                    activeTab === "TRAINING_PROGRAM"
                        ? "Khởi tạo chương trình liên kết tuyển sinh (phân luồng biểu mẫu F06)"
                        : "Khởi tạo vị trí tuyển dụng nội bộ Minh Đức Vina (phân luồng biểu mẫu F04)"
                }
                headerLeading={
                    <StatusBadge
                        status={draftStatus}
                        labelOverride={PROGRAM_STATUS_META[draftStatus].label}
                        toneOverride={PROGRAM_STATUS_META[draftStatus].tone}
                    />
                }
                footer={
                    <div className="flex items-center justify-end gap-2">
                        <Button color="secondary" size="sm" onClick={() => setCreateOpen(false)}>
                            Hủy
                        </Button>
                        <Button color="primary" size="sm" onClick={handleCreateSubmit}>
                            {activeTab === "TRAINING_PROGRAM" ? "Tạo chương trình" : "Tạo vị trí"}
                        </Button>
                    </div>
                }
            >
                <div className="flex flex-col gap-4" data-mdv-field>
                    <Input
                        label={activeTab === "TRAINING_PROGRAM" ? "Tên chương trình đào tạo" : "Tên vị trí tuyển dụng nội bộ"}
                        size="sm"
                        isRequired
                        placeholder={
                            activeTab === "TRAINING_PROGRAM"
                                ? "Vd: Cao đẳng thực hành Cơ điện tử (Khóa 2027)"
                                : "Vd: Chuyên viên Điều phối Hiện trường KCN"
                        }
                        value={draftTitle}
                        onChange={(v) => {
                            setDraftTitle(v);
                            if (draftError) setDraftError(null);
                        }}
                    />

                    <Input
                        label={activeTab === "TRAINING_PROGRAM" ? "Trường / Đơn vị liên kết" : "Phòng ban / Văn phòng"}
                        size="sm"
                        isRequired
                        value={draftPartner}
                        onChange={(v) => {
                            setDraftPartner(v);
                            if (draftError) setDraftError(null);
                        }}
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Input
                            label="Địa điểm"
                            size="sm"
                            value={draftLocation}
                            onChange={setDraftLocation}
                        />
                        <Input
                            label="Đợt tiếp nhận"
                            size="sm"
                            value={draftWindow}
                            onChange={setDraftWindow}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Input
                            label="Chỉ tiêu dự kiến"
                            type="number"
                            size="sm"
                            value={draftSlots}
                            onChange={setDraftSlots}
                        />
                        <Select
                            label="Trạng thái"
                            size="sm"
                            selectedKey={draftStatus}
                            onSelectionChange={(k) => setDraftStatus(String(k) as AdmissionsProgram["status"])}
                            items={PROGRAM_STATUS_OPTIONS}
                        >
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>
                    </div>

                    {draftError ? (
                        <p role="alert" className="text-[13px] font-medium text-error-primary">
                            {draftError}
                        </p>
                    ) : null}
                </div>
            </MdvDrawer>
        </div>
    );
}
