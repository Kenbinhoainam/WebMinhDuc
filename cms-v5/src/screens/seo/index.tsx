import { useEffect, useMemo, useState } from "react";
import { CheckCircle, Eye, Globe02, Link01, Save01, SearchLg, ShieldTick } from "@untitledui/icons";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { TextArea } from "@/components/base/textarea/textarea";
import {
    Card,
    CardBody,
    CardHeader,
    InlineAlert,
    MdvDrawer,
    PageStateGate,
    ScopeBadge,
    mdvToast,
} from "@/components/mdv";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { cx } from "@/utils/cx";

type SeoTab = "og" | "measurement" | "pixel";

interface MeasurementItem {
    id: string;
    name: string;
    scopeKind: "NOT_ACTIVATED" | "DEMO";
    wave: string;
    detail: string;
}

const MEASUREMENT_ITEMS: MeasurementItem[] = [
    {
        id: "ga4",
        name: "Google Analytics 4 (GA4)",
        scopeKind: "NOT_ACTIVATED",
        wave: "REAL · Wave P2/P4",
        detail: "Đo sự kiện form_submit_success và contact_click khi có sự đồng ý; tuyệt đối không gắn SĐT, email, tên hoặc mã hồ sơ vào dataLayer.",
    },
    {
        id: "gsc",
        name: "Google Search Console (GSC)",
        scopeKind: "NOT_ACTIVATED",
        wave: "REAL · Wave P2",
        detail: "Thẻ xác minh tên miền google-site-verification, nộp sitemap.xml và hreflang 5 ngôn ngữ.",
    },
    {
        id: "gtm",
        name: "Google Tag Manager (GTM)",
        scopeKind: "NOT_ACTIVATED",
        wave: "REAL · Wave P2/P4",
        detail: "Chỉ nhúng mã container GTM-[A-Z0-9]+ trên Public Website; không bao giờ nhúng trên CMS hay /preview/*.",
    },
    {
        id: "meta-pixel",
        name: "Meta Pixel",
        scopeKind: "DEMO",
        wave: "DEMO · Wave P5",
        detail: "Giao diện cấu hình và trình kiểm thử sự kiện mô phỏng; không phát script thật trên Public Website.",
    },
    {
        id: "tiktok-pixel",
        name: "TikTok Pixel",
        scopeKind: "DEMO",
        wave: "DEMO · Wave P5",
        detail: "Giao diện cấu hình và giả lập nhật ký chuyển đổi nội bộ; không gọi API TikTok.",
    },
];

const REAL_MEASUREMENT_ITEMS = MEASUREMENT_ITEMS.filter((item) => item.scopeKind === "NOT_ACTIVATED");
const DEMO_PIXEL_ITEMS = MEASUREMENT_ITEMS.filter((item) => item.scopeKind === "DEMO");

const OG_TEMPLATES = [
    { id: "NEWS_CORPORATE", label: "Tin hoạt động doanh nghiệp FDI" },
    { id: "NEWS_LABOR", label: "Tin tức thị trường lao động" },
    { id: "EVENT_HIGHLIGHT", label: "Diễn đàn & sự kiện khu công nghiệp" },
];

