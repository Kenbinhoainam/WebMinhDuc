import { useMemo, useState } from "react";
import { BarChart01, Copy03, Download01, Eye, ShieldTick } from "@untitledui/icons";
import { useNavigate } from "react-router";
import { Table } from "@/components/application/table/table";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { RadioButton, RadioGroup } from "@/components/base/radio-buttons/radio-buttons";
import { Select } from "@/components/base/select/select";
import {
    Card,
    CardBody,
    CardHeader,
    InlineAlert,
    MdvModal,
    PageStateGate,
    RowCardList,
    ScopeBadge,
    StatusBadge,
    mdvToast,
} from "@/components/mdv";
import {
    buildLeadExportRow,
    summarizeLeadExportScope,
    type ExportDatasetScope,
    type ExportPiiMode,
} from "@/data/exportPipeline";
import { type ExportRunRecord } from "@/data/fixture";
import { FORM_META, FORM_ORDER, getStatusMeta, type FormCode } from "@/data/lifecycles";
import {
    ROLE_LABELS,
    ROLE_SHORT_LABELS,
    SIMULATED_ROLE_ORDER,
    hasPiiPermission,
    maskPhoneForStorage,
    type SimulatedRole,
} from "@/data/piiPolicy";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { neutralizeSpreadsheetString } from "@/utils/xlsxExport";

type ManualExportFormat = "CSV" | "XLSX";

const FORMULA_EXAMPLES = [
    { raw: "=CMD|'/C calc'!A0", label: "Lệnh công thức =" },
    { raw: "+SUM(A1:A2)", label: "Biểu thức +" },
    { raw: "-2+3", label: "Biểu thức -" },
    { raw: "@SUM(1,2)", label: "Hàm @" },
];

export function neutralizeFormulaCell(raw: string): string {
    return neutralizeSpreadsheetString(raw);
}

function triggerBlobDownload(filename: string, blob: Blob) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const EXPORT_STATUS_META: Record<
    ExportRunRecord["status"],
    { label: string; tone: "brand" | "warning" | "gray" | "success" | "error" }
> = {
    COMPLETED: { label: "Hoàn tất", tone: "success" },
    BLOCKED_NOT_ACTIVATED: { label: "Chưa kích hoạt", tone: "gray" },
    PARTIAL_FAILED: { label: "Lỗi một phần", tone: "warning" },
};

