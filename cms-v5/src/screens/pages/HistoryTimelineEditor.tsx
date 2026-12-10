import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, CheckCircle, Clock, Eye, Image03, Plus, RefreshCw01, Save01 } from "@untitledui/icons";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { TextArea } from "@/components/base/textarea/textarea";
import { Toggle } from "@/components/base/toggle/toggle";
import { Card, CardBody, CardHeader, InlineAlert, mdvToast } from "@/components/mdv";
import { useCmsStore } from "@/data/store";
import {
    PUBLIC_LOCALE_LABELS,
    PUBLIC_LOCALE_ORDER,
    makeLocalizedText,
    sanitizeStructuredAssetPath,
    type HistoryMilestoneItem,
    type HistoryTimelineData,
    type PublicLocaleKey,
} from "@/data/structuredContent";
import { buildPublicUrl } from "@/utils/publicUrls";
import { MediaPickerModal } from "../editorial/MediaPickerModal";

function cloneTimeline(src: HistoryTimelineData): HistoryTimelineData {
    return structuredClone(src);
}

export function HistoryTimelineEditor() {
    const {
        structuredContent,
        saveStructuredDraft,
        publishStructuredSection,
        restoreStructuredRevision,
        resetStructuredSection,
    } = useCmsStore();

    const section = structuredContent.historyTimeline;
    const [working, setWorking] = useState<HistoryTimelineData>(() => cloneTimeline(section.draft));
    const [activeLocale, setActiveLocale] = useState<PublicLocaleKey>("vi");
    const [mediaTargetId, setMediaTargetId] = useState<string | null>(null);
    const [dirtyLocal, setDirtyLocal] = useState(false);

    useEffect(() => {
        setWorking(cloneTimeline(section.draft));
        setDirtyLocal(false);
    }, [section.updatedAt, section.version, section.draft]);

    const updateLocalizedField = (
        setter: (draft: HistoryTimelineData) => void,
    ) => {
        setWorking((prev) => {
            const next = cloneTimeline(prev);
            setter(next);
            return next;
        });
        setDirtyLocal(true);
    };

    const updateItem = (itemId: string, updater: (item: HistoryMilestoneItem) => void) => {
        updateLocalizedField((draft) => {
            const idx = draft.items.findIndex((i) => i.id === itemId);
            if (idx >= 0) updater(draft.items[idx]);
        });
    };

    const handleMove = (index: number, delta: -1 | 1) => {
        updateLocalizedField((draft) => {
            const target = index + delta;
            if (target < 0 || target >= draft.items.length) return;
            const swapped = [...draft.items];
            const tmp = swapped[index];
            swapped[index] = swapped[target];
            swapped[target] = tmp;
            draft.items = swapped.map((m, idx) => ({ ...m, order: idx + 1 }));
        });
    };

    const handleAddMilestone = () => {
        const nextNum = working.items.length + 1;
        updateLocalizedField((draft) => {
            draft.items.push({
                id: `milestone-${Date.now().toString(36)}`,
                order: nextNum,
                yearOrStage: `Giai đoạn 0${nextNum}`,
                badge: makeLocalizedText("Mốc phát triển mới", { en: "New milestone" }),
                title: makeLocalizedText("Giai đoạn mở rộng năng lực", { en: "Capacity expansion phase" }),
                summary: makeLocalizedText(
                    "Bổ sung năng lực điều phối nhân lực và mở rộng kết nối nhà máy.",
                    { en: "Expanding workforce coordination and industrial plant partnerships." },
                ),
                detail: makeLocalizedText(
                    "Mô tả chi tiết cột mốc phát triển và kết quả triển khai thực tế tại các khu công nghiệp.",
                    { en: "Detailed milestone context and industrial zone deployment results." },
                ),
                image: "/WebMinhDuc/assets/minhduc-meeting-10s.webp",
                imageAlt: makeLocalizedText("Đội ngũ Minh Đức Vina trao đổi triển khai giai đoạn mới"),
                visible: true,
                featured: false,
            });
        });
    };

    const handleRemoveMilestone = (itemId: string) => {
        const remainingVisible = working.items.filter((m) => m.id !== itemId && m.visible);
        if (working.items.length <= 1 || remainingVisible.length === 0) {
            mdvToast.error("Cần ít nhất 1 mốc đang hiển thị", "Không thể xóa hoặc ẩn toàn bộ các mốc lịch sử.");
            return;
        }
        updateLocalizedField((draft) => {
            draft.items = draft.items
                .filter((m) => m.id !== itemId)
                .map((m, idx) => ({ ...m, order: idx + 1 }));
        });
    };

    const commitDraft = () => {
        saveStructuredDraft("historyTimeline", working, `Cập nhật ${working.items.length} mốc lịch sử`);
        setDirtyLocal(false);
        mdvToast.success("Đã lưu bản nháp Lịch sử hình thành", "Xem trước bằng liên kết Draft Preview.");
    };

    const commitPublish = () => {
        publishStructuredSection(
            "historyTimeline",
            `Xuất bản ${working.items.length} mốc lịch sử lên Public Preview`,
            working,
        );
        setDirtyLocal(false);
        mdvToast.success("Đã xuất bản Lịch sử hình thành", "Mở ?demoPreview=1#history để kiểm chứng.");
    };

    const draftPreviewHref = buildPublicUrl("/about-us", {
        locale: activeLocale,
        demoPreview: true,
        query: { previewDraft: "1" },
        hash: "history",
    });
    const publishedPreviewHref = buildPublicUrl("/about-us", {
        locale: activeLocale,
        demoPreview: true,
        hash: "history",
    });

    return (
        <div className="flex min-w-0 flex-col gap-5" data-testid="history-timeline-editor">
            <Card className="min-w-0">
                <CardHeader
                    stackActions
                    title="Trình biên tập Dòng thời gian Lịch sử hình thành (P0)"
                    subtitle={`Phiên bản v${section.version} · Cập nhật ${section.updatedAt} · ${working.items.length} mốc`}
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
                    <InlineAlert
                        compact
                        variant="info"
                        title="Quản trị cấu trúc cố định 5 ngôn ngữ — không thay đổi giao diện trang Public mặc định"
                        description="Chỉnh sửa thứ tự, bật/tắt hiển thị, ghim nổi bật, ảnh minh họa từ thư viện an toàn và nội dung 5 ngôn ngữ cho mục #history trên /about-us."
                    />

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

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Input
                            label={`Tiêu đề mục lịch sử (${activeLocale.toUpperCase()})`}
                            size="sm"
                            value={working.sectionHeading[activeLocale]}
                            placeholder={activeLocale !== "vi" ? working.sectionHeading.vi : ""}
                            onChange={(v) =>
                                updateLocalizedField((d) => {
                                    d.sectionHeading[activeLocale] = v;
                                })
                            }
                        />
                        <Input
                            label={`Ghi chú đối chiếu hồ sơ (${activeLocale.toUpperCase()})`}
                            size="sm"
                            value={working.spotlightNote[activeLocale]}
                            placeholder={activeLocale !== "vi" ? working.spotlightNote.vi : ""}
                            onChange={(v) =>
                                updateLocalizedField((d) => {
                                    d.spotlightNote[activeLocale] = v;
                                })
                            }
                        />
                    </div>
                </CardBody>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] font-medium text-secondary">
                    Danh sách mốc thời gian ({working.items.length} mốc · {working.items.filter((i) => i.visible).length} đang hiển thị)
                </p>
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        color="secondary"
                        size="sm"
                        iconLeading={RefreshCw01}
                        onClick={() => {
                            resetStructuredSection("historyTimeline");
                            mdvToast.info("Đã khôi phục bản nháp mặc định", "Bấm Xuất bản xem trước nếu muốn đẩy mặc định ra Preview.");
                        }}
                    >
                        Đặt lại nháp mặc định
                    </Button>
                    <Button color="primary" size="sm" iconLeading={Plus} onClick={handleAddMilestone}>
                        Thêm mốc lịch sử
                    </Button>
                </div>
            </div>

            {working.items.map((item, idx) => (
                <Card key={item.id} className="min-w-0" data-testid={`milestone-card-${idx}`}>
                    <CardHeader
                        title={`${idx + 1}. ${item.yearOrStage} — ${item.badge.vi || item.title.vi}`}
                        subtitle={`ID: ${item.id} · Thứ tự #${item.order}`}
                        badge={
                            <div className="flex flex-wrap items-center gap-1.5">
                                {item.featured ? (
                                    <Badge type="pill-color" size="sm" color="brand">
                                        Nổi bật
                                    </Badge>
                                ) : null}
                                <Badge type="pill-color" size="sm" color={item.visible ? "success" : "gray"}>
                                    {item.visible ? "Đang hiển thị" : "Đang ẩn"}
                                </Badge>
                            </div>
                        }
                        actions={
                            <div className="flex flex-wrap items-center gap-1.5">
                                <Button
                                    color="secondary"
                                    size="sm"
                                    iconLeading={ArrowUp}
                                    isDisabled={idx === 0}
                                    onClick={() => handleMove(idx, -1)}
                                >
                                    Lên
                                </Button>
                                <Button
                                    color="secondary"
                                    size="sm"
                                    iconLeading={ArrowDown}
                                    isDisabled={idx === working.items.length - 1}
                                    onClick={() => handleMove(idx, 1)}
                                >
                                    Xuống
                                </Button>
                                <Button
                                    color="secondary-destructive"
                                    size="sm"
                                    isDisabled={working.items.length <= 1}
                                    onClick={() => handleRemoveMilestone(item.id)}
                                >
                                    Xóa mốc
                                </Button>
                            </div>
                        }
                    />
                    <CardBody className="flex min-w-0 flex-col gap-4" data-mdv-field>
                        <div className="flex flex-wrap items-center gap-6 rounded-lg bg-[var(--mdv-surface-subtle)] px-3.5 py-2.5 ring-1 ring-secondary ring-inset">
                            <Toggle
                                size="sm"
                                isSelected={item.visible}
                                onChange={(checked) =>
                                    updateItem(item.id, (m) => {
                                        m.visible = checked;
                                    })
                                }
                                label="Hiển thị trên trang Giới thiệu"
                            />
                            <Toggle
                                size="sm"
                                isSelected={item.featured}
                                onChange={(checked) =>
                                    updateItem(item.id, (m) => {
                                        m.featured = checked;
                                    })
                                }
                                label="Đánh dấu mốc nổi bật"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <Input
                                label="Năm / Nhãn đĩa tròn"
                                size="sm"
                                value={item.yearOrStage}
                                onChange={(v) =>
                                    updateItem(item.id, (m) => {
                                        m.yearOrStage = v;
                                    })
                                }
                            />
                            <Input
                                label={`Nhãn giai đoạn (${activeLocale.toUpperCase()})`}
                                size="sm"
                                value={item.badge[activeLocale]}
                                placeholder={activeLocale !== "vi" ? item.badge.vi : ""}
                                onChange={(v) =>
                                    updateItem(item.id, (m) => {
                                        m.badge[activeLocale] = v;
                                    })
                                }
                            />
                            <Input
                                label={`Tiêu đề Spotlight (${activeLocale.toUpperCase()})`}
                                size="sm"
                                value={item.title[activeLocale]}
                                placeholder={activeLocale !== "vi" ? item.title.vi : ""}
                                onChange={(v) =>
                                    updateItem(item.id, (m) => {
                                        m.title[activeLocale] = v;
                                    })
                                }
                            />
                        </div>

                        <TextArea
                            label={`Tóm tắt trên thanh mốc (${activeLocale.toUpperCase()})`}
                            size="sm"
                            rows={2}
                            value={item.summary[activeLocale]}
                            placeholder={activeLocale !== "vi" ? item.summary.vi : ""}
                            onChange={(v) =>
                                updateItem(item.id, (m) => {
                                    m.summary[activeLocale] = v;
                                })
                            }
                        />

                        <TextArea
                            label={`Nội dung chi tiết & Hộp thoại (${activeLocale.toUpperCase()})`}
                            size="sm"
                            rows={3}
                            value={item.detail[activeLocale]}
                            placeholder={activeLocale !== "vi" ? item.detail.vi : ""}
                            onChange={(v) =>
                                updateItem(item.id, (m) => {
                                    m.detail[activeLocale] = v;
                                })
                            }
                        />

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <Input
                                label={`Văn bản thay thế ảnh (Alt · ${activeLocale.toUpperCase()})`}
                                size="sm"
                                value={item.imageAlt[activeLocale]}
                                placeholder={activeLocale !== "vi" ? item.imageAlt.vi : ""}
                                onChange={(v) =>
                                    updateItem(item.id, (m) => {
                                        m.imageAlt[activeLocale] = v;
                                    })
                                }
                            />
                            <div className="flex items-end">
                                <div className="flex w-full items-center justify-between gap-2 rounded-lg bg-[var(--mdv-surface-subtle)] px-3 py-2 ring-1 ring-secondary ring-inset">
                                    <span className="font-mono-code truncate text-[12px] text-secondary">
                                        {item.image}
                                    </span>
                                    <Button
                                        color="secondary"
                                        size="sm"
                                        iconLeading={Image03}
                                        onClick={() => setMediaTargetId(item.id)}
                                    >
                                        Chọn ảnh thư viện
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardBody>
                </Card>
            ))}

            <Card className="min-w-0">
                <CardHeader
                    title="Lịch sử phiên bản & Khôi phục an toàn"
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
                                    restoreStructuredRevision("historyTimeline", rev.id);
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

            <MediaPickerModal
                isOpen={mediaTargetId !== null}
                onOpenChange={(open) => {
                    if (!open) setMediaTargetId(null);
                }}
                initialAssetId={null}
                title="Chọn ảnh cho cột mốc lịch sử"
                confirmLabel="Gắn ảnh vào mốc"
                onSelect={(asset) => {
                    if (!mediaTargetId) return;
                    const cleanPath = sanitizeStructuredAssetPath(asset.src);
                    updateItem(mediaTargetId, (m) => {
                        m.image = cleanPath;
                    });
                    mdvToast.success("Đã cập nhật ảnh cột mốc", asset.filename);
                    setMediaTargetId(null);
                }}
            />
        </div>
    );
}
