import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
    CURRENT_ADMIN,
    type AdminUser,
    type AdmissionsProgram,
    type ArticleRecord,
    type AuditEvent,
    type ContentTaxonomy,
    type DuplicateGroup,
    type EditorialBlock,
    type ExportRunRecord,
    type JobRecord,
    type JobStatus,
    type LeadRecord,
    type LocaleCode,
    type MediaAsset,
    type NotificationItem,
    type PublicPageItem,
    type ServicePillar,
    type TranslationItem,
} from "./fixture";
import {
    type CloseReason,
    getAllowedTransitions,
    getStatusMeta,
} from "./lifecycles";
import {
    createOffsetSyntheticClock,
    type PrototypeClock,
} from "./clock";
import { computeArticleContentFingerprint } from "./editorialFingerprint";
import {
    hasPiiPermission,
    maskEmailForStorage,
    ROLE_LABELS,
    stripPiiFromAuditDetail,
    type SimulatedRole,
} from "./piiPolicy";
import {
    resolveSyntheticPiiField,
    type PiiResolveResult,
} from "./syntheticPiiVault";
import {
    buildLeadExportPayload,
    type BuildLeadExportResult,
    type ExportDatasetScope,
    type ExportPiiMode,
} from "./exportPipeline";
import {
    createDefaultStructuredContentState,
    sanitizeStructuredContentState,
    STRUCTURED_SECTION_LABELS,
    type StructuredContentState,
    type StructuredSectionKey,
} from "./structuredContent";
import {
    AUTH_SESSION_STORAGE_KEY,
    CMS_DEMO_SCHEMA_VERSION,
    CMS_STATE_STORAGE_KEY,
    DEMO_BRIDGE_STORAGE_KEY,
    ingestBridgeSubmissions,
    loadAuthSession,
    loadPersistedCmsState,
    parsePersistedCmsState,
    persistCmsState,
    readBridgePayload,
    resetAllDemoStorage,
    saveAuthSession,
    scrubBridgeSubmission,
    syncBridgePublications,
    type ActiveSessionRow,
    type CorporateProfileState,
    type DemoAuthSession,
    type PersistedCmsDemoState,
    type SeoConfigState,
    type SessionMediaAsset,
    type SystemSettingsState,
    type WebhookLogRow,
    type ZaloThreadState,
} from "./demoAdapter";
import {
    SYNTHETIC_HISTORICAL_LEDGER,
    type HistoricalAnalyticsLedger,
} from "./selectors";
import {
    type ArticleLifecycleStatus,
    type SaveAndTransitionErrorCode,
    applyArticleTransition,
    executeAtomicSaveAndTransition,
    prepareSavedArticleRecord,
    restoreRevisionWithPreRestore,
    syncApprovedTranslationOnSnapshot,
} from "../screens/editorial/editorialWorkflow";

export type PrototypeUiState = "normal" | "loading" | "empty" | "error";
export type ThemePreference = "light" | "dark" | "system";

function readInitialThemePreference(): ThemePreference {
    try {
        const stored = window.localStorage.getItem("mdv.theme");
        if (stored === "dark" || stored === "light" || stored === "system") {
            return stored;
        }
    } catch {
        // ignore storage read errors
    }
    return "light";
}

function getSystemPrefersDark(): boolean {
    try {
        return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches);
    } catch {
        return false;
    }
}

function resolveDarkMode(pref: ThemePreference, systemDark: boolean): boolean {
    if (pref === "dark") return true;
    if (pref === "system") return systemDark;
    return false;
}

function applyThemeToDom(isDark: boolean): void {
    const root = document.documentElement;
    root.classList.toggle("dark-mode", isDark);
    root.dataset.theme = isDark ? "dark" : "light";
    root.style.colorScheme = isDark ? "dark" : "light";
}

export interface LeadUpdatePayload {
    leadId: string;
    expectedVersion: number;
    nextStatus: string;
    assigneeId: string | null;
    closeReason: CloseReason | null;
    note: string;
}

export type LeadUpdateResult =
    | { ok: true; lead: LeadRecord }
    | { ok: false; code: "CONFLICT_412" | "INVALID_TRANSITION" | "NOTE_REQUIRED" | "CLOSE_REASON_REQUIRED" | "MERGED_LOCKED"; message: string };

interface CmsStoreValue {
    leads: LeadRecord[];
    duplicateGroups: DuplicateGroup[];
    jobs: JobRecord[];
    articles: ArticleRecord[];
    taxonomies: ContentTaxonomy[];
    media: SessionMediaAsset[];
    translations: TranslationItem[];
    notifications: NotificationItem[];
    auditEvents: AuditEvent[];
    exportRuns: ExportRunRecord[];
    publicPages: PublicPageItem[];
    services: ServicePillar[];
    admissions: AdmissionsProgram[];
    admins: AdminUser[];
    currentAdmin: AdminUser;
    clock: PrototypeClock;
    clockOffsetDays: number;
    advanceSyntheticClock: (days: number) => void;
    resetSyntheticClock: () => void;
    historicalLedger: HistoricalAnalyticsLedger | null;
    darkMode: boolean;
    themePreference: ThemePreference;
    setThemePreference: (pref: ThemePreference) => void;
    toggleDarkMode: () => void;
    uiState: PrototypeUiState;
    setUiState: (state: PrototypeUiState) => void;
    authSession: DemoAuthSession;
    loginDemo: (email: string) => void;
    verifyDemoMfa: (code: string) => void;
    logoutDemo: () => void;
    corporateProfile: CorporateProfileState;
    saveCorporateProfile: (next: Omit<CorporateProfileState, "updatedAt">) => void;
    seoConfig: SeoConfigState;
    saveSeoConfig: (next: Omit<SeoConfigState, "updatedAt">) => void;
    systemSettings: SystemSettingsState;
    saveSystemSettings: (next: Omit<SystemSettingsState, "updatedAt">) => void;
    sessions: ActiveSessionRow[];
    revokeSession: (sessionId: string) => void;
    zaloThreads: ZaloThreadState[];
    sendZaloReply: (threadId: string, text: string) => void;
    webhookLogs: WebhookLogRow[];
    addWebhookLog: (entry: Omit<WebhookLogRow, "id" | "at">) => void;
    storageWarning: string | null;
    dismissStorageWarning: () => void;
    resetDemoState: () => void;
    bridgeSubmissionMap: Record<string, string>;
    conflictModalOpen: boolean;
    conflictLeadRef: string | null;
    triggerConflictDemo: (refCode?: string) => void;
    closeConflictModal: () => void;
    reloadAfterConflict: () => void;
    updateLead: (payload: LeadUpdatePayload) => LeadUpdateResult;
    eraseLead: (leadId: string, typedCode: string, reason: string) => boolean;
    mergeDuplicateGroup: (groupId: string, survivorRef: string, resolvedName: string, resolvedStatus: string, resolvedAssigneeId: string | null) => void;
    keepSeparateDuplicateGroup: (groupId: string) => void;
    markNotificationRead: (id: string) => void;
    markAllNotificationsRead: () => void;
    updateJobStatus: (jobId: string, status: JobStatus) => void;
    cloneJob: (jobId: string) => JobRecord | null;
    addJob: (job: Omit<JobRecord, "id" | "applicants" | "daysUntilExpiry">) => JobRecord;
    saveJob: (job: JobRecord) => void;
    addAdmissionProgram: (program: Omit<AdmissionsProgram, "id" | "leadCount">) => AdmissionsProgram;
    updateAdmissionProgram: (program: AdmissionsProgram) => void;
    createArticleFromAi: (input: { title: string; sapo: string; bodyParagraphs: string[]; categoryId: "LABOR_NEWS" | "CORPORATE_ACTIVITIES" }) => ArticleRecord;
    saveArticle: (
        article: ArticleRecord,
        revisionSummary?: string,
    ) => { article: ArticleRecord; demotedFromStatus?: ArticleLifecycleStatus };
    saveAndTransitionArticle: (
        article: ArticleRecord,
        targetStatus: ArticleLifecycleStatus,
        opts?: { scheduledAt?: string | null; summary?: string },
    ) => {
        ok: boolean;
        error?: string;
        code?: SaveAndTransitionErrorCode;
        article?: ArticleRecord;
        approvalDemotedByEdit?: boolean;
    };
    transitionArticleStatus: (
        articleId: string,
        targetStatus: ArticleLifecycleStatus,
        opts?: { scheduledAt?: string | null; summary?: string },
    ) => { ok: boolean; error?: string };
    restoreArticleRevision: (articleId: string, revisionId: string) => void;
    addMediaAsset: (asset: Omit<SessionMediaAsset, "id" | "uploadedAt" | "usedIn">) => SessionMediaAsset;
    updateMediaAsset: (id: string, patch: Partial<Pick<MediaAsset, "defaultAlt" | "defaultCaption" | "originType" | "usageStatus">>) => void;
    deleteMediaAsset: (id: string) => void;
    updateTranslationLocale: (
        itemId: string,
        locale: Exclude<LocaleCode, "vi">,
        patch: Partial<TranslationItem["locales"]["en"]>,
    ) => void;
    upsertArticleTranslation: (
        article: ArticleRecord,
        locale: Exclude<LocaleCode, "vi">,
        patch: Partial<TranslationItem["locales"]["en"]>,
    ) => void;
    updatePublicPageSection: (pageKey: string, sectionKey: string, patch: Partial<PublicPageItem["sections"][number]>) => void;
    publishPublicPage: (pageKey: string) => void;
    structuredContent: StructuredContentState;
    saveStructuredDraft: <K extends StructuredSectionKey>(
        sectionKey: K,
        nextDraft: StructuredContentState[K]["draft"],
        summary?: string,
    ) => void;
    publishStructuredSection: <K extends StructuredSectionKey>(
        sectionKey: K,
        summary?: string,
        overrideDraft?: StructuredContentState[K]["draft"],
    ) => void;
    restoreStructuredRevision: <K extends StructuredSectionKey>(sectionKey: K, revisionId: string) => void;
    resetStructuredSection: <K extends StructuredSectionKey>(sectionKey: K) => void;
    saveServicePillar: (service: ServicePillar) => void;
    addTaxonomy: (tax: Omit<ContentTaxonomy, "id">) => void;
    addExportRun: (run: Omit<ExportRunRecord, "id" | "at">) => void;
    simulatedRole: SimulatedRole;
    setSimulatedRole: (role: SimulatedRole) => void;
    revealLeadPii: (lead: LeadRecord, field: "phone" | "email") => PiiResolveResult;
    copyLeadPii: (lead: LeadRecord, field: "phone" | "email") => PiiResolveResult;
    executeAuthorizedExport: (opts: {
        scope: ExportDatasetScope;
        mode: ExportPiiMode;
        format: "CSV" | "XLSX";
        datasetLabel: string;
        heldCount: number;
    }) => BuildLeadExportResult;
    recordPiiSync: (opts: {
        datasetLabel: string;
        rowCount: number;
        heldCount: number;
        mode: ExportPiiMode;
    }) => { ok: boolean; message: string };
    inviteAdmin: (name: string, email: string) => void;
    toggleAdminMfaReset: (adminId: string) => void;
    addAuditEvent: (action: string, objectCode: string, detail: string) => void;
}

