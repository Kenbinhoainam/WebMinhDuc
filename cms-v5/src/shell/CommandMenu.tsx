import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { ArrowRight, Copy03, Download01, Edit04, Plus, SearchLg } from "@untitledui/icons";
import { Dialog, Modal, ModalOverlay } from "react-aria-components";
import { useNavigate } from "react-router";
import { FormBadge } from "@/components/mdv";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";
import { normalizeVietnamese } from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { cx } from "@/utils/cx";
import { ALL_NAV_ITEMS } from "./nav-config";

interface CommandEntry {
    id: string;
    section: "Điều hướng" | "Hành động" | "Hồ sơ";
    label: string;
    meta?: string;
    code?: string;
    formCode?: "F01" | "F02" | "F03" | "F04" | "F05" | "F06";
    to: string;
    icon?: typeof SearchLg;
}

const QUICK_ACTIONS: CommandEntry[] = [
    { id: "act-article", section: "Hành động", label: "Tạo bài viết mới", meta: "Bài viết & Tin tức", to: "/articles/new", icon: Edit04 },
    { id: "act-job", section: "Hành động", label: "Tạo tin tuyển dụng", meta: "Tin tuyển dụng", to: "/jobs?new=1", icon: Plus },
    { id: "act-dup", section: "Hành động", label: "Mở hồ sơ trùng lặp", meta: "Đối chiếu thủ công F03", to: "/leads/duplicates", icon: Copy03 },
    { id: "act-export", section: "Hành động", label: "Xuất dữ liệu", meta: "CSV / XLSX / Google Sheets", to: "/exports", icon: Download01 },
];

export interface CommandMenuProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    returnFocusTo?: RefObject<HTMLButtonElement | null>;
}

