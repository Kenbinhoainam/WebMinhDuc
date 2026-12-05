import { ArrowRight } from "@untitledui/icons";
import { Link } from "react-router";
import { Badge } from "@/components/base/badges/badges";
import {
    Card,
    CardBody,
    CardHeader,
    LocaleCoverage,
    ScopeBadge,
    StatusBadge,
    type ScopeKind,
} from "@/components/mdv";
import type { ArticleRecord, JobRecord } from "@/data/fixture";

function formatScheduledDisplay(isoOrNull: string | null, fallbackUpdatedAt: string): string {
    if (!isoOrNull) {
        return fallbackUpdatedAt;
    }
    const match = isoOrNull.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/);
    if (!match) {
        return isoOrNull;
    }
    const [, , month, day, time] = match;
    return `${day}/${month} ${time} (GMT+7)`;
}

interface IntegrationStatusItem {
    id: string;
    name: string;
    detail: string;
    kind: ScopeKind;
    to: string;
}

const INTEGRATION_STATUSES: IntegrationStatusItem[] = [
    {
        id: "zalo-zbs",
        name: "Zalo ZBS (Giao dịch)",
        detail: "mdv.zalo.enabled = false",
        kind: "DISABLED_FLAG",
        to: "/integrations",
    },
    {
        id: "google-sheets",
        name: "Google Sheets Sync",
        detail: "Chế độ mô phỏng đồng bộ (demo)",
        kind: "NOT_ACTIVATED",
        to: "/integrations",
    },
    {
        id: "ga4-gsc",
        name: "GA4 & Search Console",
        detail: "Chờ kích hoạt đo lường",
        kind: "NOT_ACTIVATED",
        to: "/marketing/seo",
    },
    {
        id: "zalo-oa",
        name: "Zalo OA Hộp thư",
        detail: "Dữ liệu hội thoại mô phỏng",
        kind: "DEMO",
        to: "/integrations",
    },
];

export interface OperationsStackProps {
    jobs: JobRecord[];
    articles: ArticleRecord[];
}

