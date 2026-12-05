import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { AlertTriangle } from "@untitledui/icons";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router";
import { Button } from "@/components/base/buttons/button";
import { DashboardSkeleton, InlineAlert, MdvModal, mdvToast, Specimen } from "@/components/mdv";
import { useCmsStore } from "@/data/store";
import { AppShell } from "@/shell";
import { normalizePublicLocale } from "@/utils/publicUrls";

const DashboardScreen = lazy(() => import("@/screens/dashboard").then((m) => ({ default: m.DashboardScreen })));
const NotificationsScreen = lazy(() => import("@/screens/notifications").then((m) => ({ default: m.NotificationsScreen })));
const PagesScreen = lazy(() => import("@/screens/pages").then((m) => ({ default: m.PagesScreen })));
const ServicesScreen = lazy(() => import("@/screens/services").then((m) => ({ default: m.ServicesScreen })));
const EditorialIndexScreen = lazy(() => import("@/screens/editorial").then((m) => ({ default: m.EditorialIndexScreen })));
const ArticleEditorScreen = lazy(() => import("@/screens/editorial").then((m) => ({ default: m.ArticleEditorScreen })));
const TranslationsScreen = lazy(() => import("@/screens/translations").then((m) => ({ default: m.TranslationsScreen })));
const MediaScreen = lazy(() => import("@/screens/media").then((m) => ({ default: m.MediaScreen })));
const LeadsScreen = lazy(() => import("@/screens/leads").then((m) => ({ default: m.LeadsScreen })));
const DuplicatesScreen = lazy(() => import("@/screens/duplicates").then((m) => ({ default: m.DuplicatesScreen })));
const JobsScreen = lazy(() => import("@/screens/jobs").then((m) => ({ default: m.JobsScreen })));
const AdmissionsScreen = lazy(() => import("@/screens/admissions").then((m) => ({ default: m.AdmissionsScreen })));
const ExportsScreen = lazy(() => import("@/screens/exports").then((m) => ({ default: m.ExportsScreen })));
const ReportsScreen = lazy(() => import("@/screens/reports").then((m) => ({ default: m.ReportsScreen })));
const SeoScreen = lazy(() => import("@/screens/seo").then((m) => ({ default: m.SeoScreen })));
const AiStudioScreen = lazy(() => import("@/screens/ai").then((m) => ({ default: m.AiStudioScreen })));
const IntegrationsScreen = lazy(() => import("@/screens/integrations").then((m) => ({ default: m.IntegrationsScreen })));
const SystemScreen = lazy(() => import("@/screens/system").then((m) => ({ default: m.SystemScreen })));
const LoginScreen = lazy(() => import("@/screens/auth").then((m) => ({ default: m.LoginScreen })));
const MfaVerifyScreen = lazy(() => import("@/screens/auth").then((m) => ({ default: m.MfaVerifyScreen })));

function RequireDemoAuth({ children }: { children: ReactNode }) {
    const { authSession } = useCmsStore();
    if (!authSession.authenticated) {
        return <Navigate to="/login" replace />;
    }
    return <>{children}</>;
}

function ShellLayout() {
    const { authSession, storageWarning, dismissStorageWarning } = useCmsStore();
    if (!authSession.authenticated) {
        return <Navigate to="/login" replace />;
    }
    return (
        <AppShell>
            {storageWarning ? (
                <div className="mb-4">
                    <InlineAlert
                        variant="warning"
                        title="Lưu ý bộ nhớ trình diễn cục bộ"
                        description={storageWarning}
                        actions={
                            <Button color="secondary" size="sm" onClick={dismissStorageWarning}>
                                Đã hiểu
                            </Button>
                        }
                    />
                </div>
            ) : null}
            <Suspense fallback={<DashboardSkeleton />}>
                <Outlet />
            </Suspense>
        </AppShell>
    );
}

function EntryHandoff() {
    const location = useLocation();
    const { bridgeSubmissionMap } = useCmsStore();
    const params = new URLSearchParams(location.search);
    const returnLocale = params.get("returnLocale");

    useEffect(() => {
        if (!returnLocale) return;
        try {
            window.sessionStorage.setItem("mdv.cms.returnLocale", normalizePublicLocale(returnLocale));
        } catch {
            // Ignore storage errors
        }
    }, [returnLocale]);

    const formType = params.get("type");
    const rawId = params.get("id");
    const section = params.get("section");
    const tab = params.get("tab");

    if (formType || rawId) {
        const mappedLeadId = rawId ? bridgeSubmissionMap[rawId] : undefined;
        const qs = new URLSearchParams();
        if (formType && /^F0[1-6]$/.test(formType)) qs.set("form", formType);
        if (rawId) qs.set("highlight", mappedLeadId ?? rawId);
        const query = qs.toString();
        return <Navigate to={`/leads${query ? `?${query}` : ""}`} replace />;
    }

    if (section === "jobs") {
        return <Navigate to={tab === "education" ? "/admissions-internal" : "/jobs"} replace />;
    }
    if (section === "articles" || section === "editorial") {
        return <Navigate to="/articles" replace />;
    }
    if (section === "ai") {
        return <Navigate to="/ai" replace />;
    }
    if (section === "pages") {
        return <Navigate to="/pages" replace />;
    }
    if (section === "services") {
        return <Navigate to="/services" replace />;
    }
    if (section === "leads") {
        return <Navigate to="/leads" replace />;
    }

    return <Navigate to="/dashboard" replace />;
}