const CmsStoreContext = createContext<CmsStoreValue | null>(null);

const ARTICLE_CODE_MAP: Record<string, string> = {
    "art-01": "ART-2026-01",
    "art-02": "ART-2026-02",
    "art-03": "ART-2026-03",
    "art-04": "ART-2026-04",
};

function matchesArticleTranslation(t: TranslationItem, article: Pick<ArticleRecord, "id" | "title">, previousTitle?: string): boolean {
    if (t.entityType !== "ARTICLE") return false;
    const mappedCode = ARTICLE_CODE_MAP[article.id];
    if (mappedCode && t.entityCode === mappedCode) return true;
    if (t.entityCode.toLowerCase() === article.id.toLowerCase()) return true;
    if (t.titleVi === article.title) return true;
    if (previousTitle && t.titleVi === previousTitle) return true;
    return false;
}

function syncTranslationsFromArticleList(
    prevTranslations: TranslationItem[],
    nextArticle: ArticleRecord,
    previousTitle?: string,
): TranslationItem[] {
    let changed = false;
    const nextList = prevTranslations.map((item) => {
        if (!matchesArticleTranslation(item, nextArticle, previousTitle)) return item;
        changed = true;
        const nextLocales = { ...item.locales };
        for (const loc of ["en", "zh-Hans", "ko", "ja"] as const) {
            if (nextArticle.locales[loc] === "STALE" && (item.locales[loc].status === "PUBLISHED" || item.locales[loc].status === "APPROVED")) {
                nextLocales[loc] = { ...item.locales[loc], status: "STALE", sourceVersion: undefined };
            }
        }
        return {
            ...item,
            titleVi: nextArticle.title || item.titleVi,
            sourceUpdatedAt: nextArticle.updatedAt,
            locales: nextLocales,
        };
    });
    return changed ? nextList : prevTranslations;
}

