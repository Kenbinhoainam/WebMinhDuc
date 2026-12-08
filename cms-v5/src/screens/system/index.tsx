import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Clock, Key01, Monitor02, Plus, RefreshCw01, SearchLg, Shield01, ShieldTick } from "@untitledui/icons";
import { useLocation, useNavigate } from "react-router";
import { Table } from "@/components/application/table/table";
import { Tabs } from "@/components/application/tabs/tabs";
import { Avatar } from "@/components/base/avatar/avatar";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { Toggle } from "@/components/base/toggle/toggle";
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
import type { ActiveSessionRow } from "@/data/demoAdapter";
import type { AuditEvent } from "@/data/fixture";
import { hasPiiPermission, ROLE_SHORT_LABELS } from "@/data/piiPolicy";
import { normalizeVietnamese } from "@/data/selectors";
import { useCmsStore, type PrototypeUiState } from "@/data/store";
import { PageHeader } from "@/shell";

type SystemTab = "accounts" | "security" | "audit" | "settings" | "states";

const TAB_ROUTES: Record<SystemTab, string> = {
    accounts: "/system/accounts",
    security: "/settings/security",
    audit: "/system/audit",
    settings: "/system/settings",
    states: "/system/states",
};

const AUDIT_FILTER_OPTIONS = [
    { id: "ALL", label: "Tất cả loại thao tác" },
    { id: "PII", label: "PII_* (Bảo vệ & truy cập PII)" },
    { id: "LEAD_ERASED", label: "LEAD_ERASED (Ẩn danh hóa)" },
    { id: "DUPLICATE", label: "DUPLICATE_* (Rà soát trùng)" },
    { id: "ADMIN", label: "ADMIN_* (Tài khoản & MFA)" },
    { id: "EXPORT", label: "EXPORT_* (Xuất dữ liệu)" },
    { id: "LEAD", label: "LEAD_* (Cập nhật hồ sơ)" },
];

const HISTORICAL_ERASURE_TRACE: AuditEvent = {
    id: "aud-erasure-trace",
    at: "29/11/2026 16:45",
    actorName: "Thảo Vy",
    action: "LEAD_ERASED",
    objectCode: "MDV-F03-0A1B2C",
    ipMasked: "113.190.•••.40",
    detail: "Ẩn danh hóa dữ liệu cá nhân theo Nghị định 13/2023; giữ dấu vết kiểm toán không chứa PII",
};

