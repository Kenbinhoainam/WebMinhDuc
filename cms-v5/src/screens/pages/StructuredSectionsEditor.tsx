import { useEffect, useState } from "react";
import { CheckCircle, Clock, Eye, RefreshCw01, Save01 } from "@untitledui/icons";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { TextArea } from "@/components/base/textarea/textarea";
import { Card, CardBody, CardHeader, InlineAlert, mdvToast } from "@/components/mdv";
import { useCmsStore } from "@/data/store";
import {
    PUBLIC_LOCALE_LABELS,
    PUBLIC_LOCALE_ORDER,
    STRUCTURED_SECTION_LABELS,
    type AboutCorporateData,
    type ContactPageData,
    type HomePageData,
    type PublicLocaleKey,
} from "@/data/structuredContent";
import { buildPublicUrl } from "@/utils/publicUrls";

type SectionEditorKey = "aboutCorporate" | "homePage" | "contactPage";

const PREVIEW_ROUTES: Record<SectionEditorKey, { path: string; hash?: string }> = {
    aboutCorporate: { path: "/about-us", hash: "open-letter" },
    homePage: { path: "/" },
    contactPage: { path: "/contact", hash: "consultation" },
};

export function StructuredSectionsEditor({ sectionKey }: { sectionKey: SectionEditorKey }) {
    const {
        structuredContent,
        saveStructuredDraft,
        publishStructuredSection,
        restoreStructuredRevision,
        resetStructuredSection,
    } = useCmsStore();

    const section = structuredContent[sectionKey];
    const [activeLocale, setActiveLocale] = useState<PublicLocaleKey>("vi");
    const [aboutDraft, setAboutDraft] = useState<AboutCorporateData>(() =>
        structuredClone(structuredContent.aboutCorporate.draft),
    );
    const [homeDraft, setHomeDraft] = useState<HomePageData>(() =>
        structuredClone(structuredContent.homePage.draft),
    );
    const [contactDraft, setContactDraft] = useState<ContactPageData>(() =>
        structuredClone(structuredContent.contactPage.draft),
    );
    const [dirtyLocal, setDirtyLocal] = useState(false);

    useEffect(() => {
        setAboutDraft(structuredClone(structuredContent.aboutCorporate.draft));
        setHomeDraft(structuredClone(structuredContent.homePage.draft));
        setContactDraft(structuredClone(structuredContent.contactPage.draft));
        setDirtyLocal(false);
    }, [
        structuredContent.aboutCorporate.draft,
        structuredContent.homePage.draft,
        structuredContent.contactPage.draft,
    ]);

    const currentDraftPayload =
        sectionKey === "aboutCorporate"
            ? aboutDraft
            : sectionKey === "homePage"
              ? homeDraft
              : contactDraft;

    const commitDraft = () => {
        saveStructuredDraft(sectionKey, currentDraftPayload as never, "Cập nhật bản nháp nội dung có cấu trúc");
        setDirtyLocal(false);
        mdvToast.success(`Đã lưu bản nháp: ${STRUCTURED_SECTION_LABELS[sectionKey]}`);
    };

    const commitPublish = () => {
        publishStructuredSection(
            sectionKey,
            `Xuất bản xem trước ${STRUCTURED_SECTION_LABELS[sectionKey]}`,
            currentDraftPayload as never,
        );
        setDirtyLocal(false);
        mdvToast.success(`Đã xuất bản xem trước: ${STRUCTURED_SECTION_LABELS[sectionKey]}`);
    };

    const previewTarget = PREVIEW_ROUTES[sectionKey];
    const draftPreviewHref = buildPublicUrl(previewTarget.path, {
        locale: activeLocale,
        demoPreview: true,
        query: { previewDraft: "1" },
        hash: previewTarget.hash,
    });
    const publishedPreviewHref = buildPublicUrl(previewTarget.path, {
        locale: activeLocale,
        demoPreview: true,
        hash: previewTarget.hash,
    });

    const locTag = activeLocale.toUpperCase();

    return (
        <div className="flex min-w-0 flex-col gap-5" data-testid={`structured-editor-${sectionKey}`}>
            <Card className="min-w-0">
                <CardHeader
                    stackActions
                    title={`Quản trị nội dung có cấu trúc: ${STRUCTURED_SECTION_LABELS[sectionKey]}`}
                    subtitle={`Phiên bản v${section.version} · Cập nhật ${section.updatedAt}`}
                    badge={
                        <Badge
                            type="pill-color"
                            size="sm"
                            color={dirtyLocal || section.hasUnpublishedChanges ? "warning" : "success"}
                        >
                            {dirtyLocal || section.hasUnpublishedChanges
                                ? "Bản nháp có thay đổi chưa xuất bản"
                                : "Đã khớp bản xuất bản xem trước"}
                        </Badge>
                    }
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            <a
                                href={draftPreviewHref}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--mdv-surface-bg)] px-2.5 text-[12px] font-semibold text-secondary ring-1 ring-secondary transition hover:bg-primary_hover hover:text-primary"
                            >
                                <Eye className="size-3.5" aria-hidden="true" />
                                <span>Xem nháp Public</span>
                            </a>
                            <a
                                href={publishedPreviewHref}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--mdv-surface-bg)] px-2.5 text-[12px] font-semibold text-secondary ring-1 ring-secondary transition hover:bg-primary_hover hover:text-primary"
                            >
                                <Eye className="size-3.5" aria-hidden="true" />
                                <span>Xem bản đã xuất bản</span>
                            </a>
                            <Button
                                color="secondary"
                                size="sm"
                                iconLeading={RefreshCw01}
                                onClick={() => {
                                    resetStructuredSection(sectionKey);
                                    mdvToast.info("Đã đặt lại bản nháp về mặc định");
                                }}
                            >
                                Mặc định
                            </Button>
                            <Button color="secondary" size="sm" iconLeading={Save01} onClick={commitDraft}>
                                Lưu nháp
                            </Button>
                            <Button color="primary" size="sm" iconLeading={CheckCircle} onClick={commitPublish}>
                                Xuất bản xem trước
                            </Button>
                        </div>
                    }
                />
                <CardBody className="flex min-w-0 flex-col gap-4" data-mdv-field>
                    <Tabs
                        selectedKey={activeLocale}
                        onSelectionChange={(k) => setActiveLocale(String(k) as PublicLocaleKey)}
                    >
                        <Tabs.List type="button-border" size="sm" className="flex-wrap">
                            {PUBLIC_LOCALE_ORDER.map((loc) => (
                                <Tabs.Item key={loc} id={loc}>
                                    {PUBLIC_LOCALE_LABELS[loc]}
                                </Tabs.Item>
                            ))}
                        </Tabs.List>
                    </Tabs>

                    {sectionKey === "homePage" ? (
                        <div className="flex flex-col gap-5">
                            <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                                <h3 className="mb-3 text-[14px] font-semibold text-primary">Hero Banner (Trang chủ)</h3>
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    <Input
                                        label={`Tiêu đề chính Hero (${locTag})`}
                                        size="sm"
                                        value={homeDraft.hero.title[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? homeDraft.hero.title.vi : ""}
                                        onChange={(v) => {
                                            setHomeDraft((d) => ({
                                                ...d,
                                                hero: { ...d.hero, title: { ...d.hero.title, [activeLocale]: v } },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                    <Input
                                        label={`Phụ đề Hero (${locTag})`}
                                        size="sm"
                                        value={homeDraft.hero.subtitle[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? homeDraft.hero.subtitle.vi : ""}
                                        onChange={(v) => {
                                            setHomeDraft((d) => ({
                                                ...d,
                                                hero: { ...d.hero, subtitle: { ...d.hero.subtitle, [activeLocale]: v } },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                    <Input
                                        label={`Nút CTA chính (${locTag})`}
                                        size="sm"
                                        value={homeDraft.hero.primaryCtaLabel[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? homeDraft.hero.primaryCtaLabel.vi : ""}
                                        onChange={(v) => {
                                            setHomeDraft((d) => ({
                                                ...d,
                                                hero: { ...d.hero, primaryCtaLabel: { ...d.hero.primaryCtaLabel, [activeLocale]: v } },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                    <Input
                                        label={`Nút CTA phụ (${locTag})`}
                                        size="sm"
                                        value={homeDraft.hero.secondaryCtaLabel[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? homeDraft.hero.secondaryCtaLabel.vi : ""}
                                        onChange={(v) => {
                                            setHomeDraft((d) => ({
                                                ...d,
                                                hero: { ...d.hero, secondaryCtaLabel: { ...d.hero.secondaryCtaLabel, [activeLocale]: v } },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                                <h3 className="mb-3 text-[14px] font-semibold text-primary">Khối Giới thiệu Trang chủ &amp; Chỉ số</h3>
                                <div className="flex flex-col gap-3">
                                    <TextArea
                                        label={`Tiêu đề khối Giới thiệu (${locTag})`}
                                        hint="Tối đa 2 dòng — mỗi dòng hiển thị thành 1 hàng trên trang chủ."
                                        size="sm"
                                        rows={2}
                                        value={homeDraft.about.heading[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? homeDraft.about.heading.vi : ""}
                                        onChange={(v) => {
                                            setHomeDraft((d) => ({
                                                ...d,
                                                about: { ...d.about, heading: { ...d.about.heading, [activeLocale]: v } },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                    <TextArea
                                        label={`Đoạn mở đầu (${locTag})`}
                                        size="sm"
                                        rows={2}
                                        value={homeDraft.about.lead[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? homeDraft.about.lead.vi : ""}
                                        onChange={(v) => {
                                            setHomeDraft((d) => ({
                                                ...d,
                                                about: { ...d.about, lead: { ...d.about.lead, [activeLocale]: v } },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                    <TextArea
                                        label={`Nội dung chi tiết (${locTag})`}
                                        size="sm"
                                        rows={2}
                                        value={homeDraft.about.detail[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? homeDraft.about.detail.vi : ""}
                                        onChange={(v) => {
                                            setHomeDraft((d) => ({
                                                ...d,
                                                about: { ...d.about, detail: { ...d.about.detail, [activeLocale]: v } },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                        {homeDraft.metrics.map((m, idx) => (
                                            <Input
                                                key={m.id}
                                                label={`Nhãn chỉ số #${idx + 1} (${m.value}${m.suffix ?? ""} · ${locTag})`}
                                                size="sm"
                                                value={m.label[activeLocale]}
                                                placeholder={activeLocale !== "vi" ? m.label.vi : ""}
                                                onChange={(v) => {
                                                    setHomeDraft((d) => ({
                                                        ...d,
                                                        metrics: d.metrics.map((item, i) =>
                                                            i === idx ? { ...item, label: { ...item.label, [activeLocale]: v } } : item,
                                                        ),
                                                    }));
                                                    setDirtyLocal(true);
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                                <h3 className="mb-3 text-[14px] font-semibold text-primary">Lời kêu gọi Liên hệ cuối trang</h3>
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    <Input
                                        label={`Tiêu đề khối Liên hệ (${locTag})`}
                                        size="sm"
                                        value={homeDraft.contactCta.heading[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? homeDraft.contactCta.heading.vi : ""}
                                        onChange={(v) => {
                                            setHomeDraft((d) => ({
                                                ...d,
                                                contactCta: { ...d.contactCta, heading: { ...d.contactCta.heading, [activeLocale]: v } },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                    <Input
                                        label={`Từ nhấn màu xanh (${locTag})`}
                                        size="sm"
                                        value={homeDraft.contactCta.highlight[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? homeDraft.contactCta.highlight.vi : ""}
                                        onChange={(v) => {
                                            setHomeDraft((d) => ({
                                                ...d,
                                                contactCta: { ...d.contactCta, highlight: { ...d.contactCta.highlight, [activeLocale]: v } },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                </div>
                                <div className="mt-3">
                                    <TextArea
                                        label={`Đoạn mô tả kêu gọi (${locTag})`}
                                        size="sm"
                                        rows={2}
                                        value={homeDraft.contactCta.lead[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? homeDraft.contactCta.lead.vi : ""}
                                        onChange={(v) => {
                                            setHomeDraft((d) => ({
                                                ...d,
                                                contactCta: { ...d.contactCta, lead: { ...d.contactCta.lead, [activeLocale]: v } },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {sectionKey === "aboutCorporate" ? (
                        <div className="flex flex-col gap-5">
                            <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                                <h3 className="mb-3 text-[14px] font-semibold text-primary">Hồ sơ năng lực (/about-us#profile)</h3>
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    <Input
                                        label={`Nhãn mục trên Banner (${locTag})`}
                                        size="sm"
                                        value={aboutDraft.corporateProfile.eyebrow[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? aboutDraft.corporateProfile.eyebrow.vi : ""}
                                        onChange={(v) => {
                                            setAboutDraft((d) => ({
                                                ...d,
                                                corporateProfile: {
                                                    ...d.corporateProfile,
                                                    eyebrow: { ...d.corporateProfile.eyebrow, [activeLocale]: v },
                                                },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                    <Input
                                        label="Tiêu đề thẻ Hồ sơ năng lực"
                                        size="sm"
                                        value={aboutDraft.corporateProfile.heading}
                                        onChange={(v) => {
                                            setAboutDraft((d) => ({
                                                ...d,
                                                corporateProfile: { ...d.corporateProfile, heading: v },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                </div>
                                <div className="mt-3 flex flex-col gap-3">
                                    <TextArea
                                        label={`Khẩu hiệu Banner Hồ sơ (${locTag})`}
                                        size="sm"
                                        rows={2}
                                        value={aboutDraft.corporateProfile.kicker[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? aboutDraft.corporateProfile.kicker.vi : ""}
                                        onChange={(v) => {
                                            setAboutDraft((d) => ({
                                                ...d,
                                                corporateProfile: {
                                                    ...d.corporateProfile,
                                                    kicker: { ...d.corporateProfile.kicker, [activeLocale]: v },
                                                },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                    <TextArea
                                        label="Tóm tắt thẻ Hồ sơ năng lực"
                                        size="sm"
                                        rows={2}
                                        value={aboutDraft.corporateProfile.summary}
                                        onChange={(v) => {
                                            setAboutDraft((d) => ({
                                                ...d,
                                                corporateProfile: { ...d.corporateProfile, summary: v },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                                <h3 className="mb-3 text-[14px] font-semibold text-primary">Thư ngỏ (#open-letter)</h3>
                                <div className="flex flex-col gap-3">
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                        <Input
                                            label={`Tiêu đề Thư ngỏ (${locTag})`}
                                            size="sm"
                                            value={aboutDraft.openLetter.heading[activeLocale]}
                                            onChange={(v) => {
                                                setAboutDraft((d) => ({
                                                    ...d,
                                                    openLetter: { ...d.openLetter, heading: { ...d.openLetter.heading, [activeLocale]: v } },
                                                }));
                                                setDirtyLocal(true);
                                            }}
                                        />
                                        <Input
                                            label={`Lời chào (${locTag})`}
                                            size="sm"
                                            value={aboutDraft.openLetter.salutation[activeLocale]}
                                            onChange={(v) => {
                                                setAboutDraft((d) => ({
                                                    ...d,
                                                    openLetter: { ...d.openLetter, salutation: { ...d.openLetter.salutation, [activeLocale]: v } },
                                                }));
                                                setDirtyLocal(true);
                                            }}
                                        />
                                    </div>
                                    <TextArea
                                        label={`Đoạn nội dung chính #1 (${locTag})`}
                                        size="sm"
                                        rows={2}
                                        value={aboutDraft.openLetter.paragraphs[0]?.[activeLocale] ?? ""}
                                        onChange={(v) => {
                                            setAboutDraft((d) => ({
                                                ...d,
                                                openLetter: {
                                                    ...d.openLetter,
                                                    paragraphs: d.openLetter.paragraphs.map((p, idx) =>
                                                        idx === 0 ? { ...p, [activeLocale]: v } : p,
                                                    ),
                                                },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                                <h3 className="mb-3 text-[14px] font-semibold text-primary">Tầm nhìn &amp; Sứ mệnh (#vision-mission)</h3>
                                <div className="flex flex-col gap-3">
                                    <TextArea
                                        label={`Nội dung Tầm nhìn (${locTag})`}
                                        size="sm"
                                        rows={2}
                                        value={aboutDraft.vision.body[activeLocale]}
                                        onChange={(v) => {
                                            setAboutDraft((d) => ({
                                                ...d,
                                                vision: { ...d.vision, body: { ...d.vision.body, [activeLocale]: v } },
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                        {aboutDraft.mission.pillars.map((pillar, idx) => (
                                            <TextArea
                                                key={pillar.id}
                                                label={`${pillar.title.vi} (${locTag})`}
                                                size="sm"
                                                rows={2}
                                                value={pillar.text[activeLocale]}
                                                placeholder={activeLocale !== "vi" ? pillar.text.vi : ""}
                                                onChange={(v) => {
                                                    setAboutDraft((d) => ({
                                                        ...d,
                                                        mission: {
                                                            ...d.mission,
                                                            pillars: d.mission.pillars.map((item, i) =>
                                                                i === idx ? { ...item, text: { ...item.text, [activeLocale]: v } } : item,
                                                            ),
                                                        },
                                                    }));
                                                    setDirtyLocal(true);
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-[14px] font-semibold text-primary">Đội ngũ Lãnh đạo (3 chân dung đã duyệt PO)</h3>
                                    <Badge color="gray" type="pill-color" size="sm">Khóa số lượng 3 lãnh đạo &amp; ảnh gốc</Badge>
                                </div>
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                    {aboutDraft.leadership.members.map((leader, idx) => (
                                        <div key={leader.id} className="flex flex-col gap-2 rounded-lg bg-[var(--mdv-surface-bg)] p-3 ring-1 ring-secondary">
                                            <p className="text-[13px] font-semibold text-primary">{leader.name}</p>
                                            <Input
                                                label={`Chức danh (${locTag})`}
                                                size="sm"
                                                value={leader.role[activeLocale]}
                                                placeholder={activeLocale !== "vi" ? leader.role.vi : ""}
                                                onChange={(v) => {
                                                    setAboutDraft((d) => ({
                                                        ...d,
                                                        leadership: {
                                                            ...d.leadership,
                                                            members: d.leadership.members.map((m, i) =>
                                                                i === idx ? { ...m, role: { ...m.role, [activeLocale]: v } } : m,
                                                            ),
                                                        },
                                                    }));
                                                    setDirtyLocal(true);
                                                }}
                                            />
                                            <TextArea
                                                label={`Giới thiệu (${locTag})`}
                                                size="sm"
                                                rows={2}
                                                value={leader.bio[activeLocale]}
                                                placeholder={activeLocale !== "vi" ? leader.bio.vi : ""}
                                                onChange={(v) => {
                                                    setAboutDraft((d) => ({
                                                        ...d,
                                                        leadership: {
                                                            ...d.leadership,
                                                            members: d.leadership.members.map((m, i) =>
                                                                i === idx ? { ...m, bio: { ...m.bio, [activeLocale]: v } } : m,
                                                            ),
                                                        },
                                                    }));
                                                    setDirtyLocal(true);
                                                }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {sectionKey === "contactPage" ? (
                        <div className="flex flex-col gap-4">
                            <InlineAlert
                                compact
                                variant="info"
                                title="Giữ nguyên hợp đồng F01/F02 & Sticky Google Map"
                                description="Chỉ chỉnh sửa tiêu đề trang, lời dẫn và địa chỉ hiển thị của 3 điểm liên hệ. Bản đồ nhúng và trường nhập liệu biểu mẫu được bảo vệ cố định."
                            />
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <Input
                                    label={`Tiêu đề trang Liên hệ (${locTag})`}
                                    size="sm"
                                    value={contactDraft.mastheadTitle[activeLocale]}
                                    onChange={(v) => {
                                        setContactDraft((d) => ({
                                            ...d,
                                            mastheadTitle: { ...d.mastheadTitle, [activeLocale]: v },
                                        }));
                                        setDirtyLocal(true);
                                    }}
                                />
                                <Input
                                    label={`Mô tả trang (${locTag})`}
                                    size="sm"
                                    value={contactDraft.mastheadDescription[activeLocale]}
                                    onChange={(v) => {
                                        setContactDraft((d) => ({
                                            ...d,
                                            mastheadDescription: { ...d.mastheadDescription, [activeLocale]: v },
                                        }));
                                        setDirtyLocal(true);
                                    }}
                                />
                                <Input
                                    label={`Tiêu đề biểu mẫu chung (${locTag})`}
                                    size="sm"
                                    value={contactDraft.generalFormHeading[activeLocale]}
                                    onChange={(v) => {
                                        setContactDraft((d) => ({
                                            ...d,
                                            generalFormHeading: { ...d.generalFormHeading, [activeLocale]: v },
                                        }));
                                        setDirtyLocal(true);
                                    }}
                                />
                                <Input
                                    label={`Tiêu đề biểu mẫu F01 doanh nghiệp (${locTag})`}
                                    size="sm"
                                    value={contactDraft.f01FormHeading[activeLocale]}
                                    onChange={(v) => {
                                        setContactDraft((d) => ({
                                            ...d,
                                            f01FormHeading: { ...d.f01FormHeading, [activeLocale]: v },
                                        }));
                                        setDirtyLocal(true);
                                    }}
                                />
                                <Input
                                    label={`Lời dẫn biểu mẫu (${locTag})`}
                                    size="sm"
                                    value={contactDraft.formLead[activeLocale]}
                                    onChange={(v) => {
                                        setContactDraft((d) => ({
                                            ...d,
                                            formLead: { ...d.formLead, [activeLocale]: v },
                                        }));
                                        setDirtyLocal(true);
                                    }}
                                />
                            </div>
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                {contactDraft.offices.map((office, idx) => (
                                    <Input
                                        key={office.id}
                                        label={`Địa chỉ ${office.name} (${locTag})`}
                                        size="sm"
                                        value={office.address[activeLocale]}
                                        placeholder={activeLocale !== "vi" ? office.address.vi : ""}
                                        onChange={(v) => {
                                            setContactDraft((d) => ({
                                                ...d,
                                                offices: d.offices.map((o, i) =>
                                                    i === idx ? { ...o, address: { ...o.address, [activeLocale]: v } } : o,
                                                ),
                                            }));
                                            setDirtyLocal(true);
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    ) : null}
                </CardBody>
            </Card>

            <Card className="min-w-0">
                <CardHeader
                    title="Lịch sử phiên bản & Khôi phục"
                    subtitle={`${section.revisions.length} phiên bản đã lưu`}
                    badge={<Clock className="size-4 text-tertiary" aria-hidden="true" />}
                />
                <CardBody className="flex flex-col gap-2">
                    {section.revisions.map((rev) => (
                        <div
                            key={rev.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[var(--mdv-surface-subtle)] px-3.5 py-2.5 ring-1 ring-secondary ring-inset"
                        >
                            <div className="min-w-0">
                                <p className="text-[13px] font-semibold text-primary">
                                    v{rev.version} · {rev.summary}
                                </p>
                                <p className="text-[12px] text-tertiary">
                                    {rev.createdAt} · {rev.author} ({rev.triggerKind})
                                </p>
                            </div>
                            <Button
                                color="secondary"
                                size="sm"
                                onClick={() => {
                                    restoreStructuredRevision(sectionKey, rev.id);
                                    mdvToast.success(
                                        `Đã khôi phục v${rev.version} vào bản nháp`,
                                        "Bấm Xuất bản xem trước để cập nhật Preview công khai.",
                                    );
                                }}
                            >
                                Khôi phục vào nháp
                            </Button>
                        </div>
                    ))}
                </CardBody>
            </Card>
        </div>
    );
}
