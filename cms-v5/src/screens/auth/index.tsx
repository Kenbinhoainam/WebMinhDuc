import { useState, type FormEvent } from "react";
import { cmsAsset } from "@/utils/asset";
import { Moon01, Shield01, Sun } from "@untitledui/icons";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { PinInput } from "@/components/base/input/pin-input";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";
import { InlineAlert, mdvToast } from "@/components/mdv";
import { BackgroundPattern } from "@/components/shared-assets/background-patterns";
import { useCmsStore } from "@/data/store";

function AuthThemeToggle() {
    const { darkMode, toggleDarkMode } = useCmsStore();
    return (
        <div className="fixed top-4 right-4 z-20 rounded-lg bg-[var(--mdv-surface-bg)] p-1 shadow-xs ring-1 ring-secondary ring-inset">
            <ButtonUtility
                size="sm"
                color="tertiary"
                data-testid="auth-theme-toggle"
                icon={darkMode ? Sun : Moon01}
                tooltip={darkMode ? "Giao diện sáng (bản mẫu)" : "Giao diện tối (bản mẫu)"}
                aria-label={darkMode ? "Chuyển sang giao diện sáng (bản mẫu)" : "Chuyển sang giao diện tối (bản mẫu)"}
                aria-pressed={darkMode}
                onClick={toggleDarkMode}
            />
        </div>
    );
}

export function LoginScreen() {
    const navigate = useNavigate();
    const { currentAdmin, loginDemo } = useCmsStore();

    const [email, setEmail] = useState(currentAdmin.email);
    const [password, setPassword] = useState("MinhDucDemo#2026");
    const [rememberDevice, setRememberDevice] = useState(true);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const trimmedEmail = email.trim();
        if (!trimmedEmail || !password.trim()) {
            setErrorMsg("Vui lòng nhập đầy đủ email quản trị và mật khẩu mẫu.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            setErrorMsg("Định dạng email không hợp lệ.");
            return;
        }
        if (password.trim().length < 6) {
            setErrorMsg("Mật khẩu phải có ít nhất 6 ký tự.");
            return;
        }
        setErrorMsg(null);
        loginDemo(trimmedEmail);
        navigate("/login/mfa-verify");
    };

    const fillSyntheticCredentials = () => {
        setEmail("admin@minhduc.example");
        setPassword("MinhDucDemo#2026");
        setErrorMsg(null);
    };

    return (
        <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[var(--mdv-canvas-bg)] p-4">
            <AuthThemeToggle />
            <BackgroundPattern
                pattern="grid"
                size="lg"
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
            />

            <div className="relative z-10 flex w-full max-w-[400px] flex-col items-center">
                <img
                    src={cmsAsset("/media/minh-duc-mark.png")}
                    alt="Minh Đức Vina"
                    className="mb-6 size-12 shrink-0 object-contain"
                />

                <div className="w-full rounded-2xl bg-[var(--mdv-surface-bg)] p-6 shadow-md ring-1 ring-secondary">
                    <div className="text-center">
                        <h1 className="whitespace-nowrap text-[18px] leading-[26px] font-semibold tracking-[-0.012em] text-primary min-[360px]:text-[20px] min-[360px]:leading-[28px] sm:text-[24px] sm:leading-[32px]">
                            Đăng nhập CMS Minh Đức
                        </h1>
                        <p className="mt-1 text-[14px] leading-[20px] text-tertiary">
                            Chế độ trình diễn (Demo Access · ADMIN)
                        </p>
                    </div>

                    <div className="mt-4">
                        <InlineAlert
                            variant="info"
                            title="Quyền truy cập trình diễn (Demo Access)"
                            description="Màn hình đăng nhập mô phỏng giao diện. Không nhập mật khẩu hoặc thông tin xác thực thật."
                        />
                    </div>

                    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4" data-mdv-field noValidate>
                        {errorMsg ? <InlineAlert variant="error" title="Không thể tiếp tục" description={errorMsg} /> : null}

                        <Input
                            label="Email quản trị"
                            type="email"
                            size="md"
                            isRequired
                            value={email}
                            onChange={setEmail}
                            placeholder="thaovy@minhduc.example"
                        />

                        <Input
                            label="Mật khẩu"
                            type="password"
                            size="md"
                            isRequired
                            wrapperClassName="[&_button]:size-7 [&_button]:right-2"
                            value={password}
                            onChange={setPassword}
                            placeholder="Nhập mật khẩu"
                        />

                        <Checkbox
                            size="sm"
                            className="min-h-6 items-center"
                            isSelected={rememberDevice}
                            onChange={setRememberDevice}
                            label="Ghi nhớ thiết bị tin cậy"
                        />

                        <div className="flex flex-col gap-2">
                            <Button type="submit" color="primary" size="lg" className="w-full">
                                Đăng nhập Demo
                            </Button>
                            <Button
                                type="button"
                                color="secondary"
                                size="sm"
                                className="w-full"
                                onClick={fillSyntheticCredentials}
                            >
                                Điền nhanh tài khoản quản trị mẫu
                            </Button>
                        </div>
                    </form>
                </div>

                <p className="mt-5 text-center text-[12px] leading-[18px] text-tertiary">
                    Mô phỏng đăng nhập cục bộ · không phải bảo mật phía máy chủ
                </p>
            </div>
        </main>
    );
}

