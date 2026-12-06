import { AlertCircle, CheckCircle, InfoCircle } from "@untitledui/icons";
import { Toaster, toast } from "sonner";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";

export function MdvToaster() {
    return (
        <Toaster
            position="bottom-right"
            duration={5000}
            toastOptions={{
                unstyled: true,
                classNames: {
                    toast: "w-full max-w-[380px] rounded-xl bg-[var(--mdv-surface-elevated)] p-4 shadow-lg ring-1 ring-secondary flex items-start gap-3",
                },
            }}
        />
    );
}

export const mdvToast = {
    success(title: string, description?: string) {
        toast.custom(() => (
            <div role="status" aria-live="polite" className="flex w-full items-start gap-3">
                <FeaturedIcon icon={CheckCircle} color="success" theme="light" size="sm" className="shrink-0" />
                <div className="min-w-0 flex-1">
                    <p className="text-[14px] leading-[20px] font-semibold text-primary">{title}</p>
                    {description ? <p className="mt-0.5 text-[14px] leading-[20px] text-tertiary">{description}</p> : null}
                </div>
            </div>
        ));
    },
    error(title: string, description?: string) {
        toast.custom(() => (
            <div role="alert" aria-live="polite" className="flex w-full items-start gap-3">
                <FeaturedIcon icon={AlertCircle} color="error" theme="light" size="sm" className="shrink-0" />
                <div className="min-w-0 flex-1">
                    <p className="text-[14px] leading-[20px] font-semibold text-primary">{title}</p>
                    {description ? <p className="mt-0.5 text-[14px] leading-[20px] text-tertiary">{description}</p> : null}
                </div>
            </div>
        ));
    },
    info(title: string, description?: string) {
        toast.custom(() => (
            <div role="status" aria-live="polite" className="flex w-full items-start gap-3">
                <FeaturedIcon icon={InfoCircle} color="brand" theme="light" size="sm" className="shrink-0" />
                <div className="min-w-0 flex-1">
                    <p className="text-[14px] leading-[20px] font-semibold text-primary">{title}</p>
                    {description ? <p className="mt-0.5 text-[14px] leading-[20px] text-tertiary">{description}</p> : null}
                </div>
            </div>
        ));
    },
};
