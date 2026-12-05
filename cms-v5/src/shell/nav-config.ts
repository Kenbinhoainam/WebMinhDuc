import type { FC } from "react";
import {
    BarChart01,
    Bell01,
    Briefcase02,
    Copy03,
    Download01,
    Edit04,
    Globe02,
    GraduationHat02,
    HomeLine,
    Image03,
    Inbox01,
    LayersThree01,
    LayoutTop,
    MessageChatCircle,
    SearchLg,
    Shield01,
    Stars02,
} from "@untitledui/icons";

export interface NavItemConfig {
    id: string;
    title: string;
    to: string;
    group: string;
    icon: FC<{ className?: string }>;
    matchPaths?: string[];
    badgeKind?: "unreadNotifications" | "pendingArticles" | "openLeads" | "pendingDuplicates" | "expiringJobs";
}

export interface NavGroupConfig {
    id: string;
    label?: string;
    items: NavItemConfig[];
}

export const NAV_GROUPS: NavGroupConfig[] = [
    {
        id: "overview",
        items: [
            {
                id: "dashboard",
                title: "Bảng điều khiển",
                to: "/dashboard",
                group: "Tổng quan",
                icon: HomeLine,
                matchPaths: ["/", "/dashboard"],
            },
            {
                id: "notifications",
                title: "Thông báo",
                to: "/notifications",
                group: "Tổng quan",
                icon: Bell01,
                badgeKind: "unreadNotifications",
            },
        ],
    },
    {
        id: "content",
        label: "Nội dung & Xuất bản",
        items: [
            {
                id: "pages",
                title: "Trang tĩnh",
                to: "/pages",
                group: "Nội dung & Xuất bản",
                icon: LayoutTop,
            },
            {
                id: "services",
                title: "Dịch vụ & Năng lực",
                to: "/services",
                group: "Nội dung & Xuất bản",
                icon: LayersThree01,
            },
            {
                id: "editorial",
                title: "Bài viết & Tin tức",
                to: "/articles",
                group: "Nội dung & Xuất bản",
                icon: Edit04,
                badgeKind: "pendingArticles",
            },
            {
                id: "translations",
                title: "Đa ngôn ngữ",
                to: "/translations",
                group: "Nội dung & Xuất bản",
                icon: Globe02,
            },
            {
                id: "media",
                title: "Thư viện ảnh",
                to: "/media",
                group: "Nội dung & Xuất bản",
                icon: Image03,
            },
        ],
    },
    {
        id: "operations",
        label: "Tuyển dụng & Hồ sơ",
        items: [
            {
                id: "leads",
                title: "Hộp thư hồ sơ",
                to: "/leads",
                group: "Tuyển dụng & Hồ sơ",
                icon: Inbox01,
                matchPaths: ["/leads"],
                badgeKind: "openLeads",
            },
            {
                id: "duplicates",
                title: "Hồ sơ trùng lặp",
                to: "/leads/duplicates",
                group: "Tuyển dụng & Hồ sơ",
                icon: Copy03,
                badgeKind: "pendingDuplicates",
            },
            {
                id: "jobs",
                title: "Tin tuyển dụng",
                to: "/jobs",
                group: "Tuyển dụng & Hồ sơ",
                icon: Briefcase02,
                badgeKind: "expiringJobs",
            },
            {
                id: "admissions",
                title: "Tuyển sinh & Nội bộ",
                to: "/admissions-internal",
                group: "Tuyển dụng & Hồ sơ",
                icon: GraduationHat02,
            },
            {
                id: "exports",
                title: "Xuất dữ liệu",
                to: "/exports",
                group: "Tuyển dụng & Hồ sơ",
                icon: Download01,
            },
            {
                id: "reports",
                title: "Báo cáo",
                to: "/reports",
                group: "Tuyển dụng & Hồ sơ",
                icon: BarChart01,
            },
        ],
    },
    {
        id: "growth",
        label: "Tăng trưởng & Hệ thống",
        items: [
            {
                id: "seo",
                title: "SEO & Chia sẻ",
                to: "/marketing/seo",
                group: "Tăng trưởng & Hệ thống",
                icon: SearchLg,
            },
            {
                id: "ai",
                title: "Xưởng nội dung AI",
                to: "/ai",
                group: "Tăng trưởng & Hệ thống",
                icon: Stars02,
            },
            {
                id: "zalo",
                title: "Zalo OA",
                to: "/integrations",
                group: "Tăng trưởng & Hệ thống",
                icon: MessageChatCircle,
            },
            {
                id: "system",
                title: "Quản trị & Nhật ký",
                to: "/system/audit",
                group: "Tăng trưởng & Hệ thống",
                icon: Shield01,
                matchPaths: ["/system", "/settings"],
            },
        ],
    },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function isNavItemActive(pathname: string, item: NavItemConfig): boolean {
    if (item.id === "leads") {
        if (pathname.startsWith("/leads/duplicates")) return false;
        return pathname === "/leads" || pathname.startsWith("/leads/");
    }
    if (item.id === "duplicates") {
        return pathname === "/leads/duplicates" || pathname.startsWith("/leads/duplicates/");
    }
    if (item.matchPaths) {
        return item.matchPaths.some((p) => (p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(`${p}/`)));
    }
    return pathname === item.to || pathname.startsWith(`${item.to}/`);
}
