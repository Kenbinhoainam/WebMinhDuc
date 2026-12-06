import { useState, type ReactNode } from "react";
import { Globe02, LogOut01, Moon01, RefreshCw01, Settings01, Shield01, Sun, User01 } from "@untitledui/icons";
import { Menu, MenuItem, MenuTrigger, Popover, Separator } from "react-aria-components";
import { useNavigate } from "react-router";
import { Avatar } from "@/components/base/avatar/avatar";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { MdvModal, mdvToast } from "@/components/mdv";
import { useCmsStore } from "@/data/store";
import { cx } from "@/utils/cx";
import { publicRootUrl, readReturnLocaleFromLocation } from "@/utils/publicUrls";

export function AccountMenu({ trigger }: { trigger: ReactNode }) {
    const navigate = useNavigate();
    const { currentAdmin, darkMode, toggleDarkMode, logoutDemo, resetDemoState } = useCmsStore();
    const [resetOpen, setResetOpen] = useState(false);

    return (
        <>
            <MenuTrigger>
                {trigger}
                <Popover
                    placement="bottom end"
                    offset={8}
                    className="z-60 w-[264px] overflow-hidden rounded-xl bg-[var(--mdv-surface-elevated)] shadow-lg ring-1 ring-secondary outline-hidden"
                >
                    <div className="flex items-center gap-3 border-b border-secondary px-4 py-3">
                        <Avatar
                            size="md"
                            initials={currentAdmin.initials}
                            alt={currentAdmin.name}
                            contentClassName="bg-brand-primary outline-utility-brand-200"
                            className="[&_span]:text-brand-secondary"
                        />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] leading-[20px] font-semibold text-primary">
                                {currentAdmin.name}
                            </p>
                            <p className="truncate text-[12px] leading-[18px] text-tertiary">
                                {currentAdmin.email}
                            </p>
                            <div className="mt-1 flex items-center gap-1.5">
                                <Badge type="pill-color" size="sm" color="gray">
                                    Quản trị viên
                                </Badge>
                                <Badge type="pill-color" size="sm" color="brand">
                                    Demo Access
                                </Badge>
                            </div>
                        </div>
                    </div>

                    <Menu
                        aria-label="Tài khoản quản trị"
                        className="flex flex-col p-1.5 outline-hidden"
                        onAction={(key) => {
                            if (key === "profile") navigate("/system/accounts");
                            else if (key === "security") navigate("/settings/security");
                            else if (key === "settings") navigate("/system/settings");
                            else if (key === "theme") toggleDarkMode();
                            else if (key === "public") {
                                window.location.assign(publicRootUrl(readReturnLocaleFromLocation()));
                            } else if (key === "reset") {
                                setResetOpen(true);
                            } else if (key === "logout") {
                                logoutDemo();
                                navigate("/login");
                            }
                        }}
                    >
                        <MenuItem
                            id="profile"
                            className={({ isFocused }) =>
                                cx(
                                    "flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] leading-[20px] font-medium text-secondary outline-hidden",
                                    isFocused && "bg-primary_hover text-primary",
                                )
                            }
                        >
                            <User01 className="size-4 text-tertiary" aria-hidden="true" />
                            <span>Hồ sơ cá nhân</span>
                        </MenuItem>
                        <MenuItem
                            id="security"
                            className={({ isFocused }) =>
                                cx(
                                    "flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] leading-[20px] font-medium text-secondary outline-hidden",
                                    isFocused && "bg-primary_hover text-primary",
                                )
                            }
                        >
                            <Shield01 className="size-4 text-tertiary" aria-hidden="true" />
                            <span>Bảo mật &amp; MFA</span>
                        </MenuItem>
                        <MenuItem
                            id="settings"
                            className={({ isFocused }) =>
                                cx(
                                    "flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] leading-[20px] font-medium text-secondary outline-hidden",
                                    isFocused && "bg-primary_hover text-primary",
                                )
                            }
                        >
                            <Settings01 className="size-4 text-tertiary" aria-hidden="true" />
                            <span>Cài đặt</span>
                        </MenuItem>
                        <MenuItem
                            id="public"
                            className={({ isFocused }) =>
                                cx(
                                    "flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] leading-[20px] font-medium text-secondary outline-hidden",
                                    isFocused && "bg-primary_hover text-primary",
                                )
                            }
                        >
                            <Globe02 className="size-4 text-tertiary" aria-hidden="true" />
                            <span>Mở Website mẫu</span>
                        </MenuItem>
                        <MenuItem
                            id="reset"
                            className={({ isFocused }) =>
                                cx(
                                    "flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] leading-[20px] font-medium text-secondary outline-hidden",
                                    isFocused && "bg-primary_hover text-primary",
                                )
                            }
                        >
                            <RefreshCw01 className="size-4 text-tertiary" aria-hidden="true" />
                            <span>Đặt lại dữ liệu mẫu</span>
                        </MenuItem>
                        <MenuItem
                            id="theme"
                            className={({ isFocused }) =>
                                cx(
                                    "flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] leading-[20px] font-medium text-secondary outline-hidden lg:hidden",
                                    isFocused && "bg-primary_hover text-primary",
                                )
                            }
                        >
                            {darkMode ? <Sun className="size-4 text-tertiary" /> : <Moon01 className="size-4 text-tertiary" />}
                            <span>{darkMode ? "Giao diện sáng (bản mẫu)" : "Giao diện tối (bản mẫu)"}</span>
                        </MenuItem>
                        <Separator className="my-1.5 h-px bg-[var(--mdv-border-subtle)]" />
                        <MenuItem
                            id="logout"
                            className={({ isFocused }) =>
                                cx(
                                    "flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] leading-[20px] font-medium text-error-primary outline-hidden",
                                    isFocused && "bg-error-primary text-error-primary_hover",
                                )
                            }
                        >
                            <LogOut01 className="size-4" aria-hidden="true" />
                            <span>Đăng xuất (Demo)</span>
                        </MenuItem>
                    </Menu>
                </Popover>
            </MenuTrigger>

            <MdvModal
                isOpen={resetOpen}
                onOpenChange={setResetOpen}
                size="sm"
                icon={RefreshCw01}
                iconColor="warning"
                title="Đặt lại dữ liệu trình diễn?"
                subtitle="Thao tác này khôi phục toàn bộ hồ sơ, tin tuyển dụng, bài viết và cầu nối Public–CMS về dữ liệu mẫu ban đầu."
                footer={
                    <>
                        <Button color="secondary" size="md" onClick={() => setResetOpen(false)}>
                            Hủy
                        </Button>
                        <Button
                            color="primary-destructive"
                            size="md"
                            onClick={() => {
                                resetDemoState();
                                setResetOpen(false);
                                mdvToast.success("Đã đặt lại dữ liệu mẫu", "Phiên trình diễn đã trở về trạng thái ban đầu.");
                                navigate("/dashboard");
                            }}
                        >
                            Đặt lại ngay
                        </Button>
                    </>
                }
            >
                <p className="text-[14px] leading-[20px] text-secondary">
                    Tùy chọn giao diện sáng/tối (<code className="font-mono-code">mdv.theme</code>) vẫn được giữ nguyên.
                </p>
            </MdvModal>
        </>
    );
}
