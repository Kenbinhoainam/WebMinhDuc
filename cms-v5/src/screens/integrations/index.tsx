import { useMemo, useState, type ComponentType, type SVGProps } from "react";
import { AlertTriangle, Eye, MessageChatCircle, RefreshCw01, Send01 } from "@untitledui/icons";
import { Link } from "react-router";
import { Table } from "@/components/application/table/table";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import {
    BoltIcon,
    ChatGPTIcon,
    CursorIcon,
    GitHubIcon,
    NextjsIcon,
} from "@/components/foundations/integration-icons";
import {
    Card,
    CardBody,
    CardHeader,
    InlineAlert,
    MdvDrawer,
    MdvModal,
    PageStateGate,
    RowCardList,
    ScopeBadge,
    mdvToast,
} from "@/components/mdv";
import { DEMO_INTEGRATIONS_CATALOG, ZBS_TEMPLATES } from "@/data/fixture";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { cx } from "@/utils/cx";

type IntegrationTab = "zbs" | "inbox" | "catalog";

const INTEGRATION_ICON_MAP: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
    meta: BoltIcon,
    tiktok: CursorIcon,
    ab: BoltIcon,
    crm: GitHubIcon,
    webhook: NextjsIcon,
    social: ChatGPTIcon,
};

const QUICK_REPLIES = [
    "Dạ bộ phận điều phối đã ghi nhận và sẽ phản hồi lịch cụ thể trong giờ làm việc.",
    "Anh/chị vui lòng mang theo CCCD bản gốc khi đến phỏng vấn tại văn phòng Quế Võ.",
];

