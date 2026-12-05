import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { MdvDrawer } from "@/components/mdv";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { cx } from "@/utils/cx";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import { CommandMenu } from "./CommandMenu";

function isEditableElement(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export function AppShell({ children }: { children: ReactNode }) {
    const isDesktopXl = useBreakpoint("xl"); // >=1280
    const isDesktopLg = useBreakpoint("lg"); // >=1024

    const [desktopExpanded, setDesktopExpanded] = useState<boolean>(() => {
        try {
            const saved = window.localStorage.getItem("mdv.sidebar");
            if (saved === "collapsed") return false;
            if (saved === "expanded") return true;
        } catch {
            // ignore
        }
        return true;
    });
    const [tabletOverlayOpen, setTabletOverlayOpen] = useState(false);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
    const [commandOpen, setCommandOpen] = useState(false);

    const searchTriggerRef = useRef<HTMLButtonElement | null>(null);

    const handleToggleSidebar = useCallback(() => {
        if (isDesktopXl) {
            setDesktopExpanded((prev) => {
                const next = !prev;
                try {
                    window.localStorage.setItem("mdv.sidebar", next ? "expanded" : "collapsed");
                } catch {
                    // ignore
                }
                return next;
            });
        } else if (isDesktopLg) {
            setTabletOverlayOpen((prev) => !prev);
        } else {
            setMobileDrawerOpen((prev) => !prev);
        }
    }, [isDesktopXl, isDesktopLg]);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setCommandOpen((prev) => !prev);
                return;
            }
            if (e.key === "/" && !isEditableElement(e.target)) {
                e.preventDefault();
                setCommandOpen(true);
                return;
            }
            if (e.key === "[" && !e.metaKey && !e.ctrlKey && !e.altKey && !isEditableElement(e.target)) {
                e.preventDefault();
                handleToggleSidebar();
                return;
            }
            if (e.key === "Escape" && tabletOverlayOpen) {
                setTabletOverlayOpen(false);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [handleToggleSidebar, tabletOverlayOpen]);

    const sidebarWidth = isDesktopXl ? (desktopExpanded ? "272px" : "68px") : isDesktopLg ? "68px" : "0px";
    const sidebarExpandedForAria = isDesktopXl ? desktopExpanded : isDesktopLg ? tabletOverlayOpen : mobileDrawerOpen;

    return (
        <div
            style={{ ["--sidebar-w" as string]: sidebarWidth }}
            className="min-h-dvh bg-[var(--mdv-canvas-bg)] text-primary transition-[grid-template-columns] duration-200 lg:grid lg:h-dvh lg:grid-cols-[var(--sidebar-w)_1fr] lg:overflow-hidden"
        >
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-80 focus:rounded-lg focus:bg-[var(--mdv-surface-elevated)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-secondary focus:shadow-lg focus:ring-2 focus:ring-brand"
            >
                Bỏ qua đến nội dung
            </a>

            {/* Desktop sidebar column */}
            <div className="hidden lg:block lg:h-dvh lg:overflow-hidden">
                <AppSidebar collapsed={isDesktopXl ? !desktopExpanded : true} />
            </div>

            {/* Tablet (1024-1279) overlay sidebar */}
            {isDesktopLg && !isDesktopXl && tabletOverlayOpen ? (
                <div className="fixed inset-0 z-40 flex">
                    <div
                        aria-hidden="true"
                        onClick={() => setTabletOverlayOpen(false)}
                        className="fixed inset-0 bg-[var(--mdv-overlay-bg)]"
                    />
                    <div className="relative z-10 h-dvh w-[272px] shadow-xl">
                        <AppSidebar
                            collapsed={false}
                            onNavigate={() => setTabletOverlayOpen(false)}
                        />
                    </div>
                </div>
            ) : null}

            {/* Mobile/Tablet (<1024) drawer */}
            {!isDesktopLg ? (
                <MdvDrawer
                    isOpen={mobileDrawerOpen}
                    onOpenChange={setMobileDrawerOpen}
                    side="left"
                    title="Điều hướng CMS"
                    hideHeader
                    noBodyPadding
                >
                    <AppSidebar
                        collapsed={false}
                        mobileMode
                        onNavigate={() => setMobileDrawerOpen(false)}
                        onCloseMobile={() => setMobileDrawerOpen(false)}
                    />
                </MdvDrawer>
            ) : null}

            {/* Main vertical column: sticky header + scrolling content */}
            <div className="flex min-w-0 flex-1 flex-col lg:h-dvh lg:overflow-y-auto">
                <AppHeader
                    sidebarExpanded={sidebarExpandedForAria}
                    onToggleSidebar={handleToggleSidebar}
                    onOpenCommandMenu={() => setCommandOpen(true)}
                    searchTriggerRef={searchTriggerRef}
                />

                <main
                    id="main-content"
                    tabIndex={-1}
                    className={cx(
                        "mx-auto w-full max-w-[1440px] flex-1 px-4 pt-4 pb-8 outline-none md:px-6 lg:px-8 lg:pt-5 lg:pb-10",
                    )}
                >
                    {children}
                </main>
            </div>

            <CommandMenu
                isOpen={commandOpen}
                onOpenChange={setCommandOpen}
                returnFocusTo={searchTriggerRef}
            />
        </div>
    );
}
