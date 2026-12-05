import { useEffect, useMemo, useState } from "react";
import { cmsAsset } from "@/utils/asset";
import { Edit04, File06, Link01, Save01 } from "@untitledui/icons";
import { Link, useNavigate, useParams } from "react-router";
import { Table } from "@/components/application/table/table";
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
    LocaleCoverage,
    MdvDrawer,
    PageStateGate,
    RowCardList,
    StatusBadge,
    mdvToast,
} from "@/components/mdv";
import type { ServicePillar } from "@/data/fixture";
import { FORM_META, FORM_ORDER, type FormCode } from "@/data/lifecycles";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { publicPreviewUrl } from "@/utils/publicUrls";

type ServicesTab = "pillars" | "profile";

const KPI_PLACEHOLDERS = [
    { label: "Nhân sự điều phối", value: "1200+", note: "Số liệu minh họa cần xác minh" },
    { label: "Đối tác khu công nghiệp", value: "80+", note: "Số liệu minh họa cần xác minh" },
    { label: "Năm kinh nghiệm", value: "15+", note: "Số liệu minh họa cần xác minh" },
    { label: "Tỷ lệ duy trì ổn định", value: "95%", note: "Số liệu minh họa cần xác minh" },
];

export function ServicesScreen() {
    const { slug } = useParams<{ slug?: string }>();
    const navigate = useNavigate();
    const { services, saveServicePillar, corporateProfile, saveCorporateProfile } = useCmsStore();

    const [activeTab, setActiveTab] = useState<ServicesTab>("pillars");
    const [editingService, setEditingService] = useState<ServicePillar | null>(null);

    // Drawer form state
    const [svcTitle, setSvcTitle] = useState("");
    const [svcSummary, setSvcSummary] = useState("");
    const [svcHighlightsText, setSvcHighlightsText] = useState("");
    const [svcCtaForm, setSvcCtaForm] = useState<FormCode>("F01");
    const [svcStatus, setSvcStatus] = useState<ServicePillar["status"]>("PUBLISHED");
    const [svcSeoTitle, setSvcSeoTitle] = useState("");
    const [svcSeoDesc, setSvcSeoDesc] = useState("");

    // Corporate Profile state (/about-us#profile) synced with persistent store
    const [profileHeading, setProfileHeading] = useState(corporateProfile.heading);
    const [profileSummary, setProfileSummary] = useState(corporateProfile.summary);
    const [brochureFile, setBrochureFile] = useState(corporateProfile.brochureFile);
    const [profileCtaLabel, setProfileCtaLabel] = useState(corporateProfile.ctaLabel);

    useEffect(() => {
        setProfileHeading(corporateProfile.heading);
        setProfileSummary(corporateProfile.summary);
        setBrochureFile(corporateProfile.brochureFile);
        setProfileCtaLabel(corporateProfile.ctaLabel);
    }, [corporateProfile]);

    useEffect(() => {
        if (!slug) {
            setEditingService(null);
            return;
        }
        const matched = services.find((s) => s.slug === slug);
        if (matched) {
            setActiveTab("pillars");
            setEditingService(matched);
            setSvcTitle(matched.title);
            setSvcSummary(matched.summary);
            setSvcHighlightsText(matched.highlights.join("\n"));
            setSvcCtaForm(matched.ctaForm);
            setSvcStatus(matched.status);
            setSvcSeoTitle(matched.seoTitle);
            setSvcSeoDesc(matched.seoDesc);
        }
    }, [slug, services]);

    const openServiceDrawer = (svc: ServicePillar) => {
        navigate(`/services/${svc.slug}`);
    };

    const closeServiceDrawer = () => {
        setEditingService(null);
        if (slug) navigate("/services");
    };

    const handleSaveService = () => {
        if (!editingService) return;
        const nextHighlights = svcHighlightsText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);

        saveServicePillar({
            ...editingService,
            title: svcTitle.trim() || editingService.title,
            summary: svcSummary.trim() || editingService.summary,
            highlights: nextHighlights.length > 0 ? nextHighlights : editingService.highlights,
            ctaForm: svcCtaForm,
            status: svcStatus,
            seoTitle: svcSeoTitle.trim() || editingService.seoTitle,
            seoDesc: svcSeoDesc.trim() || editingService.seoDesc,
        });
        mdvToast.success(`Đã lưu trụ cột "${svcTitle.trim() || editingService.title}"`);
        closeServiceDrawer();
    };

    const handleSaveProfile = () => {
        saveCorporateProfile({
            heading: profileHeading.trim() || corporateProfile.heading,
            summary: profileSummary.trim() || corporateProfile.summary,
            brochureFile: brochureFile.trim() || corporateProfile.brochureFile,
            ctaLabel: profileCtaLabel.trim() || corporateProfile.ctaLabel,
        });
        mdvToast.success("Đã lưu cấu hình Hồ sơ năng lực (/about-us#profile)");
    };

    const mobileCards = useMemo(
        () =>
            services.map((svc) => ({
                id: svc.id,
                code: svc.code,
                title: svc.title,
                subtitle: `${svc.audience} · Biểu mẫu ${svc.ctaForm}`,
                badge: (
                    <StatusBadge
                        status={svc.status}
                        labelOverride={svc.status === "PUBLISHED" ? "Đã xuất bản" : "Bản nháp"}
                        toneOverride={svc.status === "PUBLISHED" ? "success" : "gray"}
                    />
                ),
                metaLeft: FORM_META[svc.ctaForm].shortLabel,
                metaRight: "Chỉnh sửa",
                onClick: () => openServiceDrawer(svc),
            })),
        [services],
    );

    return (
        <div>
            <Tabs selectedKey={activeTab} onSelectionChange={(k) => setActiveTab(String(k) as ServicesTab)}>
                <PageHeader
                    title="Dịch vụ & Năng lực"
                    subtitle="Quản lý 5 trụ cột dịch vụ doanh nghiệp và Hồ sơ năng lực tại neo /about-us#profile"
                    tabs={
                        <Tabs.List type="underline" size="sm">
                            <Tabs.Item id="pillars" badge={services.length}>
                                5 trụ cột dịch vụ
                            </Tabs.Item>
                            <Tabs.Item id="profile">Hồ sơ năng lực doanh nghiệp</Tabs.Item>
                        </Tabs.List>
                    }
                />

                <Tabs.Panel id={activeTab} className="outline-none">
                    <PageStateGate kind="table">
                {activeTab === "pillars" ? (
                    <Card className="overflow-hidden">
                        <CardHeader
                            title="Danh mục 5 trụ cột dịch vụ"
                            subtitle="Nhấp vào từng dịch vụ để cập nhật nội dung, điểm nổi bật và biểu mẫu CTA (F01–F06)"
                        />
                        <div className="mdv-table-64 hidden md:block">
                            <Table aria-label="5 trụ cột dịch vụ Minh Đức Vina" size="md">
                                <Table.Header>
                                    <Table.Head id="title" label="Trụ cột dịch vụ" isRowHeader />
                                    <Table.Head id="audience" label="Nhóm" />
                                    <Table.Head id="cta" label="Biểu mẫu CTA" />
                                    <Table.Head id="locales" label="Đa ngôn ngữ" />
                                    <Table.Head id="status" label="Trạng thái" />
                                    <Table.Head id="actions" label="Thao tác" />
                                </Table.Header>
                                <Table.Body>
                                    {services.map((svc) => (
                                        <Table.Row key={svc.id} id={svc.id}>
                                            <Table.Cell>
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-primary">{svc.title}</span>
                                                    <span className="font-mono-code text-[12px] text-tertiary">
                                                        {svc.code} · /services/{svc.slug}
                                                    </span>
                                                </div>
                                            </Table.Cell>
                                            <Table.Cell>
                                                <Badge type="pill-color" size="sm" color="gray">
                                                    {svc.audience}
                                                </Badge>
                                            </Table.Cell>
                                            <Table.Cell className="whitespace-nowrap">
                                                <Badge type="pill-color" size="sm" color="brand">
                                                    {svc.ctaForm} · {FORM_META[svc.ctaForm].shortLabel}
                                                </Badge>
                                            </Table.Cell>
                                            <Table.Cell>
                                                <LocaleCoverage locales={svc.locales} />
                                            </Table.Cell>
                                            <Table.Cell>
                                                <StatusBadge
                                                    status={svc.status}
                                                    labelOverride={svc.status === "PUBLISHED" ? "Đã xuất bản" : "Bản nháp"}
                                                    toneOverride={svc.status === "PUBLISHED" ? "success" : "gray"}
                                                />
                                            </Table.Cell>
                                            <Table.Cell>
                                                <Button
                                                    color="secondary"
                                                    size="sm"
                                                    iconLeading={Edit04}
                                                    onClick={() => openServiceDrawer(svc)}
                                                >
                                                    Chỉnh sửa
                                                </Button>
                                            </Table.Cell>
                                        </Table.Row>
                                    ))}
                                </Table.Body>
                            </Table>
                        </div>
                        <div className="md:hidden">
                            <RowCardList items={mobileCards} />
                        </div>
                    </Card>
                ) : (
                    <div className="flex flex-col gap-6">
                        <InlineAlert
                            variant="info"
                            title="Bảo toàn neo chuẩn /about-us#profile (Quyết định v24)"
                            description="Hồ sơ năng lực được đặt tại /about-us#profile. Đường dẫn trình đọc e-brochure trước đây (/e-brochure) chuyển hướng về đúng mục này theo ngôn ngữ của liên kết, cho phép người đọc mở thẳng sang các dịch vụ doanh nghiệp."
                        />

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                            <Card className="lg:col-span-7">
                                <CardHeader
                                    title="Thông tin Hồ sơ năng lực (/about-us#profile)"
                                    subtitle="Cấu hình tiêu đề, tóm tắt và tài liệu đính kèm"
                                />
                                <CardBody className="flex flex-col gap-4" data-mdv-field>
                                    <Input
                                        label="Tiêu đề mục Hồ sơ năng lực"
                                        size="sm"
                                        value={profileHeading}
                                        onChange={setProfileHeading}
                                    />
                                    <TextArea
                                        label="Mô tả tóm tắt doanh nghiệp"
                                        size="sm"
                                        rows={3}
                                        value={profileSummary}
                                        onChange={setProfileSummary}
                                    />
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Input
                                            label="Tệp E-brochure PDF"
                                            size="sm"
                                            icon={File06}
                                            value={brochureFile}
                                            onChange={setBrochureFile}
                                            hint="Liên kết tương thích ngược từ /e-brochure"
                                        />
                                        <Input
                                            label="Nhãn nút xem dịch vụ liên quan"
                                            size="sm"
                                            icon={Link01}
                                            value={profileCtaLabel}
                                            onChange={setProfileCtaLabel}
                                        />
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-secondary pt-4">
                                        <div className="flex flex-wrap items-center gap-4">
                                            <Link
                                                to="/pages/about-profile"
                                                className="text-[14px] leading-[20px] font-medium text-brand-secondary underline underline-offset-4"
                                            >
                                                Mở trong Trang tĩnh (/about-us#profile) →
                                            </Link>
                                            <a
                                                href={publicPreviewUrl("/about-us", { hash: "profile" })}
                                                className="text-[14px] leading-[20px] font-medium text-secondary underline underline-offset-4 hover:text-primary"
                                            >
                                                Xem trên Website mẫu ↗
                                            </a>
                                        </div>
                                        <Button color="primary" size="sm" iconLeading={Save01} onClick={handleSaveProfile}>
                                            Lưu cấu hình hồ sơ
                                        </Button>
                                    </div>
                                </CardBody>
                            </Card>

                            <Card className="lg:col-span-5">
                                <CardHeader
                                    title="Nhận diện & E-brochure"
                                    subtitle="Tài sản thương hiệu chính thức không chỉnh sửa màu"
                                />
                                <CardBody className="flex flex-col gap-4">
                                    <div className="mdv-brand-plate flex items-center justify-center rounded-xl border border-secondary p-6">
                                        <img
                                            src={cmsAsset("/media/minh-duc-logo-lockup.webp")}
                                            alt="Logo chính thức Công ty Minh Đức Vina"
                                            className="h-12 w-auto object-contain"
                                        />
                                    </div>
                                    <div className="rounded-lg bg-[var(--mdv-surface-subtle)] p-3.5 ring-1 ring-secondary ring-inset">
                                        <p className="text-[12px] font-medium text-tertiary">Neo chuẩn (Canonical Anchor)</p>
                                        <p className="font-mono-code mt-1 text-[13px] font-medium text-primary">
                                            /about-us#profile
                                        </p>
                                        <p className="mt-1 text-[13px] leading-[18px] text-secondary">
                                            Tệp hiển thị: <code className="font-mono-code text-[12px]">{brochureFile}</code> · Chuyển hướng từ <code className="font-mono-code text-[12px]">/e-brochure</code>
                                        </p>
                                    </div>
                                </CardBody>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader
                                title="4 chỉ số năng lực trên trang chủ & hồ sơ"
                                subtitle="Cần xác minh số liệu thực tế trước khi phát hành chính thức"
                                badge={<Badge color="warning" type="pill-color" size="sm">Số liệu minh họa cần xác minh</Badge>}
                            />
                            <CardBody>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    {KPI_PLACEHOLDERS.map((kpi) => (
                                        <div
                                            key={kpi.label}
                                            className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset"
                                        >
                                            <p className="text-[14px] leading-[20px] font-medium text-secondary">
                                                {kpi.label}
                                            </p>
                                            <p className="tabular mt-2 text-[28px] leading-[36px] font-semibold tracking-[-0.02em] text-primary">
                                                {kpi.value}
                                            </p>
                                            <p className="mt-1.5 text-[12px] leading-[18px] text-warning-primary">
                                                {kpi.note}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </CardBody>
                        </Card>
                    </div>
                )}
            </PageStateGate>
                </Tabs.Panel>
            </Tabs>

            <MdvDrawer
                isOpen={editingService !== null}
                onOpenChange={(open) => {
                    if (!open) closeServiceDrawer();
                }}
                title={editingService ? editingService.title : "Chỉnh sửa dịch vụ"}
                subtitle={editingService ? `${editingService.code} · /services/${editingService.slug}` : undefined}
                width={560}
                footer={
                    <div className="flex items-center justify-end gap-3">
                        <Button color="secondary" size="sm" onClick={closeServiceDrawer}>
                            Hủy
                        </Button>
                        <Button color="primary" size="sm" iconLeading={Save01} onClick={handleSaveService}>
                            Lưu trụ cột dịch vụ
                        </Button>
                    </div>
                }
            >
                {editingService ? (
                    <div className="flex flex-col gap-5" data-mdv-field>
                        <Input
                            label="Tiêu đề trụ cột dịch vụ"
                            size="sm"
                            value={svcTitle}
                            onChange={setSvcTitle}
                        />
                        <TextArea
                            label="Tóm tắt mô tả"
                            size="sm"
                            rows={3}
                            value={svcSummary}
                            onChange={setSvcSummary}
                        />
                        <TextArea
                            label="Điểm nổi bật (mỗi dòng 1 ý)"
                            size="sm"
                            rows={4}
                            value={svcHighlightsText}
                            onChange={setSvcHighlightsText}
                        />
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Select
                                label="Biểu mẫu CTA liên kết"
                                size="sm"
                                selectedKey={svcCtaForm}
                                onSelectionChange={(k) => setSvcCtaForm(String(k) as FormCode)}
                                items={FORM_ORDER.map((code) => ({
                                    id: code,
                                    label: `${code} — ${FORM_META[code].shortLabel}`,
                                }))}
                            >
                                {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                            </Select>
                            <Select
                                label="Trạng thái xuất bản"
                                size="sm"
                                selectedKey={svcStatus}
                                onSelectionChange={(k) => setSvcStatus(String(k) as ServicePillar["status"])}
                                items={[
                                    { id: "PUBLISHED", label: "Đã xuất bản" },
                                    { id: "DRAFT", label: "Bản nháp" },
                                ]}
                            >
                                {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                            </Select>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-secondary pt-4">
                            <p className="text-[14px] leading-[20px] font-semibold text-primary">
                                Thông tin SEO dịch vụ
                            </p>
                            <Input
                                label="Tiêu đề SEO"
                                size="sm"
                                value={svcSeoTitle}
                                onChange={setSvcSeoTitle}
                            />
                            <TextArea
                                label="Mô tả SEO"
                                size="sm"
                                rows={2}
                                value={svcSeoDesc}
                                onChange={setSvcSeoDesc}
                                hint="Gợi ý giúp nội dung rõ ràng hơn; không đảm bảo thứ hạng tìm kiếm."
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-lg bg-[var(--mdv-surface-subtle)] p-3.5 ring-1 ring-secondary ring-inset">
                            <div className="flex flex-col gap-1">
                                <span className="text-[12px] font-medium text-tertiary">Độ phủ 5 ngôn ngữ</span>
                                <LocaleCoverage locales={editingService.locales} />
                            </div>
                            <Link
                                to="/translations"
                                className="text-[13px] font-medium text-brand-secondary underline underline-offset-4"
                            >
                                Mở Đa ngôn ngữ →
                            </Link>
                        </div>
                    </div>
                ) : null}
            </MdvDrawer>
        </div>
    );
}