export function SeoScreen() {
    const { media, seoConfig, saveSeoConfig } = useCmsStore();

    const [activeTab, setActiveTab] = useState<SeoTab>("og");
    const [ogTitle, setOgTitle] = useState(seoConfig.ogTitle);
    const [ogDescription, setOgDescription] = useState(seoConfig.ogDescription);
    const [canonicalUrl, setCanonicalUrl] = useState(seoConfig.canonicalUrl);
    const [selectedMediaId, setSelectedMediaId] = useState<string>(seoConfig.selectedMediaId || media[0]?.id || "media-01");
    const [ogTemplate, setOgTemplate] = useState<string>(seoConfig.ogTemplate);
    const [gtmId, setGtmId] = useState(seoConfig.gtmId);
    const [pixelDrawerItem, setPixelDrawerItem] = useState<MeasurementItem | null>(null);

    useEffect(() => {
        setOgTitle(seoConfig.ogTitle);
        setOgDescription(seoConfig.ogDescription);
        setCanonicalUrl(seoConfig.canonicalUrl);
        setSelectedMediaId(seoConfig.selectedMediaId || media[0]?.id || "media-01");
        setOgTemplate(seoConfig.ogTemplate);
        setGtmId(seoConfig.gtmId);
    }, [seoConfig, media]);

    const selectedAsset = useMemo(
        () => media.find((m) => m.id === selectedMediaId) ?? media[0],
        [media, selectedMediaId],
    );

    const domainLabel = useMemo(() => {
        try {
            return new URL(canonicalUrl).hostname;
        } catch {
            return "minhducvina.example";
        }
    }, [canonicalUrl]);

    const gtmValid = /^GTM-[A-Z0-9]+$/.test(gtmId.trim());
    const ogTitleLength = ogTitle.trim().length;
    const ogDescriptionLength = ogDescription.trim().length;

    const auditChecks = useMemo(
        () => [
            {
                id: "og-title",
                label: "Độ dài tiêu đề Open Graph (khuyến nghị 30–60 ký tự)",
                value: `${ogTitleLength} ký tự`,
                ok: ogTitleLength >= 20 && ogTitleLength <= 65,
            },
            {
                id: "og-desc",
                label: "Độ dài mô tả Open Graph (khuyến nghị 70–160 ký tự)",
                value: `${ogDescriptionLength} ký tự`,
                ok: ogDescriptionLength >= 50 && ogDescriptionLength <= 165,
            },
            {
                id: "canonical",
                label: "Đường dẫn chuẩn (rel=canonical) sử dụng HTTPS",
                value: canonicalUrl.startsWith("https://") ? "Hợp lệ" : "Cần kiểm tra",
                ok: canonicalUrl.startsWith("https://"),
            },
            {
                id: "hreflang",
                label: "Khai báo hreflang 5 ngôn ngữ + x-default & chặn index bản dịch chưa duyệt",
                value: "vi · en · zh-Hans · ko · ja",
                ok: true,
            },
            {
                id: "pii-guard",
                label: "Bảo vệ dữ liệu cá nhân trong UTM & dataLayer",
                value: "Không gắn SĐT / email / CV",
                ok: true,
            },
        ],
        [ogTitleLength, ogDescriptionLength, canonicalUrl],
    );

    const handleSaveSeo = () => {
        saveSeoConfig({
            ogTitle: ogTitle.trim() || seoConfig.ogTitle,
            ogDescription: ogDescription.trim() || seoConfig.ogDescription,
            canonicalUrl: canonicalUrl.trim() || seoConfig.canonicalUrl,
            selectedMediaId,
            ogTemplate,
            gtmId: gtmId.trim() || seoConfig.gtmId,
        });
        mdvToast.success("Đã lưu cấu hình SEO & Open Graph", "Thay đổi được lưu trong phiên trình diễn.");
    };

    return (
        <div>
            <Tabs selectedKey={activeTab} onSelectionChange={(k) => setActiveTab(String(k) as SeoTab)}>
                <PageHeader
                    title="SEO & Chia sẻ"
                    subtitle="Xem trước thẻ Open Graph 1200×630 trực tiếp, kiểm tra metadata và trạng thái kết nối đo lường"
                    actions={
                        <Button color="primary" size="md" iconLeading={Save01} onClick={handleSaveSeo}>
                            Lưu cấu hình SEO
                        </Button>
                    }
                    tabs={
                        <Tabs.List
                            type="underline"
                            size="sm"
                            className="max-sm:flex-wrap max-sm:gap-x-2 max-sm:gap-y-1.5 max-sm:before:hidden"
                        >
                            <Tabs.Item
                                id="og"
                                className="max-sm:rounded-lg max-sm:border-b-0 max-sm:px-2.5 max-sm:py-1.5 max-sm:aria-selected:bg-[var(--mdv-nav-active-bg)] max-sm:aria-selected:text-[var(--mdv-nav-active-text)]"
                            >
                                Ảnh chia sẻ (OG) &amp; Mặc định SEO
                            </Tabs.Item>
                            <Tabs.Item
                                id="measurement"
                                className="max-sm:rounded-lg max-sm:border-b-0 max-sm:px-2.5 max-sm:py-1.5 max-sm:aria-selected:bg-[var(--mdv-nav-active-bg)] max-sm:aria-selected:text-[var(--mdv-nav-active-text)]"
                            >
                                Đo lường (GA4 · GSC · GTM)
                            </Tabs.Item>
                            <Tabs.Item
                                id="pixel"
                                className="max-sm:rounded-lg max-sm:border-b-0 max-sm:px-2.5 max-sm:py-1.5 max-sm:aria-selected:bg-[var(--mdv-nav-active-bg)] max-sm:aria-selected:text-[var(--mdv-nav-active-text)]"
                            >
                                Pixel (Mô phỏng)
                            </Tabs.Item>
                        </Tabs.List>
                    }
                />

                <Tabs.Panel id={activeTab} className="outline-none">
                    <PageStateGate kind="table">
                        {activeTab === "og" ? (
                            <div className="flex flex-col gap-5">
                                <InlineAlert
                                    variant="info"
                                    title="Nguyên tắc minh bạch SEO & bảo vệ quyền riêng tư"
                                    description="Các chỉ số độ dài và kiểm tra kỹ thuật giúp nội dung hiển thị rõ ràng hơn khi chia sẻ trên công cụ tìm kiếm hoặc mạng xã hội; hệ thống không đưa ra cam kết hay đảm bảo thứ hạng tìm kiếm."
                                />

                                {/* OG Editor + Live 1200x630 Preview */}
                                <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                                    <Card className="xl:col-span-6">
                                        <CardHeader
                                            title="Cấu hình thẻ Open Graph & Canonical"
                                            subtitle="Thay đổi bên dưới cập nhật ngay trên thẻ xem trước 1200×630"
                                        />
                                        <CardBody className="flex flex-col gap-4" data-mdv-field>
                                            <Input
                                                label="Tiêu đề chia sẻ (og:title)"
                                                size="sm"
                                                value={ogTitle}
                                                onChange={setOgTitle}
                                                hint={
                                                    <span
                                                        className={cx(
                                                            "tabular",
                                                            ogTitleLength > 60
                                                                ? "font-medium text-warning-primary"
                                                                : "text-tertiary",
                                                        )}
                                                    >
                                                        {ogTitleLength}/60 ký tự khuyến nghị
                                                    </span>
                                                }
                                            />
                                            <TextArea
                                                label="Mô tả chia sẻ (og:description)"
                                                size="sm"
                                                rows={3}
                                                value={ogDescription}
                                                onChange={setOgDescription}
                                                hint={
                                                    <span
                                                        className={cx(
                                                            "tabular",
                                                            ogDescriptionLength > 160
                                                                ? "font-medium text-warning-primary"
                                                                : "text-tertiary",
                                                        )}
                                                    >
                                                        {ogDescriptionLength}/160 ký tự khuyến nghị
                                                    </span>
                                                }
                                            />
                                            <Input
                                                label="Đường dẫn chuẩn (Canonical URL)"
                                                size="sm"
                                                icon={Link01}
                                                value={canonicalUrl}
                                                onChange={setCanonicalUrl}
                                            />
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                <Select
                                                    label="Ảnh chia sẻ (/media/...)"
                                                    size="sm"
                                                    selectedKey={selectedMediaId}
                                                    onSelectionChange={(k) => setSelectedMediaId(String(k))}
                                                    items={media.map((m) => ({
                                                        id: m.id,
                                                        label: `${m.filename} (${m.width}×${m.height})`,
                                                    }))}
                                                >
                                                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                                </Select>
                                                <Select
                                                    label="Mẫu khung thương hiệu"
                                                    size="sm"
                                                    selectedKey={ogTemplate}
                                                    onSelectionChange={(k) => setOgTemplate(String(k))}
                                                    items={OG_TEMPLATES}
                                                >
                                                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                                </Select>
                                            </div>
                                        </CardBody>
                                    </Card>

                                    <Card className="xl:col-span-6">
                                        <CardHeader
                                            title="Xem trước thẻ Open Graph (1200×630)"
                                            subtitle="Khung tỷ lệ 1200×630 cập nhật trực tiếp theo nội dung đang nhập"
                                            badge={<Badge color="gray" type="pill-color" size="sm">1200 × 630 px</Badge>}
                                        />
                                        <CardBody className="flex flex-col gap-4">
                                            <div className="overflow-hidden rounded-xl border border-secondary bg-[var(--mdv-surface-bg)] shadow-xs">
                                                <div className="relative aspect-[1200/630] w-full overflow-hidden bg-[var(--mdv-surface-subtle)]">
                                                    {selectedAsset ? (
                                                        <img
                                                            src={selectedAsset.src}
                                                            alt={selectedAsset.defaultAlt}
                                                            className="size-full object-cover"
                                                        />
                                                    ) : null}
                                                </div>
                                                <div className="border-t border-secondary bg-[var(--mdv-surface-subtle)] px-4 py-3.5">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="font-mono-code truncate text-[12px] leading-[18px] text-tertiary">
                                                            {domainLabel}
                                                        </p>
                                                        <span className="font-mono-code text-[11px] leading-[16px] text-tertiary">
                                                            {selectedAsset?.src ?? "/media/admissions-seminar.webp"}
                                                        </span>
                                                    </div>
                                                    <h3 className="mt-1 line-clamp-2 text-[16px] leading-[22px] font-semibold text-primary">
                                                        {ogTitle.trim() || "Chưa nhập tiêu đề Open Graph"}
                                                    </h3>
                                                    <p className="mt-1 line-clamp-2 text-[14px] leading-[20px] text-secondary">
                                                        {ogDescription.trim() || "Chưa nhập mô tả Open Graph cho thẻ chia sẻ."}
                                                    </p>
                                                </div>
                                            </div>
                                            {selectedAsset ? (
                                                <p className="text-[12px] leading-[18px] text-tertiary">
                                                    Nguồn ảnh: <code className="font-mono-code">{selectedAsset.src}</code> ·{" "}
                                                    {selectedAsset.originType === "ILLUSTRATION"
                                                        ? "Ảnh minh họa"
                                                        : selectedAsset.originType === "AI_CONCEPT"
                                                          ? "Ảnh minh họa ý niệm"
                                                          : "Tài sản thương hiệu Minh Đức"}
                                                </p>
                                            ) : null}
                                        </CardBody>
                                    </Card>
                                </div>

                                {/* Clean Metadata Audit List */}
                                <Card>
                                    <CardHeader
                                        title="Kiểm tra metadata & chuẩn kỹ thuật SEO"
                                        subtitle="Đánh giá theo cấu trúc kỹ thuật Public Website (không cam kết thứ hạng)"
                                    />
                                    <ul className="divide-y divide-secondary">
                                        {auditChecks.map((check) => (
                                            <li key={check.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 md:px-6">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    {check.ok ? (
                                                        <CheckCircle className="size-5 shrink-0 text-success-primary" aria-hidden="true" />
                                                    ) : (
                                                        <SearchLg className="size-5 shrink-0 text-warning-primary" aria-hidden="true" />
                                                    )}
                                                    <span className="text-[14px] leading-[20px] font-medium text-primary">
                                                        {check.label}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="tabular text-[13px] text-tertiary">{check.value}</span>
                                                    <Badge type="pill-color" size="sm" color={check.ok ? "success" : "warning"}>
                                                        {check.ok ? "Hợp lệ" : "Cần rà soát"}
                                                    </Badge>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </Card>
                            </div>
                        ) : null}

                        {activeTab === "measurement" ? (
                            <div className="flex flex-col gap-5">
                                <InlineAlert
                                    variant="info"
                                    title="Đo lường chuẩn Public Website (Chưa kích hoạt trên prototype)"
                                    description="GA4, Google Search Console và Google Tag Manager ở bản trình diễn chạy ở chế độ xem trước tĩnh, chỉ kích hoạt khi có sự đồng ý người dùng và tuyệt đối không đưa PII vào dataLayer."
                                />

                                <Card>
                                    <CardHeader
                                        title="Kết nối đo lường (GA4 · GSC · GTM)"
                                        subtitle="Không nhúng mã theo dõi vào CMS hoặc các đường dẫn /preview/*"
                                        badge={<ScopeBadge kind="NOT_ACTIVATED" />}
                                    />
                                    <CardBody className="flex flex-col gap-5" data-mdv-field>
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                            <Input
                                                label="Mã Google Tag Manager (chỉ Public Website)"
                                                size="sm"
                                                value={gtmId}
                                                onChange={setGtmId}
                                                isInvalid={!gtmValid}
                                                hint={
                                                    gtmValid
                                                        ? "Định dạng hợp lệ ^GTM-[A-Z0-9]+$ · Đang chờ kích hoạt trên môi trường thật."
                                                        : "Mã GTM phải khớp định dạng GTM-XXXX."
                                                }
                                            />
                                            <div className="flex items-center gap-3 rounded-xl bg-[var(--mdv-surface-subtle)] p-3.5 ring-1 ring-secondary ring-inset">
                                                <ShieldTick className="size-5 shrink-0 text-brand-secondary" aria-hidden="true" />
                                                <p className="text-[13px] leading-[18px] text-secondary">
                                                    Sự kiện <code className="font-mono-code text-[12px]">contact_click</code> chỉ đo lượt bấm{" "}
                                                    <code className="font-mono-code text-[12px]">tel:</code> /{" "}
                                                    <code className="font-mono-code text-[12px]">zalo.me</code> ẩn danh, không lưu số điện thoại hay đối chiếu lead.
                                                </p>
                                            </div>
                                        </div>

                                        <ul className="divide-y divide-secondary rounded-xl ring-1 ring-secondary">
                                            {REAL_MEASUREMENT_ITEMS.map((item) => (
                                                <li key={item.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <Globe02 className="size-4 text-tertiary" aria-hidden="true" />
                                                            <span className="text-[14px] leading-[20px] font-semibold text-primary">
                                                                {item.name}
                                                            </span>
                                                            <ScopeBadge kind={item.scopeKind} />
                                                            <span className="text-[12px] text-tertiary">{item.wave}</span>
                                                        </div>
                                                        <p className="mt-1 text-[13px] leading-[18px] text-tertiary">
                                                            {item.detail}
                                                        </p>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </CardBody>
                                </Card>
                            </div>
                        ) : null}

                        {activeTab === "pixel" ? (
                            <div className="flex flex-col gap-5">
                                <InlineAlert
                                    variant="demo"
                                    title="Chế độ mô phỏng Pixel tiếp thị (DEMO)"
                                    description="Meta Pixel và TikTok Pixel trong prototype chỉ phục vụ xem trước giao diện cấu hình và kiểm thử payload sự kiện cục bộ — 0 script ngoài và không gửi dữ liệu người dùng."
                                />

                                <Card>
                                    <CardHeader
                                        title="Pixel theo dõi chuyển đổi (Mô phỏng)"
                                        subtitle="Nhấn Kiểm thử mô phỏng để kiểm tra payload sự kiện đã loại bỏ PII"
                                        badge={<ScopeBadge kind="DEMO" />}
                                    />
                                    <ul className="divide-y divide-secondary">
                                        {DEMO_PIXEL_ITEMS.map((item) => (
                                            <li key={item.id} className="flex flex-col gap-3 px-4 py-4 md:px-6 sm:flex-row sm:items-center sm:justify-between">
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <Globe02 className="size-4 text-tertiary" aria-hidden="true" />
                                                        <span className="text-[14px] leading-[20px] font-semibold text-primary">
                                                            {item.name}
                                                        </span>
                                                        <ScopeBadge kind={item.scopeKind} />
                                                        <span className="text-[12px] text-tertiary">{item.wave}</span>
                                                    </div>
                                                    <p className="mt-1 text-[13px] leading-[18px] text-tertiary">
                                                        {item.detail}
                                                    </p>
                                                </div>
                                                <Button
                                                    color="secondary"
                                                    size="sm"
                                                    iconLeading={Eye}
                                                    onClick={() => setPixelDrawerItem(item)}
                                                    className="shrink-0"
                                                >
                                                    Kiểm thử mô phỏng
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                </Card>
                            </div>
                        ) : null}
                    </PageStateGate>
                </Tabs.Panel>
            </Tabs>

            <MdvDrawer
                isOpen={pixelDrawerItem !== null}
                onOpenChange={(open) => {
                    if (!open) setPixelDrawerItem(null);
                }}
                title={pixelDrawerItem ? `${pixelDrawerItem.name} (Mô phỏng)` : "Mô phỏng Pixel"}
                subtitle="Trình kiểm thử sự kiện cục bộ — không phát script ra Public Website"
                headerLeading={<ScopeBadge kind="DEMO" />}
                width={400}
                footer={
                    <Button color="secondary" size="sm" onClick={() => setPixelDrawerItem(null)}>
                        Đóng
                    </Button>
                }
            >
                {pixelDrawerItem ? (
                    <div className="flex flex-col gap-4">
                        <InlineAlert
                            variant="demo"
                            title="Chế độ mô phỏng hoàn toàn (DEMO)"
                            description="Không gửi dữ liệu tới Meta hoặc TikTok; không chèn mã theo dõi trên trang công khai."
                        />
                        <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                            <p className="text-[12px] font-medium text-tertiary">Payload sự kiện mẫu (không PII)</p>
                            <pre className="font-mono-code mt-2 overflow-x-auto text-[12px] leading-[18px] text-secondary">
{`{
  "event": "form_submit_success",
  "form_code": "F01",
  "locale": "vi",
  "service_code": "STAFFING_SUPPLY",
  "pii_stripped": true
}`}
                            </pre>
                        </div>
                        <Button
                            color="primary"
                            size="sm"
                            onClick={() => mdvToast.info(`Đã giả lập sự kiện ${pixelDrawerItem.name} (0 request ngoài)`)}
                        >
                            Chạy thử sự kiện mô phỏng
                        </Button>
                    </div>
                ) : null}
            </MdvDrawer>
        </div>
    );
}