export function MfaVerifyScreen() {
    const navigate = useNavigate();
    const { currentAdmin, verifyDemoMfa } = useCmsStore();

    const [pin, setPin] = useState("");
    const [invalid, setInvalid] = useState(false);
    const [showRecoveryHint, setShowRecoveryHint] = useState(false);

    const handleVerify = (e: FormEvent) => {
        e.preventDefault();
        if (pin.trim().length < 6 || !/^\d{6}$/.test(pin.trim())) {
            setInvalid(true);
            return;
        }
        setInvalid(false);
        verifyDemoMfa(pin.trim());
        mdvToast.success("Xác thực 2 lớp thành công (Demo)", `Chào mừng ${currentAdmin.name} quay lại CMS Minh Đức.`);
        navigate("/dashboard");
    };

    return (
        <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[var(--mdv-canvas-bg)] p-4">
            <AuthThemeToggle />
            <BackgroundPattern
                pattern="grid"
                size="lg"
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
            />

            <div className="relative z-10 flex w-full max-w-[400px] flex-col items-center">
                <img
                    src={cmsAsset("/media/minh-duc-mark.png")}
                    alt="Minh Đức Vina"
                    className="mb-6 size-12 shrink-0 object-contain"
                />

                <div className="w-full rounded-2xl bg-[var(--mdv-surface-bg)] p-6 shadow-md ring-1 ring-secondary">
                    <div className="flex flex-col items-center text-center">
                        <FeaturedIcon icon={Shield01} color="brand" theme="light" size="lg" className="mb-4" />
                        <h1 className="text-[20px] leading-[28px] font-semibold tracking-[-0.012em] text-primary sm:text-[24px] sm:leading-[32px]">
                            Xác thực 2 lớp (MFA Demo)
                        </h1>
                        <p className="mt-1 text-[14px] leading-[20px] text-tertiary">
                            Nhập mã 6 chữ số mô phỏng cho{" "}
                            <span className="font-medium text-primary">{currentAdmin.email}</span>
                        </p>
                    </div>

                    <form onSubmit={handleVerify} className="mt-6 flex flex-col gap-5" data-mdv-field>
                        <PinInput size="sm" invalid={invalid} className="mdv-mfa-pin items-center">
                            <PinInput.Label className="sr-only">Mã xác thực TOTP 6 chữ số</PinInput.Label>
                            <PinInput.Group
                                maxLength={6}
                                value={pin}
                                onChange={(val) => {
                                    setPin(val);
                                    if (invalid && val.length === 6) setInvalid(false);
                                }}
                                autoComplete="one-time-code"
                                inputMode="numeric"
                                pattern="^\d+$"
                                containerClassName="h-auto justify-center gap-1.5 sm:gap-2"
                            >
                                {[0, 1, 2, 3, 4, 5].map((idx) => (
                                    <PinInput.Slot
                                        key={idx}
                                        index={idx}
                                        className="font-mono-code h-12 w-10 text-[20px] sm:h-14 sm:w-12 sm:text-[24px]"
                                    />
                                ))}
                            </PinInput.Group>
                            <p className="mt-1 text-center text-[12px] leading-[18px] text-tertiary">
                                {invalid
                                    ? "Vui lòng nhập đủ 6 chữ số (chỉ dùng số từ 0–9)."
                                    : "Trong bản mẫu, nhập 6 chữ số bất kỳ (ví dụ 482910)."}
                            </p>
                        </PinInput>

                        {showRecoveryHint ? (
                            <InlineAlert
                                variant="info"
                                title="Khôi phục thiết bị TOTP (Mô phỏng)"
                                description="Trong môi trường demo, quý khách có thể bấm 'Điền nhanh mã MFA mẫu' hoặc đặt lại phiên từ cài đặt trình duyệt."
                            />
                        ) : null}

                        <div className="flex flex-col gap-2">
                            <Button type="submit" color="primary" size="lg" className="w-full">
                                Xác nhận mã (Demo)
                            </Button>
                            <Button
                                type="button"
                                color="secondary"
                                size="sm"
                                className="w-full"
                                onClick={() => {
                                    setPin("482910");
                                    setInvalid(false);
                                }}
                            >
                                Điền nhanh mã MFA mẫu (482910)
                            </Button>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[14px] leading-[20px]">
                            <button
                                type="button"
                                onClick={() => setShowRecoveryHint((prev) => !prev)}
                                className="cursor-pointer font-medium text-secondary hover:text-primary focus-visible:outline-2 focus-visible:outline-brand"
                            >
                                Dùng mã khôi phục
                            </button>
                            <Link
                                to="/login"
                                className="font-medium text-brand-secondary hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                            >
                                Quay lại đăng nhập
                            </Link>
                        </div>
                    </form>
                </div>

                <p className="mt-5 text-center text-[12px] leading-[18px] text-tertiary">
                    Mô phỏng bước xác thực 2 lớp · không dùng mã bí mật thật
                </p>
            </div>
        </main>
    );
}