export function CommandMenu({ isOpen, onOpenChange, returnFocusTo }: CommandMenuProps) {
    const navigate = useNavigate();
    const { leads } = useCmsStore();
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const wasOpenRef = useRef(false);

    const results = useMemo(() => {
        const normQ = normalizeVietnamese(query);

        const navMatches: CommandEntry[] = ALL_NAV_ITEMS.filter((item) => {
            if (!normQ) return true;
            return normalizeVietnamese(`${item.title} ${item.group}`).includes(normQ);
        }).map((item) => ({
            id: `nav-${item.id}`,
            section: "Điều hướng",
            label: item.title,
            meta: item.group,
            to: item.to,
            icon: item.icon,
        }));

        const actionMatches = QUICK_ACTIONS.filter((a) => {
            if (!normQ) return true;
            return normalizeVietnamese(`${a.label} ${a.meta ?? ""}`).includes(normQ);
        });

        const leadMatches: CommandEntry[] = normQ
            ? leads
                  .filter((l) => !l.erasedAt)
                  .filter((l) =>
                      normalizeVietnamese(`${l.referenceCode} ${l.contactName} ${l.company}`).includes(normQ),
                  )
                  .slice(0, 5)
                  .map((l) => ({
                      id: `lead-${l.id}`,
                      section: "Hồ sơ",
                      label: l.contactName,
                      meta: l.company,
                      code: l.referenceCode,
                      formCode: l.formCode,
                      to: `/leads?open=${l.referenceCode}`,
                  }))
            : [];

        return [...navMatches, ...actionMatches, ...leadMatches];
    }, [query, leads]);

    useEffect(() => {
        if (isOpen) {
            wasOpenRef.current = true;
            setQuery("");
            setActiveIndex(0);
            const timer = window.setTimeout(() => {
                inputRef.current?.focus();
            }, 20);
            return () => window.clearTimeout(timer);
        }
        if (wasOpenRef.current) {
            wasOpenRef.current = false;
            const target = returnFocusTo?.current;
            if (target) {
                const timer = window.setTimeout(() => {
                    target.focus();
                }, 10);
                return () => window.clearTimeout(timer);
            }
        }
        return undefined;
    }, [isOpen, returnFocusTo]);

    const handleSelect = (entry: CommandEntry) => {
        onOpenChange(false);
        navigate(entry.to);
    };

    const grouped = useMemo(() => {
        const map = new Map<CommandEntry["section"], CommandEntry[]>();
        for (const r of results) {
            const list = map.get(r.section) ?? [];
            list.push(r);
            map.set(r.section, list);
        }
        return Array.from(map.entries());
    }, [results]);

    return (
        <ModalOverlay
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            isDismissable
            className="fixed inset-0 z-70 flex items-start justify-center bg-[var(--mdv-overlay-bg)] px-0 pt-0 backdrop-blur-[2px] md:px-4 md:pt-[12vh]"
        >
            <Modal className="w-full max-w-full overflow-hidden rounded-t-none rounded-b-2xl bg-[var(--mdv-surface-elevated)] shadow-xl ring-1 ring-secondary outline-hidden md:max-w-[640px] md:rounded-2xl">
                <Dialog aria-label="Tìm kiếm hoặc nhập lệnh" className="flex flex-col outline-hidden">
                    {({ close }) => (
                        <>
                            <div className="flex h-14 items-center gap-3 border-b border-secondary px-4">
                                <SearchLg className="size-5 shrink-0 text-tertiary" aria-hidden="true" />
                                <input
                                    ref={inputRef}
                                    type="search"
                                    value={query}
                                    aria-label="Tìm kiếm trang, hành động hoặc mã hồ sơ"
                                    placeholder="Tìm trang, lệnh hoặc mã MDV..."
                                    onChange={(e) => {
                                        setQuery(e.target.value);
                                        setActiveIndex(0);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === "ArrowDown") {
                                            e.preventDefault();
                                            setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
                                        } else if (e.key === "ArrowUp") {
                                            e.preventDefault();
                                            setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
                                        } else if (e.key === "Enter" && results[activeIndex]) {
                                            e.preventDefault();
                                            handleSelect(results[activeIndex]);
                                        } else if (e.key === "Escape") {
                                            e.preventDefault();
                                            close();
                                        }
                                    }}
                                    className="min-w-0 flex-1 bg-transparent text-[16px] leading-[24px] text-primary placeholder:text-placeholder focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => close()}
                                    className="inline-flex h-6 shrink-0 cursor-pointer items-center rounded-[6px] bg-secondary px-2 text-[12px] leading-[16px] font-medium text-tertiary ring-1 ring-secondary ring-inset hover:bg-secondary_hover hover:text-secondary focus-visible:outline-2 focus-visible:outline-brand"
                                >
                                    Esc
                                </button>
                            </div>

                            <div className="max-h-[420px] overflow-y-auto p-2" role="listbox" aria-label="Kết quả tìm kiếm">
                                {results.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
                                        <FeaturedIcon icon={SearchLg} color="gray" theme="light" size="md" />
                                        <p className="text-[14px] leading-[20px] font-semibold text-primary">
                                            Không tìm thấy kết quả cho &ldquo;{query}&rdquo;
                                        </p>
                                        <p className="text-[13px] leading-[18px] text-tertiary">
                                            Thử từ khóa khác hoặc nhập mã hồ sơ dạng MDV-F03-...
                                        </p>
                                    </div>
                                ) : (
                                    grouped.map(([sectionTitle, entries]) => (
                                        <div key={sectionTitle} className="mb-2 last:mb-0">
                                            <p className="px-3 py-1.5 text-[12px] leading-[18px] font-medium text-quaternary">
                                                {sectionTitle}
                                            </p>
                                            <div className="flex flex-col gap-0.5">
                                                {entries.map((entry) => {
                                                    const flatIdx = results.findIndex((r) => r.id === entry.id);
                                                    const isSelected = flatIdx === activeIndex;
                                                    const Icon = entry.icon ?? ArrowRight;

                                                    return (
                                                        <button
                                                            key={entry.id}
                                                            type="button"
                                                            role="option"
                                                            aria-selected={isSelected}
                                                            onMouseEnter={() => setActiveIndex(flatIdx)}
                                                            onClick={() => handleSelect(entry)}
                                                            className={cx(
                                                                "flex min-h-[40px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition",
                                                                isSelected
                                                                    ? "bg-secondary text-primary"
                                                                    : "text-secondary hover:bg-primary_hover hover:text-primary",
                                                            )}
                                                        >
                                                            <div className="flex min-w-0 items-center gap-3">
                                                                {entry.code ? (
                                                                    <span className="font-mono-code shrink-0 text-[12px] font-medium text-secondary">
                                                                        {entry.code}
                                                                    </span>
                                                                ) : (
                                                                    <Icon className="size-5 shrink-0 text-tertiary" aria-hidden="true" />
                                                                )}
                                                                <span className={cx("truncate text-[14px] leading-[20px]", isSelected ? "font-semibold" : "font-medium")}>
                                                                    {entry.label}
                                                                </span>
                                                            </div>
                                                            <div className="flex shrink-0 items-center gap-2">
                                                                {entry.formCode ? <FormBadge formCode={entry.formCode} /> : null}
                                                                {entry.meta ? (
                                                                    <span className="max-w-[180px] truncate text-[12px] leading-[18px] text-tertiary">
                                                                        {entry.meta}
                                                                    </span>
                                                                ) : null}
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="flex h-10 items-center justify-between border-t border-secondary bg-[var(--mdv-surface-subtle)] px-4 text-[12px] leading-[18px] text-tertiary">
                                <span>↑↓ di chuyển · ↵ mở · Esc đóng</span>
                                <span className="hidden sm:inline">Tìm không dấu tiếng Việt</span>
                            </div>
                        </>
                    )}
                </Dialog>
            </Modal>
        </ModalOverlay>
    );
}
