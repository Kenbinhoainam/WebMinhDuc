import { useEffect, useState } from "react";
import { Copy03, Globe02 } from "@untitledui/icons";
import { Link } from "react-router";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { TextArea } from "@/components/base/textarea/textarea";
import { InlineAlert, MdvDrawer, StatusBadge, mdvToast } from "@/components/mdv";
import type { JobRecord, JobStatus } from "@/data/fixture";
import { publicPreviewUrl } from "@/utils/publicUrls";

export const JOB_STATUS_META: Record<JobStatus, { label: string; tone: "brand" | "warning" | "gray" | "success" | "error" }> = {
    ACTIVE: { label: "Đang tuyển", tone: "success" },
    SCHEDULED: { label: "Đã lên lịch", tone: "brand" },
    DRAFT: { label: "Bản nháp", tone: "gray" },
    EXPIRED: { label: "Hết hạn", tone: "warning" },
    CLOSED: { label: "Đã đóng", tone: "gray" },
};

const STATUS_ITEMS: Array<{ id: JobStatus; label: string }> = [
    { id: "ACTIVE", label: "Đang tuyển" },
    { id: "SCHEDULED", label: "Đã lên lịch" },
    { id: "DRAFT", label: "Bản nháp" },
    { id: "CLOSED", label: "Đã đóng" },
    { id: "EXPIRED", label: "Hết hạn" },
];

export interface JobEditorDrawerProps {
    mode: "create" | "edit" | null;
    job: JobRecord | null;
    f03Count?: number;
    nextAutoCode: string;
    relatedJobs: JobRecord[];
    onClose: () => void;
    onSaveExisting: (updated: JobRecord) => void;
    onCreateNew: (created: JobRecord) => void;
    onClone: (jobId: string) => void;
    onQuickStatusChange: (jobId: string, status: JobStatus) => void;
}

