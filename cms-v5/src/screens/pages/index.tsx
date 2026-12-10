import { useEffect, useMemo, useState } from "react";
import { CheckCircle, Eye, Globe02, Image03, LayoutTop, Lock01, Save01 } from "@untitledui/icons";
import { useNavigate, useParams } from "react-router";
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
    MdvModal,
    PageStateGate,
    mdvToast,
} from "@/components/mdv";
import type { PublicPageItem, PublicPageSection } from "@/data/fixture";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { cx } from "@/utils/cx";
import { publicPreviewUrl } from "@/utils/publicUrls";
import { MediaPickerModal } from "../editorial/MediaPickerModal";
import { HistoryTimelineEditor } from "./HistoryTimelineEditor";
import { StructuredSectionsEditor } from "./StructuredSectionsEditor";

interface SectionDraft {
    headline: string;
    body: string;
    ctaLabel: string;
}

export function PagesScreen() {
    const { pageKey } = useParams<{ pageKey?: string }>();
    const navigate = useNavigate();
    const { publicPages, media, updatePublicPageSection, publishPublicPage } = useCmsStore();

    const selectedPage: PublicPageItem = useMemo(
        () => publicPages.find((p) => p.key === pageKey) ?? publicPages[0],
        [publicPages, pageKey],
    );

    const [drafts, setDrafts] = useState<Record<string, SectionDraft>>({});
    const [previewOpen, setPreviewOpen] = useState(false);
    const [mediaPickerTarget, setMediaPickerTarget] = useState<{ pageKey: string; sectionKey: string; mediaId: string | null } | null>(null);

    useEffect(() => {
        const next: Record<string, SectionDraft> = {};
        for (const sec of selectedPage.sections) {
            next[sec.key] = {
                headline: sec.headline,
                body: sec.body,
                ctaLabel: sec.ctaLabel,
            };
        }
        setDrafts(next);
    }, [selectedPage]);

    const groupedPages = useMemo(() => {
        const map = new Map<string, PublicPageItem[]>();
        for (const item of publicPages) {
            const list = map.get(item.group) ?? [];
            list.push(item);
            map.set(item.group, list);
        }
        return Array.from(map.entries()).map(([group, items]) => ({ group, items }));
    }, [publicPages]);

    const handleFieldChange = (sectionKey: string, field: keyof SectionDraft, value: string) => {
        setDrafts((prev) => ({
            ...prev,
            [sectionKey]: {
                ...(prev[sectionKey] ?? { headline: "", body: "", ctaLabel: "" }),
                [field]: value,
            },
        }));
    };

    const isSectionDirty = (sec: PublicPageSection) => {
        const d = drafts[sec.key];
        if (!d) return false;
        return d.headline !== sec.headline || d.body !== sec.body || d.ctaLabel !== sec.ctaLabel;
    };

    const handleResetSection = (sec: PublicPageSection) => {
        setDrafts((prev) => ({
            ...prev,
            [sec.key]: {
                headline: sec.headline,
                body: sec.body,
                ctaLabel: sec.ctaLabel,
            },
        }));
    };

    const handleSaveSection = (sec: PublicPageSection) => {
        const d = drafts[sec.key];
        if (!d) return;
        updatePublicPageSection(selectedPage.key, sec.key, {
            headline: d.headline.trim() || sec.headline,
            body: d.body.trim() || sec.body,
            ctaLabel: d.ctaLabel.trim() || sec.ctaLabel,
        });
        mdvToast.success(`Đã lưu khối "${sec.label}"`, `Trang ${selectedPage.title} (${selectedPage.path})`);
    };

    return (
        <div>
            <PageHeader
                title="Trang tĩnh"
                subtitle="Chỉnh sửa nội dung cố định theo cấu trúc sitemap 7 nhóm cha / 14 trang con"
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href={publicPreviewUrl(
                                selectedPage.key === "about-milestones"
                                    ? "/about-us#history"
                                    : selectedPage.key === "about-profile"
                                      ? "/about-us#profile"
                                      : selectedPage.path,
                            )}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--mdv-surface-bg)] px-3 text-[13px] font-semibold text-secondary ring-1 ring-secondary transition hover:bg-primary_hover hover:text-primary"
                        >
                            <Globe02 className="size-4" aria-hidden="true" />
                            <span>Mở Website mẫu</span>
                        </a>
                        <Button color="secondary" size="md" iconLeading={Eye} onClick={() => setPreviewOpen(true)}>
                            Xem trước trang
                        </Button>
                        <Button
                            color="primary"
                            size="md"
                            iconLeading={CheckCircle}
                            onClick={() => {
                                publishPublicPage(selectedPage.key);
                                mdvToast.success(`Đã xuất bản bản xem trước "${selectedPage.title}"`);
                            }}
                        >
                            Xuất bản xem trước
                        </Button>
                    </div>
                }
            />

            <PageStateGate kind="table">
                <div className="flex flex-col gap-5">
                    <InlineAlert
                        variant="info"
                        title="Quản trị cấu trúc cố định & Xem trước trực tiếp (CMS-CONTENT-V2)"
                        description="Chỉnh sửa nội dung có cấu trúc theo lược đồ cố định với 5 ngôn ngữ, bản nháp/xuất bản tách biệt và lịch sử khôi phục. Trên Website công khai (?demoPreview=1), cầu nối đồng bộ trực tiếp Lịch sử hình thành, Hồ sơ năng lực (/about-us), Trang chủ (/), Việc làm (/jobs), Tin tức (/news) và Tuyển sinh (/education)."
                        actions={
                            <div className="flex flex-wrap gap-1.5">
                                <Button
                                    color={selectedPage.key === "about-milestones" ? "primary" : "secondary"}
                                    size="sm"
                                    onClick={() => navigate("/pages/about-milestones")}
                                >
                                    P0 Lịch sử hình thành
                                </Button>
                                <Button
                                    color={selectedPage.key === "about-overview" || selectedPage.key === "about-profile" ? "primary" : "secondary"}
                                    size="sm"
                                    onClick={() => navigate("/pages/about-overview")}
                                >
                                    P1 Giới thiệu &amp; Hồ sơ
                                </Button>
                                <Button
                                    color={selectedPage.key === "home" ? "primary" : "secondary"}
                                    size="sm"
                                    onClick={() => navigate("/pages/home")}
                                >
                                    P2 Trang chủ
                                </Button>
                                <Button
                                    color={selectedPage.key === "contact-general" || selectedPage.key === "contact-b2b" ? "primary" : "secondary"}
                                    size="sm"
                                    onClick={() => navigate("/pages/contact-general")}
                                >
                                    P3 Liên hệ
                                </Button>
                            </div>
                        }
                    />

                    {/* Mobile page selector (<lg) */}
                    <div className="lg:hidden" data-mdv-field>
                        <Select
                            label="Chọn trang trong sitemap (7 nhóm / 14 trang)"
                            size="sm"
                            selectedKey={selectedPage.key}
                            onSelectionChange={(k) => navigate(`/pages/${String(k)}`)}
                            items={publicPages.map((p) => ({
                                id: p.key,
                                label: `${p.group} › ${p.title}`,
                            }))}
                        >
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
                        {/* Left tree (desktop 320px) */}
                        <Card className="hidden h-fit lg:block">
                            <CardHeader
                                title="Sitemap 2 cấp"
                                subtitle={`${groupedPages.length} nhóm · ${publicPages.length} trang`}
                            />
                            <CardBody className="flex flex-col gap-4 p-4">
                                <nav aria-label="Cây trang công khai 2 cấp" className="flex flex-col gap-4">
                                    {groupedPages.map((group) => (
                                        <div key={group.group} className="flex flex-col gap-1">
                                            <p className="px-2.5 text-[12px] leading-[18px] font-medium text-tertiary">
                                                {group.group}
                                            </p>
                                            <ul className="flex flex-col gap-0.5 pl-2">
                                                {group.items.map((item) => {
                                                    const active = item.key === selectedPage.key;
                                                    return (
                                                        <li key={item.key}>
                                                            <button
                                                                type="button"
                                                                aria-current={active ? "page" : undefined}
                                                                onClick={() => navigate(`/pages/${item.key}`)}
                                                                className={cx(
                                                                    "flex w-full cursor-pointer flex-col rounded-lg px-2.5 py-2 text-left transition duration-100 ease-linear focus-visible:outline-2 focus-visible:outline-brand",
                                                                    active
                                                                        ? "bg-[var(--mdv-nav-active-bg)] text-[var(--mdv-nav-active-text)]"
                                                                        : "text-secondary hover:bg-primary_hover hover:text-primary",
                                                                )}
                                                            >
                                                                <span
                                                                    className={cx(
                                                                        "text-[14px] leading-[20px]",
                                                                        active ? "font-semibold" : "font-medium",
                                                                    )}
                                                                >
                                                                    {item.title}
                                                                </span>
                                                                <span className="font-mono-code truncate text-[11px] leading-[16px] text-tertiary">
                                                                    {item.path}
                                                                </span>
                                                            </button>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>
                                    ))}
                                </nav>
                            </CardBody>
                        </Card>

                        {/* Right structured detail editor */}
                        <div className="flex min-w-0 flex-col gap-6">
                            <Card className="min-w-0">
                                <CardHeader
                                    title={selectedPage.title}
                                    subtitle={
                                        <span className="inline-flex flex-wrap items-center gap-2">
                                            <span>{selectedPage.group}</span>
                                            <span>·</span>
                                            <code className="font-mono-code text-[12px] text-secondary">
                                                {selectedPage.path}
                                            </code>
                                        </span>
                                    }
                                    actions={<LocaleCoverage locales={selectedPage.locales} />}
                                />
                                {selectedPage.key === "about-profile" ? (
                                    <CardBody className="pt-4">
                                        <InlineAlert
                                            variant="info"
                                            title="Liên kết neo cố định /about-us#profile (Quyết định v24)"
                                            description="Hồ sơ năng lực được gắn neo #profile trên trang Giới thiệu để đồng bộ với menu và nút CTA trên trang chủ."
                                        />
                                    </CardBody>
                                ) : null}
                            </Card>

                            {selectedPage.key === "about-milestones" ? <HistoryTimelineEditor key="about-milestones" /> : null}
                            {selectedPage.key === "home" ? <StructuredSectionsEditor key="homePage" sectionKey="homePage" /> : null}
                            {selectedPage.key === "about-overview" || selectedPage.key === "about-profile" ? (
                                <StructuredSectionsEditor key="aboutCorporate" sectionKey="aboutCorporate" />
                            ) : null}
                            {selectedPage.key === "contact-b2b" || selectedPage.key === "contact-general" ? (
                                <StructuredSectionsEditor key="contactPage" sectionKey="contactPage" />
                            ) : null}

                            {selectedPage.sections.map((sec) => {
                                const draft = drafts[sec.key] ?? {
                                    headline: sec.headline,
                                    body: sec.body,
                                    ctaLabel: sec.ctaLabel,
                                };
                                const attachedMedia = sec.mediaId ? media.find((m) => m.id === sec.mediaId) : null;
                                const dirty = isSectionDirty(sec);

                                return (
                                    <Card key={sec.key}>
                                        <CardHeader
                                            title={sec.label}
                                            subtitle={
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Lock01 className="size-3.5 text-quaternary" aria-hidden="true" />
                                                    <span>Khối cố định:</span>
                                                    <code className="font-mono-code text-[12px]">{sec.key}</code>
                                                </span>
                                            }
                                            badge={<Badge color="gray" type="pill-color" size="sm">VI (Nguồn)</Badge>}
                                        />
                                        <CardBody className="flex flex-col gap-4" data-mdv-field>
                                            <Input
                                                label="Tiêu đề khối (headline)"
                                                size="sm"
                                                value={draft.headline}
                                                onChange={(v) => handleFieldChange(sec.key, "headline", v)}
                                            />
                                            <TextArea
                                                label="Nội dung đoạn văn (body)"
                                                size="sm"
                                                rows={3}
                                                value={draft.body}
                                                onChange={(v) => handleFieldChange(sec.key, "body", v)}
                                            />
                                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                <Input
                                                    label="Nhãn nút điều hướng (ctaLabel)"
                                                    size="sm"
                                                    value={draft.ctaLabel}
                                                    onChange={(v) => handleFieldChange(sec.key, "ctaLabel", v)}
                                                />
                                                <div className="flex flex-col justify-end">
                                                    <div className="flex items-center justify-between gap-2 rounded-lg bg-[var(--mdv-surface-subtle)] px-3 py-2 ring-1 ring-secondary ring-inset">
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-[12px] leading-[18px] font-medium text-tertiary">
                                                                Tư liệu hình ảnh gắn kèm
                                                            </p>
                                                            {attachedMedia ? (
                                                                <div className="mt-1 flex items-center gap-2.5">
                                                                    <img
                                                                        src={attachedMedia.src}
                                                                        alt={attachedMedia.defaultAlt}
                                                                        className="h-8 w-12 rounded object-cover ring-1 ring-secondary"
                                                                    />
                                                                    <span className="font-mono-code truncate text-[12px] text-secondary">
                                                                        {attachedMedia.filename}
                                                                    </span>
                                                                </div>
                                                            ) : (
                                                                <p className="mt-0.5 text-[13px] text-tertiary">Chưa gắn ảnh — bấm Chọn ảnh</p>
                                                            )}
                                                        </div>
                                                        <Button
                                                            color="secondary"
                                                            size="sm"
                                                            iconLeading={Image03}
                                                            onClick={() =>
                                                                setMediaPickerTarget({
                                                                    pageKey: selectedPage.key,
                                                                    sectionKey: sec.key,
                                                                    mediaId: sec.mediaId,
                                                                })
                                                            }
                                                        >
                                                            Chọn ảnh
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-secondary pt-4">
                                                <span className="text-[12px] leading-[18px] text-tertiary">
                                                    {dirty ? "Có thay đổi chưa lưu" : "Đã khớp bản lưu hiện tại"}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    {dirty ? (
                                                        <Button
                                                            color="secondary"
                                                            size="sm"
                                                            onClick={() => handleResetSection(sec)}
                                                        >
                                                            Khôi phục
                                                        </Button>
                                                    ) : null}
                                                    <Button
                                                        color="primary"
                                                        size="sm"
                                                        iconLeading={Save01}
                                                        isDisabled={!dirty}
                                                        onClick={() => handleSaveSection(sec)}
                                                    >
                                                        Lưu khối nội dung
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardBody>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </PageStateGate>

            <MdvModal
                isOpen={previewOpen}
                onOpenChange={setPreviewOpen}
                size="lg"
                icon={LayoutTop}
                title={`Xem trước trang: ${selectedPage.title}`}
                subtitle={`Bản xem trước có cấu trúc — đường dẫn ${selectedPage.path}`}
                footer={
                    <Button color="secondary" size="md" onClick={() => setPreviewOpen(false)}>
                        Đóng xem trước
                    </Button>
                }
            >
                <div className="light-surface flex flex-col gap-5 rounded-xl bg-[var(--mdv-canvas-bg)] p-5 text-primary ring-1 ring-secondary">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-secondary pb-3">
                        <span className="font-mono-code text-[12px] text-tertiary">{selectedPage.path}</span>
                        <Badge color={selectedPage.locales.vi === "PUBLISHED" ? "success" : "gray"} type="pill-color" size="sm">
                            {selectedPage.locales.vi === "PUBLISHED" ? "Đã xuất bản xem trước (Demo)" : "Xem trước — chưa xuất bản"}
                        </Badge>
                    </div>
                    {selectedPage.sections.map((sec) => {
                        const d = drafts[sec.key] ?? sec;
                        return (
                            <div key={sec.key} className="rounded-xl bg-[var(--mdv-surface-bg)] p-5 ring-1 ring-secondary">
                                <p className="text-[12px] font-medium text-tertiary">{sec.label}</p>
                                <h3 className="mt-1 text-[20px] leading-[28px] font-semibold text-primary">
                                    {d.headline}
                                </h3>
                                <p className="mt-2 text-[14px] leading-[22px] text-secondary">{d.body}</p>
                                <div className="mt-4">
                                    <span className="inline-flex h-9 items-center rounded-lg bg-brand-solid px-3.5 text-[14px] font-semibold text-white">
                                        {d.ctaLabel}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </MdvModal>

            <MediaPickerModal
                isOpen={mediaPickerTarget !== null}
                onOpenChange={(open) => {
                    if (!open) setMediaPickerTarget(null);
                }}
                initialAssetId={mediaPickerTarget?.mediaId ?? null}
                title="Chọn tư liệu hình ảnh cho khối trang"
                confirmLabel="Gắn ảnh vào khối"
                onSelect={(asset) => {
                    if (!mediaPickerTarget) return;
                    updatePublicPageSection(mediaPickerTarget.pageKey, mediaPickerTarget.sectionKey, {
                        mediaId: asset.id,
                    });
                    mdvToast.success("Đã cập nhật hình ảnh khối trang", asset.filename);
                    setMediaPickerTarget(null);
                }}
            />
        </div>
    );
}
