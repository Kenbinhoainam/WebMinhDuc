import type { ReactNode } from "react";
import { AlertCircle, Inbox01 } from "@untitledui/icons";
import { useSearchParams } from "react-router";
import { EmptyState } from "@/components/application/empty-state/empty-state";
import { Button } from "@/components/base/buttons/button";
import { useCmsStore, type PrototypeUiState } from "@/data/store";
import { DashboardSkeleton, TableSkeleton } from "./Skeleton";

export interface PageStateGateProps {
    kind?: "table" | "dashboard";
    emptyTitle?: string;
    emptyDescription?: string;
    onRetry?: () => void;
    children: ReactNode;
}

export function PageStateGate({
    kind = "table",
    emptyTitle = "Chưa có dữ liệu hiển thị",
    emptyDescription = "Thử thay đổi bộ lọc hoặc quay lại trạng thái dữ liệu mặc định.",
    onRetry,
    children,
}: PageStateGateProps) {
    const [params, setParams] = useSearchParams();
    const { uiState, setUiState } = useCmsStore();

    const queryState = params.get("state") as PrototypeUiState | null;
    const effectiveState: PrototypeUiState =
        queryState === "loading" || queryState === "empty" || queryState === "error" ? queryState : uiState;

    const handleReset = () => {
        setUiState("normal");
        if (queryState) {
            const next = new URLSearchParams(params);
            next.delete("state");
            setParams(next);
        }
        onRetry?.();
    };

    if (effectiveState === "loading") {
        return kind === "dashboard" ? <DashboardSkeleton /> : <TableSkeleton />;
    }

    if (effectiveState === "empty") {
        return (
            <div className="rounded-xl bg-[var(--mdv-surface-bg)] px-6 py-12 shadow-xs ring-1 ring-secondary ring-inset">
                <EmptyState size="md">
                    <EmptyState.Header pattern="grid" patternSize="md">
                        <EmptyState.FeaturedIcon icon={Inbox01} color="gray" theme="light" />
                    </EmptyState.Header>
                    <EmptyState.Content>
                        <EmptyState.Title>{emptyTitle}</EmptyState.Title>
                        <EmptyState.Description>{emptyDescription}</EmptyState.Description>
                    </EmptyState.Content>
                    <EmptyState.Footer>
                        <Button color="primary" size="md" onClick={handleReset}>
                            Khôi phục dữ liệu mẫu
                        </Button>
                    </EmptyState.Footer>
                </EmptyState>
            </div>
        );
    }

    if (effectiveState === "error") {
        return (
            <div className="rounded-xl bg-[var(--mdv-surface-bg)] px-6 py-12 shadow-xs ring-1 ring-secondary ring-inset">
                <EmptyState size="md">
                    <EmptyState.Header pattern="grid" patternSize="md">
                        <EmptyState.FeaturedIcon icon={AlertCircle} color="error" theme="light" />
                    </EmptyState.Header>
                    <EmptyState.Content>
                        <EmptyState.Title>Không thể tải dữ liệu lúc này</EmptyState.Title>
                        <EmptyState.Description>
                            Trạng thái mô phỏng lỗi kết nối máy chủ. Vui lòng thử tải lại để khôi phục giao diện.
                        </EmptyState.Description>
                    </EmptyState.Content>
                    <EmptyState.Footer>
                        <Button color="primary" size="md" onClick={handleReset}>
                            Thử lại
                        </Button>
                    </EmptyState.Footer>
                </EmptyState>
            </div>
        );
    }

    return <>{children}</>;
}