export function CmsStoreProvider({
    children,
    clock: clockProp,
    initialHistoricalLedger = SYNTHETIC_HISTORICAL_LEDGER,
}: {
    children: ReactNode;
    clock?: PrototypeClock;
    initialHistoricalLedger?: HistoricalAnalyticsLedger | null;
}) {
    const initialBoot = useMemo(() => {
        const loaded = loadPersistedCmsState();
        const bootClock = clockProp ?? createOffsetSyntheticClock(loaded.state.clockOffsetDays || 0);
        const ingested = ingestBridgeSubmissions(loaded.state, bootClock);
        return {
            state: ingested.state,
            addedOnBoot: ingested.addedLeadIds.length > 0,
            warning: loaded.warning,
            authSession: loadAuthSession(),
        };
    }, [clockProp]);

    const [resetEpoch, setResetEpoch] = useState<number>(initialBoot.state.resetEpoch);
    const [resetNonce, setResetNonce] = useState<number>(initialBoot.state.resetNonce);
    const [clockOffsetDays, setClockOffsetDays] = useState<number>(initialBoot.state.clockOffsetDays);
    const [simulatedRole, setSimulatedRoleState] = useState<SimulatedRole>(initialBoot.state.simulatedRole ?? "SUPER_ADMIN");
    const lastCommittedMetaRef = useRef<{ resetEpoch: number; stateRevision: number }>({
        resetEpoch: initialBoot.state.resetEpoch,
        stateRevision: initialBoot.state.stateRevision,
    });
    const remoteHydratingRef = useRef<boolean>(false);
    const bootPersistPendingRef = useRef<boolean>(
        initialBoot.addedOnBoot ||
            (typeof window !== "undefined" &&
                (() => {
                    try {
                        return window.localStorage.getItem(CMS_STATE_STORAGE_KEY) === null;
                    } catch {
                        return false;
                    }
                })()),
    );
    const didMountPersistRef = useRef<boolean>(false);
    const clock = useMemo(
        () => clockProp ?? createOffsetSyntheticClock(clockOffsetDays),
        [clockProp, clockOffsetDays],
    );

    const [leads, setLeads] = useState<LeadRecord[]>(initialBoot.state.leads);
    const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>(initialBoot.state.duplicateGroups);
    const [jobs, setJobs] = useState<JobRecord[]>(initialBoot.state.jobs);
    const [articles, setArticles] = useState<ArticleRecord[]>(initialBoot.state.articles);
    const articlesRef = useRef<ArticleRecord[]>(articles);
    articlesRef.current = articles;
    const [taxonomies, setTaxonomies] = useState<ContentTaxonomy[]>(initialBoot.state.taxonomies);
    const [media, setMedia] = useState<SessionMediaAsset[]>(initialBoot.state.media);
    const mediaRef = useRef<SessionMediaAsset[]>(media);
    mediaRef.current = media;
    const [translations, setTranslations] = useState<TranslationItem[]>(initialBoot.state.translations);
    const translationsRef = useRef<TranslationItem[]>(translations);
    translationsRef.current = translations;
    const [notifications, setNotifications] = useState<NotificationItem[]>(initialBoot.state.notifications);
    const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(initialBoot.state.auditEvents);
    const [exportRuns, setExportRuns] = useState<ExportRunRecord[]>(initialBoot.state.exportRuns);
    const [publicPages, setPublicPages] = useState<PublicPageItem[]>(initialBoot.state.publicPages);
    const [structuredContent, setStructuredContent] = useState<StructuredContentState>(
        initialBoot.state.structuredContent,
    );
    const structuredContentRef = useRef<StructuredContentState>(structuredContent);
    structuredContentRef.current = structuredContent;
    const [services, setServices] = useState<ServicePillar[]>(initialBoot.state.services);
    const [admissions, setAdmissions] = useState<AdmissionsProgram[]>(initialBoot.state.admissions);
    const [admins, setAdmins] = useState<AdminUser[]>(initialBoot.state.admins);
    const [corporateProfile, setCorporateProfile] = useState<CorporateProfileState>(initialBoot.state.corporateProfile);
    const corporateProfileRef = useRef<CorporateProfileState>(corporateProfile);
    corporateProfileRef.current = corporateProfile;
    const [seoConfig, setSeoConfig] = useState<SeoConfigState>(initialBoot.state.seoConfig);
    const [systemSettings, setSystemSettings] = useState<SystemSettingsState>(initialBoot.state.systemSettings);
    const [sessions, setSessions] = useState<ActiveSessionRow[]>(initialBoot.state.sessions);
    const [zaloThreads, setZaloThreads] = useState<ZaloThreadState[]>(initialBoot.state.zaloThreads);
    const [webhookLogs, setWebhookLogs] = useState<WebhookLogRow[]>(initialBoot.state.webhookLogs);
    const [ingestedSubmissionIds, setIngestedSubmissionIds] = useState<string[]>(initialBoot.state.ingestedSubmissionIds);
    const [erasedSubmissionIds, setErasedSubmissionIds] = useState<string[]>(initialBoot.state.erasedSubmissionIds);
    const [erasedReferenceCodes, setErasedReferenceCodes] = useState<string[]>(initialBoot.state.erasedReferenceCodes);
    const [bridgePhoneFingerprints, setBridgePhoneFingerprints] = useState<Record<string, string>>(
        initialBoot.state.bridgePhoneFingerprints,
    );
    const [bridgeSubmissionMap, setBridgeSubmissionMap] = useState<Record<string, string>>(
        initialBoot.state.bridgeSubmissionMap,
    );
    const [authSession, setAuthSession] = useState<DemoAuthSession>(initialBoot.authSession);
    const [storageWarning, setStorageWarning] = useState<string | null>(initialBoot.warning);

    const [themePreference, setThemePreferenceState] = useState<ThemePreference>(() => readInitialThemePreference());
    const [systemDark, setSystemDark] = useState<boolean>(() => getSystemPrefersDark());
    const darkMode = resolveDarkMode(themePreference, systemDark);
    const [uiState, setUiState] = useState<PrototypeUiState>("normal");
    const [conflictModalOpen, setConflictModalOpen] = useState(false);
    const [conflictLeadRef, setConflictLeadRef] = useState<string | null>(null);

    const currentSnapshot: PersistedCmsDemoState = useMemo(
        () => ({
            version: CMS_DEMO_SCHEMA_VERSION,
            resetEpoch,
            stateRevision: lastCommittedMetaRef.current.stateRevision,
            resetNonce,
            clockOffsetDays,
            simulatedRole,
            leads,
            duplicateGroups,
            jobs,
            articles,
            taxonomies,
            media,
            translations,
            notifications,
            auditEvents,
            exportRuns,
            publicPages,
            structuredContent,
            services,
            admissions,
            admins,
            corporateProfile,
            seoConfig,
            systemSettings,
            sessions,
            zaloThreads,
            webhookLogs,
            ingestedSubmissionIds,
            erasedSubmissionIds,
            erasedReferenceCodes,
            bridgePhoneFingerprints,
            bridgeSubmissionMap,
        }),
        [
            resetEpoch,
            resetNonce,
            clockOffsetDays,
            simulatedRole,
            leads,
            duplicateGroups,
            jobs,
            articles,
            taxonomies,
            media,
            translations,
            notifications,
            auditEvents,
            exportRuns,
            publicPages,
            structuredContent,
            services,
            admissions,
            admins,
            corporateProfile,
            seoConfig,
            systemSettings,
            sessions,
            zaloThreads,
            webhookLogs,
            ingestedSubmissionIds,
            erasedSubmissionIds,
            erasedReferenceCodes,
            bridgePhoneFingerprints,
            bridgeSubmissionMap,
        ],
    );
    const currentSnapshotRef = useRef<PersistedCmsDemoState>(currentSnapshot);
    currentSnapshotRef.current = currentSnapshot;

    const applyHydratedState = useCallback((next: PersistedCmsDemoState) => {
        lastCommittedMetaRef.current = {
            resetEpoch: next.resetEpoch,
            stateRevision: next.stateRevision,
        };
        setResetEpoch(next.resetEpoch);
        setResetNonce(next.resetNonce);
        setClockOffsetDays(next.clockOffsetDays);
        setSimulatedRoleState(next.simulatedRole ?? "SUPER_ADMIN");
        setLeads(next.leads);
        setDuplicateGroups(next.duplicateGroups);
        setJobs(next.jobs);
        articlesRef.current = next.articles;
        setArticles(next.articles);
        setTaxonomies(next.taxonomies);
        mediaRef.current = next.media;
        setMedia(next.media);
        translationsRef.current = next.translations;
        setTranslations(next.translations);
        setNotifications(next.notifications);
        setAuditEvents(next.auditEvents);
        setExportRuns(next.exportRuns);
        setPublicPages(next.publicPages);
        setStructuredContent(next.structuredContent);
        setServices(next.services);
        setAdmissions(next.admissions);
        setAdmins(next.admins);
        setCorporateProfile(next.corporateProfile);
        setSeoConfig(next.seoConfig);
        setSystemSettings(next.systemSettings);
        setSessions(next.sessions);
        setZaloThreads(next.zaloThreads);
        setWebhookLogs(next.webhookLogs);
        setIngestedSubmissionIds(next.ingestedSubmissionIds);
        setErasedSubmissionIds(next.erasedSubmissionIds);
        setErasedReferenceCodes(next.erasedReferenceCodes);
        setBridgePhoneFingerprints(next.bridgePhoneFingerprints);
        setBridgeSubmissionMap(next.bridgeSubmissionMap);
    }, []);

    useEffect(() => {
        if (typeof window === "undefined" || !window.matchMedia) return undefined;
        const mql = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
        mql.addEventListener("change", onChange);
        return () => mql.removeEventListener("change", onChange);
    }, []);

    useEffect(() => {
        if (remoteHydratingRef.current) {
            remoteHydratingRef.current = false;
            lastCommittedMetaRef.current = {
                resetEpoch: currentSnapshot.resetEpoch,
                stateRevision: currentSnapshot.stateRevision,
            };
            syncBridgePublications(currentSnapshot);
            return;
        }
        const isFirstMount = !didMountPersistRef.current;
        didMountPersistRef.current = true;
        if (isFirstMount && !bootPersistPendingRef.current) {
            syncBridgePublications(currentSnapshot);
            return;
        }
        bootPersistPendingRef.current = false;

        const baseEpoch = lastCommittedMetaRef.current.resetEpoch;
        const baseRev = lastCommittedMetaRef.current.stateRevision;
        const nextRev = isFirstMount && !initialBoot.addedOnBoot ? baseRev : baseRev + 1;
        const candidateSnapshot: PersistedCmsDemoState = {
            ...currentSnapshot,
            stateRevision: nextRev,
        };
        const saved = persistCmsState(candidateSnapshot, {
            expectedResetEpoch: baseEpoch,
            expectedRevision: baseRev,
        });
        if (saved.ok) {
            lastCommittedMetaRef.current = {
                resetEpoch: saved.resetEpoch ?? candidateSnapshot.resetEpoch,
                stateRevision: saved.stateRevision ?? nextRev,
            };
            currentSnapshotRef.current = {
                ...candidateSnapshot,
                stateRevision: lastCommittedMetaRef.current.stateRevision,
            };
            syncBridgePublications(currentSnapshotRef.current);
        } else if (saved.staleWriteBlocked) {
            setStorageWarning(saved.error ?? "Phát hiện thay đổi mới hơn từ tab khác; đồng bộ lại trạng thái mới nhất.");
            const latest = loadPersistedCmsState();
            if (!latest.recoveredFromError) {
                remoteHydratingRef.current = true;
                applyHydratedState(latest.state);
            }
        } else if (saved.error) {
            setStorageWarning(saved.error);
            syncBridgePublications(candidateSnapshot);
        }
    }, [applyHydratedState, currentSnapshot, initialBoot.addedOnBoot]);

    useEffect(() => {
        const onStorage = (e: StorageEvent) => {
            if (e.key === "mdv.theme") {
                const next = e.newValue;
                if (next === "dark" || next === "light" || next === "system") {
                    setThemePreferenceState(next);
                } else if (next === null) {
                    setThemePreferenceState("light");
                }
            } else if (e.key === CMS_STATE_STORAGE_KEY) {
                if (e.newValue === null) {
                    remoteHydratingRef.current = true;
                    applyHydratedState(loadPersistedCmsState().state);
                    setStorageWarning(null);
                    return;
                }
                try {
                    const parsed = parsePersistedCmsState(e.newValue);
                    if (parsed.recoveredFromError) return;
                    const cur = lastCommittedMetaRef.current;
                    const isNewer =
                        parsed.state.resetEpoch > cur.resetEpoch ||
                        (parsed.state.resetEpoch === cur.resetEpoch && parsed.state.stateRevision > cur.stateRevision);
                    if (isNewer) {
                        remoteHydratingRef.current = true;
                        applyHydratedState(parsed.state);
                        setStorageWarning(null);
                    }
                } catch {
                    // ignore malformed cross-tab payload
                }
            } else if (e.key === DEMO_BRIDGE_STORAGE_KEY) {
                const bridge = readBridgePayload();
                if (bridge.resetNonce > lastCommittedMetaRef.current.resetEpoch) {
                    remoteHydratingRef.current = true;
                    applyHydratedState(loadPersistedCmsState().state);
                    setStorageWarning(null);
                    return;
                }
                const { state: merged, addedLeadIds } = ingestBridgeSubmissions(currentSnapshotRef.current, clock);
                if (addedLeadIds.length > 0) {
                    applyHydratedState(merged);
                }
            } else if (e.key === AUTH_SESSION_STORAGE_KEY) {
                setAuthSession(loadAuthSession());
            }
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, [applyHydratedState, clock]);

    useLayoutEffect(() => {
        applyThemeToDom(darkMode);
        try {
            window.localStorage.setItem("mdv.theme", themePreference);
        } catch {
            // ignore storage errors gracefully
        }
    }, [darkMode, themePreference]);

    const setThemePreference = useCallback((pref: ThemePreference) => {
        setThemePreferenceState(pref);
    }, []);

    const toggleDarkMode = useCallback(() => {
        setThemePreferenceState((prev) => {
            const currentlyDark = resolveDarkMode(prev, getSystemPrefersDark());
            return currentlyDark ? "light" : "dark";
        });
    }, []);

    const nowDisplay = useCallback(() => clock.displayTimestamp(), [clock]);

    const addAuditEvent = useCallback((action: string, objectCode: string, detail: string) => {
        const actor = admins.find((a) => a.id === authSession.adminId) ?? CURRENT_ADMIN;
        const safeObjectCode = objectCode.includes("@")
            ? (maskEmailForStorage(objectCode) ?? "[EMAIL-REDACTED]")
            : stripPiiFromAuditDetail(objectCode);
        const safeDetail = stripPiiFromAuditDetail(detail);
        setAuditEvents((prev) => [
            {
                id: `aud-${Date.now()}-${prev.length + 1}`,
                at: nowDisplay(),
                actorName: actor.name,
                action,
                objectCode: safeObjectCode,
                ipMasked: "113.190.•••.40",
                detail: safeDetail,
            },
            ...prev,
        ]);
    }, [admins, authSession.adminId, nowDisplay]);

    const setSimulatedRole = useCallback(
        (role: SimulatedRole) => {
            setSimulatedRoleState(role);
            addAuditEvent("PII_ROLE_SWITCHED", role, `Chuyển vai trò mô phỏng PII sang ${ROLE_LABELS[role]}`);
        },
        [addAuditEvent],
    );

    const revealLeadPii = useCallback(
        (lead: LeadRecord, field: "phone" | "email"): PiiResolveResult => {
            const res = resolveSyntheticPiiField(lead, field, simulatedRole, "PII_VIEW");
            if (res.ok) {
                addAuditEvent(
                    field === "phone" ? "PII_REVEAL_PHONE" : "PII_REVEAL_EMAIL",
                    lead.referenceCode,
                    `Xem dữ liệu tổng hợp (${field}) theo vai trò ${simulatedRole}`,
                );
            } else if (res.reason === "PERMISSION_DENIED") {
                addAuditEvent(
                    "PII_ACCESS_DENIED",
                    lead.referenceCode,
                    `Từ chối xem PII (${field}) dưới vai trò ${simulatedRole}`,
                );
            }
            return res;
        },
        [simulatedRole, addAuditEvent],
    );

    const copyLeadPii = useCallback(
        (lead: LeadRecord, field: "phone" | "email"): PiiResolveResult => {
            const res = resolveSyntheticPiiField(lead, field, simulatedRole, "PII_COPY");
            if (res.ok) {
                addAuditEvent(
                    "PII_COPY",
                    lead.referenceCode,
                    `Sao chép dữ liệu tổng hợp (${field}) theo vai trò ${simulatedRole}`,
                );
            } else if (res.reason === "PERMISSION_DENIED") {
                addAuditEvent(
                    "PII_ACCESS_DENIED",
                    lead.referenceCode,
                    `Từ chối sao chép PII (${field}) dưới vai trò ${simulatedRole}`,
                );
            }
            return res;
        },
        [simulatedRole, addAuditEvent],
    );

    const triggerConflictDemo = useCallback((refCode = "MDV-F03-9X2P1L") => {
        setConflictLeadRef(refCode);
        setConflictModalOpen(true);
    }, []);

    const closeConflictModal = useCallback(() => {
        setConflictModalOpen(false);
    }, []);

    const reloadAfterConflict = useCallback(() => {
        if (conflictLeadRef) {
            setLeads((prev) =>
                prev.map((l) => (l.referenceCode === conflictLeadRef ? { ...l, version: l.version + 1 } : l)),
            );
        }
        setConflictModalOpen(false);
    }, [conflictLeadRef]);

    const updateLead = useCallback(
        (payload: LeadUpdatePayload): LeadUpdateResult => {
            const current = leads.find((l) => l.id === payload.leadId);
            if (!current) {
                return { ok: false, code: "INVALID_TRANSITION", message: "Không tìm thấy hồ sơ." };
            }
            if (current.status === "MERGED") {
                return { ok: false, code: "MERGED_LOCKED", message: "Hồ sơ đã gộp không thể chỉnh sửa trực tiếp (422 LEAD_IS_MERGED)." };
            }
            if (payload.expectedVersion !== current.version) {
                setConflictLeadRef(current.referenceCode);
                setConflictModalOpen(true);
                return { ok: false, code: "CONFLICT_412", message: "Hồ sơ đã được cập nhật bởi người khác (412 Precondition Failed)." };
            }

            const isStatusChanged = payload.nextStatus !== current.status;
            if (isStatusChanged) {
                const allowed = getAllowedTransitions(current.formCode, current.status);
                const rule = allowed.find((r) => r.to === payload.nextStatus);
                if (!rule) {
                    return { ok: false, code: "INVALID_TRANSITION", message: "Chuyển trạng thái không hợp lệ theo quy trình biểu mẫu." };
                }
                if (rule.requiresNote && !payload.note.trim()) {
                    return { ok: false, code: "NOTE_REQUIRED", message: "Vui lòng nhập ghi chú xử lý cho trạng thái này." };
                }
                if (rule.requiresCloseReason && !payload.closeReason) {
                    return { ok: false, code: "CLOSE_REASON_REQUIRED", message: "Vui lòng chọn lý do đóng hồ sơ." };
                }
            }

            const nextMeta = getStatusMeta(current.formCode, payload.nextStatus);
            const isReopen = getStatusMeta(current.formCode, current.status).isTerminal && nextMeta.isOpen;
            const nextCloseReason = isReopen ? null : payload.closeReason;

            const newHistory = [...current.history];
            if (isStatusChanged) {
                newHistory.unshift({
                    id: `h-${Date.now()}-st`,
                    kind: "STATUS_CHANGED",
                    time: nowDisplay(),
                    actor: CURRENT_ADMIN.name,
                    summary: `${CURRENT_ADMIN.name} chuyển sang ${nextMeta.label}`,
                });
            }
            if (payload.assigneeId !== current.assigneeId) {
                const ownerName = admins.find((a) => a.id === payload.assigneeId)?.name ?? "Chưa phân công";
                newHistory.unshift({
                    id: `h-${Date.now()}-as`,
                    kind: "ASSIGNED",
                    time: nowDisplay(),
                    actor: CURRENT_ADMIN.name,
                    summary: `${CURRENT_ADMIN.name} phân công phụ trách: ${ownerName}`,
                });
            }

            const updatedLead: LeadRecord = {
                ...current,
                status: payload.nextStatus,
                assigneeId: payload.assigneeId,
                closeReason: nextCloseReason,
                note: payload.note.trim() || current.note,
                version: current.version + 1,
                history: newHistory,
            };

            setLeads((prev) => prev.map((l) => (l.id === current.id ? updatedLead : l)));
            addAuditEvent("LEAD_UPDATED", current.referenceCode, `Cập nhật ${current.formCode}: ${current.status} -> ${payload.nextStatus}`);
            return { ok: true, lead: updatedLead };
        },
        [leads, admins, addAuditEvent, nowDisplay],
    );

    const eraseLead = useCallback(
        (leadId: string, typedCode: string, reason: string): boolean => {
            const current = leads.find((l) => l.id === leadId);
            if (!current || current.erasedAt) return false;
            if (!hasPiiPermission(simulatedRole, "PII_ERASE")) {
                addAuditEvent(
                    "PII_ACCESS_DENIED",
                    current.referenceCode,
                    `Từ chối xóa/ẩn danh hóa dữ liệu (PII_ERASE) dưới vai trò ${simulatedRole}`,
                );
                return false;
            }
            if (typedCode.trim() !== current.referenceCode) return false;

            const dupGroupId = current.duplicateGroupId;
            const remainingActiveSiblings = dupGroupId
                ? leads.filter(
                      (l) =>
                          l.id !== leadId &&
                          !l.erasedAt &&
                          l.status !== "MERGED" &&
                          l.duplicateGroupId === dupGroupId,
                  )
                : [];
            // FINAL-03: In 3+ duplicate groups, keep remaining 2+ siblings on DUPLICATE_REVIEW hold.
            const shouldReleaseRemainingSiblings = remainingActiveSiblings.length <= 1;

            setLeads((prev) =>
                prev.map((l) => {
                    if (l.id === leadId) {
                        return {
                            ...l,
                            contactName: "[ĐÃ XÓA]",
                            initials: "XX",
                            phoneE164: "ERASED",
                            email: null,
                            note: "",
                            attachments: [],
                            relatedLeadRefs: [],
                            erasedAt: nowDisplay(),
                            exportHold: "NONE",
                            version: l.version + 1,
                            history: [
                                {
                                    id: `h-${Date.now()}-er`,
                                    kind: "ERASED",
                                    time: nowDisplay(),
                                    actor: CURRENT_ADMIN.name,
                                    summary: `Ẩn danh hóa dữ liệu cá nhân theo yêu cầu (${reason || "Nghị định 13/2023"})`,
                                },
                                ...l.history,
                            ],
                        };
                    }
                    if (dupGroupId && l.duplicateGroupId === dupGroupId && !l.erasedAt && l.status !== "MERGED") {
                        const filteredRelated = l.relatedLeadRefs.filter((ref) => ref !== current.referenceCode);
                        return {
                            ...l,
                            relatedLeadRefs: filteredRelated,
                            exportHold:
                                shouldReleaseRemainingSiblings && l.exportHold === "DUPLICATE_REVIEW"
                                    ? "NONE"
                                    : l.exportHold,
                        };
                    }
                    return l;
                }),
            );

            if (dupGroupId) {
                setDuplicateGroups((prev) =>
                    prev.map((g) => {
                        if (g.id !== dupGroupId) return g;
                        const remainingRefs = g.leadRefs.filter((ref) => ref !== current.referenceCode);
                        if (shouldReleaseRemainingSiblings) {
                            return {
                                ...g,
                                leadRefs: remainingRefs,
                                reviewStatus: "RESOLVED",
                                resolution: g.resolution ?? "KEPT_SEPARATE",
                            };
                        }
                        return {
                            ...g,
                            leadRefs: remainingRefs,
                            reviewStatus: "PENDING_REVIEW",
                        };
                    }),
                );
            }

            const matchedBridgeEntry = Object.entries(bridgeSubmissionMap).find(([, lid]) => lid === leadId);
            const matchedSubId = matchedBridgeEntry?.[0];
            const scrubbedIds = scrubBridgeSubmission({
                submissionId: matchedSubId,
                referenceCode: current.referenceCode,
            });
            const allErasedSubIds = [...new Set([...(matchedSubId ? [matchedSubId] : []), ...scrubbedIds])];
            setErasedReferenceCodes((prev) =>
                prev.includes(current.referenceCode) ? prev : [...prev, current.referenceCode],
            );
            if (allErasedSubIds.length > 0) {
                setErasedSubmissionIds((prev) => [...new Set([...prev, ...allErasedSubIds])]);
            }
            setBridgePhoneFingerprints((prev) => {
                if (!(leadId in prev)) return prev;
                const copy = { ...prev };
                delete copy[leadId];
                return copy;
            });

            addAuditEvent(
                "LEAD_ERASED",
                current.referenceCode,
                "Ẩn danh hóa dữ liệu cá nhân; giữ dấu vết kiểm toán không chứa PII",
            );
            addAuditEvent(
                "PII_ERASE",
                current.referenceCode,
                `Thực hiện ẩn danh hóa PII theo vai trò ${simulatedRole}`,
            );
            return true;
        },
        [leads, bridgeSubmissionMap, simulatedRole, addAuditEvent, nowDisplay],
    );

    const mergeDuplicateGroup = useCallback(
        (groupId: string, survivorRef: string, resolvedName: string, resolvedStatus: string, resolvedAssigneeId: string | null) => {
            const group = duplicateGroups.find((g) => g.id === groupId);
            if (!group) return;
            const sourceRefs = group.leadRefs.filter((r) => r !== survivorRef);
            const sourceLeads = leads.filter((l) => sourceRefs.includes(l.referenceCode));

            setLeads((prev) =>
                prev.map((lead) => {
                    if (lead.referenceCode === survivorRef) {
                        const consolidatedNotes = sourceLeads
                            .map((s) => `[Gộp từ ${s.referenceCode} - ${s.receivedDisplay}] ${s.note}`)
                            .join("\n");
                        return {
                            ...lead,
                            contactName: resolvedName,
                            status: resolvedStatus,
                            assigneeId: resolvedAssigneeId,
                            exportHold: "NONE",
                            note: consolidatedNotes ? `${lead.note}\n${consolidatedNotes}` : lead.note,
                            version: lead.version + 1,
                            history: [
                                {
                                    id: `h-${Date.now()}-mg`,
                                    kind: "MERGED",
                                    time: nowDisplay(),
                                    actor: CURRENT_ADMIN.name,
                                    summary: `Gộp thủ công từ ${sourceRefs.join(", ")}; mở khóa xuất dữ liệu`,
                                },
                                ...lead.history,
                            ],
                        };
                    }
                    if (sourceRefs.includes(lead.referenceCode)) {
                        return {
                            ...lead,
                            status: "MERGED",
                            mergedIntoRef: survivorRef,
                            exportHold: "MERGED_SKIP",
                            version: lead.version + 1,
                            history: [
                                {
                                    id: `h-${Date.now()}-mgs`,
                                    kind: "MERGED",
                                    time: nowDisplay(),
                                    actor: CURRENT_ADMIN.name,
                                    summary: `Đã gộp vào hồ sơ ${survivorRef} (trạng thái khóa chỉ đọc)`,
                                },
                                ...lead.history,
                            ],
                        };
                    }
                    return lead;
                }),
            );

            setDuplicateGroups((prev) =>
                prev.map((g) =>
                    g.id === groupId ? { ...g, reviewStatus: "RESOLVED", survivorRef, resolution: "MERGED" } : g,
                ),
            );
            addAuditEvent("LEAD_MERGED", survivorRef, `Gộp thủ công ${sourceRefs.join(", ")} -> ${survivorRef}`);
        },
        [duplicateGroups, leads, addAuditEvent, nowDisplay],
    );

    const keepSeparateDuplicateGroup = useCallback(
        (groupId: string) => {
            const group = duplicateGroups.find((g) => g.id === groupId);
            if (!group) return;
            setLeads((prev) =>
                prev.map((lead) =>
                    group.leadRefs.includes(lead.referenceCode)
                        ? {
                              ...lead,
                              exportHold: "NONE",
                              version: lead.version + 1,
                              history: [
                                  {
                                      id: `h-${Date.now()}-ks`,
                                      kind: "NOTE_ADDED",
                                      time: nowDisplay(),
                                      actor: CURRENT_ADMIN.name,
                                      summary: "Xác nhận giữ tách biệt — bỏ giữ xuất dữ liệu",
                                  },
                                  ...lead.history,
                              ],
                          }
                        : lead,
                ),
            );
            setDuplicateGroups((prev) =>
                prev.map((g) => (g.id === groupId ? { ...g, reviewStatus: "RESOLVED", resolution: "KEPT_SEPARATE" } : g)),
            );
            addAuditEvent("DUPLICATE_KEPT_SEPARATE", group.leadRefs[0], `Xác nhận không trùng nhóm ${group.jobCode}`);
        },
        [duplicateGroups, addAuditEvent, nowDisplay],
    );

    const markNotificationRead = useCallback((id: string) => {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
    }, []);

    const markAllNotificationsRead = useCallback(() => {
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    }, []);

    const updateJobStatus = useCallback(
        (jobId: string, status: JobStatus) => {
            setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status } : j)));
            const job = jobs.find((j) => j.id === jobId);
            if (job) addAuditEvent("JOB_STATUS_UPDATED", job.code, `Đổi trạng thái tin tuyển dụng -> ${status}`);
        },
        [jobs, addAuditEvent],
    );

    const cloneJob = useCallback(
        (jobId: string): JobRecord | null => {
            const source = jobs.find((j) => j.id === jobId);
            if (!source) return null;
            const nextCode = `JOB-2026-${String(jobs.length + 1).padStart(2, "0")}`;
            const cloned: JobRecord = {
                ...source,
                id: `job-${Date.now()}`,
                code: nextCode,
                title: `${source.title} (Bản sao)`,
                status: "DRAFT",
                applicants: 0,
            };
            setJobs((prev) => [cloned, ...prev]);
            addAuditEvent("JOB_CLONED", nextCode, `Nhân bản từ ${source.code}`);
            return cloned;
        },
        [jobs, addAuditEvent],
    );

    const saveJob = useCallback(
        (updated: JobRecord) => {
            setJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
            addAuditEvent("JOB_UPDATED", updated.code, "Cập nhật nội dung và lịch hiển thị tin tuyển dụng");
        },
        [addAuditEvent],
    );

    const addJob = useCallback(
        (input: Omit<JobRecord, "id" | "applicants" | "daysUntilExpiry">): JobRecord => {
            const newJob: JobRecord = {
                ...input,
                id: `job-${Date.now()}`,
                daysUntilExpiry: 14,
                applicants: 0,
            };
            setJobs((prev) => [newJob, ...prev]);
            addAuditEvent("JOB_CREATED", newJob.code, `Tạo tin tuyển dụng mới: ${newJob.title}`);
            return newJob;
        },
        [addAuditEvent],
    );

    const addAdmissionProgram = useCallback(
        (program: Omit<AdmissionsProgram, "id" | "leadCount">): AdmissionsProgram => {
            const created: AdmissionsProgram = {
                ...program,
                id: `adm-${Date.now()}`,
                leadCount: 0,
            };
            setAdmissions((prev) => [created, ...prev]);
            addAuditEvent("ADMISSION_CREATED", created.code, `Thêm chương trình tuyển sinh: ${created.title}`);
            return created;
        },
        [addAuditEvent],
    );

    const updateAdmissionProgram = useCallback(
        (program: AdmissionsProgram) => {
            setAdmissions((prev) => prev.map((p) => (p.id === program.id ? program : p)));
            addAuditEvent("ADMISSION_UPDATED", program.code, `Cập nhật chương trình (${program.status})`);
        },
        [addAuditEvent],
    );

    const createArticleFromAi = useCallback(
        (input: { title: string; sapo: string; bodyParagraphs: string[]; categoryId: "LABOR_NEWS" | "CORPORATE_ACTIVITIES" }): ArticleRecord => {
            const stamp = nowDisplay();
            const newId = `art-${Date.now()}`;
            const blocks: EditorialBlock[] = input.bodyParagraphs.map((p, idx) => ({
                id: `ai-blk-${idx + 1}`,
                type: p.startsWith("## ") ? "heading" : "paragraph",
                level: p.startsWith("## ") ? 2 : undefined,
                text: p.replace(/^##\s+/, ""),
            }));
            const record: ArticleRecord = {
                id: newId,
                slug: `bai-viet-moi-${articlesRef.current.length + 1}`,
                isSlugLocked: false,
                title: input.title,
                sapo: input.sapo,
                categoryId: input.categoryId,
                categoryLabel: input.categoryId === "LABOR_NEWS" ? "Thông tin về lao động" : "Hoạt động doanh nghiệp",
                tags: ["Nhân lực FDI"],
                audienceScope: "BOTH",
                isFeatured: false,
                coverAssetId: "media-01",
                authorId: CURRENT_ADMIN.id,
                authorDisplay: "Ban Biên Tập Minh Đức Vina",
                status: "DRAFT",
                updatedAt: stamp,
                scheduledAt: null,
                approvedBy: null,
                approvedAt: null,
                approvedContentHash: null,
                approvedRevisionVersion: null,
                seoTitle: input.title.slice(0, 60),
                seoDescription: input.sapo.slice(0, 160),
                ogMode: "AUTO_TEMPLATE",
                ogTemplateCode: "NEWS_CORPORATE",
                ogAssetId: "media-01",
                relatedArticleIds: ["art-01", "art-03"],
                locales: { vi: "DRAFT", en: "MISSING", "zh-Hans": "MISSING", ko: "MISSING", ja: "MISSING" },
                blocks,
                revisions: [
                    {
                        id: `rev-init-${Date.now()}`,
                        version: 1,
                        createdAt: stamp,
                        author: CURRENT_ADMIN.name,
                        summary: "Chuyển bản nháp từ Xưởng nội dung AI (đã qua kiểm duyệt biên tập)",
                        title: input.title,
                        sapo: input.sapo,
                        blocks,
                    },
                ],
            };
            const nextArticles = [record, ...articlesRef.current];
            articlesRef.current = nextArticles;
            setArticles(nextArticles);
            const nextTranslations = [
                {
                    id: `tr-${newId}`,
                    entityType: "ARTICLE" as const,
                    entityCode: newId.toUpperCase(),
                    titleVi: record.title,
                    sourceUpdatedAt: stamp,
                    locales: {
                        en: { status: "MISSING" as const, title: "", summary: "", body: "", seoTitle: "", seoDesc: "", updatedAt: "—" },
                        "zh-Hans": { status: "MISSING" as const, title: "", summary: "", body: "", seoTitle: "", seoDesc: "", updatedAt: "—" },
                        ko: { status: "MISSING" as const, title: "", summary: "", body: "", seoTitle: "", seoDesc: "", updatedAt: "—" },
                        ja: { status: "MISSING" as const, title: "", summary: "", body: "", seoTitle: "", seoDesc: "", updatedAt: "—" },
                    },
                },
                ...translationsRef.current,
            ];
            translationsRef.current = nextTranslations;
            setTranslations(nextTranslations);
            addAuditEvent("ARTICLE_CREATED_FROM_AI", newId, "Tạo bản nháp bài viết sau kiểm duyệt thủ công từ Xưởng AI");
            return record;
        },
        [addAuditEvent, nowDisplay],
    );

    const saveArticle = useCallback(
        (article: ArticleRecord, revisionSummary?: string) => {
            const stamp = nowDisplay();
            const prevList = articlesRef.current;
            const existing = prevList.find((a) => a.id === article.id);
            const nextArticle = prepareSavedArticleRecord(
                existing,
                article,
                CURRENT_ADMIN.name,
                stamp,
                revisionSummary,
            );
            const demotedFromStatus =
                existing && existing.status !== nextArticle.status && nextArticle.status === "DRAFT"
                    ? existing.status
                    : undefined;
            const nextList = existing
                ? prevList.map((a) => (a.id === article.id ? nextArticle : a))
                : [nextArticle, ...prevList];
            articlesRef.current = nextList;
            setArticles(nextList);
            const nextTranslations = syncTranslationsFromArticleList(translationsRef.current, nextArticle, existing?.title);
            translationsRef.current = nextTranslations;
            setTranslations(nextTranslations);
            addAuditEvent(
                demotedFromStatus ? "ARTICLE_SAVED_APPROVAL_CLEARED" : "ARTICLE_SAVED",
                nextArticle.slug || nextArticle.id,
                revisionSummary ??
                    (demotedFromStatus
                        ? `Lưu chỉnh sửa (${demotedFromStatus} → DRAFT; yêu cầu phê duyệt lại)`
                        : "Lưu bản nháp bài viết"),
            );
            return { article: nextArticle, demotedFromStatus };
        },
        [addAuditEvent, nowDisplay],
    );

    const saveAndTransitionArticle = useCallback(
        (
            article: ArticleRecord,
            targetStatus: ArticleLifecycleStatus,
            opts?: { scheduledAt?: string | null; summary?: string },
        ): {
            ok: boolean;
            error?: string;
            code?: SaveAndTransitionErrorCode;
            article?: ArticleRecord;
            approvalDemotedByEdit?: boolean;
        } => {
            const stamp = nowDisplay();
            const prevList = articlesRef.current;
            const existing = prevList.find((a) => a.id === article.id);
            const mediaLookup = new Map(mediaRef.current.map((m) => [m.id, m]));

            const result = executeAtomicSaveAndTransition(
                existing,
                article,
                targetStatus,
                CURRENT_ADMIN.name,
                stamp,
                {
                    scheduledAt: opts?.scheduledAt,
                    summary: opts?.summary,
                    referenceNowMs: clock.nowMs(),
                    mediaById: mediaLookup,
                },
            );

            if (!result.ok) {
                return {
                    ok: false,
                    code: result.code,
                    error: result.error,
                    article: result.demotedDraft,
                };
            }

            const nextList = existing
                ? prevList.map((a) => (a.id === article.id ? result.article : a))
                : [result.article, ...prevList];
            articlesRef.current = nextList;
            setArticles(nextList);
            const nextTranslations = syncTranslationsFromArticleList(translationsRef.current, result.article, existing?.title);
            translationsRef.current = nextTranslations;
            setTranslations(nextTranslations);
            addAuditEvent(
                "ARTICLE_STATUS_CHANGE",
                result.article.slug || result.article.id,
                `Chuyển trạng thái ${result.effectiveFromStatus} → ${targetStatus}`,
            );
            return {
                ok: true,
                article: result.article,
                approvalDemotedByEdit: result.approvalDemotedByEdit,
            };
        },
        [addAuditEvent, clock, nowDisplay],
    );

    const transitionArticleStatus = useCallback(
        (
            articleId: string,
            targetStatus: ArticleLifecycleStatus,
            opts?: { scheduledAt?: string | null; summary?: string },
        ): { ok: boolean; error?: string } => {
            const prevList = articlesRef.current;
            const current = prevList.find((a) => a.id === articleId);
            if (!current) {
                return { ok: false, error: "Không tìm thấy bài viết." };
            }
            try {
                const mediaLookup = new Map(mediaRef.current.map((m) => [m.id, m]));
                const next = applyArticleTransition(current, targetStatus, CURRENT_ADMIN.name, nowDisplay(), {
                    ...opts,
                    referenceNowMs: clock.nowMs(),
                    mediaById: mediaLookup,
                });
                const nextList = prevList.map((a) => (a.id === articleId ? next : a));
                articlesRef.current = nextList;
                setArticles(nextList);
                const nextTranslations = syncTranslationsFromArticleList(translationsRef.current, next, current.title);
                translationsRef.current = nextTranslations;
                setTranslations(nextTranslations);
                addAuditEvent(
                    "ARTICLE_STATUS_CHANGE",
                    next.slug || articleId,
                    `Chuyển trạng thái ${current.status} → ${targetStatus}`,
                );
                return { ok: true };
            } catch (err) {
                return {
                    ok: false,
                    error: err instanceof Error ? err.message : "Không thể chuyển trạng thái bài viết.",
                };
            }
        },
        [addAuditEvent, clock, nowDisplay],
    );

    const restoreArticleRevision = useCallback(
        (articleId: string, revisionId: string) => {
            const stamp = nowDisplay();
            const prevList = articlesRef.current;
            let restoredArticle: ArticleRecord | null = null;
            const nextList = prevList.map((a) => {
                if (a.id !== articleId) return a;
                restoredArticle = restoreRevisionWithPreRestore(a, revisionId, CURRENT_ADMIN.name, stamp);
                return restoredArticle;
            });
            articlesRef.current = nextList;
            setArticles(nextList);
            if (restoredArticle) {
                const nextTranslations = syncTranslationsFromArticleList(translationsRef.current, restoredArticle);
                translationsRef.current = nextTranslations;
                setTranslations(nextTranslations);
            }
            addAuditEvent("ARTICLE_REVISION_RESTORED", articleId, "Khôi phục phiên bản cũ về bản nháp (kèm PRE_RESTORE)");
        },
        [addAuditEvent, nowDisplay],
    );

    const addMediaAsset = useCallback(
        (asset: Omit<SessionMediaAsset, "id" | "uploadedAt" | "usedIn">): SessionMediaAsset => {
            const item: SessionMediaAsset = {
                ...asset,
                id: `media-${Date.now()}`,
                uploadedAt: clock.todayDisplay(),
                usedIn: [],
            };
            const nextList = [item, ...mediaRef.current];
            mediaRef.current = nextList;
            setMedia(nextList);
            addAuditEvent(
                "MEDIA_UPLOADED",
                item.filename,
                item.sessionOnly
                    ? "Tải lên tệp xem trước cục bộ (chỉ giữ trong phiên, không lưu bộ nhớ trình duyệt)"
                    : "Tải lên tư liệu hình ảnh vào Thư viện",
            );
            return item;
        },
        [addAuditEvent, clock],
    );

    const updateMediaAsset = useCallback(
        (id: string, patch: Partial<Pick<MediaAsset, "defaultAlt" | "defaultCaption" | "originType" | "usageStatus">>) => {
            const nextList = mediaRef.current.map((m) => (m.id === id ? { ...m, ...patch } : m));
            mediaRef.current = nextList;
            setMedia(nextList);
        },
        [],
    );

    const deleteMediaAsset = useCallback(
        (id: string) => {
            const target = mediaRef.current.find((m) => m.id === id);
            if (!target) return;
            if (target.src.startsWith("blob:") && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
                try {
                    URL.revokeObjectURL(target.src);
                } catch {
                    // ignore revoke failure
                }
            }
            const nextList = mediaRef.current.filter((m) => m.id !== id);
            mediaRef.current = nextList;
            setMedia(nextList);
            setPublicPages((prev) =>
                prev.map((page) => ({
                    ...page,
                    sections: page.sections.map((sec) =>
                        sec.mediaId === id ? { ...sec, mediaId: nextList[0]?.id ?? null } : sec,
                    ),
                })),
            );
            addAuditEvent("MEDIA_DELETED", target.filename, "Gỡ tư liệu hình ảnh khỏi thư viện phiên làm việc");
        },
        [addAuditEvent],
    );

    const updateTranslationLocale = useCallback(
        (itemId: string, locale: Exclude<LocaleCode, "vi">, patch: Partial<TranslationItem["locales"]["en"]>) => {
            const stamp = nowDisplay();
            const matched = translationsRef.current.find((t) => t.id === itemId);
            if (!matched) return;
            const matchedArticle =
                matched.entityType === "ARTICLE"
                    ? articlesRef.current.find((art) => matchesArticleTranslation(matched, art))
                    : undefined;
            const publishedSnapVersion =
                matchedArticle &&
                matchedArticle.status === "PUBLISHED" &&
                !matchedArticle.hasUnpublishedChanges &&
                matchedArticle.publishedSnapshot
                    ? (matchedArticle.publishedSnapshot.sourceVersion ?? matchedArticle.publishedSnapshot.version)
                    : undefined;
            const sourceContentHash = matchedArticle ? computeArticleContentFingerprint(matchedArticle) : undefined;
            const updatedEntry: TranslationItem["locales"]["en"] = {
                ...matched.locales[locale],
                ...patch,
                updatedAt: stamp,
                reviewer: patch.status === "APPROVED" ? CURRENT_ADMIN.name : matched.locales[locale].reviewer,
                sourceVersion: publishedSnapVersion,
                sourceContentHash,
            };
            const nextTranslations = translationsRef.current.map((item) =>
                item.id === itemId
                    ? {
                          ...item,
                          locales: {
                              ...item.locales,
                              [locale]: updatedEntry,
                          },
                      }
                    : item,
            );
            translationsRef.current = nextTranslations;
            setTranslations(nextTranslations);
            if (matched.entityType === "ARTICLE" && patch.status) {
                const nextArts = articlesRef.current.map((art) =>
                    matchesArticleTranslation(matched, art)
                        ? syncApprovedTranslationOnSnapshot(art, locale, updatedEntry)
                        : art,
                );
                articlesRef.current = nextArts;
                setArticles(nextArts);
            }
            addAuditEvent("TRANSLATION_UPDATED", `${itemId}:${locale}`, `Cập nhật bản dịch (${locale}) -> ${patch.status ?? "DRAFT"}`);
        },
        [addAuditEvent, nowDisplay],
    );

    const updatePublicPageSection = useCallback(
        (pageKey: string, sectionKey: string, patch: Partial<PublicPageItem["sections"][number]>) => {
            setPublicPages((prev) =>
                prev.map((page) => {
                    if (page.key !== pageKey) return page;
                    return {
                        ...page,
                        sections: page.sections.map((sec) => (sec.key === sectionKey ? { ...sec, ...patch } : sec)),
                    };
                }),
            );
            addAuditEvent("PAGE_SECTION_UPDATED", pageKey, `Cập nhật khối nội dung có cấu trúc (${sectionKey})`);
        },
        [addAuditEvent],
    );

    const saveStructuredDraft = useCallback(
        <K extends StructuredSectionKey>(
            sectionKey: K,
            nextDraft: StructuredContentState[K]["draft"],
            summary = "Lưu bản nháp nội dung có cấu trúc",
        ) => {
            const stamp = nowDisplay();
            const currentProfile = corporateProfileRef.current;
            setStructuredContent((prev) =>
                sanitizeStructuredContentState(
                    {
                        ...prev,
                        [sectionKey]: {
                            ...prev[sectionKey],
                            status: "DRAFT",
                            hasUnpublishedChanges: true,
                            updatedAt: stamp,
                            draft: nextDraft,
                        },
                    },
                    currentProfile,
                ),
            );
            addAuditEvent("CONTENT_DRAFT_SAVED", sectionKey, `${STRUCTURED_SECTION_LABELS[sectionKey]}: ${summary}`);
        },
        [addAuditEvent, nowDisplay],
    );

    const publishStructuredSection = useCallback(
        <K extends StructuredSectionKey>(
            sectionKey: K,
            summary = "Xuất bản xem trước nội dung có cấu trúc",
            overrideDraft?: StructuredContentState[K]["draft"],
        ) => {
            const stamp = nowDisplay();
            const revId = `rev-${sectionKey}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
            const actor = admins.find((a) => a.id === authSession.adminId) ?? CURRENT_ADMIN;
            const currentProfile = corporateProfileRef.current;
            const currentStructured = structuredContentRef.current;
            const candidateDraft = (overrideDraft ?? currentStructured[sectionKey].draft) as StructuredContentState[K]["draft"];
            const sanitizedPreview = sanitizeStructuredContentState(
                {
                    ...currentStructured,
                    [sectionKey]: {
                        ...currentStructured[sectionKey],
                        draft: structuredClone(candidateDraft),
                        published: structuredClone(candidateDraft),
                    },
                },
                currentProfile,
            );
            setStructuredContent((prev) => {
                const sec = prev[sectionKey];
                const nextVersion = sec.version + 1;
                const nextSnap = structuredClone(overrideDraft ?? sec.draft);
                const nextRevs = [
                    {
                        id: revId,
                        version: nextVersion,
                        createdAt: stamp,
                        author: actor.name,
                        summary,
                        triggerKind: "PUBLISH" as const,
                        snapshot: structuredClone(nextSnap),
                    },
                    ...sec.revisions,
                ].slice(0, 12);
                return sanitizeStructuredContentState(
                    {
                        ...prev,
                        [sectionKey]: {
                            status: "PUBLISHED",
                            version: nextVersion,
                            hasUnpublishedChanges: false,
                            updatedAt: stamp,
                            publishedAt: stamp,
                            draft: structuredClone(nextSnap),
                            published: nextSnap,
                            revisions: nextRevs,
                        },
                    },
                    currentProfile,
                );
            });
            if (sectionKey === "aboutCorporate") {
                const prof = sanitizedPreview.aboutCorporate.published.corporateProfile;
                setCorporateProfile({
                    heading: prof.heading,
                    summary: prof.summary,
                    brochureFile: prof.brochureFile,
                    ctaLabel: prof.ctaLabel,
                    updatedAt: stamp,
                });
            }
            addAuditEvent("CONTENT_PUBLISHED", sectionKey, `${STRUCTURED_SECTION_LABELS[sectionKey]}: ${summary}`);
        },
        [addAuditEvent, admins, authSession.adminId, nowDisplay],
    );

    const restoreStructuredRevision = useCallback(
        <K extends StructuredSectionKey>(sectionKey: K, revisionId: string) => {
            const currentStructured = structuredContentRef.current;
            const target = currentStructured[sectionKey].revisions.find((r) => r.id === revisionId);
            if (!target) return;
            const stamp = nowDisplay();
            const preRevId = `rev-${sectionKey}-${Date.now().toString(36)}-pre-${Math.random().toString(36).slice(2, 6)}`;
            const actor = admins.find((a) => a.id === authSession.adminId) ?? CURRENT_ADMIN;
            const currentProfile = corporateProfileRef.current;
            setStructuredContent((prev) => {
                const sec = prev[sectionKey];
                const rev = sec.revisions.find((r) => r.id === revisionId) ?? target;
                const checkpointVersion = sec.version + 1;
                const nextRevs = [
                    {
                        id: preRevId,
                        version: checkpointVersion,
                        createdAt: stamp,
                        author: actor.name,
                        summary: `Lưu điểm khôi phục trước khi nạp lại v${rev.version}`,
                        triggerKind: "PRE_RESTORE" as const,
                        snapshot: structuredClone(sec.draft),
                    },
                    ...sec.revisions,
                ].slice(0, 12);
                return sanitizeStructuredContentState(
                    {
                        ...prev,
                        [sectionKey]: {
                            ...sec,
                            status: "DRAFT",
                            version: checkpointVersion,
                            hasUnpublishedChanges: true,
                            updatedAt: stamp,
                            draft: structuredClone(rev.snapshot),
                            revisions: nextRevs,
                        },
                    },
                    currentProfile,
                );
            });
            addAuditEvent(
                "CONTENT_REVISION_RESTORED",
                sectionKey,
                `${STRUCTURED_SECTION_LABELS[sectionKey]}: Khôi phục v${target.version} vào bản nháp`,
            );
        },
        [addAuditEvent, admins, authSession.adminId, nowDisplay],
    );

    const resetStructuredSection = useCallback(
        <K extends StructuredSectionKey>(sectionKey: K) => {
            const stamp = nowDisplay();
            const defaults = createDefaultStructuredContentState(corporateProfileRef.current);
            setStructuredContent((prev) => ({
                ...prev,
                [sectionKey]: {
                    ...defaults[sectionKey],
                    updatedAt: stamp,
                    publishedAt: prev[sectionKey].publishedAt,
                    version: prev[sectionKey].version + 1,
                    hasUnpublishedChanges: true,
                    status: "DRAFT",
                    published: prev[sectionKey].published,
                    revisions: prev[sectionKey].revisions,
                },
            }));
            addAuditEvent("CONTENT_SECTION_RESET", sectionKey, `Đặt lại bản nháp mặc định cho ${STRUCTURED_SECTION_LABELS[sectionKey]}`);
        },
        [addAuditEvent, nowDisplay],
    );

    const saveServicePillar = useCallback(
        (service: ServicePillar) => {
            setServices((prev) => prev.map((s) => (s.id === service.id ? service : s)));
            addAuditEvent("SERVICE_UPDATED", service.code, "Lưu cập nhật trụ cột dịch vụ");
        },
        [addAuditEvent],
    );

    const addTaxonomy = useCallback(
        (tax: Omit<ContentTaxonomy, "id">) => {
            const next: ContentTaxonomy = { ...tax, id: `tax-${Date.now()}` };
            setTaxonomies((prev) => [...prev, next]);
            addAuditEvent("TAXONOMY_CREATED", next.slug, `Thêm phân loại ${next.name}`);
        },
        [addAuditEvent],
    );

    const addExportRun = useCallback(
        (run: Omit<ExportRunRecord, "id" | "at">) => {
            const item: ExportRunRecord = {
                ...run,
                id: `EXP-${Date.now().toString().slice(-6)}`,
                at: nowDisplay(),
            };
            setExportRuns((prev) => [item, ...prev]);
            addAuditEvent("EXPORT_RUN", item.id, `${item.format}: ${item.rowCount} hồ sơ (giữ trùng ${item.heldCount})`);
        },
        [addAuditEvent, nowDisplay],
    );

    const executeAuthorizedExport = useCallback(
        (opts: {
            scope: ExportDatasetScope;
            mode: ExportPiiMode;
            format: "CSV" | "XLSX";
            datasetLabel: string;
            heldCount: number;
        }): BuildLeadExportResult => {
            const result = buildLeadExportPayload({
                leads,
                scope: opts.scope,
                mode: opts.mode,
                role: simulatedRole,
            });
            if (!result.ok) {
                addAuditEvent("PII_ACCESS_DENIED", opts.scope, result.message);
                return result;
            }
            const actor = admins.find((a) => a.id === authSession.adminId) ?? CURRENT_ADMIN;
            addExportRun({
                format: opts.format,
                dataset: `${opts.datasetLabel} [${opts.mode === "FULL_SYNTHETIC" ? "Tổng hợp đầy đủ" : "Che PII"}]`,
                rowCount: result.summary.exportableCount,
                heldCount: opts.heldCount,
                status: "COMPLETED",
                actor: actor.name,
            });
            addAuditEvent(
                opts.mode === "FULL_SYNTHETIC" ? "PII_EXPORT_FULL" : "PII_EXPORT_MASKED",
                opts.scope,
                `${opts.format} ${opts.datasetLabel}: ${result.summary.exportableCount} hồ sơ (${result.summary.syntheticCount} tổng hợp, ${result.summary.maskedOnlyCount} giữ che)`,
            );
            return result;
        },
        [leads, simulatedRole, admins, authSession.adminId, addExportRun, addAuditEvent],
    );

    const recordPiiSync = useCallback(
        (opts: {
            datasetLabel: string;
            rowCount: number;
            heldCount: number;
            mode: ExportPiiMode;
        }): { ok: boolean; message: string } => {
            if (!hasPiiPermission(simulatedRole, "PII_SYNC")) {
                const msg = `Vai trò ${simulatedRole} không được phép đồng bộ dữ liệu (yêu cầu PII_SYNC).`;
                addAuditEvent("PII_ACCESS_DENIED", "GOOGLE_SHEETS", msg);
                return { ok: false, message: msg };
            }
            const actor = admins.find((a) => a.id === authSession.adminId) ?? CURRENT_ADMIN;
            addExportRun({
                format: "GOOGLE_SHEETS",
                dataset: `${opts.datasetLabel} [${opts.mode === "FULL_SYNTHETIC" ? "Tổng hợp đầy đủ" : "Che PII"}]`,
                rowCount: opts.rowCount,
                heldCount: opts.heldCount,
                status: "COMPLETED",
                actor: actor.name,
            });
            addAuditEvent(
                "PII_SYNC",
                "GOOGLE_SHEETS",
                `Đồng bộ mô phỏng (${opts.mode}): ${opts.rowCount} hồ sơ, giữ trùng ${opts.heldCount}`,
            );
            return { ok: true, message: "Đã ghi nhận phiên đồng bộ mô phỏng Google Sheets." };
        },
        [simulatedRole, admins, authSession.adminId, addExportRun, addAuditEvent],
    );

    const inviteAdmin = useCallback(
        (name: string, email: string) => {
            const initials = name
                .trim()
                .split(/\s+/)
                .slice(-2)
                .map((w) => w[0] ?? "")
                .join("")
                .toUpperCase();
            setAdmins((prev) => [
                ...prev,
                {
                    id: `admin-${Date.now()}`,
                    name,
                    initials: initials || "AD",
                    email,
                    mfaEnabled: false,
                    lastSignIn: "Chưa đăng nhập",
                    status: "INVITED",
                    emailNotifications: true,
                },
            ]);
            addAuditEvent("ADMIN_INVITED", email, "Mời tài khoản Quản trị viên (single ADMIN)");
        },
        [addAuditEvent],
    );

    const upsertArticleTranslation = useCallback(
        (article: ArticleRecord, locale: Exclude<LocaleCode, "vi">, patch: Partial<TranslationItem["locales"]["en"]>) => {
            const stamp = nowDisplay();
            const matched = translationsRef.current.find((t) => matchesArticleTranslation(t, article));
            if (matched) {
                updateTranslationLocale(matched.id, locale, patch);
                return;
            }
            const publishedSnapVersion =
                article.status === "PUBLISHED" && !article.hasUnpublishedChanges && article.publishedSnapshot
                    ? (article.publishedSnapshot.sourceVersion ?? article.publishedSnapshot.version)
                    : undefined;
            const sourceContentHash = computeArticleContentFingerprint(article);
            const emptyLocale = { status: "MISSING" as const, title: "", summary: "", body: "", seoTitle: "", seoDesc: "", updatedAt: "—" };
            const newItem: TranslationItem = {
                id: `tr-${article.id}-${Date.now()}`,
                entityType: "ARTICLE",
                entityCode: article.id.toUpperCase(),
                titleVi: article.title,
                sourceUpdatedAt: stamp,
                locales: {
                    en: { ...emptyLocale },
                    "zh-Hans": { ...emptyLocale },
                    ko: { ...emptyLocale },
                    ja: { ...emptyLocale },
                    [locale]: {
                        ...emptyLocale,
                        ...patch,
                        updatedAt: stamp,
                        reviewer: patch.status === "APPROVED" ? CURRENT_ADMIN.name : undefined,
                        sourceVersion: publishedSnapVersion,
                        sourceContentHash,
                    },
                },
            };
            const nextTranslations = [newItem, ...translationsRef.current];
            translationsRef.current = nextTranslations;
            setTranslations(nextTranslations);
            if (patch.status) {
                const nextArts = articlesRef.current.map((art) =>
                    art.id === article.id
                        ? syncApprovedTranslationOnSnapshot(art, locale, newItem.locales[locale])
                        : art,
                );
                articlesRef.current = nextArts;
                setArticles(nextArts);
            }
            addAuditEvent("TRANSLATION_CREATED", `${article.id}:${locale}`, `Khởi tạo bản dịch (${locale})`);
        },
        [updateTranslationLocale, addAuditEvent, nowDisplay],
    );

    const publishPublicPage = useCallback(
        (pageKey: string) => {
            setPublicPages((prev) =>
                prev.map((page) =>
                    page.key === pageKey
                        ? { ...page, locales: { ...page.locales, vi: "PUBLISHED" } }
                        : page,
                ),
            );
            addAuditEvent("PAGE_PUBLISHED_DEMO", pageKey, "Xuất bản ảnh chụp nội dung trang sang bản xem trước Website mẫu");
        },
        [addAuditEvent],
    );

    const saveCorporateProfile = useCallback(
        (next: Omit<CorporateProfileState, "updatedAt">) => {
            const stamp = nowDisplay();
            setCorporateProfile({ ...next, updatedAt: stamp });
            setStructuredContent((prev) =>
                sanitizeStructuredContentState(
                    {
                        ...prev,
                        aboutCorporate: {
                            ...prev.aboutCorporate,
                            updatedAt: stamp,
                            publishedAt: stamp,
                            draft: {
                                ...prev.aboutCorporate.draft,
                                corporateProfile: {
                                    ...prev.aboutCorporate.draft.corporateProfile,
                                    heading: next.heading,
                                    summary: next.summary,
                                    brochureFile: next.brochureFile,
                                    ctaLabel: next.ctaLabel,
                                },
                            },
                            published: {
                                ...prev.aboutCorporate.published,
                                corporateProfile: {
                                    ...prev.aboutCorporate.published.corporateProfile,
                                    heading: next.heading,
                                    summary: next.summary,
                                    brochureFile: next.brochureFile,
                                    ctaLabel: next.ctaLabel,
                                },
                            },
                        },
                    },
                    { ...next, updatedAt: stamp },
                ),
            );
            addAuditEvent("PROFILE_UPDATED", "ABOUT_PROFILE", `Cập nhật Hồ sơ năng lực (${next.brochureFile})`);
        },
        [addAuditEvent, nowDisplay],
    );

    const saveSeoConfig = useCallback(
        (next: Omit<SeoConfigState, "updatedAt">) => {
            const stamp = nowDisplay();
            setSeoConfig({ ...next, updatedAt: stamp });
            addAuditEvent("SEO_SETTINGS_UPDATED", next.ogTemplate, "Lưu cấu hình Open Graph & chỉ dẫn đo lường");
        },
        [addAuditEvent, nowDisplay],
    );

    const saveSystemSettings = useCallback(
        (next: Omit<SystemSettingsState, "updatedAt">) => {
            const stamp = nowDisplay();
            setSystemSettings({ ...next, updatedAt: stamp });
            addAuditEvent("SYSTEM_SETTINGS_UPDATED", "CMS-SETTINGS", "Lưu cấu hình thông báo vận hành trong phiên demo");
        },
        [addAuditEvent, nowDisplay],
    );

    const revokeSession = useCallback(
        (sessionId: string) => {
            setSessions((prev) => prev.filter((s) => s.id !== sessionId || s.isCurrent));
            addAuditEvent("SESSION_REVOKED", sessionId, "Thu hồi phiên đăng nhập mô phỏng từ xa");
        },
        [addAuditEvent],
    );

    const sendZaloReply = useCallback(
        (threadId: string, text: string) => {
            const trimmed = text.trim();
            if (!trimmed) return;
            const hm = clock.timeHm();
            setZaloThreads((prev) =>
                prev.map((t) =>
                    t.id === threadId
                        ? {
                              ...t,
                              preview: trimmed,
                              time: hm,
                              messages: [...t.messages, { from: "admin" as const, text: trimmed, time: hm }],
                          }
                        : t,
                ),
            );
            addAuditEvent("ZALO_DEMO_REPLY_RECORDED", threadId, "Ghi nhận phản hồi thử nghiệm trong giao diện Zalo mô phỏng");
        },
        [addAuditEvent, clock],
    );

    const addWebhookLog = useCallback(
        (entry: Omit<WebhookLogRow, "id" | "at">) => {
            const row: WebhookLogRow = {
                ...entry,
                id: `wh-${Date.now()}`,
                at: nowDisplay(),
            };
            setWebhookLogs((prev) => [row, ...prev].slice(0, 20));
            addAuditEvent("WEBHOOK_DEMO_TRIGGERED", row.event, `Gửi sự kiện mô phỏng (${row.status})`);
        },
        [addAuditEvent, nowDisplay],
    );

    const advanceSyntheticClock = useCallback(
        (days: number) => {
            setClockOffsetDays((prev) => prev + days);
            addAuditEvent("DEMO_CLOCK_SHIFTED", "CLOCK", `Dịch chuyển đồng hồ mô phỏng thêm ${days >= 0 ? "+" : ""}${days} ngày`);
        },
        [addAuditEvent],
    );

    const resetSyntheticClock = useCallback(() => {
        setClockOffsetDays(0);
        addAuditEvent("DEMO_CLOCK_RESET", "CLOCK", "Khôi phục đồng hồ mô phỏng về mốc 04/12/2026");
    }, [addAuditEvent]);

    const loginDemo = useCallback(
        (email: string) => {
            const cleanEmail = email.trim().toLowerCase();
            const matchedAdmin = admins.find((a) => a.email.toLowerCase() === cleanEmail) ?? admins[0] ?? CURRENT_ADMIN;
            const next: DemoAuthSession = {
                authenticated: false,
                mfaVerified: false,
                adminId: matchedAdmin.id,
                mode: "DEMO",
                updatedAt: nowDisplay(),
            };
            setAuthSession(next);
            saveAuthSession(next);
            addAuditEvent("AUTH_DEMO_CREDENTIALS_CHECKED", matchedAdmin.email, "Xác thực thông tin đăng nhập mẫu bước 1");
        },
        [admins, addAuditEvent, nowDisplay],
    );

    const verifyDemoMfa = useCallback(
        (code: string) => {
            const next: DemoAuthSession = {
                ...authSession,
                authenticated: true,
                mfaVerified: true,
                mode: "DEMO",
                updatedAt: nowDisplay(),
            };
            setAuthSession(next);
            saveAuthSession(next);
            addAuditEvent("AUTH_DEMO_MFA_VERIFIED", `MFA-${code.slice(0, 2)}••••`, "Hoàn tất đăng nhập mô phỏng (2FA Demo)");
        },
        [authSession, addAuditEvent, nowDisplay],
    );

    const logoutDemo = useCallback(() => {
        const actor = admins.find((a) => a.id === authSession.adminId) ?? CURRENT_ADMIN;
        const next: DemoAuthSession = {
            ...authSession,
            authenticated: false,
            mfaVerified: false,
            updatedAt: nowDisplay(),
        };
        setAuthSession(next);
        saveAuthSession(next);
        addAuditEvent("AUTH_DEMO_LOGOUT", actor.email, "Đăng xuất khỏi phiên làm việc CMS Demo");
    }, [admins, authSession, addAuditEvent, nowDisplay]);

    const dismissStorageWarning = useCallback(() => {
        setStorageWarning(null);
    }, []);

    const resetDemoState = useCallback(() => {
        for (const asset of mediaRef.current) {
            if (asset.src.startsWith("blob:") && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
                try {
                    URL.revokeObjectURL(asset.src);
                } catch {
                    // ignore
                }
            }
        }
        const fresh = resetAllDemoStorage();
        remoteHydratingRef.current = true;
        applyHydratedState(fresh);
        setAuthSession(loadAuthSession());
        setStorageWarning(null);
        setConflictModalOpen(false);
    }, [applyHydratedState]);

    const toggleAdminMfaReset = useCallback(
        (adminId: string) => {
            const target = admins.find((a) => a.id === adminId);
            if (!target) return;
            addAuditEvent("ADMIN_MFA_RESET_ISSUED", target.email, "Phát hành yêu cầu đặt lại xác thực 2 lớp TOTP");
        },
        [admins, addAuditEvent],
    );

    const value = useMemo<CmsStoreValue>(
        () => ({
            leads,
            duplicateGroups,
            jobs,
            articles,
            taxonomies,
            media,
            translations,
            notifications,
            auditEvents,
            exportRuns,
            publicPages,
            services,
            admissions,
            admins,
            currentAdmin: admins.find((a) => a.id === authSession.adminId) ?? CURRENT_ADMIN,
            clock,
            clockOffsetDays,
            advanceSyntheticClock,
            resetSyntheticClock,
            historicalLedger: initialHistoricalLedger,
            darkMode,
            themePreference,
            setThemePreference,
            toggleDarkMode,
            uiState,
            setUiState,
            authSession,
            loginDemo,
            verifyDemoMfa,
            logoutDemo,
            corporateProfile,
            saveCorporateProfile,
            seoConfig,
            saveSeoConfig,
            systemSettings,
            saveSystemSettings,
            sessions,
            revokeSession,
            zaloThreads,
            sendZaloReply,
            webhookLogs,
            addWebhookLog,
            storageWarning,
            dismissStorageWarning,
            resetDemoState,
            bridgeSubmissionMap,
            conflictModalOpen,
            conflictLeadRef,
            triggerConflictDemo,
            closeConflictModal,
            reloadAfterConflict,
            updateLead,
            eraseLead,
            mergeDuplicateGroup,
            keepSeparateDuplicateGroup,
            markNotificationRead,
            markAllNotificationsRead,
            updateJobStatus,
            cloneJob,
            addJob,
            saveJob,
            addAdmissionProgram,
            updateAdmissionProgram,
            createArticleFromAi,
            saveArticle,
            saveAndTransitionArticle,
            transitionArticleStatus,
            restoreArticleRevision,
            addMediaAsset,
            updateMediaAsset,
            deleteMediaAsset,
            updateTranslationLocale,
            upsertArticleTranslation,
            updatePublicPageSection,
            publishPublicPage,
            structuredContent,
            saveStructuredDraft,
            publishStructuredSection,
            restoreStructuredRevision,
            resetStructuredSection,
            saveServicePillar,
            addTaxonomy,
            addExportRun,
            simulatedRole,
            setSimulatedRole,
            revealLeadPii,
            copyLeadPii,
            executeAuthorizedExport,
            recordPiiSync,
            inviteAdmin,
            toggleAdminMfaReset,
            addAuditEvent,
        }),
        [
            leads,
            duplicateGroups,
            jobs,
            articles,
            taxonomies,
            media,
            translations,
            notifications,
            auditEvents,
            exportRuns,
            publicPages,
            services,
            admissions,
            admins,
            authSession,
            clock,
            clockOffsetDays,
            advanceSyntheticClock,
            resetSyntheticClock,
            initialHistoricalLedger,
            darkMode,
            themePreference,
            setThemePreference,
            toggleDarkMode,
            uiState,
            authSession,
            loginDemo,
            verifyDemoMfa,
            logoutDemo,
            corporateProfile,
            saveCorporateProfile,
            seoConfig,
            saveSeoConfig,
            systemSettings,
            saveSystemSettings,
            sessions,
            revokeSession,
            zaloThreads,
            sendZaloReply,
            webhookLogs,
            addWebhookLog,
            storageWarning,
            dismissStorageWarning,
            resetDemoState,
            bridgeSubmissionMap,
            conflictModalOpen,
            conflictLeadRef,
            triggerConflictDemo,
            closeConflictModal,
            reloadAfterConflict,
            updateLead,
            eraseLead,
            mergeDuplicateGroup,
            keepSeparateDuplicateGroup,
            markNotificationRead,
            markAllNotificationsRead,
            updateJobStatus,
            cloneJob,
            addJob,
            saveJob,
            addAdmissionProgram,
            updateAdmissionProgram,
            createArticleFromAi,
            saveArticle,
            saveAndTransitionArticle,
            transitionArticleStatus,
            restoreArticleRevision,
            addMediaAsset,
            updateMediaAsset,
            deleteMediaAsset,
            updateTranslationLocale,
            upsertArticleTranslation,
            updatePublicPageSection,
            publishPublicPage,
            structuredContent,
            saveStructuredDraft,
            publishStructuredSection,
            restoreStructuredRevision,
            resetStructuredSection,
            saveServicePillar,
            addTaxonomy,
            addExportRun,
            simulatedRole,
            setSimulatedRole,
            revealLeadPii,
            copyLeadPii,
            executeAuthorizedExport,
            recordPiiSync,
            inviteAdmin,
            toggleAdminMfaReset,
            addAuditEvent,
        ],
    );

    return <CmsStoreContext.Provider value={value}>{children}</CmsStoreContext.Provider>;
}

export function useCmsStore(): CmsStoreValue {
    const ctx = useContext(CmsStoreContext);
    if (!ctx) throw new Error("useCmsStore must be used inside CmsStoreProvider");
    return ctx;
}
