import { useState } from "react";
import { AlertTriangle, CheckCircle, Moon01, Plus, SearchLg, Sun } from "@untitledui/icons";
import { Table } from "@/components/application/table/table";
import { Tabs } from "@/components/application/tabs/tabs";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { Toggle } from "@/components/base/toggle/toggle";
import { useCmsStore } from "@/data/store";
import { BarList } from "./BarList";
import { Card, CardBody, CardHeader } from "./Card";
import { InlineAlert } from "./InlineAlert";
import { LocaleCoverage } from "./LocaleCoverage";
import { MetricCard } from "./MetricCard";
import { PaginationCardMinimal } from "./PaginationCardMinimal";
import { RowCardList } from "./RowCardList";
import { DashboardSkeleton } from "./Skeleton";
import { DuplicateHoldBadge, ScopeBadge, StatusBadge } from "./StatusBadge";
import { Timeline } from "./Timeline";

const SEMANTIC_SURFACE_TOKENS = [
    { name: "Canvas", cssVar: "--mdv-canvas-bg", lightHex: "#F9FAFB", darkHex: "#111113" },
    { name: "Sidebar / Header", cssVar: "--mdv-header-bg", lightHex: "#FFFFFF", darkHex: "#141417" },
    { name: "Surface Primary", cssVar: "--color-bg-primary", lightHex: "#FFFFFF", darkHex: "#18181B" },
    { name: "Surface Elevated", cssVar: "--mdv-surface-elevated", lightHex: "#FFFFFF", darkHex: "#1C1C20" },
    { name: "Surface Subtle", cssVar: "--mdv-surface-subtle", lightHex: "#F9FAFB", darkHex: "#1E1E22" },
    { name: "Input Surface", cssVar: "--mdv-input-bg", lightHex: "#FFFFFF", darkHex: "#141417" },
    { name: "Surface Hover", cssVar: "--mdv-surface-hover", lightHex: "#F9FAFB", darkHex: "#222227" },
    { name: "Border Subtle", cssVar: "--mdv-border-subtle", lightHex: "#EAECF0", darkHex: "#27272D" },
    { name: "Border Interactive", cssVar: "--color-border-primary", lightHex: "#D0D5DD", darkHex: "#3F3F49" },
    { name: "Selected Nav", cssVar: "--mdv-nav-active-bg", lightHex: "#EEF3FE", darkHex: "#172540" },
];

const BRAND_AND_CHART_TOKENS = [
    { name: "Brand Solid", cssVar: "--color-bg-brand-solid", lightHex: "#1F4FA8", darkHex: "#255CC2" },
    { name: "Brand Text", cssVar: "--color-text-brand-secondary", lightHex: "#1B438F", darkHex: "#85A9F8" },
    { name: "Focus Ring", cssVar: "--color-focus-ring", lightHex: "#3D6DD8", darkHex: "#5B8DF0" },
    { name: "Chart Primary", cssVar: "--mdv-chart-series-primary", lightHex: "#1F4FA8", darkHex: "#6695F5" },
    { name: "Chart Prior", cssVar: "--mdv-chart-series-prior", lightHex: "#7A8699", darkHex: "#858594" },
    { name: "Chart Axis", cssVar: "--mdv-chart-axis", lightHex: "#475467", darkHex: "#A1A1AA" },
    { name: "Chart Grid", cssVar: "--mdv-chart-grid", lightHex: "#EAECF0", darkHex: "#2B2B33" },
    { name: "Text Primary", cssVar: "--color-text-primary", lightHex: "#101828", darkHex: "#F4F4F5" },
    { name: "Text Secondary", cssVar: "--color-text-secondary", lightHex: "#344054", darkHex: "#D4D4D8" },
    { name: "Text Tertiary", cssVar: "--color-text-tertiary", lightHex: "#475467", darkHex: "#A1A1AA" },
];