export function ExportsScreen() {
    const navigate = useNavigate();
    const {
        leads,
        exportRuns,
        clock,
        simulatedRole,
        setSimulatedRole,
        executeAuthorizedExport,
        recordPiiSync,
    } = useCmsStore();

    const [scope, setScope] = useState<ExportDatasetScope>("ALL");
    const [format, setFormat] = useState<ManualExportFormat>("CSV");
    const [piiMode, setPiiMode] = useState<ExportPiiMode>("MASKED");
    const [piiConfirmed, setPiiConfirmed] = useState(true);
    const [confirmError, setConfirmError] = useState<string | null>(null);
    const [exportPermissionError, setExportPermissionError] = useState<string | null>(null);
    const [syncBanner, setSyncBanner] = useState<{ tone: "info" | "error"; message: string } | null>(null);
    const [sheetsModalOpen, setSheetsModalOpen] = useState(false);
    const [sheetsActiveTab, setSheetsActiveTab] = useState<FormCode>("F01");

    const canExportFullSynthetic = hasPiiPermission(simulatedRole, "PII_EXPORT");
    const canSyncSheets = hasPiiPermission(simulatedRole, "PII_SYNC");

    const roleOptions = useMemo(
        () => SIMULATED_ROLE_ORDER.map((r) => ({ id: r, label: ROLE_LABELS[r] })),
        [],
    );

    const datasetOptions = useMemo(
        () => [
            { id: "ALL", label: "Tất cả biểu mẫu (F01–F06)" },
            ...FORM_ORDER.map((fc) => ({
                id: fc,
                label: `${fc} — ${FORM_META[fc].fullLabel}`,
            })),
        ],
        [],
    );

    const preflight = useMemo(() => {
        const scoped = summarizeLeadExportScope(leads, scope);
        return {
            totalInScope: scoped.summary.exportableCount + scoped.summary.heldDuplicateCount + scoped.summary.mergedSkippedCount,
            erasedExcluded: scoped.summary.erasedExcluded,
            heldDuplicateLeads: scoped.heldDuplicateLeads,
            mergedSkippedLeads: scoped.mergedSkippedLeads,
            exportableLeads: scoped.exportableLeads,
            summary: scoped.summary,
        };
    }, [leads, scope]);

    const datasetLabel =
        scope === "ALL" ? "Tất cả biểu mẫu (F01–F06)" : `${scope} (${FORM_META[scope].shortLabel})`;

    const handleExport = () => {
        if (!piiConfirmed) {
            const msg = "Vui lòng xác nhận đã kiểm tra quy tắc bảo vệ PII và giữ trùng F03 trước khi xuất.";
            setConfirmError(msg);
            mdvToast.error("Chưa xác nhận kiểm tra PII", msg);
            return;
        }
        setConfirmError(null);
        setExportPermissionError(null);

        const result = executeAuthorizedExport({
            scope,
            mode: piiMode,
            format,
            datasetLabel,
            heldCount: preflight.heldDuplicateLeads.length,
        });

        if (!result.ok) {
            setExportPermissionError(result.message);
            mdvToast.error("Từ chối xuất dữ liệu PII", result.message);
            return;
        }

        const dateSlug = clock.todayIso().replaceAll("-", "");
        const modeSuffix = result.mode === "FULL_SYNTHETIC" ? "synthetic" : "masked";
        if (format === "CSV") {
            const filename = `minhduc-leads-${scope.toLowerCase()}-${modeSuffix}-${dateSlug}.csv`;
            triggerBlobDownload(filename, new Blob([result.csvContent], { type: "text/csv;charset=utf-8;" }));
        } else {
            const filename = `minhduc-leads-${scope.toLowerCase()}-${modeSuffix}-${dateSlug}.xlsx`;
            triggerBlobDownload(filename, result.xlsxBlob);
        }

        mdvToast.success(
            format === "CSV" ? "Đã tạo tệp xuất CSV" : "Đã tạo tệp Excel (.xlsx) thực tế",
            `Xuất ${result.summary.exportableCount} hồ sơ (${result.summary.syntheticCount} tổng hợp, ${result.summary.maskedOnlyCount} giữ che · loại trừ ${preflight.heldDuplicateLeads.length} giữ trùng F03).`,
        );
    };

    const handleDownloadSheetsWorkbook = () => {
        if (!piiConfirmed) {
            const msg = "Vui lòng xác nhận đã kiểm tra quy tắc bảo vệ PII và giữ trùng F03 trước khi xuất.";
            setConfirmError(msg);
            mdvToast.error("Chưa xác nhận kiểm tra PII", msg);
            return;
        }
        setConfirmError(null);
        setExportPermissionError(null);

        const result = executeAuthorizedExport({
            scope: "ALL",
            mode: piiMode,
            format: "XLSX",
            datasetLabel: "Workbook 6 tab F01–F06 (Sheets mô phỏng)",
            heldCount: preflight.heldDuplicateLeads.length,
        });

        if (!result.ok) {
            setExportPermissionError(result.message);
            mdvToast.error("Từ chối xuất workbook 6 tab", result.message);
            return;
        }

        const dateSlug = clock.todayIso().replaceAll("-", "");
        const modeSuffix = result.mode === "FULL_SYNTHETIC" ? "synthetic" : "masked";
        triggerBlobDownload(`minhduc-sheets-6tabs-${modeSuffix}-${dateSlug}.xlsx`, result.xlsxBlob);
        mdvToast.success(
            "Đã tải workbook 6 tab (.xlsx)",
            `${result.summary.exportableCount} hồ sơ hợp lệ (${result.mode === "FULL_SYNTHETIC" ? "tổng hợp cho bản mẫu, giữ che bản công khai" : "che PII chuẩn"}).`,
        );
    };

    const handleSheetsSync = () => {
        const res = recordPiiSync({
            datasetLabel: "Đồng bộ mô phỏng Google Sheets 6 tab F01–F06",
            rowCount: sheetsPreviewTabs.reduce((s, t) => s + t.rows.length, 0),
            heldCount: preflight.heldDuplicateLeads.length,
            mode: piiMode,
        });
        if (!res.ok) {
            setSyncBanner({ tone: "error", message: res.message });
            mdvToast.error("Từ chối đồng bộ mô phỏng", res.message);
            return;
        }
        setSyncBanner({ tone: "info", message: res.message });
        mdvToast.success("Đã ghi nhận đồng bộ mô phỏng", res.message);
    };

    const sheetsPreviewTabs = useMemo(
        () =>
            FORM_ORDER.map((fc) => {
                const tabRows = leads.filter(
                    (l) =>
                        !l.erasedAt &&
                        l.formCode === fc &&
                        l.exportHold !== "DUPLICATE_REVIEW" &&
                        l.status !== "MERGED" &&
                        l.exportHold !== "MERGED_SKIP",
                );
                return { formCode: fc, label: `${fc} (${tabRows.length})`, rows: tabRows };
            }),
        [leads],
    );

    return (
        <div className="flex flex-col gap-6">
            <PageHeader
                title="Xuất dữ liệu"
                subtitle="Kiểm tra tiền xuất, lọc bỏ hồ sơ giữ trùng F03 và vô hiệu hóa công thức bảng tính"
                actions={
                    <>
                        {preflight.heldDuplicateLeads.length > 0 ? (
                            <Button
                                color="secondary"
                                size="sm"
                                iconLeading={Copy03}
                                onClick={() => navigate("/leads/duplicates")}
                            >
                                Rà soát trùng lặp ({preflight.heldDuplicateLeads.length})
                            </Button>
                        ) : null}
                        <Button
                            color="secondary"
                            size="sm"
                            iconLeading={BarChart01}
                            onClick={() => navigate("/reports")}
                        >
                            Xem báo cáo
                        </Button>
                    </>
                }
            />

            <PageStateGate
                kind="table"
                emptyTitle="Chưa có dữ liệu xuất"
                emptyDescription="Khôi phục dữ liệu mẫu để thực hiện kiểm tra tiền xuất và tải CSV."
            >
                <div className="flex flex-col gap-6">
                    {/* Preflight Summary Card */}
                    <Card>
                        <CardHeader
                            title="Kiểm tra tiền xuất (Preflight)"
                            subtitle={`Phạm vi đang chọn: ${datasetLabel}`}
                            actions={
                                preflight.heldDuplicateLeads.length > 0 ? (
                                    <Button
                                        color="secondary"
                                        size="sm"
                                        onClick={() => navigate("/leads/duplicates")}
                                    >
                                        Xử lý {preflight.heldDuplicateLeads.length} giữ trùng F03
                                    </Button>
                                ) : undefined
                            }
                        />
                        <CardBody className="flex flex-col gap-4">
                            <div className="grid grid-cols-1 divide-y divide-secondary rounded-lg border border-secondary bg-[var(--mdv-surface-bg)] md:grid-cols-4 md:divide-x md:divide-y-0">
                                <div className="p-4">
                                    <p className="text-[13px] leading-[18px] text-tertiary">
                                        Tổng hồ sơ trong phạm vi
                                    </p>
                                    <p className="tabular mt-1.5 text-[24px] leading-[32px] font-semibold text-primary">
                                        {preflight.totalInScope}
                                    </p>
                                </div>

                                <div className="p-4">
                                    <p className="text-[13px] leading-[18px] text-tertiary">
                                        Hồ sơ hợp lệ sẽ xuất
                                    </p>
                                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                                        <span className="tabular text-[24px] leading-[32px] font-semibold text-primary">
                                            {preflight.exportableLeads.length}
                                        </span>
                                        <Badge type="pill-color" size="sm" color="brand">
                                            Hợp lệ xuất
                                        </Badge>
                                    </div>
                                </div>

                                <div className="p-4">
                                    <p className="text-[13px] leading-[18px] text-tertiary">
                                        F03 giữ trùng (loại trừ)
                                    </p>
                                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                                        <span className="tabular text-[24px] leading-[32px] font-semibold text-primary">
                                            {preflight.heldDuplicateLeads.length}
                                        </span>
                                        <Badge type="pill-color" size="sm" color="warning">
                                            Giữ trùng F03
                                        </Badge>
                                    </div>
                                </div>

                                <div className="p-4">
                                    <p className="text-[13px] leading-[18px] text-tertiary">
                                        Hồ sơ đã gộp (MERGED) bỏ qua
                                    </p>
                                    <p className="tabular mt-1.5 text-[24px] leading-[32px] font-semibold text-primary">
                                        {preflight.mergedSkippedLeads.length}
                                    </p>
                                </div>
                            </div>

                            {preflight.heldDuplicateLeads.length > 0 ? (
                                <InlineAlert
                                    variant="warning"
                                    title={`${preflight.heldDuplicateLeads.length} hồ sơ F03 ở trạng thái DUPLICATE_REVIEW sẽ tự động bị loại khỏi tệp xuất`}
                                    description={
                                        <>
                                            Mã đang tạm giữ:{" "}
                                            {preflight.heldDuplicateLeads.map((l, idx) => (
                                                <span key={l.id}>
                                                    {idx > 0 ? ", " : null}
                                                    <span className="font-mono-code font-medium whitespace-nowrap text-primary">
                                                        {l.referenceCode}
                                                    </span>
                                                </span>
                                            ))}
                                            . Hãy đối chiếu thủ công tại Hồ sơ trùng lặp nếu cần mở khóa trước khi xuất.
                                        </>
                                    }
                                />
                            ) : null}
                        </CardBody>
                    </Card>

                    {/* Configurator + Formula Injection Security Callout */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <Card className="min-w-0">
                            <CardHeader
                                title="Cấu hình xuất tệp thủ công"
                                subtitle="Chọn chế độ bảo vệ PII (che mặc định hoặc tổng hợp đầy đủ cho vai trò được phép)"
                            />
                            <CardBody className="flex flex-col gap-5" data-mdv-field>
                                <Select
                                    label="Vai trò mô phỏng (Kiểm soát PII)"
                                    size="sm"
                                    selectedKey={simulatedRole}
                                    onSelectionChange={(k) => {
                                        setSimulatedRole(String(k) as SimulatedRole);
                                        setExportPermissionError(null);
                                        setSyncBanner(null);
                                    }}
                                    items={roleOptions}
                                >
                                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                </Select>

                                <Select
                                    label="Phạm vi biểu mẫu"
                                    size="sm"
                                    selectedKey={scope}
                                    onSelectionChange={(k) => setScope(String(k) as ExportDatasetScope)}
                                    items={datasetOptions}
                                >
                                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                </Select>

                                <div className="flex flex-col gap-2">
                                    <p className="text-[14px] leading-[20px] font-medium text-secondary">
                                        Chế độ dữ liệu PII
                                    </p>
                                    <RadioGroup
                                        aria-label="Chọn chế độ dữ liệu PII khi xuất"
                                        value={piiMode}
                                        onChange={(val) => {
                                            setPiiMode(val as ExportPiiMode);
                                            setExportPermissionError(null);
                                        }}
                                    >
                                        <RadioButton
                                            value="MASKED"
                                            label="Chuẩn đã che PII (MASKED)"
                                            hint="Mặc định an toàn — chỉ xuất SĐT dạng +84 ••• ••• XXX và email che."
                                        />
                                        <RadioButton
                                            value="FULL_SYNTHETIC"
                                            label="Tổng hợp đầy đủ cho người được cấp quyền (FULL_SYNTHETIC)"
                                            hint={`Xuất SĐT dạng chuỗi giữ số 0 đầu (09000000xx) cho hồ sơ mẫu (${preflight.summary.syntheticCount}); hồ sơ công khai (${preflight.summary.maskedOnlyCount}) luôn giữ che một phần. Yêu cầu quyền PII_EXPORT (${canExportFullSynthetic ? "ĐƯỢC PHÉP" : "BỊ HẠN CHẾ"}).`}
                                        />
                                    </RadioGroup>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <p className="text-[14px] leading-[20px] font-medium text-secondary">
                                        Định dạng tệp
                                    </p>
                                    <RadioGroup
                                        aria-label="Chọn định dạng tệp xuất"
                                        value={format}
                                        onChange={(val) => setFormat(val as ManualExportFormat)}
                                    >
                                        <RadioButton
                                            value="CSV"
                                            label="CSV (UTF-8 BOM)"
                                            hint="Tương thích Excel tiếng Việt, có tiền tố BOM và vô hiệu hóa công thức."
                                        />
                                        <RadioButton
                                            value="XLSX"
                                            label="XLSX (Excel .xlsx)"
                                            hint="Tải tệp Excel (.xlsx OOXML) giữ SĐT dạng chuỗi an toàn."
                                        />
                                    </RadioGroup>
                                </div>

                                <div className="rounded-lg bg-[var(--mdv-surface-subtle)] p-3 text-[12px] leading-[18px] text-secondary ring-1 ring-secondary ring-inset">
                                    Phân loại hỗn hợp trong phạm vi:{" "}
                                    <strong className="text-primary">{preflight.summary.syntheticCount}</strong> hồ sơ tổng hợp (Demo) ·{" "}
                                    <strong className="text-primary">{preflight.summary.maskedOnlyCount}</strong> hồ sơ công khai giữ che một phần (Dữ liệu gốc không được lưu trong môi trường demo).
                                </div>

                                <Checkbox
                                    size="sm"
                                    isSelected={piiConfirmed}
                                    onChange={(checked) => {
                                        setPiiConfirmed(checked);
                                        if (checked && confirmError) setConfirmError(null);
                                    }}
                                    label="Xác nhận đã rà soát thông tin PII (che mặc định hoặc tổng hợp có kiểm soát)"
                                    hint="Hồ sơ giữ trùng F03 và hồ sơ đã gộp (MERGED) tự động không xuất hiện trong tệp."
                                />

                                {confirmError ? (
                                    <p role="alert" className="text-[13px] font-medium text-error-primary">
                                        {confirmError}
                                    </p>
                                ) : null}

                                {exportPermissionError ? (
                                    <InlineAlert
                                        compact
                                        variant="error"
                                        title={exportPermissionError}
                                    />
                                ) : null}

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-secondary pt-4">
                                    <span className="tabular text-[13px] text-tertiary">
                                        Số dòng dự kiến: {preflight.exportableLeads.length} hồ sơ
                                    </span>
                                    <Button
                                        color="primary"
                                        size="md"
                                        iconLeading={Download01}
                                        onClick={handleExport}
                                    >
                                        {format === "CSV" ? "Tạo tệp xuất CSV" : "Tạo tệp xuất XLSX (mẫu)"}
                                    </Button>
                                </div>
                            </CardBody>
                        </Card>

                        <Card className="min-w-0">
                            <CardHeader
                                title="An toàn bảng tính (Chống tiêm công thức)"
                                subtitle="Mọi ô bắt đầu bằng =, +, -, @, tab hoặc CR đều tự động thêm dấu nháy đơn '"
                                badge={<ShieldTick className="size-5 text-success-primary" aria-hidden="true" />}
                            />
                            <CardBody className="flex min-w-0 flex-col gap-4">
                                <div className="overflow-x-auto rounded-lg ring-1 ring-secondary ring-inset">
                                    <table className="w-full border-collapse text-left text-[13px]">
                                        <thead>
                                            <tr className="h-10 border-b border-secondary bg-[var(--mdv-surface-subtle)]">
                                                <th scope="col" className="px-3.5 text-[12px] font-medium text-tertiary">
                                                    Trường hợp
                                                </th>
                                                <th scope="col" className="px-3.5 text-[12px] font-medium text-tertiary">
                                                    Giá trị gốc
                                                </th>
                                                <th scope="col" className="px-3.5 text-[12px] font-medium text-tertiary">
                                                    Sau vô hiệu hóa
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-secondary">
                                            {FORMULA_EXAMPLES.map((ex) => (
                                                <tr key={ex.raw} className="h-10">
                                                    <td className="px-3.5 text-tertiary">{ex.label}</td>
                                                    <td className="font-mono-code px-3.5 text-[12px] text-error-primary">
                                                        {ex.raw}
                                                    </td>
                                                    <td className="font-mono-code px-3.5 text-[12px] font-medium text-success-primary">
                                                        {neutralizeFormulaCell(ex.raw)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="min-w-0 rounded-lg bg-[var(--mdv-surface-subtle)] p-3.5 ring-1 ring-secondary ring-inset">
                                    <p className="text-[12px] font-medium text-secondary">
                                        Xem trước 3 dòng đầu sẽ xuất ({scope} · {piiMode === "FULL_SYNTHETIC" && canExportFullSynthetic ? "Tổng hợp đầy đủ" : "Che PII"}):
                                    </p>
                                    <ul className="mt-2 flex min-w-0 flex-col gap-1.5">
                                        {preflight.exportableLeads.slice(0, 3).map((lead) => {
                                            const built = buildLeadExportRow(
                                                lead,
                                                piiMode === "FULL_SYNTHETIC" && canExportFullSynthetic ? "FULL_SYNTHETIC" : "MASKED",
                                                simulatedRole,
                                            );
                                            return (
                                                <li
                                                    key={lead.id}
                                                    className="font-mono-code truncate text-[12px] text-secondary"
                                                >
                                                    {lead.referenceCode}, {lead.formCode}, {neutralizeFormulaCell(lead.contactName)},{" "}
                                                    {built.row[3]} [{built.provenance}]
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            </CardBody>
                        </Card>
                    </div>

                    {/* Separate Google Sheets Sync Panel */}
                    <Card>
                        <CardHeader
                            title="Đồng bộ Google Sheets (Mô phỏng 1 chiều · 6 tab F01–F06)"
                            subtitle="Upsert theo reference_code với valueInputOption='RAW', bảo vệ PII theo vai trò và bỏ qua hồ sơ giữ trùng/đã xóa"
                            badge={<ScopeBadge kind="DEMO" label="Mô phỏng bảng đồng bộ 6 tab (không gọi API Google)" />}
                        />
                        <CardBody className="flex flex-col gap-4">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                <p className="max-w-[720px] text-[14px] leading-[20px] text-secondary">
                                    Kênh đồng bộ Google Sheets tự động chạy ở chế độ mô phỏng 6 tab chuẩn hóa (F01–F06) trong bản trình diễn. Vai trò {ROLE_SHORT_LABELS[simulatedRole]} ({canSyncSheets ? "được phép PII_SYNC" : "bị giới hạn PII_SYNC"}) có thể xem trước bảng 6 tab, ghi nhận lượt đồng bộ hoặc tải xuống workbook Excel (.xlsx) 6 sheet.
                                </p>
                                <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                                    <Button color="secondary" size="sm" iconLeading={Eye} onClick={() => setSheetsModalOpen(true)}>
                                        Xem mô phỏng 6 tab
                                    </Button>
                                    <Button color="secondary" size="sm" onClick={handleSheetsSync}>
                                        Ghi nhận đồng bộ mô phỏng
                                    </Button>
                                    <Button
                                        color="primary"
                                        size="sm"
                                        iconLeading={Download01}
                                        onClick={handleDownloadSheetsWorkbook}
                                    >
                                        Tải workbook 6 tab (.xlsx)
                                    </Button>
                                </div>
                            </div>
                            {syncBanner ? (
                                <InlineAlert compact variant={syncBanner.tone} title={syncBanner.message} />
                            ) : null}
                        </CardBody>
                    </Card>

                    <MdvModal
                        isOpen={sheetsModalOpen}
                        onOpenChange={setSheetsModalOpen}
                        size="lg"
                        icon={Eye}
                        title="Mô phỏng Google Sheets 6 tab (F01–F06)"
                        subtitle="Dữ liệu đồng bộ giả lập ngoại tuyến — đã lọc bỏ hồ sơ đã xóa và hồ sơ đang giữ trùng F03."
                        footer={
                            <>
                                <Button color="secondary" size="md" onClick={() => setSheetsModalOpen(false)}>
                                    Đóng
                                </Button>
                            </>
                        }
                    >
                        <div className="flex flex-col gap-4">
                            <Tabs selectedKey={sheetsActiveTab} onSelectionChange={(k) => setSheetsActiveTab(String(k) as FormCode)}>
                                <Tabs.List type="underline" size="sm">
                                    {sheetsPreviewTabs.map((tab) => (
                                        <Tabs.Item key={tab.formCode} id={tab.formCode}>
                                            {tab.label}
                                        </Tabs.Item>
                                    ))}
                                </Tabs.List>
                            </Tabs>
                            {(() => {
                                const currentTab = sheetsPreviewTabs.find((t) => t.formCode === sheetsActiveTab) ?? sheetsPreviewTabs[0];
                                return currentTab.rows.length === 0 ? (
                                    <p className="rounded-lg bg-[var(--mdv-surface-subtle)] p-6 text-center text-[14px] text-tertiary">
                                        Chưa có hồ sơ hợp lệ trong tab {currentTab.formCode}.
                                    </p>
                                ) : (
                                    <div className="max-h-[340px] overflow-auto rounded-lg border border-secondary">
                                        <table className="w-full text-left text-[13px]">
                                            <thead className="sticky top-0 bg-[var(--mdv-surface-subtle)] text-[12px] font-semibold text-secondary">
                                                <tr>
                                                    <th className="px-3 py-2">reference_code</th>
                                                    <th className="px-3 py-2">contact_name</th>
                                                    <th className="px-3 py-2">phone_masked</th>
                                                    <th className="px-3 py-2">status</th>
                                                    <th className="px-3 py-2">context</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-secondary">
                                                {currentTab.rows.slice(0, 12).map((row) => (
                                                    <tr key={row.id}>
                                                        <td className="font-mono-code px-3 py-2 whitespace-nowrap">{row.referenceCode}</td>
                                                        <td className="px-3 py-2">{neutralizeSpreadsheetString(row.contactName)}</td>
                                                        <td className="tabular px-3.5 py-2 whitespace-nowrap">{maskPhoneForStorage(row.phoneE164)}</td>
                                                        <td className="px-3 py-2 whitespace-nowrap">{getStatusMeta(row.formCode, row.status).label}</td>
                                                        <td className="max-w-[260px] truncate px-3 py-2">{neutralizeSpreadsheetString(row.context)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                );
                            })()}
                        </div>
                    </MdvModal>

                    {/* Export Runs History Table */}
                    <Card className="overflow-hidden">
                        <CardHeader
                            title="Lịch sử lượt xuất & đồng bộ gần đây"
                            subtitle={`${exportRuns.length} lượt được ghi nhận trong phiên`}
                        />

                        <div className="mdv-table-64 hidden md:block">
                            <Table aria-label="Lịch sử lượt xuất dữ liệu" size="md" selectionMode="none">
                                <Table.Header>
                                    <Table.Head id="id" label="Mã lượt" isRowHeader className="px-3.5 min-[1400px]:px-4" />
                                    <Table.Head id="at" label="Thời gian" className="px-3.5 min-[1400px]:px-4" />
                                    <Table.Head id="format" label="Định dạng" className="px-3.5 min-[1400px]:px-4" />
                                    <Table.Head id="dataset" label="Phạm vi dữ liệu" className="px-3.5 min-[1400px]:px-4" />
                                    <Table.Head id="rows" label="Số dòng xuất" className="px-3.5 min-[1400px]:px-4" />
                                    <Table.Head id="held" label="Giữ trùng F03" className="px-3.5 min-[1400px]:px-4" />
                                    <Table.Head id="status" label="Trạng thái" className="px-3.5 min-[1400px]:px-4" />
                                    <Table.Head id="actor" label="Thực hiện" className="hidden px-3.5 lg:table-cell min-[1400px]:px-4" />
                                </Table.Header>
                                <Table.Body items={exportRuns}>
                                    {(run) => {
                                        const st = EXPORT_STATUS_META[run.status];
                                        return (
                                            <Table.Row id={run.id}>
                                                <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-4">
                                                    <span className="font-mono-code text-[13px] font-medium text-primary">
                                                        {run.id}
                                                    </span>
                                                </Table.Cell>
                                                <Table.Cell className="tabular px-3.5 whitespace-nowrap text-[13px] text-tertiary min-[1400px]:px-4">
                                                    {run.at}
                                                </Table.Cell>
                                                <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-4">
                                                    <Badge type="pill-color" size="sm" color={run.format === "GOOGLE_SHEETS" ? "gray" : "brand"}>
                                                        {run.format}
                                                    </Badge>
                                                </Table.Cell>
                                                <Table.Cell className="px-3.5 text-[14px] text-primary min-[1400px]:px-4">
                                                    {run.dataset}
                                                </Table.Cell>
                                                <Table.Cell className="tabular px-3.5 whitespace-nowrap font-medium text-primary min-[1400px]:px-4">
                                                    {run.rowCount}
                                                </Table.Cell>
                                                <Table.Cell className="tabular px-3.5 whitespace-nowrap text-tertiary min-[1400px]:px-4">
                                                    {run.heldCount}
                                                </Table.Cell>
                                                <Table.Cell className="px-3.5 whitespace-nowrap min-[1400px]:px-4">
                                                    <StatusBadge
                                                        status={run.status}
                                                        labelOverride={st.label}
                                                        toneOverride={st.tone}
                                                    />
                                                </Table.Cell>
                                                <Table.Cell className="hidden px-3.5 whitespace-nowrap text-[13px] text-secondary lg:table-cell min-[1400px]:px-4">
                                                    {run.actor}
                                                </Table.Cell>
                                            </Table.Row>
                                        );
                                    }}
                                </Table.Body>
                            </Table>
                        </div>

                        <div className="md:hidden">
                            <RowCardList
                                items={exportRuns.map((run) => {
                                    const st = EXPORT_STATUS_META[run.status];
                                    return {
                                        id: run.id,
                                        code: run.id,
                                        title: `${run.format} · ${run.dataset}`,
                                        subtitle: `${run.rowCount} dòng xuất · ${run.heldCount} giữ trùng`,
                                        badge: (
                                            <StatusBadge
                                                status={run.status}
                                                labelOverride={st.label}
                                                toneOverride={st.tone}
                                            />
                                        ),
                                        metaLeft: run.actor,
                                        metaRight: run.at,
                                    };
                                })}
                            />
                        </div>
                    </Card>
                </div>
            </PageStateGate>
        </div>
    );
}