function GlobalConflictModal() {
    const { conflictModalOpen, conflictLeadRef, closeConflictModal, reloadAfterConflict } = useCmsStore();

    return (
        <MdvModal
            isOpen={conflictModalOpen}
            onOpenChange={(open) => {
                if (!open) closeConflictModal();
            }}
            size="sm"
            role="alertdialog"
            icon={AlertTriangle}
            iconColor="warning"
            title="Xung đột phiên bản (412)"
            subtitle={conflictLeadRef ? `Hồ sơ ${conflictLeadRef} vừa được cập nhật ở phiên khác` : "Dữ liệu vừa được cập nhật ở phiên khác"}
            footer={
                <>
                    <Button color="secondary" size="md" onClick={closeConflictModal}>
                        Đóng
                    </Button>
                    <Button
                        color="primary"
                        size="md"
                        onClick={() => {
                            reloadAfterConflict();
                            mdvToast.success("Đã tải lại phiên bản mới nhất của hồ sơ");
                        }}
                    >
                        Tải lại bản mới nhất
                    </Button>
                </>
            }
        >
            <p className="text-[14px] leading-[22px] text-tertiary">
                Thao tác lưu của bạn bị từ chối bởi kiểm tra ETag (<code className="font-mono-code text-[12px] text-primary">412 Precondition Failed</code>) nhằm tránh ghi đè cập nhật mới hơn của đồng nghiệp. Hãy tải lại bản mới nhất rồi thao tác lại.
            </p>
        </MdvModal>
    );
}

export function AppRoutes() {
    return (
        <>
            <Routes>
                <Route element={<ShellLayout />}>
                    <Route path="/dashboard" element={<DashboardScreen />} />
                    <Route path="/notifications" element={<NotificationsScreen />} />
                    <Route path="/pages" element={<PagesScreen />} />
                    <Route path="/pages/:pageKey" element={<PagesScreen />} />
                    <Route path="/services" element={<ServicesScreen />} />
                    <Route path="/services/:slug" element={<ServicesScreen />} />
                    <Route path="/articles" element={<EditorialIndexScreen />} />
                    <Route path="/translations" element={<TranslationsScreen />} />
                    <Route path="/translations/:type/:id" element={<TranslationsScreen />} />
                    <Route path="/media" element={<MediaScreen />} />
                    <Route path="/leads" element={<LeadsScreen />} />
                    <Route path="/leads/duplicates" element={<DuplicatesScreen />} />
                    <Route path="/leads/:leadId" element={<LeadsScreen />} />
                    <Route path="/jobs" element={<JobsScreen />} />
                    <Route path="/jobs/:jobId" element={<JobsScreen />} />
                    <Route path="/admissions-internal" element={<AdmissionsScreen />} />
                    <Route path="/exports" element={<ExportsScreen />} />
                    <Route path="/reports" element={<ReportsScreen />} />
                    <Route path="/marketing/seo" element={<SeoScreen />} />
                    <Route path="/ai" element={<AiStudioScreen />} />
                    <Route path="/ai/studio" element={<AiStudioScreen />} />
                    <Route path="/ai/translate" element={<AiStudioScreen />} />
                    <Route path="/integrations" element={<IntegrationsScreen />} />
                    <Route path="/system/audit" element={<SystemScreen />} />
                    <Route path="/system/accounts" element={<SystemScreen />} />
                    <Route path="/system/settings" element={<SystemScreen />} />
                    <Route path="/system/states" element={<SystemScreen />} />
                    <Route path="/settings/security" element={<SystemScreen />} />
                    <Route path="/_specimen" element={<Specimen />} />
                </Route>

                <Route
                    path="/articles/new"
                    element={
                        <RequireDemoAuth>
                            <Suspense fallback={<div className="min-h-dvh bg-[var(--mdv-editor-bg)] p-8"><DashboardSkeleton /></div>}>
                                <ArticleEditorScreen />
                            </Suspense>
                        </RequireDemoAuth>
                    }
                />
                <Route
                    path="/articles/:id"
                    element={
                        <RequireDemoAuth>
                            <Suspense fallback={<div className="min-h-dvh bg-[var(--mdv-editor-bg)] p-8"><DashboardSkeleton /></div>}>
                                <ArticleEditorScreen />
                            </Suspense>
                        </RequireDemoAuth>
                    }
                />

                <Route
                    path="/login"
                    element={
                        <Suspense fallback={<div className="min-h-dvh bg-[var(--mdv-canvas-bg)]" />}>
                            <LoginScreen />
                        </Suspense>
                    }
                />
                <Route
                    path="/login/mfa-verify"
                    element={
                        <Suspense fallback={<div className="min-h-dvh bg-[var(--mdv-canvas-bg)]" />}>
                            <MfaVerifyScreen />
                        </Suspense>
                    }
                />

                <Route path="/" element={<EntryHandoff />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
            <GlobalConflictModal />
        </>
    );
}