export function JobEditorDrawer({
    mode,
    job,
    f03Count,
    nextAutoCode,
    relatedJobs,
    onClose,
    onSaveExisting,
    onCreateNew,
    onClone,
    onQuickStatusChange,
}: JobEditorDrawerProps) {
    const isOpen = mode !== null;
    const isCreate = mode === "create";

    const [title, setTitle] = useState("");
    const [park, setPark] = useState("");
    const [shift, setShift] = useState("");
    const [positions, setPositions] = useState("20");
    const [deadline, setDeadline] = useState("31/12/2026");
    const [status, setStatus] = useState<JobStatus>("DRAFT");
    const [summary, setSummary] = useState("");
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        if (isCreate) {
            setTitle("");
            setPark("Quế Võ, Bắc Ninh");
            setShift("Ca ngày / đêm xoay ca");
            setPositions("30");
            setDeadline("31/12/2026");
            setStatus("DRAFT");
            setSummary("");
            setErrorMsg(null);
            return;
        }
        if (job) {
            setTitle(job.title);
            setPark(job.park);
            setShift(job.shift);
            setPositions(String(job.positions));
            setDeadline(job.deadline);
            setStatus(job.status);
            setSummary(job.summary);
            setErrorMsg(null);
        }
    }, [isCreate, job]);

    if (!isOpen) return null;
    if (!isCreate && !job) return null;

    const activeJob = isCreate ? null : job;

    const handleSubmit = () => {
        if (!title.trim() || !park.trim()) {
            setErrorMsg("Vui lòng nhập đầy đủ tiêu đề vị trí và khu công nghiệp.");
            mdvToast.error("Thiếu thông tin bắt buộc", "Vui lòng kiểm tra tiêu đề và địa điểm làm việc.");
            return;
        }
        const parsedPositions = Math.max(1, Number.parseInt(positions, 10) || 1);

        if (isCreate) {
            const newRecord: JobRecord = {
                id: `job-${Date.now()}`,
                code: nextAutoCode,
                title: title.trim(),
                perk: "Thỏa thuận theo tay nghề · Xe đưa đón",
                park: park.trim(),
                shift: shift.trim() || "Hành chính",
                category: "Sản xuất & Kỹ thuật",
                positions: parsedPositions,
                deadline: deadline.trim() || "31/12/2026",
                daysUntilExpiry: 27,
                status,
                applicants: 0,
                summary: summary.trim() || "Tin tuyển dụng mới tạo trên CMS Minh Đức Vina.",
                requirements: ["Sức khỏe tốt, tác phong công nghiệp"],
            };
            onCreateNew(newRecord);
            return;
        }

        if (job) {
            onSaveExisting({
                ...job,
                title: title.trim(),
                park: park.trim(),
                shift: shift.trim() || job.shift,
                positions: parsedPositions,
                deadline: deadline.trim() || job.deadline,
                status,
                summary: summary.trim(),
            });
        }
    };

    const currentStatusMeta = JOB_STATUS_META[status];
    const isClosedOrExpired = status === "CLOSED" || status === "EXPIRED";

    return (
        <MdvDrawer
            isOpen={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
            width={560}
            title={activeJob ? activeJob.code : `Tạo tin tuyển dụng (${nextAutoCode})`}
            subtitle={activeJob ? activeJob.title : "Khởi tạo tin tuyển dụng mới đồng bộ lên danh mục việc làm"}
            headerLeading={
                <StatusBadge
                    status={status}
                    labelOverride={currentStatusMeta.label}
                    toneOverride={currentStatusMeta.tone}
                />
            }
            footer={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        {!isCreate && job ? (
                            <Button
                                color="secondary"
                                size="sm"
                                iconLeading={Copy03}
                                onClick={() => onClone(job.id)}
                            >
                                Nhân bản
                            </Button>
                        ) : null}
                        {!isCreate && job && job.status !== "CLOSED" ? (
                            <Button
                                color="tertiary"
                                size="sm"
                                onClick={() => onQuickStatusChange(job.id, "CLOSED")}
                            >
                                Đóng tin
                            </Button>
                        ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button color="secondary" size="sm" onClick={onClose}>
                            Hủy
                        </Button>
                        <Button color="primary" size="sm" onClick={handleSubmit}>
                            {isCreate ? "Tạo tin tuyển dụng" : "Lưu thay đổi"}
                        </Button>
                    </div>
                </div>
            }
        >
            <div className="flex flex-col gap-5" data-mdv-field>
                {isClosedOrExpired ? (
                    <InlineAlert
                        variant="demo"
                        title="Không nhận hồ sơ mới"
                        description="Tin tuyển dụng ở trạng thái Đã đóng hoặc Hết hạn sẽ hiển thị thông báo Không nhận hồ sơ trên trang công khai và ngừng tiếp nhận biểu mẫu F03."
                    />
                ) : null}

                {!isCreate && job ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--mdv-surface-subtle)] px-4 py-3 ring-1 ring-secondary ring-inset">
                        <div>
                            <p className="text-[13px] font-medium text-primary">
                                Hồ sơ ứng tuyển F03 đã tiếp nhận
                            </p>
                            <p className="tabular text-[12px] text-tertiary">
                                {f03Count ?? job.applicants} hồ sơ gắn mã {job.code}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            {job.status === "ACTIVE" ? (
                                <a
                                    href={publicPreviewUrl(`/jobs/${job.id}`)}
                                    className="inline-flex items-center gap-1 text-[13px] font-medium text-secondary underline underline-offset-4 hover:text-primary"
                                >
                                    <Globe02 className="size-3.5" aria-hidden="true" />
                                    <span>Xem trên Website mẫu</span>
                                </a>
                            ) : null}
                            <Link
                                to={`/leads?form=F03&q=${encodeURIComponent(job.code)}`}
                                className="text-[13px] font-semibold text-brand-secondary hover:underline"
                            >
                                Xem hồ sơ F03 →
                            </Link>
                        </div>
                    </div>
                ) : null}

                <div className="flex flex-col gap-4">
                    <Input
                        label="Tiêu đề vị trí tuyển dụng"
                        size="sm"
                        isRequired
                        placeholder="Vd: Công nhân Lắp ráp Linh kiện Điện tử..."
                        value={title}
                        onChange={(v) => {
                            setTitle(v);
                            if (errorMsg) setErrorMsg(null);
                        }}
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Input
                            label="Khu công nghiệp / Địa điểm"
                            size="sm"
                            isRequired
                            placeholder="Vd: Quế Võ, Bắc Ninh"
                            value={park}
                            onChange={(v) => {
                                setPark(v);
                                if (errorMsg) setErrorMsg(null);
                            }}
                        />
                        <Input
                            label="Ca làm việc"
                            size="sm"
                            placeholder="Vd: Ca ngày / đêm xoay ca"
                            value={shift}
                            onChange={setShift}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Input
                            label="Chỉ tiêu (người)"
                            type="number"
                            size="sm"
                            value={positions}
                            onChange={setPositions}
                        />
                        <Input
                            label="Hạn nộp hồ sơ"
                            size="sm"
                            placeholder="DD/MM/YYYY"
                            value={deadline}
                            onChange={setDeadline}
                        />
                        <Select
                            label="Trạng thái"
                            size="sm"
                            selectedKey={status}
                            onSelectionChange={(k) => setStatus(String(k) as JobStatus)}
                            items={STATUS_ITEMS}
                        >
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>
                    </div>

                    <TextArea
                        label="Tóm tắt mô tả công việc"
                        size="sm"
                        rows={4}
                        placeholder="Mô tả môi trường làm việc, chế độ xe đưa đón, đào tạo 5S..."
                        value={summary}
                        onChange={setSummary}
                    />

                    {errorMsg ? (
                        <p role="alert" className="text-[13px] font-medium text-error-primary">
                            {errorMsg}
                        </p>
                    ) : null}
                </div>

                {!isCreate && relatedJobs.length > 0 ? (
                    <div className="border-t border-secondary pt-4">
                        <p className="text-[13px] font-semibold text-primary">
                            Tin tuyển dụng liên quan (theo ngành / khu vực)
                        </p>
                        <ul className="mt-2 flex flex-col gap-2">
                            {relatedJobs.map((rj) => (
                                <li
                                    key={rj.id}
                                    className="flex items-center justify-between gap-2 rounded-lg bg-[var(--mdv-surface-subtle)] px-3 py-2 text-[13px] ring-1 ring-secondary ring-inset"
                                >
                                    <div className="min-w-0">
                                        <span className="font-mono-code text-[12px] font-medium text-tertiary">
                                            {rj.code}
                                        </span>
                                        <p className="truncate font-medium text-primary">{rj.title}</p>
                                    </div>
                                    <span className="shrink-0 text-[12px] text-tertiary">{rj.park}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : null}
            </div>
        </MdvDrawer>
    );
}