export function Specimen() {
    const { darkMode, toggleDarkMode } = useCmsStore();
    const [selectedForm, setSelectedForm] = useState<string>("F03");
    const [page, setPage] = useState(1);
    const [toggleChecked, setToggleChecked] = useState(true);
    const [checkboxChecked, setCheckboxChecked] = useState(true);

    return (
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-6 md:px-8">
            <header className="flex flex-col gap-3 border-b border-secondary pb-5 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-[24px] leading-[32px] font-semibold tracking-[-0.012em] text-primary">
                        Bảng chuẩn thị giác V5.1 — Giao diện Sáng &amp; Tối (D1 Graphite)
                    </h1>
                    <p className="mt-1 text-[15px] leading-[22px] text-tertiary">
                        Untitled UI MIT · Semantic Dual-Theme Tokens · Inter Variable (opsz + cv02–04) · Source Serif 4 · Geist Mono
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                        color="secondary"
                        size="sm"
                        iconLeading={darkMode ? Sun : Moon01}
                        onClick={toggleDarkMode}
                    >
                        {darkMode ? "Đang xem: Dark Mode (D1)" : "Đang xem: Light Mode"}
                    </Button>
                    <Button color="primary" size="sm" iconLeading={Plus}>
                        Hành động chính
                    </Button>
                </div>
            </header>

            {/* Typography specimen */}
            <Card>
                <CardHeader
                    title="Kiểu chữ & dấu tiếng Việt (Inter Variable + Source Serif 4 + Geist Mono)"
                    subtitle="Kiểm chứng opsz, trọng lượng tối đa 600 trong giao diện quản trị và độ tương phản ở cả 2 chế độ"
                />
                <CardBody className="flex flex-col gap-5">
                    <div>
                        <p className="text-[12px] leading-[18px] font-medium text-quaternary">Page title · 24/32 · 600 · Inter Variable</p>
                        <p id="specimen-ui-title" className="mt-1 text-[24px] leading-[32px] font-semibold tracking-[-0.012em] text-primary">
                            Đức, ưu tiên, ổn định, Nghệ, chuyển đổi số — ể ừ ỗ ệ ữ ậ ổ ấ
                        </p>
                    </div>
                    <div>
                        <p className="text-[12px] leading-[18px] font-medium text-quaternary">Body UI · 14/20 · 400 · Inter Variable (EN &amp; VI)</p>
                        <p id="specimen-ui-body" className="mt-1 text-[14px] leading-[20px] font-normal text-secondary">
                            Quy trình tiếp nhận hồ sơ ứng tuyển và nhu cầu nhân lực doanh nghiệp FDI khu vực Bắc Ninh, Hải Phòng. Clean tabular figures: 0123456789 · 1,240 words.
                        </p>
                    </div>
                    <div>
                        <p className="text-[12px] leading-[18px] font-medium text-quaternary">Opsz comparison · 12px vs 32px</p>
                        <div className="mt-1 flex flex-col gap-1">
                            <span id="specimen-opsz-12" className="text-[12px] leading-[18px] font-medium text-secondary">
                                MINH DUC VINA OPERATIONAL SYSTEM
                            </span>
                            <span id="specimen-opsz-32" className="text-[32px] leading-[40px] font-semibold tracking-[-0.02em] text-primary">
                                MINH DUC VINA OPERATIONAL SYSTEM
                            </span>
                        </div>
                    </div>
                    <div className="border-t border-secondary pt-5">
                        <p className="text-[12px] leading-[18px] font-medium text-quaternary">Editorial Title · 40/50 · 600 · Source Serif 4 Variable</p>
                        <p id="specimen-editorial-title" className="font-editorial mt-1 text-[30px] leading-[38px] font-semibold tracking-[-0.015em] text-primary md:text-[40px] md:leading-[50px]">
                            Dấu ấn kết nối nhân lực kỹ thuật cao tại Diễn đàn Công nghiệp 2026
                        </p>
                        <p id="specimen-editorial-body" className="font-editorial mt-2 max-w-[720px] text-[18px] leading-[31px] text-primary">
                            Nghệ An, Bắc Ninh và Hải Phòng ưu tiên ổn định nguồn nhân lực chất lượng cao phục vụ dây chuyền điện tử phòng sạch và cơ khí chính xác.
                        </p>
                    </div>
                    <div className="border-t border-secondary pt-4">
                        <p className="text-[12px] leading-[18px] font-medium text-quaternary">Reference code · 13/20 · 500 · Geist Mono</p>
                        <p id="specimen-mono-code" className="font-mono-code mt-1 text-[13px] leading-[20px] font-medium text-primary">
                            MDV-F03-9X2P1L · MDV-F01-7K4M2P · JOB-2026-01
                        </p>
                    </div>
                </CardBody>
            </Card>

            {/* Semantic Tokens */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader
                        title="Hệ thống bề mặt & đường viền (Semantic Surfaces)"
                        subtitle={darkMode ? "Đang hiển thị bậc D1 Graphite (#111113 -> #1E1E22)" : "Đang hiển thị bậc Sáng (#F9FAFB -> #FFFFFF)"}
                    />
                    <CardBody>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                            {SEMANTIC_SURFACE_TOKENS.map((t) => (
                                <div key={t.cssVar} className="flex flex-col gap-1">
                                    <div
                                        className="h-10 rounded-lg ring-1 ring-primary ring-inset"
                                        style={{ backgroundColor: `var(${t.cssVar})` }}
                                    />
                                    <span className="truncate text-[12px] font-medium text-primary" title={t.name}>
                                        {t.name}
                                    </span>
                                    <span className="font-mono-code text-[11px] text-tertiary">
                                        {darkMode ? t.darkHex : t.lightHex}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardBody>
                </Card>

                <Card>
                    <CardHeader
                        title="Thương hiệu, Chữ & Biểu đồ (Brand, Text & Charts)"
                        subtitle="Tất cả giá trị tự chuyển đổi qua biến CSS — không phụ thuộc dark:*"
                    />
                    <CardBody>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                            {BRAND_AND_CHART_TOKENS.map((t) => (
                                <div key={t.cssVar} className="flex flex-col gap-1">
                                    <div
                                        className="h-10 rounded-lg ring-1 ring-primary ring-inset"
                                        style={{ backgroundColor: `var(${t.cssVar})` }}
                                    />
                                    <span className="truncate text-[12px] font-medium text-primary" title={t.name}>
                                        {t.name}
                                    </span>
                                    <span className="font-mono-code text-[11px] text-tertiary">
                                        {darkMode ? t.darkHex : t.lightHex}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardBody>
                </Card>
            </div>

            {/* Interactive Controls & State Matrix */}
            <Card>
                <CardHeader
                    title="Ma trận trạng thái thành phần (Buttons, Inputs, Toggles, Badges)"
                    subtitle="Kiểm chứng Default / Focus / Disabled / Invalid / Semantic Badges ở cả Light và Dark Mode"
                />
                <CardBody className="flex flex-col gap-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <Button color="primary" size="md">Hành động chính</Button>
                        <Button color="secondary" size="md">Hành động phụ</Button>
                        <Button color="tertiary" size="md">Tùy chọn</Button>
                        <Button color="link-color" size="md">Xem chi tiết</Button>
                        <Button color="primary-destructive" size="md">Xóa dữ liệu</Button>
                        <Button color="secondary-destructive" size="md">Từ chối</Button>
                        <Button color="primary" size="md" isDisabled>Vô hiệu</Button>
                        <Button color="secondary" size="md" isLoading showTextWhileLoading>Đang xử lý</Button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3" data-mdv-field>
                        <Input label="Tìm kiếm hồ sơ (Default)" placeholder="Nhập mã MDV hoặc tên..." icon={SearchLg} size="sm" />
                        <Input
                            label="Trường báo lỗi (Invalid)"
                            placeholder="Nhập địa chỉ email"
                            value="admin-invalid"
                            isInvalid
                            hint="Định dạng email không hợp lệ"
                            size="sm"
                        />
                        <Select
                            label="Biểu mẫu tiếp nhận"
                            size="sm"
                            selectedKey={selectedForm}
                            onSelectionChange={(k) => setSelectedForm(String(k))}
                            items={[
                                { id: "F01", label: "F01 — Doanh nghiệp" },
                                { id: "F03", label: "F03 — Ứng tuyển" },
                                { id: "F06", label: "F06 — Tuyển sinh" },
                            ]}
                        >
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="flex flex-col gap-2 rounded-lg bg-[var(--mdv-surface-subtle)] p-3 ring-1 ring-secondary ring-inset">
                            <Checkbox label="Hồ sơ ưu tiên (Checked)" size="sm" isSelected={checkboxChecked} onChange={setCheckboxChecked} />
                            <Checkbox label="Tùy chọn vô hiệu (Disabled)" size="sm" isDisabled />
                        </div>
                        <div className="flex flex-col gap-2 rounded-lg bg-[var(--mdv-surface-subtle)] p-3 ring-1 ring-secondary ring-inset">
                            <Toggle label="Đánh dấu bài viết nổi bật" size="sm" isSelected={toggleChecked} onChange={setToggleChecked} />
                            <Toggle label="Cấu hình bị khóa" size="sm" isDisabled />
                        </div>
                        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-[var(--mdv-surface-subtle)] p-3 ring-1 ring-secondary ring-inset">
                            <StatusBadge formCode="F01" status="NEW" />
                            <StatusBadge formCode="F01" status="CONTACTED" />
                            <StatusBadge formCode="F03" status="INTERVIEW_SCHEDULED" />
                            <StatusBadge formCode="F03" status="HIRED" />
                            <StatusBadge formCode="F04" status="REJECTED" />
                            <DuplicateHoldBadge />
                            <ScopeBadge kind="REAL" />
                            <ScopeBadge kind="DEMO" />
                            <ScopeBadge kind="NOT_ACTIVATED" />
                            <LocaleCoverage
                                locales={{ vi: "PUBLISHED", en: "APPROVED", "zh-Hans": "IN_REVIEW", ko: "DRAFT", ja: "MISSING" }}
                            />
                        </div>
                    </div>
                </CardBody>
            </Card>

            {/* Metric + BarList + Semantic Alerts + Timeline */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                    label="Hồ sơ mới"
                    value={60}
                    to="/leads"
                    delta={{ value: "+20%", direction: "up", tone: "success" }}
                    contextText="so với kỳ trước"
                />
                <MetricCard
                    label="Chờ xử lý"
                    value={34}
                    to="/leads?status=open"
                    delta={{ value: "2 giữ trùng", direction: "up", tone: "warning", hideIcon: true }}
                    contextText="21 quá 48 giờ"
                />
                <MetricCard label="Tin đang tuyển" value={11} to="/jobs" contextText="3 hết hạn ≤ 7 ngày" />
                <MetricCard label="Bài chờ xuất bản" value={2} to="/articles" contextText="1 lên lịch hôm nay" />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader title="Nguồn hồ sơ (30 ngày)" />
                    <CardBody>
                        <BarList
                            items={[
                                { key: "F03", label: "F03 Ứng tuyển", count: 24, pct: 40 },
                                { key: "F01", label: "F01 Doanh nghiệp", count: 15, pct: 25 },
                                { key: "F04", label: "F04 Nội bộ", count: 6, pct: 10 },
                                { key: "F06", label: "F06 Tuyển sinh", count: 6, pct: 10 },
                                { key: "F05", label: "F05 Tư vấn", count: 5, pct: 8 },
                                { key: "F02", label: "F02 Liên hệ", count: 4, pct: 7 },
                            ]}
                        />
                    </CardBody>
                </Card>

                <Card>
                    <CardHeader title="Cảnh báo ngữ nghĩa & Lịch sử xử lý" />
                    <CardBody className="flex flex-col gap-3">
                        <InlineAlert
                            variant="info"
                            title="Thông báo hệ thống (Info)"
                            description="Cảnh báo ngữ nghĩa sử dụng biến CSS riêng, đảm bảo độ tương phản cao trong cả 2 chế độ."
                        />
                        <InlineAlert
                            variant="warning"
                            title="Cảnh báo trùng lặp F03 (Warning)"
                            description="Phát hiện 2 hồ sơ cùng SĐT + JOB-2026-01 đang được tạm giữ khỏi xuất dữ liệu."
                        />
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <InlineAlert variant="success" compact title="Đã duyệt xuất bản (Success)" />
                            <InlineAlert variant="error" compact title="Thiếu văn bản Alt (Error)" />
                        </div>
                        <Timeline
                            items={[
                                { id: "t1", actor: "Hoàng Nam", time: "04/12/2026 08:30", summary: "Hoàng Nam chuyển sang Hẹn phỏng vấn", tone: "brand" },
                                { id: "t2", actor: "Hệ thống", time: "03/12/2026 09:22", summary: "Tiếp nhận từ biểu mẫu Ứng tuyển", tone: "gray" },
                            ]}
                        />
                    </CardBody>
                </Card>
            </div>

            {/* Table sample */}
            <Card className="overflow-hidden">
                <CardHeader
                    title="Bảng mẫu danh sách hồ sơ"
                    actions={
                        <Tabs selectedKey="all">
                            <Tabs.List type="button-border" size="sm">
                                <Tabs.Item id="all">Tất cả</Tabs.Item>
                                <Tabs.Item id="f01">Doanh nghiệp</Tabs.Item>
                                <Tabs.Item id="f03">Ứng tuyển</Tabs.Item>
                            </Tabs.List>
                            <Tabs.Panel id="all" className="sr-only" />
                        </Tabs>
                    }
                />
                <div className="mdv-table-64 hidden md:block">
                    <Table aria-label="Bảng mẫu hồ sơ" size="md">
                        <Table.Header>
                            <Table.Head id="code" label="Mã hồ sơ" isRowHeader />
                            <Table.Head id="name" label="Người gửi / Doanh nghiệp" />
                            <Table.Head id="status" label="Trạng thái" />
                            <Table.Head id="time" label="Tiếp nhận" />
                        </Table.Header>
                        <Table.Body>
                            <Table.Row id="r1">
                                <Table.Cell className="whitespace-nowrap">
                                    <span className="font-mono-code text-[13px] font-medium text-primary">MDV-F03-9X2P1L</span>
                                </Table.Cell>
                                <Table.Cell>
                                    <span className="font-medium text-primary">Trần Thị Phương Uyên</span>
                                </Table.Cell>
                                <Table.Cell>
                                    <DuplicateHoldBadge />
                                </Table.Cell>
                                <Table.Cell className="tabular whitespace-nowrap text-tertiary">04/12 05:12</Table.Cell>
                            </Table.Row>
                            <Table.Row id="r2">
                                <Table.Cell className="whitespace-nowrap">
                                    <span className="font-mono-code text-[13px] font-medium text-primary">MDV-F01-7K4M2P</span>
                                </Table.Cell>
                                <Table.Cell>
                                    <span className="font-medium text-primary">Nguyễn Văn Minh Quân</span>
                                </Table.Cell>
                                <Table.Cell>
                                    <StatusBadge formCode="F01" status="NEW" />
                                </Table.Cell>
                                <Table.Cell className="tabular whitespace-nowrap text-tertiary">04/12 06:22</Table.Cell>
                            </Table.Row>
                        </Table.Body>
                    </Table>
                </div>
                <div className="md:hidden">
                    <RowCardList
                        items={[
                            {
                                id: "r1",
                                code: "MDV-F03-9X2P1L",
                                title: "Trần Thị Phương Uyên",
                                subtitle: "JOB-2026-01 · Lắp ráp linh kiện điện tử",
                                badge: <DuplicateHoldBadge />,
                                metaLeft: "Hoàng Nam",
                                metaRight: "04/12 05:12",
                            },
                            {
                                id: "r2",
                                code: "MDV-F01-7K4M2P",
                                title: "Nguyễn Văn Minh Quân",
                                subtitle: "KCN Yên Phong · 120 nhân sự lắp ráp",
                                badge: <StatusBadge formCode="F01" status="NEW" />,
                                metaLeft: "Chưa phân công",
                                metaRight: "04/12 06:22",
                            },
                        ]}
                    />
                </div>
                <PaginationCardMinimal page={page} pageSize={10} totalItems={60} onPageChange={setPage} />
            </Card>

            {/* Loading skeleton sample */}
            <Card>
                <CardHeader title="Mẫu trạng thái đang tải (Skeleton)" badge={<CheckCircle className="size-4 text-fg-success-primary" />} />
                <CardBody>
                    <div data-specimen-demo="skeleton">
                        <DashboardSkeleton />
                    </div>
                </CardBody>
            </Card>

            <div className="flex items-center gap-2 text-[12px] text-tertiary">
                <AlertTriangle className="size-4" />
                <span>Dữ liệu mẫu phục vụ kiểm chứng Dual-Theme V5.1.</span>
            </div>
        </div>
    );
}