export function SystemScreen() {
    const location = useLocation();
    const navigate = useNavigate();
    const {
        admins,
        currentAdmin,
        auditEvents,
        simulatedRole,
        uiState,
        setUiState,
        triggerConflictDemo,
        inviteAdmin,
        toggleAdminMfaReset,
        sessions,
        revokeSession,
        systemSettings,
        saveSystemSettings,
        clock,
        clockOffsetDays,
        advanceSyntheticClock,
        resetSyntheticClock,
        resetDemoState,
    } = useCmsStore();

    const activeTab: SystemTab = useMemo(() => {
        if (location.pathname.startsWith("/system/accounts")) return "accounts";
        if (location.pathname.startsWith("/settings/security")) return "security";
        if (location.pathname.startsWith("/system/settings")) return "settings";
        if (location.pathname.startsWith("/system/states")) return "states";
        return "audit";
    }, [location.pathname]);

    // Tab 1: Invite Admin modal (Single ADMIN — NO Role dropdown)
    const [inviteOpen, setInviteOpen] = useState(false);
    const [inviteName, setInviteName] = useState("");
    const [inviteEmail, setInviteEmail] = useState("");

    const handleInviteSubmit = () => {
        if (!inviteName.trim() || !inviteEmail.trim()) {
            mdvToast.error("Vui lòng nhập đầy đủ họ tên và email công việc");
            return;
        }
        inviteAdmin(inviteName.trim(), inviteEmail.trim());
        mdvToast.success(`Đã gửi lời mời Quản trị viên (ADMIN) tới ${inviteEmail.trim()}`);
        setInviteName("");
        setInviteEmail("");
        setInviteOpen(false);
    };

    // Tab 2: Security & active sessions (persisted in store)
    const handleRevokeSession = (session: ActiveSessionRow) => {
        if (session.isCurrent) return;
        revokeSession(session.id);
        mdvToast.success("Đã thu hồi phiên đăng nhập");
    };

    // Tab 3: Audit filter
    const [auditQuery, setAuditQuery] = useState("");
    const [auditActionFilter, setAuditActionFilter] = useState("ALL");

    const allAuditRows = useMemo(() => {
        const hasErased = auditEvents.some((e) => e.action === "LEAD_ERASED");
        return hasErased ? auditEvents : [...auditEvents, HISTORICAL_ERASURE_TRACE];
    }, [auditEvents]);

    const canViewAudit = hasPiiPermission(simulatedRole, "PII_AUDIT_VIEW");

    const filteredAudit = useMemo(() => {
        if (!canViewAudit) return [];
        const q = normalizeVietnamese(auditQuery);
        return allAuditRows.filter((ev) => {
            if (auditActionFilter !== "ALL") {
                if (auditActionFilter === "PII" && !ev.action.startsWith("PII_")) return false;
                if (auditActionFilter === "LEAD_ERASED" && ev.action !== "LEAD_ERASED") return false;
                if (auditActionFilter === "DUPLICATE" && !ev.action.startsWith("DUPLICATE")) return false;
                if (auditActionFilter === "ADMIN" && !ev.action.startsWith("ADMIN")) return false;
                if (auditActionFilter === "EXPORT" && !ev.action.startsWith("EXPORT")) return false;
                if (auditActionFilter === "LEAD" && !ev.action.startsWith("LEAD")) return false;
            }
            if (!q) return true;
            const hay = normalizeVietnamese(`${ev.actorName} ${ev.action} ${ev.objectCode} ${ev.detail}`);
            return hay.includes(q);
        });
    }, [canViewAudit, allAuditRows, auditQuery, auditActionFilter]);

    // Tab 4: System Settings (persisted in store)
    const [senderEmail, setSenderEmail] = useState("no-reply@minhduc.example");
    const [opsRecipients, setOpsRecipients] = useState("ops-alerts@minhduc.example");
    const [notifyLeadNew, setNotifyLeadNew] = useState(systemSettings.notifyNewLead);
    const [notifyDuplicate, setNotifyDuplicate] = useState(systemSettings.notifyDuplicate);
    const [notifyExportBlock, setNotifyExportBlock] = useState(systemSettings.notifyExport);
    const [notifyJobExpiry, setNotifyJobExpiry] = useState(systemSettings.notifyJobExpiry);
    const [notifySecurity, setNotifySecurity] = useState(true);

    useEffect(() => {
        setNotifyLeadNew(systemSettings.notifyNewLead);
        setNotifyDuplicate(systemSettings.notifyDuplicate);
        setNotifyExportBlock(systemSettings.notifyExport);
        setNotifyJobExpiry(systemSettings.notifyJobExpiry);
    }, [systemSettings]);

    const handleSaveSettings = () => {
        saveSystemSettings({
            notifyNewLead: notifyLeadNew,
            notifyDuplicate,
            notifyExport: notifyExportBlock,
            notifyJobExpiry,
        });
        mdvToast.success("Đã lưu cấu hình vận hành mẫu trong phiên trình diễn");
    };

    const mobileAuditCards = useMemo(
        () =>
            filteredAudit.map((ev) => ({
                id: ev.id,
                code: ev.objectCode,
                title: ev.action,
                subtitle: ev.detail,
                badge: (
                    <Badge
                        type="pill-color"
                        size="sm"
                        color={
                            ev.action === "LEAD_ERASED" || ev.action === "PII_ERASE" || ev.action === "PII_ACCESS_DENIED"
                                ? "error"
                                : ev.action.startsWith("DUPLICATE") || ev.action === "PII_EXPORT_FULL" || ev.action === "PII_SYNC"
                                  ? "warning"
                                  : ev.action.startsWith("PII_")
                                    ? "brand"
                                    : "gray"
                        }
                    >
                        {ev.actorName}
                    </Badge>
                ),
                metaLeft: ev.ipMasked,
                metaRight: ev.at,
            })),
        [filteredAudit],
    );

    return (
        <div>
            <Tabs
                selectedKey={activeTab}
                onSelectionChange={(k) => navigate(TAB_ROUTES[String(k) as SystemTab])}
            >
                <PageHeader
                    title="Quản trị & Nhật ký"
                    subtitle="Tài khoản quản trị (single ADMIN), bảo mật TOTP MFA, nhật ký thao tác và trạng thái giao diện"
                    actions={
                        activeTab === "accounts" ? (
                            <Button color="primary" size="md" iconLeading={Plus} onClick={() => setInviteOpen(true)}>
                                Mời quản trị viên
                            </Button>
                        ) : undefined
                    }
                    tabs={
                        <Tabs.List
                            type="underline"
                            size="sm"
                            className="max-sm:flex-wrap max-sm:gap-x-2 max-sm:gap-y-1.5 max-sm:before:hidden"
                        >
                            <Tabs.Item
                                id="accounts"
                                className="max-sm:rounded-lg max-sm:border-b-0 max-sm:px-2.5 max-sm:py-1.5 max-sm:aria-selected:bg-[var(--mdv-nav-active-bg)] max-sm:aria-selected:text-[var(--mdv-nav-active-text)]"
                            >
                                Tài khoản quản trị
                            </Tabs.Item>
                            <Tabs.Item
                                id="security"
                                className="max-sm:rounded-lg max-sm:border-b-0 max-sm:px-2.5 max-sm:py-1.5 max-sm:aria-selected:bg-[var(--mdv-nav-active-bg)] max-sm:aria-selected:text-[var(--mdv-nav-active-text)]"
                            >
                                Bảo mật &amp; MFA
                            </Tabs.Item>
                            <Tabs.Item
                                id="audit"
                                className="max-sm:rounded-lg max-sm:border-b-0 max-sm:px-2.5 max-sm:py-1.5 max-sm:aria-selected:bg-[var(--mdv-nav-active-bg)] max-sm:aria-selected:text-[var(--mdv-nav-active-text)]"
                            >
                                Nhật ký thao tác
                            </Tabs.Item>
                            <Tabs.Item
                                id="settings"
                                className="max-sm:rounded-lg max-sm:border-b-0 max-sm:px-2.5 max-sm:py-1.5 max-sm:aria-selected:bg-[var(--mdv-nav-active-bg)] max-sm:aria-selected:text-[var(--mdv-nav-active-text)]"
                            >
                                Cài đặt hệ thống
                            </Tabs.Item>
                            <Tabs.Item
                                id="states"
                                className="max-sm:rounded-lg max-sm:border-b-0 max-sm:px-2.5 max-sm:py-1.5 max-sm:aria-selected:bg-[var(--mdv-nav-active-bg)] max-sm:aria-selected:text-[var(--mdv-nav-active-text)]"
                            >
                                Trạng thái giao diện (QA)
                            </Tabs.Item>
                        </Tabs.List>
                    }
                />

                <Tabs.Panel id={activeTab} className="outline-none">
                    {/* Tabs 1-4 respect PageStateGate; Tab 5 renders controls + live PageStateGate preview */}
            {activeTab !== "states" ? (
                <PageStateGate kind="table">
                    {activeTab === "accounts" ? (
                        <div className="flex flex-col gap-5">
                            <InlineAlert
                                variant="info"
                                title="Mô hình phân quyền đơn vai trò ADMIN (chế độ demo)"
                                description="CMS Minh Đức áp dụng duy nhất cấp Quản trị viên (ADMIN) toàn quyền vận hành và bắt buộc xác thực 2 lớp (TOTP MFA). Không sử dụng phân quyền đa vai trò hoặc danh sách chọn Role."
                            />

                            <Card className="overflow-hidden">
                                <CardHeader
                                    title="Danh sách tài khoản quản trị"
                                    subtitle={`${admins.length} tài khoản ADMIN`}
                                />
                                <div className="mdv-table-64 hidden md:block">
                                    <Table aria-label="Danh sách tài khoản quản trị viên" size="md">
                                        <Table.Header>
                                            <Table.Head id="admin" label="Quản trị viên" isRowHeader />
                                            <Table.Head id="email" label="Email" />
                                            <Table.Head id="mfa" label="Trạng thái MFA" />
                                            <Table.Head id="lastSignIn" label="Đăng nhập gần nhất" />
                                            <Table.Head id="status" label="Trạng thái" />
                                            <Table.Head id="actions" label="Thao tác" />
                                        </Table.Header>
                                        <Table.Body>
                                            {admins.map((admin) => (
                                                <Table.Row key={admin.id} id={admin.id}>
                                                    <Table.Cell>
                                                        <div className="flex items-center gap-3">
                                                            <Avatar
                                                                size="sm"
                                                                initials={admin.initials}
                                                                alt={admin.name}
                                                                contentClassName="bg-[var(--mdv-surface-selected)] outline-[var(--mdv-border-brand-subtle)]"
                                                                className="[&_span]:text-brand-secondary"
                                                            />
                                                            <span className="font-medium text-primary">
                                                                {admin.name}
                                                            </span>
                                                        </div>
                                                    </Table.Cell>
                                                    <Table.Cell>
                                                        <span className="text-[14px] text-secondary">
                                                            {admin.email}
                                                        </span>
                                                    </Table.Cell>
                                                    <Table.Cell className="whitespace-nowrap">
                                                        <StatusBadge
                                                            status={admin.mfaEnabled ? "MFA_ON" : "MFA_PENDING"}
                                                            labelOverride={admin.mfaEnabled ? "Đã bật TOTP" : "Chờ kích hoạt TOTP"}
                                                            toneOverride={admin.mfaEnabled ? "success" : "warning"}
                                                        />
                                                    </Table.Cell>
                                                    <Table.Cell className="tabular whitespace-nowrap">
                                                        {admin.lastSignIn}
                                                    </Table.Cell>
                                                    <Table.Cell className="whitespace-nowrap">
                                                        <StatusBadge
                                                            status={admin.status}
                                                            labelOverride={admin.status === "ACTIVE" ? "Hoạt động" : "Đã gửi lời mời"}
                                                            toneOverride={admin.status === "ACTIVE" ? "success" : "brand"}
                                                        />
                                                    </Table.Cell>
                                                    <Table.Cell className="whitespace-nowrap">
                                                        <Button
                                                            color="secondary"
                                                            size="sm"
                                                            iconLeading={RefreshCw01}
                                                            onClick={() => {
                                                                toggleAdminMfaReset(admin.id);
                                                                mdvToast.success(`Đã phát hành đặt lại MFA cho ${admin.name}`);
                                                            }}
                                                        >
                                                            Đặt lại MFA
                                                        </Button>
                                                    </Table.Cell>
                                                </Table.Row>
                                            ))}
                                        </Table.Body>
                                    </Table>
                                </div>
                                <ul className="divide-y divide-secondary md:hidden">
                                    {admins.map((admin) => (
                                        <li key={admin.id} className="flex flex-col gap-3 px-4 py-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <Avatar
                                                        size="sm"
                                                        initials={admin.initials}
                                                        alt={admin.name}
                                                        contentClassName="bg-[var(--mdv-surface-selected)] outline-[var(--mdv-border-brand-subtle)]"
                                                        className="shrink-0 [&_span]:text-brand-secondary"
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="truncate text-[14px] leading-[20px] font-medium text-primary">
                                                            {admin.name}
                                                        </p>
                                                        <p className="truncate text-[13px] leading-[18px] text-tertiary">
                                                            {admin.email}
                                                        </p>
                                                    </div>
                                                </div>
                                                <StatusBadge
                                                    status={admin.mfaEnabled ? "MFA_ON" : "MFA_PENDING"}
                                                    labelOverride={admin.mfaEnabled ? "Đã bật TOTP" : "Chờ kích hoạt MFA"}
                                                    toneOverride={admin.mfaEnabled ? "success" : "warning"}
                                                />
                                            </div>
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] leading-[18px] text-tertiary">
                                                <span className="tabular">
                                                    {admin.status === "ACTIVE" ? "Hoạt động" : "Đã gửi lời mời"} · {admin.lastSignIn}
                                                </span>
                                                <Button
                                                    color="secondary"
                                                    size="sm"
                                                    iconLeading={RefreshCw01}
                                                    onClick={() => {
                                                        toggleAdminMfaReset(admin.id);
                                                        mdvToast.success(`Đã phát hành đặt lại MFA cho ${admin.name}`);
                                                    }}
                                                >
                                                    Đặt lại MFA
                                                </Button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </Card>
                        </div>
                    ) : null}

                    {activeTab === "security" ? (
                        <div className="flex flex-col gap-6">
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                <Card>
                                    <CardHeader
                                        title="Xác thực 2 lớp (TOTP MFA)"
                                        subtitle={`Tài khoản hiện tại: ${currentAdmin.name} (${currentAdmin.email})`}
                                        badge={<StatusBadge status="MFA_ENABLED" labelOverride="Đang bật TOTP" toneOverride="success" />}
                                    />
                                    <CardBody className="flex flex-col gap-4">
                                        <div className="flex items-start gap-3 rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                                            <ShieldTick className="mt-0.5 size-5 shrink-0 text-success-primary" aria-hidden="true" />
                                            <div>
                                                <p className="text-[14px] leading-[20px] font-medium text-primary">
                                                    Bắt buộc mã TOTP 6 chữ số mỗi khi đăng nhập
                                                </p>
                                                <p className="mt-1 text-[13px] leading-[18px] text-tertiary">
                                                    Mô phỏng giao diện xác thực 2 lớp trên trình duyệt; chưa kết nối máy chủ hay mã hóa khóa TOTP sản xuất.
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <Button
                                                color="secondary"
                                                size="sm"
                                                iconLeading={Key01}
                                                onClick={() => {
                                                    toggleAdminMfaReset(currentAdmin.id);
                                                    mdvToast.success("Đã tạo yêu cầu đặt lại thiết bị TOTP (mô phỏng)");
                                                }}
                                            >
                                                Đặt lại thiết bị TOTP
                                            </Button>
                                        </div>
                                    </CardBody>
                                </Card>

                                <Card>
                                    <CardHeader
                                        title="Chính sách mật khẩu & bảo vệ phiên"
                                        subtitle="Áp dụng đồng nhất cho toàn bộ tài khoản ADMIN"
                                    />
                                    <CardBody>
                                        <dl className="divide-y divide-secondary">
                                            <div className="flex items-center justify-between gap-4 py-2.5">
                                                <dt className="text-[14px] text-tertiary">Độ dài mật khẩu tối thiểu</dt>
                                                <dd className="tabular text-[14px] font-medium text-primary">12 ký tự</dd>
                                            </div>
                                            <div className="flex items-center justify-between gap-4 py-2.5">
                                                <dt className="text-[14px] text-tertiary">Khóa tạm thời khi nhập sai</dt>
                                                <dd className="text-[14px] font-medium text-primary">5 lần (LOGIN_THROTTLED)</dd>
                                            </div>
                                            <div className="flex items-center justify-between gap-4 py-2.5">
                                                <dt className="text-[14px] text-tertiary">Thời gian hết phiên nhàn rỗi</dt>
                                                <dd className="tabular text-[14px] font-medium text-primary">30 phút</dd>
                                            </div>
                                        </dl>
                                    </CardBody>
                                </Card>
                            </div>

                            <Card className="overflow-hidden">
                                <CardHeader
                                    title="Phiên đăng nhập đang hoạt động"
                                    subtitle="Địa chỉ IP được ẩn một phần nhằm bảo mật thông tin vận hành"
                                />
                                <div className="mdv-table-64 hidden md:block">
                                    <Table aria-label="Danh sách phiên đăng nhập" size="md">
                                        <Table.Header>
                                            <Table.Head id="device" label="Thiết bị / Trình duyệt" isRowHeader />
                                            <Table.Head id="ip" label="Địa chỉ IP" />
                                            <Table.Head id="active" label="Hoạt động gần nhất" />
                                            <Table.Head id="state" label="Trạng thái" />
                                            <Table.Head id="action" label="Thao tác" />
                                        </Table.Header>
                                        <Table.Body>
                                            {sessions.map((s) => (
                                                <Table.Row key={s.id} id={s.id}>
                                                    <Table.Cell>
                                                        <div className="flex items-center gap-2.5">
                                                            <Monitor02 className="size-4 text-tertiary" aria-hidden="true" />
                                                            <span className="font-medium text-primary">
                                                                {s.device}
                                                            </span>
                                                        </div>
                                                    </Table.Cell>
                                                    <Table.Cell className="whitespace-nowrap">
                                                        <span className="font-mono-code text-[13px]">{s.ipMasked}</span>
                                                    </Table.Cell>
                                                    <Table.Cell className="tabular whitespace-nowrap">{s.lastActive}</Table.Cell>
                                                    <Table.Cell>
                                                        <StatusBadge
                                                            status={s.isCurrent ? "CURRENT" : "ACTIVE"}
                                                            labelOverride={s.isCurrent ? "Phiên hiện tại" : "Đang hoạt động"}
                                                            toneOverride={s.isCurrent ? "brand" : "success"}
                                                        />
                                                    </Table.Cell>
                                                    <Table.Cell>
                                                        <Button
                                                            color="secondary-destructive"
                                                            size="sm"
                                                            isDisabled={s.isCurrent}
                                                            onClick={() => handleRevokeSession(s)}
                                                        >
                                                            Thu hồi phiên
                                                        </Button>
                                                    </Table.Cell>
                                                </Table.Row>
                                            ))}
                                        </Table.Body>
                                    </Table>
                                </div>
                                <div className="md:hidden">
                                    <RowCardList
                                        items={sessions.map((s) => ({
                                            id: s.id,
                                            title: s.device,
                                            subtitle: `IP ${s.ipMasked}`,
                                            badge: (
                                                <StatusBadge
                                                    status={s.isCurrent ? "CURRENT" : "ACTIVE"}
                                                    labelOverride={s.isCurrent ? "Phiên hiện tại" : "Hoạt động"}
                                                    toneOverride={s.isCurrent ? "brand" : "success"}
                                                />
                                            ),
                                            metaLeft: s.lastActive,
                                            metaRight: s.isCurrent ? "Không thể thu hồi" : "Bấm để thu hồi",
                                            onClick: s.isCurrent ? undefined : () => handleRevokeSession(s),
                                        }))}
                                    />
                                </div>
                            </Card>
                        </div>
                    ) : null}

                    {activeTab === "audit" ? (
                        <div className="flex flex-col gap-5">
                            {!canViewAudit ? (
                                <InlineAlert
                                    variant="warning"
                                    title={`Vai trò mô phỏng ${ROLE_SHORT_LABELS[simulatedRole]} không có quyền PII_AUDIT_VIEW`}
                                    description="Bảng sự kiện kiểm toán và chi tiết truy cập PII bị khóa hoàn toàn ở cấp dữ liệu đối với vai trò này. Vui lòng chuyển sang Manager hoặc Super Admin để kiểm toán."
                                />
                            ) : (
                                <>
                                    <InlineAlert
                                        variant="info"
                                        title="Nhật ký kiểm toán bất biến (Append-only · Không chứa PII)"
                                        description="Mọi sự kiện truy cập PII (PII_*), cập nhật, giữ trùng (DUPLICATE_*), ẩn danh hóa (LEAD_ERASED), xuất dữ liệu và thao tác quản trị được lưu cục bộ trong trình duyệt hiện tại theo mã tham chiếu MDV-* (mô phỏng thiết kế bất biến không chứa PII; sẽ xóa khi đặt lại dữ liệu mẫu hoặc xóa bộ nhớ trình duyệt)."
                                    />

                                    <Card className="overflow-hidden">
                                        <CardHeader
                                            title="Lịch sử thao tác hệ thống"
                                            subtitle={`${filteredAudit.length} bản ghi hiển thị`}
                                        />
                                        <div className="flex flex-col gap-3 border-b border-secondary px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6" data-mdv-field>
                                            <div className="w-full md:max-w-[320px]">
                                                <Input
                                                    placeholder="Tìm mã MDV, hành động, chi tiết..."
                                                    icon={SearchLg}
                                                    size="sm"
                                                    value={auditQuery}
                                                    onChange={setAuditQuery}
                                                />
                                            </div>
                                            <div className="w-full md:w-[280px]">
                                                <Select
                                                    aria-label="Lọc theo loại sự kiện"
                                                    size="sm"
                                                    selectedKey={auditActionFilter}
                                                    onSelectionChange={(k) => setAuditActionFilter(String(k))}
                                                    items={AUDIT_FILTER_OPTIONS}
                                                >
                                                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                                </Select>
                                            </div>
                                        </div>

                                        <div className="mdv-table-64 hidden md:block">
                                            <Table aria-label="Nhật ký thao tác bất biến" size="md">
                                                <Table.Header>
                                                    <Table.Head id="time" label="Thời gian" isRowHeader />
                                                    <Table.Head id="actor" label="Tác nhân" />
                                                    <Table.Head id="action" label="Sự kiện" />
                                                    <Table.Head id="object" label="Mã đối tượng" />
                                                    <Table.Head id="ip" label="IP (ẩn)" />
                                                    <Table.Head id="detail" label="Chi tiết (không PII)" />
                                                </Table.Header>
                                                <Table.Body>
                                                    {filteredAudit.map((ev) => (
                                                        <Table.Row key={ev.id} id={ev.id}>
                                                            <Table.Cell className="tabular whitespace-nowrap">{ev.at}</Table.Cell>
                                                            <Table.Cell className="whitespace-nowrap font-medium text-primary">
                                                                {ev.actorName}
                                                            </Table.Cell>
                                                            <Table.Cell className="whitespace-nowrap">
                                                                <Badge
                                                                    type="pill-color"
                                                                    size="sm"
                                                                    color={
                                                                        ev.action === "LEAD_ERASED" || ev.action === "PII_ERASE" || ev.action === "PII_ACCESS_DENIED"
                                                                            ? "error"
                                                                            : ev.action.startsWith("DUPLICATE") || ev.action === "PII_EXPORT_FULL" || ev.action === "PII_SYNC"
                                                                              ? "warning"
                                                                              : ev.action.startsWith("PII_")
                                                                                ? "brand"
                                                                                : "gray"
                                                                    }
                                                                >
                                                                    <span className="font-mono-code text-[12px]">{ev.action}</span>
                                                                </Badge>
                                                            </Table.Cell>
                                                            <Table.Cell className="whitespace-nowrap">
                                                                <span className="font-mono-code text-[13px] font-medium text-primary">
                                                                    {ev.objectCode}
                                                                </span>
                                                            </Table.Cell>
                                                            <Table.Cell className="whitespace-nowrap">
                                                                <span className="font-mono-code text-[12px] text-tertiary">{ev.ipMasked}</span>
                                                            </Table.Cell>
                                                            <Table.Cell>
                                                                <span className="line-clamp-2 text-[13px] leading-[18px] text-secondary">
                                                                    {ev.detail}
                                                                </span>
                                                            </Table.Cell>
                                                        </Table.Row>
                                                    ))}
                                                </Table.Body>
                                            </Table>
                                        </div>
                                        <div className="md:hidden">
                                            <RowCardList items={mobileAuditCards} />
                                        </div>
                                    </Card>
                                </>
                            )}
                        </div>
                    ) : null}

                    {activeTab === "settings" ? (
                        <Card>
                            <CardHeader
                                title="Cài đặt vận hành & chính sách lưu trữ"
                                subtitle="Cấu hình thông báo giao dịch và các thông số đang chờ PO phê duyệt"
                                actions={
                                    <Button color="primary" size="sm" onClick={handleSaveSettings}>
                                        Lưu cài đặt
                                    </Button>
                                }
                            />
                            <CardBody className="flex flex-col divide-y divide-secondary" data-mdv-field>
                                {/* Section 1: Transactional Email */}
                                <div className="flex flex-col gap-4 pb-6 lg:flex-row lg:gap-8">
                                    <div className="lg:w-[280px] lg:shrink-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-[15px] leading-[22px] font-semibold text-primary">
                                                Email thông báo vận hành
                                            </h2>
                                            <ScopeBadge kind="NOT_ACTIVATED" />
                                        </div>
                                        <p className="mt-1 text-[13px] leading-[18px] text-tertiary">
                                            Gửi cảnh báo nội bộ cho ADMIN (mô phỏng thông báo). Không đính kèm tên, SĐT, email hay tệp CV.
                                        </p>
                                    </div>
                                    <div className="flex max-w-[560px] flex-1 flex-col gap-4">
                                        <Input
                                            label="Địa chỉ gửi (From)"
                                            size="sm"
                                            value={senderEmail}
                                            onChange={setSenderEmail}
                                        />
                                        <Input
                                            label="Nhóm nhận thông báo bổ sung"
                                            size="sm"
                                            value={opsRecipients}
                                            onChange={setOpsRecipients}
                                        />
                                        <div className="flex flex-col gap-2.5 pt-1">
                                            <Toggle size="sm" isSelected={notifyLeadNew} onChange={setNotifyLeadNew} label="Hồ sơ mới tiếp nhận (F01–F06)" />
                                            <Toggle size="sm" isSelected={notifyDuplicate} onChange={setNotifyDuplicate} label="Tạm giữ xuất khi F03 trùng lặp" />
                                            <Toggle size="sm" isSelected={notifyExportBlock} onChange={setNotifyExportBlock} label="Lỗi hoặc giữ xuất Google Sheets" />
                                            <Toggle size="sm" isSelected={notifyJobExpiry} onChange={setNotifyJobExpiry} label="Tin tuyển dụng sắp hết hạn ≤ 3 ngày" />
                                            <Toggle size="sm" isSelected={notifySecurity} onChange={setNotifySecurity} label="Cảnh báo bảo mật & khóa đăng nhập" />
                                        </div>
                                    </div>
                                </div>

                                {/* Section 2: Retention */}
                                <div className="flex flex-col gap-4 py-6 lg:flex-row lg:gap-8">
                                    <div className="lg:w-[280px] lg:shrink-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-[15px] leading-[22px] font-semibold text-primary">
                                                Lưu trữ &amp; Xóa dữ liệu (Nghị định 13)
                                            </h2>
                                            <Badge type="pill-color" size="sm" color="warning">
                                                Chờ phê duyệt lưu trữ chính thức
                                            </Badge>
                                        </div>
                                        <p className="mt-1 text-[13px] leading-[18px] text-tertiary">
                                            Thời hạn lưu trữ chính thức chỉ áp dụng trong môi trường vận hành được phê duyệt.
                                        </p>
                                    </div>
                                    <ul className="flex max-w-[560px] flex-1 flex-col divide-y divide-secondary">
                                        <li className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                                            <div className="min-w-0">
                                                <p className="text-[14px] leading-[20px] font-medium text-primary">
                                                    Thời hạn lưu trữ hồ sơ (<code className="font-mono-code text-[12px]">mdv.retention.lead-months</code>)
                                                </p>
                                                <p className="mt-0.5 text-[13px] leading-[18px] text-tertiary">
                                                    Đề xuất mặc định: 24 tháng kể từ ngày đóng hồ sơ
                                                </p>
                                            </div>
                                            <Badge type="pill-color" size="sm" color="warning">
                                                Chờ phê duyệt lưu trữ chính thức
                                            </Badge>
                                        </li>
                                        <li className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                                            <div className="min-w-0">
                                                <p className="text-[14px] leading-[20px] font-medium text-primary">
                                                    Thời hạn lưu nhật ký kiểm toán (<code className="font-mono-code text-[12px]">mdv.retention.audit-years</code>)
                                                </p>
                                                <p className="mt-0.5 text-[13px] leading-[18px] text-tertiary">
                                                    Đề xuất mặc định: 5 năm (nhật ký không chứa PII)
                                                </p>
                                            </div>
                                            <Badge type="pill-color" size="sm" color="warning">
                                                Chờ phê duyệt lưu trữ chính thức
                                            </Badge>
                                        </li>
                                    </ul>
                                </div>

                                {/* Section 3: Fail-closed feature flags */}
                                <div className="flex flex-col gap-4 pt-6 lg:flex-row lg:gap-8">
                                    <div className="lg:w-[280px] lg:shrink-0">
                                        <h2 className="text-[15px] leading-[22px] font-semibold text-primary">
                                            Cờ tính năng an toàn
                                        </h2>
                                        <p className="mt-1 text-[13px] leading-[18px] text-tertiary">
                                            Khóa mặc định trong prototype và trước cổng thương mại.
                                        </p>
                                    </div>
                                    <div className="flex max-w-[560px] flex-1 flex-col gap-2.5">
                                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2.5 ring-1 ring-secondary">
                                            <code className="font-mono-code text-[13px]">mdv.zalo.enabled = false</code>
                                            <ScopeBadge kind="DISABLED_FLAG" />
                                        </div>
                                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2.5 ring-1 ring-secondary">
                                            <code className="font-mono-code text-[13px]">MDV_AI_ENABLED = false</code>
                                            <ScopeBadge kind="NOT_ACTIVATED" label="Chế độ demo AI khóa" />
                                        </div>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                    ) : null}
                </PageStateGate>
            ) : (
                <div className="flex flex-col gap-6">
                    <Card>
                        <CardHeader
                            title="Điều khiển trạng thái giao diện (Prototype QA)"
                            subtitle="Chuyển trạng thái hiển thị toàn ứng dụng hoặc kiểm thử hộp thoại xung đột dữ liệu 412"
                        />
                        <CardBody className="flex flex-col gap-5">
                            <div className="flex flex-wrap items-center gap-3">
                                {(
                                    [
                                        { id: "normal", label: "Bình thường (normal)" },
                                        { id: "loading", label: "Đang tải (loading)" },
                                        { id: "empty", label: "Trống dữ liệu (empty)" },
                                        { id: "error", label: "Lỗi tải dữ liệu (error)" },
                                    ] as Array<{ id: PrototypeUiState; label: string }>
                                ).map((opt) => (
                                    <Button
                                        key={opt.id}
                                        color={uiState === opt.id ? "primary" : "secondary"}
                                        size="md"
                                        onClick={() => {
                                            setUiState(opt.id);
                                            mdvToast.info(`Đã chuyển trạng thái giao diện sang "${opt.id}"`);
                                        }}
                                    >
                                        {opt.label}
                                    </Button>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-secondary pt-5">
                                <div>
                                    <p className="text-[14px] leading-[20px] font-semibold text-primary">
                                        Kiểm thử xung đột phiên bản dữ liệu (ETag 412)
                                    </p>
                                    <p className="mt-0.5 text-[13px] leading-[18px] text-tertiary">
                                        Mở hộp thoại cảnh báo khi hai quản trị viên cùng cập nhật một hồ sơ tại thời điểm khác nhau.
                                    </p>
                                </div>
                                <Button
                                    color="secondary-destructive"
                                    size="md"
                                    iconLeading={AlertTriangle}
                                    className="max-w-full whitespace-normal text-left"
                                    onClick={() => triggerConflictDemo("MDV-F03-9X2P1L")}
                                >
                                    Mô phỏng lỗi xung đột dữ liệu (412 Conflict)
                                </Button>
                            </div>

                            <div className="flex flex-col gap-4 border-t border-secondary pt-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-[14px] leading-[20px] font-semibold text-primary">
                                            Đồng hồ mô phỏng kịch bản &amp; Khôi phục dữ liệu mẫu
                                        </p>
                                        <p className="mt-0.5 text-[13px] leading-[18px] text-tertiary">
                                            Ngày hệ thống giả lập hiện tại:{" "}
                                            <span className="tabular font-semibold text-primary">{clock.todayDisplay()}</span>
                                            {clockOffsetDays !== 0 ? ` (+${clockOffsetDays} ngày)` : " (mốc chuẩn)"} · Không dùng trình lập lịch chạy nền thật.
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Button
                                            color="secondary"
                                            size="sm"
                                            iconLeading={Clock}
                                            onClick={() => {
                                                advanceSyntheticClock(1);
                                                mdvToast.info("Đã dịch chuyển đồng hồ +1 ngày");
                                            }}
                                        >
                                            +1 ngày mô phỏng
                                        </Button>
                                        <Button
                                            color="secondary"
                                            size="sm"
                                            iconLeading={Clock}
                                            onClick={() => {
                                                advanceSyntheticClock(7);
                                                mdvToast.info("Đã dịch chuyển đồng hồ +7 ngày");
                                            }}
                                        >
                                            +7 ngày mô phỏng
                                        </Button>
                                        {clockOffsetDays !== 0 ? (
                                            <Button
                                                color="secondary"
                                                size="sm"
                                                onClick={() => {
                                                    resetSyntheticClock();
                                                    mdvToast.info("Đã đưa đồng hồ về mốc 04/12/2026");
                                                }}
                                            >
                                                Về mốc 04/12/2026
                                            </Button>
                                        ) : null}
                                        <Button
                                            color="primary-destructive"
                                            size="sm"
                                            iconLeading={RefreshCw01}
                                            onClick={() => {
                                                resetDemoState();
                                                mdvToast.success("Đã đặt lại toàn bộ dữ liệu mẫu", "Tất cả trạng thái cục bộ và cầu nối Website đã về mặc định.");
                                            }}
                                        >
                                            Đặt lại dữ liệu mẫu
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardBody>
                    </Card>

                    <div className="flex flex-col gap-2">
                        <p className="text-[13px] leading-[18px] font-medium text-tertiary">
                            Xem trước trực tiếp trạng thái hiện tại ({uiState})
                        </p>
                        <PageStateGate kind="table">
                            <Card>
                                <CardBody>
                                    <div className="flex items-center gap-3">
                                        <Shield01 className="size-5 shrink-0 text-brand-secondary" aria-hidden="true" />
                                        <p className="min-w-0 text-[14px] text-secondary">
                                            Giao diện đang ở trạng thái <span className="font-semibold">bình thường (normal)</span>. Chọn các nút phía trên hoặc thêm tham số{" "}
                                            <code className="font-mono-code text-[12px] break-all">?state=loading|empty|error</code> vào đường dẫn bất kỳ để kiểm tra.
                                        </p>
                                    </div>
                                </CardBody>
                            </Card>
                        </PageStateGate>
                    </div>
                </div>
            )}
                </Tabs.Panel>
            </Tabs>

            {/* Invite Admin Modal (Single ADMIN only — NO Role dropdown) */}
            <MdvModal
                isOpen={inviteOpen}
                onOpenChange={setInviteOpen}
                size="sm"
                icon={Shield01}
                iconColor="brand"
                title="Mời quản trị viên mới"
                subtitle="Cấp quyền Quản trị viên duy nhất (ADMIN)"
                footer={
                    <>
                        <Button color="secondary" size="md" onClick={() => setInviteOpen(false)}>
                            Hủy
                        </Button>
                        <Button color="primary" size="md" onClick={handleInviteSubmit}>
                            Gửi lời mời ADMIN
                        </Button>
                    </>
                }
            >
                <div className="flex flex-col gap-4" data-mdv-field>
                    <InlineAlert
                        variant="info"
                        title="Chỉ gán quyền ADMIN duy nhất"
                        description="Tài khoản được mời sẽ có quyền Quản trị viên (ADMIN) và bắt buộc thiết lập TOTP MFA khi đăng nhập lần đầu."
                    />
                    <Input
                        label="Họ và tên"
                        size="sm"
                        isRequired
                        value={inviteName}
                        onChange={setInviteName}
                        placeholder="Ví dụ: Nguyễn Văn Minh"
                    />
                    <Input
                        label="Email công việc"
                        size="sm"
                        type="email"
                        isRequired
                        value={inviteEmail}
                        onChange={setInviteEmail}
                        placeholder="ten@minhduc.example"
                    />
                </div>
            </MdvModal>
        </div>
    );
}