export function IntegrationsScreen() {
    const { zaloThreads, sendZaloReply, webhookLogs, addWebhookLog, clock } = useCmsStore();
    const [activeTab, setActiveTab] = useState<IntegrationTab>("zbs");

    // Tab 1: ZBS preview modal
    const [previewTemplate, setPreviewTemplate] = useState<(typeof ZBS_TEMPLATES)[number] | null>(null);

    // Tab 2: Simulated Zalo OA inbox (persisted in demo store)
    const [selectedThreadId, setSelectedThreadId] = useState<string>(zaloThreads[0]?.id ?? "zalo-th-01");
    const [replyText, setReplyText] = useState("");

    const selectedThread = useMemo(
        () => zaloThreads.find((th) => th.id === selectedThreadId) ?? zaloThreads[0],
        [zaloThreads, selectedThreadId],
    );

    const activeMessages = selectedThread ? selectedThread.messages : [];

    const handleSendSimulatedReply = () => {
        if (!selectedThread || !replyText.trim()) return;
        sendZaloReply(selectedThread.id, replyText.trim());
        setReplyText("");
        mdvToast.info("Đã ghi nhận tin nhắn mô phỏng trong phiên", "Không có tin nhắn thật nào được gửi qua API Zalo OA.");
    };

    // Tab 3: Demo integrations & webhook log drawer
    const [activeCatalogItem, setActiveCatalogItem] = useState<(typeof DEMO_INTEGRATIONS_CATALOG)[number] | null>(null);

    const appendSimulatedLog = (ok: boolean) => {
        if (!activeCatalogItem) return;
        addWebhookLog({
            event: activeCatalogItem.id,
            target: activeCatalogItem.name,
            status: ok ? "200 OK (Mô phỏng)" : "429 / Timeout (Mô phỏng)",
        });
        if (ok) {
            mdvToast.success(`Mô phỏng thành công: ${activeCatalogItem.name}`, `Thời gian mẫu: ${clock.displayTimestamp()}`);
        } else {
            mdvToast.error(`Mô phỏng lỗi 429/Timeout: ${activeCatalogItem.name}`);
        }
    };

    const mobileZbsCards = useMemo(
        () =>
            ZBS_TEMPLATES.map((tpl) => ({
                id: tpl.id,
                code: tpl.id,
                title: tpl.name,
                subtitle: tpl.variables,
                badge: <ScopeBadge kind="NOT_ACTIVATED" label={tpl.status} />,
                metaLeft: tpl.tag,
                metaRight: "Xem mẫu",
                onClick: () => setPreviewTemplate(tpl),
            })),
        [],
    );

    return (
        <div>
            <Tabs selectedKey={activeTab} onSelectionChange={(k) => setActiveTab(String(k) as IntegrationTab)}>
                <PageHeader
                    title="Zalo OA & Tích hợp"
                    subtitle="Quản lý mẫu thông báo ZBS (tắt theo cờ tính năng), hộp thư Zalo OA mô phỏng và danh mục kết nối"
                    tabs={
                        <Tabs.List type="underline" size="sm">
                            <Tabs.Item id="zbs">Zalo ZBS (Feature Flag)</Tabs.Item>
                            <Tabs.Item id="inbox">Hộp thư Zalo OA (Mô phỏng)</Tabs.Item>
                            <Tabs.Item id="catalog">Danh mục kết nối (Mô phỏng)</Tabs.Item>
                        </Tabs.List>
                    }
                />

                <Tabs.Panel id={activeTab} className="outline-none">
                    <PageStateGate kind="table">
                {activeTab === "zbs" ? (
                    <div className="flex flex-col gap-6">
                        <InlineAlert
                            variant="warning"
                            title="Cờ tính năng Zalo OA / ZBS đang tắt (mdv.zalo.enabled = false)"
                            description={
                                <div className="flex flex-col gap-2">
                                    <p>
                                        Tính năng gửi tin nhắn thông báo Zalo ZBS đang ở trạng thái{" "}
                                        <span className="font-semibold">Tắt (feature flag)</span> (
                                        <code className="font-mono-code text-[12px]">mdv.zalo.enabled = false</code>), ở chế độ mô phỏng sẵn sàng cấu hình{" "}
                                        <code className="font-mono-code text-[12px]">Zalo OA</code> (OA Growth/Comprehensive, số dư ZCA và mẫu ZBS đã duyệt).
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <ScopeBadge kind="DISABLED_FLAG" />
                                        <Badge type="pill-color" size="sm" color="gray">
                                            0 tin nhắn thật được gửi
                                        </Badge>
                                    </div>
                                </div>
                            }
                        />

                        <Card className="overflow-hidden">
                            <CardHeader
                                title="Danh mục mẫu thông báo ZBS (Zalo Business Solutions)"
                                subtitle="Chỉ sử dụng các mẫu giao dịch/CSKH tối thiểu PII; bắt buộc có zalo_notify_consent = true"
                                badge={<ScopeBadge kind="DISABLED_FLAG" />}
                            />
                            <div className="mdv-table-64 hidden md:block">
                                <Table aria-label="Danh sách mẫu thông báo ZBS" size="md">
                                    <Table.Header>
                                        <Table.Head id="id" label="Mã mẫu" isRowHeader />
                                        <Table.Head id="name" label="Tên mẫu & Phân loại" />
                                        <Table.Head id="variables" label="Biến dữ liệu (Min-PII)" />
                                        <Table.Head id="status" label="Trạng thái" />
                                        <Table.Head id="action" label="Xem trước" />
                                    </Table.Header>
                                    <Table.Body>
                                        {ZBS_TEMPLATES.map((tpl) => (
                                            <Table.Row key={tpl.id} id={tpl.id}>
                                                <Table.Cell className="whitespace-nowrap">
                                                    <span className="font-mono-code text-[13px] font-medium text-primary">
                                                        {tpl.id}
                                                    </span>
                                                </Table.Cell>
                                                <Table.Cell>
                                                    <div className="flex flex-col">
                                                        <span className="font-medium text-primary">{tpl.name}</span>
                                                        <span className="text-[12px] text-tertiary">{tpl.tag}</span>
                                                    </div>
                                                </Table.Cell>
                                                <Table.Cell>
                                                    <code className="font-mono-code text-[12px] text-secondary">
                                                        {tpl.variables}
                                                    </code>
                                                </Table.Cell>
                                                <Table.Cell className="whitespace-nowrap">
                                                    <ScopeBadge kind="NOT_ACTIVATED" label={tpl.status} />
                                                </Table.Cell>
                                                <Table.Cell>
                                                    <Button
                                                        color="secondary"
                                                        size="sm"
                                                        iconLeading={Eye}
                                                        onClick={() => setPreviewTemplate(tpl)}
                                                    >
                                                        Xem mẫu
                                                    </Button>
                                                </Table.Cell>
                                            </Table.Row>
                                        ))}
                                    </Table.Body>
                                </Table>
                            </div>
                            <div className="md:hidden">
                                <RowCardList items={mobileZbsCards} />
                            </div>
                        </Card>
                    </div>
                ) : null}

                {activeTab === "inbox" ? (
                    <div className="flex flex-col gap-5">
                        <InlineAlert
                            variant="demo"
                            title="Hộp thư Zalo OA — Chế độ Mô phỏng (DEMO)"
                            description="Toàn bộ hội thoại dưới đây dùng dữ liệu mẫu nội bộ để minh họa trải nghiệm điều phối. Hệ thống không nhận webhook hội thoại thật và không gửi tin nhắn ra Zalo."
                            actions={<ScopeBadge kind="DEMO" />}
                        />

                        <Card className="overflow-hidden">
                            <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr]">
                                {/* Left thread list */}
                                <div className="border-b border-secondary lg:border-r lg:border-b-0">
                                    <div className="flex items-center justify-between border-b border-secondary px-4 py-3.5">
                                        <h2 className="text-[15px] leading-[22px] font-semibold text-primary">
                                            Luồng hội thoại mẫu
                                        </h2>
                                        <ScopeBadge kind="DEMO" />
                                    </div>
                                    <ul className="divide-y divide-secondary">
                                        {zaloThreads.map((thread) => {
                                            const active = selectedThread?.id === thread.id;
                                            return (
                                                <li key={thread.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedThreadId(thread.id)}
                                                        className={cx(
                                                            "flex w-full cursor-pointer flex-col gap-1.5 px-4 py-3.5 text-left transition duration-100 ease-linear focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand",
                                                            active
                                                                ? "bg-[var(--mdv-surface-selected)]"
                                                                : "hover:bg-primary_hover",
                                                        )}
                                                    >
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="truncate text-[14px] leading-[20px] font-semibold text-primary">
                                                                {thread.senderName}
                                                            </span>
                                                            <span className="tabular text-[12px] text-tertiary">{thread.time}</span>
                                                        </div>
                                                        <span className="font-mono-code text-[12px] text-brand-secondary">
                                                            {thread.refCode}
                                                        </span>
                                                        <p className="line-clamp-2 text-[13px] leading-[18px] text-tertiary">
                                                            {thread.preview}
                                                        </p>
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>

                                {/* Right conversation pane */}
                                {selectedThread ? (
                                    <div className="flex flex-col">
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-secondary px-4 py-3.5 md:px-6">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <MessageChatCircle className="size-5 text-brand-secondary" aria-hidden="true" />
                                                <h2 className="text-[16px] leading-[24px] font-semibold text-primary">
                                                    {selectedThread.senderName}
                                                </h2>
                                                <span className="font-mono-code rounded bg-[var(--mdv-surface-subtle)] px-2 py-0.5 text-[12px] font-medium text-secondary ring-1 ring-secondary ring-inset">
                                                    {selectedThread.refCode}
                                                </span>
                                                <ScopeBadge kind="DEMO" />
                                            </div>
                                            <Link
                                                to={`/leads?open=${selectedThread.refCode}`}
                                                className="text-[13px] font-medium text-brand-secondary underline underline-offset-4"
                                            >
                                                Mở hồ sơ liên quan →
                                            </Link>
                                        </div>

                                        <div className="flex min-h-[280px] flex-1 flex-col gap-3 bg-[var(--mdv-surface-subtle)] p-4 md:p-6">
                                            {activeMessages.map((msg, idx) => {
                                                const isAdmin = msg.from === "admin";
                                                return (
                                                    <div
                                                        key={`${selectedThread.id}-msg-${idx}`}
                                                        className={cx("flex flex-col gap-1", isAdmin ? "items-end" : "items-start")}
                                                    >
                                                        <div
                                                            className={cx(
                                                                "max-w-[82%] rounded-xl px-3.5 py-2.5 text-[14px] leading-[20px]",
                                                                isAdmin
                                                                    ? "bg-[var(--mdv-surface-selected)] text-primary ring-1 ring-[var(--mdv-border-brand-subtle)]"
                                                                    : "bg-[var(--mdv-surface-bg)] text-primary ring-1 ring-secondary",
                                                            )}
                                                        >
                                                            {msg.text}
                                                        </div>
                                                        <span className="tabular text-[11px] text-tertiary">
                                                            {isAdmin ? "Quản trị viên" : selectedThread.senderName} · {msg.time}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <div className="flex flex-col gap-3 border-t border-secondary bg-[var(--mdv-surface-bg)] p-4 md:px-6" data-mdv-field>
                                            <div className="flex flex-wrap items-center gap-2">
                                                {QUICK_REPLIES.map((qr) => (
                                                    <Button
                                                        key={qr}
                                                        color="secondary"
                                                        size="xs"
                                                        onClick={() => setReplyText(qr)}
                                                    >
                                                        Chèn câu trả lời nhanh
                                                    </Button>
                                                ))}
                                            </div>
                                            <form
                                                onSubmit={(e) => {
                                                    e.preventDefault();
                                                    handleSendSimulatedReply();
                                                }}
                                                className="flex flex-col gap-2 sm:flex-row sm:items-end"
                                            >
                                                <div className="flex-1">
                                                    <Input
                                                        label="Trả lời thử nghiệm (chỉ lưu cục bộ trong phiên)"
                                                        size="sm"
                                                        value={replyText}
                                                        onChange={setReplyText}
                                                        placeholder="Nhập nội dung phản hồi mô phỏng..."
                                                    />
                                                </div>
                                                <Button
                                                    type="submit"
                                                    color="primary"
                                                    size="sm"
                                                    iconLeading={Send01}
                                                    isDisabled={!replyText.trim()}
                                                    className="shrink-0"
                                                >
                                                    Gửi thử (Mô phỏng)
                                                </Button>
                                            </form>
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        </Card>
                    </div>
                ) : null}

                {activeTab === "catalog" ? (
                    <div className="flex flex-col gap-6">
                        <InlineAlert
                            variant="demo"
                            title="Danh mục tích hợp mở rộng (Mô phỏng)"
                            description="Các thẻ dưới đây mô phỏng cấu hình và nhật ký webhook cho các hệ thống mở rộng tương lai; không có cuộc gọi HTTP nào tới dịch vụ ngoài."
                        />

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {DEMO_INTEGRATIONS_CATALOG.map((item) => {
                                const IconComp = INTEGRATION_ICON_MAP[item.iconKey] ?? BoltIcon;
                                return (
                                    <Card key={item.id} className="flex flex-col">
                                        <CardBody className="flex flex-1 flex-col gap-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex size-10 items-center justify-center rounded-lg bg-[var(--mdv-surface-subtle)] ring-1 ring-secondary ring-inset">
                                                    <IconComp className="size-6" aria-hidden="true" />
                                                </div>
                                                <ScopeBadge kind="DEMO" label={item.status} />
                                            </div>

                                            <div className="flex-1">
                                                <h2 className="text-[16px] leading-[24px] font-semibold text-primary">
                                                    {item.name}
                                                </h2>
                                                <p className="mt-1 text-[14px] leading-[20px] text-tertiary">
                                                    {item.category}
                                                </p>
                                            </div>

                                            <div className="flex items-center justify-between border-t border-secondary pt-3">
                                                <span className="text-[12px] text-tertiary">Không gọi API thật</span>
                                                <Button
                                                    color="secondary"
                                                    size="sm"
                                                    onClick={() => setActiveCatalogItem(item)}
                                                >
                                                    Nhật ký webhook
                                                </Button>
                                            </div>
                                        </CardBody>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                ) : null}
            </PageStateGate>
                </Tabs.Panel>
            </Tabs>

            {/* Read-only ZBS Template Preview Modal */}
            <MdvModal
                isOpen={previewTemplate !== null}
                onOpenChange={(open) => {
                    if (!open) setPreviewTemplate(null);
                }}
                size="md"
                icon={MessageChatCircle}
                iconColor="warning"
                title={previewTemplate ? `${previewTemplate.id} — Xem trước mẫu ZBS` : "Xem trước mẫu ZBS"}
                subtitle={previewTemplate ? previewTemplate.name : undefined}
                footer={
                    <Button color="secondary" size="md" onClick={() => setPreviewTemplate(null)}>
                        Đóng xem trước
                    </Button>
                }
            >
                {previewTemplate ? (
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <ScopeBadge kind="DISABLED_FLAG" />
                            <ScopeBadge kind="NOT_ACTIVATED" label={previewTemplate.status} />
                        </div>

                        <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                            <p className="text-[12px] font-medium text-tertiary">Điều kiện đồng ý &amp; giới hạn</p>
                            <p className="mt-1 text-[14px] leading-[20px] text-primary">
                                {previewTemplate.consentRule}
                            </p>
                            <p className="mt-2 text-[12px] font-medium text-tertiary">Biến tối thiểu PII</p>
                            <p className="font-mono-code mt-1 text-[12px] text-secondary">
                                {previewTemplate.variables}
                            </p>
                        </div>

                        <div className="rounded-xl border border-secondary bg-[var(--mdv-surface-bg)] p-4">
                            <p className="text-[12px] font-medium text-tertiary">Khung hiển thị tin nhắn ZBS mẫu (chỉ đọc)</p>
                            <div className="mt-2 rounded-lg bg-[var(--mdv-surface-selected)] p-3.5 text-[14px] leading-[20px] text-primary ring-1 ring-[var(--mdv-border-brand-subtle)]">
                                <p className="font-semibold">Minh Đức Vina — Thông báo hồ sơ</p>
                                <p className="mt-1">
                                    Mã tham chiếu: <span className="font-mono-code font-medium">MDV-F03-9X2P1L</span> · Hình thức: Ứng tuyển · Ngày nhận: 04/12/2026.
                                </p>
                                <p className="mt-1 text-[12px] text-tertiary">
                                    Không đính kèm CV, ghi chú hoặc thông tin nhạy cảm.
                                </p>
                            </div>
                        </div>
                    </div>
                ) : null}
            </MdvModal>

            {/* Webhook Test Log Drawer */}
            <MdvDrawer
                isOpen={activeCatalogItem !== null}
                onOpenChange={(open) => {
                    if (!open) setActiveCatalogItem(null);
                }}
                title={activeCatalogItem ? `${activeCatalogItem.name} — Nhật ký webhook` : "Nhật ký webhook"}
                subtitle={activeCatalogItem?.category}
                headerLeading={<ScopeBadge kind="DEMO" />}
                width={560}
                footer={
                    <div className="flex items-center justify-end gap-3">
                        <Button color="secondary" size="sm" onClick={() => setActiveCatalogItem(null)}>
                            Đóng
                        </Button>
                    </div>
                }
            >
                {activeCatalogItem ? (
                    <div className="flex flex-col gap-5">
                        <InlineAlert
                            variant="demo"
                            title="Nhật ký kiểm thử mô phỏng (0 HTTP request ngoài)"
                            description="Dùng để kiểm tra cấu trúc payload mẫu và cách hiển thị trạng thái thành công/lỗi."
                        />

                        <div className="flex flex-wrap items-center gap-2">
                            <Button color="primary" size="sm" iconLeading={RefreshCw01} onClick={() => appendSimulatedLog(true)}>
                                Chạy thử (Mô phỏng thành công)
                            </Button>
                            <Button color="secondary" size="sm" iconLeading={AlertTriangle} onClick={() => appendSimulatedLog(false)}>
                                Mô phỏng lỗi (429 / Timeout)
                            </Button>
                        </div>

                        <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                            <p className="text-[12px] font-medium text-tertiary">Payload mẫu (tối thiểu PII)</p>
                            <pre className="font-mono-code mt-2 overflow-x-auto text-[12px] leading-[18px] text-secondary">
{`{
  "connector": "${activeCatalogItem.id}",
  "event": "lead.status_updated",
  "reference_code": "MDV-F03-9X2P1L",
  "mode": "DEMO_SIMULATION"
}`}
                            </pre>
                        </div>

                        <div className="flex flex-col gap-2">
                            <h3 className="text-[14px] leading-[20px] font-semibold text-primary">
                                Lịch sử kiểm thử gần đây
                            </h3>
                            <ul className="divide-y divide-secondary rounded-xl ring-1 ring-secondary">
                                {webhookLogs.map((log) => (
                                    <li key={log.id} className="flex flex-col gap-1 px-4 py-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <Badge
                                                type="pill-color"
                                                size="sm"
                                                color={log.status.startsWith("200") ? "success" : "error"}
                                            >
                                                {log.status}
                                            </Badge>
                                            <span className="tabular text-[12px] text-tertiary">
                                                {log.at}
                                            </span>
                                        </div>
                                        <p className="text-[13px] leading-[18px] text-secondary">
                                            {log.event} · {log.target}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ) : null}
            </MdvDrawer>
        </div>
    );
}