export function OperationsStack({ jobs, articles }: OperationsStackProps) {
    const expiringJobs = jobs
        .filter((job) => job.status === "ACTIVE" && job.daysUntilExpiry >= 0 && job.daysUntilExpiry <= 7)
        .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
        .slice(0, 5);

    const pendingArticles = articles
        .filter((article) => article.status === "SCHEDULED" || article.status === "APPROVED" || article.status === "IN_REVIEW")
        .sort((a, b) => {
            if (a.status === "SCHEDULED" && b.status !== "SCHEDULED") return -1;
            if (a.status !== "SCHEDULED" && b.status === "SCHEDULED") return 1;
            return (a.scheduledAt ?? a.updatedAt).localeCompare(b.scheduledAt ?? b.updatedAt);
        })
        .slice(0, 5);

    return (
        <div className="flex flex-col gap-5">
            {/* 1. Expiring jobs */}
            <Card className="overflow-hidden">
                <CardHeader compact title="Tin tuyển dụng sắp hết hạn (≤ 7 ngày)" />
                {expiringJobs.length === 0 ? (
                    <CardBody>
                        <p className="text-[14px] leading-[20px] text-tertiary">
                            Không có tin tuyển dụng nào hết hạn trong 7 ngày tới.
                        </p>
                    </CardBody>
                ) : (
                    <ul className="divide-y divide-[var(--mdv-border-subtle)]">
                        {expiringJobs.map((job) => (
                            <li key={job.id}>
                                <Link
                                    to={`/jobs/${job.id}`}
                                    className="flex items-start justify-between gap-3 px-4 py-2.5 transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand md:px-5"
                                >
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-[14px] leading-[20px] font-medium text-primary" title={job.title}>
                                            {job.title}
                                        </p>
                                        <p className="mt-0.5 truncate text-[12px] leading-[18px] text-tertiary">
                                            <span className="font-mono-code font-medium text-secondary">{job.code}</span>
                                            <span> · {job.park}</span>
                                        </p>
                                    </div>
                                    <Badge
                                        type="pill-color"
                                        size="sm"
                                        color={job.daysUntilExpiry <= 3 ? "warning" : "gray"}
                                        className="shrink-0"
                                    >
                                        {job.daysUntilExpiry === 0 ? "Hết hạn hôm nay" : `${job.daysUntilExpiry} ngày`}
                                    </Badge>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
                <div className="border-t border-secondary px-4 py-2.5 md:px-5">
                    <Link
                        to="/jobs"
                        className="inline-flex items-center gap-1.5 rounded-md text-[13px] leading-[18px] font-semibold text-brand-secondary transition hover:text-brand-secondary_hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                        <span>Xem tất cả tin</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                </div>
            </Card>

            {/* 2. Publication schedule & 5-locale coverage */}
            <Card className="overflow-hidden">
                <CardHeader compact title="Lịch xuất bản & Độ phủ 5 ngôn ngữ" />
                {pendingArticles.length === 0 ? (
                    <CardBody>
                        <p className="text-[14px] leading-[20px] text-tertiary">
                            Chưa có bài viết nào đang chờ duyệt hoặc lên lịch.
                        </p>
                    </CardBody>
                ) : (
                    <ul className="divide-y divide-[var(--mdv-border-subtle)]">
                        {pendingArticles.map((article) => {
                            const statusLabel =
                                article.status === "SCHEDULED"
                                    ? "Đã lên lịch"
                                    : article.status === "APPROVED"
                                      ? "Đã duyệt"
                                      : "Chờ duyệt";
                            const statusTone =
                                article.status === "SCHEDULED"
                                    ? "gray"
                                    : article.status === "APPROVED"
                                      ? "brand"
                                      : "warning";

                            return (
                                <li key={article.id}>
                                    <Link
                                        to={`/articles/${article.id}`}
                                        className="block px-4 py-3 transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand md:px-5"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <p
                                                className="line-clamp-1 min-w-0 flex-1 text-[14px] leading-[20px] font-medium text-primary"
                                                title={article.title}
                                            >
                                                {article.title}
                                            </p>
                                            <StatusBadge
                                                status={article.status}
                                                labelOverride={statusLabel}
                                                toneOverride={statusTone}
                                            />
                                        </div>
                                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                            <LocaleCoverage locales={article.locales} />
                                            <span className="tabular text-[12px] leading-[18px] text-tertiary">
                                                {formatScheduledDisplay(article.scheduledAt, article.updatedAt)}
                                            </span>
                                        </div>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                )}
                <div className="flex items-center justify-between gap-3 border-t border-secondary px-4 py-2.5 md:px-5">
                    <Link
                        to="/translations"
                        className="inline-flex items-center gap-1.5 rounded-md text-[13px] leading-[18px] font-semibold text-brand-secondary transition hover:text-brand-secondary_hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                        <span>Mở bảng đa ngôn ngữ</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                </div>
            </Card>

            {/* 3. External integration health (honest non-green statuses, D7) */}
            <Card className="overflow-hidden">
                <CardHeader compact title="Trạng thái kết nối bên ngoài" />
                <ul className="divide-y divide-[var(--mdv-border-subtle)]">
                    {INTEGRATION_STATUSES.map((item) => (
                        <li key={item.id}>
                            <Link
                                to={item.to}
                                className="flex items-center justify-between gap-3 px-4 py-2.5 transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand md:px-5"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-[14px] leading-[20px] font-medium text-primary">
                                        {item.name}
                                    </p>
                                    <p className="mt-0.5 truncate font-mono-code text-[12px] leading-[18px] text-tertiary">
                                        {item.detail}
                                    </p>
                                </div>
                                <div className="shrink-0">
                                    <ScopeBadge kind={item.kind} />
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
                <div className="border-t border-secondary px-4 py-2.5 md:px-5">
                    <Link
                        to="/integrations"
                        className="inline-flex items-center gap-1.5 rounded-md text-[13px] leading-[18px] font-semibold text-brand-secondary transition hover:text-brand-secondary_hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                        <span>Quản lý tích hợp</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                </div>
            </Card>
        </div>
    );
}
