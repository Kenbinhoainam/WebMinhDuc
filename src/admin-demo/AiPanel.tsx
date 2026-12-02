import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {AlertTriangle, BookmarkPlus, Copy, ExternalLink, Eye, RefreshCw, Sparkles} from 'lucide-react';
import {
  AI_CHANNELS,
  AI_LENGTHS,
  AI_SCOPE_DISCLOSURE,
  AI_SOCIAL_DRAFT_STATUS,
  AI_SOURCE_TYPE_LABELS,
  AI_TIKTOK_SCRIPT_NOTE,
  AI_TONES,
  buildWebsiteArticleContent,
  composeAiDrafts,
  copyTextToClipboard,
  getAiWorkspaceServerSnapshot,
  getAiWorkspaceSnapshot,
  listAiSources,
  recordAiBatch,
  subscribeAiWorkspace,
  suggestAiTone,
  updateAiWorkspace,
  updateBatchSocial,
  updateBatchWebsite,
  type AiChannel,
  type AiLength,
  type AiSocialChannel,
  type AiSourceFilter,
  type AiTone,
} from '../cms-demo-ai';
import {
  getCmsServerSnapshot,
  getCmsSnapshot,
  resolveSourceRevision,
  saveSocialDraft,
  saveWebsiteDraft,
  subscribeCms,
  type PublishedVersion,
  type SourceRef,
} from '../cms-demo-store';
import {Modal} from '../shared';
import {GuardedLink} from './EditorGuard';
import {articleEditorUrl} from './Overview';
import './ai.css';

const FILTER_OPTIONS: readonly {id: AiSourceFilter; label: string}[] = [
  {id: 'all', label: 'Tất cả'},
  {id: 'article', label: 'Bài viết'},
  {id: 'job', label: 'Việc làm'},
  {id: 'education', label: 'Tuyển sinh'},
];

const CHANNEL_LABELS: Record<AiChannel, string> = {
  website: 'Website',
  facebook: 'Facebook',
  zalo: 'Zalo',
  tiktok: 'Kịch bản TikTok (văn bản)',
};

function isAiChannel(value: string | null): value is AiChannel {
  return value === 'website' || value === 'facebook' || value === 'zalo' || value === 'tiktok';
}

function SnapshotViewer({sourceRef, version}: {sourceRef: SourceRef; version: PublishedVersion | null}) {
  if (!version) {
    return (
      <div className="admin-ai-alert" role="alert">
        <p>Không tìm thấy snapshot phiên bản {sourceRef.revisionId} trong phiên hiện tại (có thể đã được khôi phục mẫu).</p>
      </div>
    );
  }
  return (
    <div className="admin-ai-snapshot-view">
      <p>
        <strong>Loại nguồn:</strong> {AI_SOURCE_TYPE_LABELS[sourceRef.sourceType]} · <strong>Mã/Slug:</strong> {sourceRef.sourceId} ·{' '}
        <strong>Phiên bản:</strong> {sourceRef.revisionId}
      </p>
      <p><strong>Tiêu đề đã xuất bản:</strong> {version.title}</p>
      {version.kind === 'article' && (
        <>
          <p><strong>Danh mục:</strong> {version.category}</p>
          <p><strong>Tóm tắt:</strong> {version.excerpt}</p>
          {version.sections.map((section, idx) => (
            <div key={idx}>
              <strong>{section.heading}</strong>
              {section.paragraphs.map((paragraph, pIdx) => <p key={pIdx}>{paragraph}</p>)}
            </div>
          ))}
        </>
      )}
      {version.kind === 'job' && (
        <>
          <p><strong>Địa điểm:</strong> {version.location} · <strong>Trạng thái tin:</strong> {version.status === 'active' ? 'Đang tuyển' : 'Đã đóng'}</p>
          <p><strong>Mô tả:</strong> {version.intro}</p>
          {version.tasks.length > 0 && <p><strong>Công việc:</strong> {version.tasks.join(' · ')}</p>}
          {version.benefits.length > 0 && <p><strong>Quyền lợi:</strong> {version.benefits.join(' · ')}</p>}
        </>
      )}
      {version.kind === 'education' && (
        <>
          <p><strong>Hình thức:</strong> {version.mode} · <strong>Trạng thái tuyển sinh:</strong> {version.status === 'open' ? 'Đang mở' : 'Tạm đóng'}</p>
          <p><strong>Mô tả:</strong> {version.description}</p>
          <p><strong>Chi tiết:</strong> {version.detail}</p>
        </>
      )}
    </div>
  );
}

export function AiPanel() {
  const cms = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);
  const ws = useSyncExternalStore(subscribeAiWorkspace, getAiWorkspaceSnapshot, getAiWorkspaceServerSnapshot);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const bankHeading = useRef<HTMLHeadingElement>(null);
  const [inspectRef, setInspectRef] = useState<SourceRef | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ok: boolean; message: string} | null>(null);
  const [bankFeedback, setBankFeedback] = useState<{ok: boolean; message: string} | null>(null);

  const allSources = listAiSources(cms, 'all');
  const filteredSources = listAiSources(cms, ws.sourceFilter);
  const selectedSource =
    filteredSources.find(item => item.id === ws.selectedSourceId) ??
    allSources.find(item => item.id === ws.selectedSourceId) ??
    filteredSources[0] ??
    null;

  // Apply deep-link query params (?source=...&channel=...) when navigating into section=ai.
  const querySource = params.get('source');
  const queryChannel = params.get('channel');
  useEffect(() => {
    const patch: {
      selectedSourceId?: string;
      tone?: AiTone;
      sourceFilter?: AiSourceFilter;
      activeTab?: AiChannel;
    } = {};
    if (querySource && allSources.some(item => item.id === querySource) && querySource !== ws.selectedSourceId) {
      const target = allSources.find(item => item.id === querySource)!;
      patch.selectedSourceId = target.id;
      patch.tone = suggestAiTone(target.sourceType);
      if (ws.sourceFilter !== 'all' && target.sourceType !== ws.sourceFilter) {
        patch.sourceFilter = 'all';
      }
    }
    if (isAiChannel(queryChannel) && queryChannel !== ws.activeTab) {
      patch.activeTab = queryChannel;
    }
    if (Object.keys(patch).length > 0) {
      updateAiWorkspace(patch);
    }
  }, [querySource, queryChannel]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeBatch = ws.batches.find(batch => batch.id === ws.activeBatchId) ?? ws.batches[0] ?? null;
  const activeChannel = activeBatch && !activeBatch.channels.includes(ws.activeTab) ? activeBatch.channels[0] : ws.activeTab;
  const availableChannels = AI_CHANNELS.filter(channel => activeBatch?.channels.includes(channel.id));

  function runGeneration(overrideSimulateError?: boolean) {
    if (!selectedSource) return;
    setActionFeedback(null);
    const shouldSimulateError = overrideSimulateError !== undefined ? overrideSimulateError : ws.simulateError;
    if (overrideSimulateError === false && ws.simulateError) {
      updateAiWorkspace({simulateError: false});
    }
    if (!selectedSource.eligible) {
      updateAiWorkspace({
        status: 'error',
        errorMessage: 'Nguồn này chưa từng xuất bản (chỉ có bản nháp). Hãy xuất bản nguồn trong CMS trước khi tạo nháp AI.',
      });
      return;
    }
    if (!ws.selectedChannels.length) {
      updateAiWorkspace({
        status: 'error',
        errorMessage: 'Chọn ít nhất một kênh đầu ra để tạo bản nháp mô phỏng.',
      });
      return;
    }

    const result = composeAiDrafts(selectedSource.id, {
      channels: ws.selectedChannels, tone: ws.tone, length: ws.length, simulateError: shouldSimulateError,
    });
    if (result.ok) recordAiBatch(result.value);
    else updateAiWorkspace({status: 'error', errorMessage: result.message});
  }

  function handleToggleChannel(channel: AiChannel) {
    const exists = ws.selectedChannels.includes(channel);
    const next = exists
      ? ws.selectedChannels.filter(item => item !== channel)
      : [...ws.selectedChannels, channel];
    updateAiWorkspace({selectedChannels: next});
  }

  function handleSaveWebsite() {
    if (!activeBatch?.website) return;
    const article = buildWebsiteArticleContent(activeBatch.website, cms);
    const result = saveWebsiteDraft(activeBatch.sourceRef, article);
    if (!result.ok) {
      setActionFeedback({ok: false, message: result.message});
      return;
    }
    setActionFeedback({ok: true, message: 'Đã lưu thành bản nháp CMS. Đang mở trình biên tập...'});
    void navigate(articleEditorUrl(result.value));
  }

  async function handleCopySocial(text: string, target: 'editor' | 'bank') {
    const result = await copyTextToClipboard(text);
    if (target === 'editor') setActionFeedback(result);
    else setBankFeedback(result);
  }

  function handleSaveSocial(channel: AiSocialChannel) {
    if (!activeBatch) return;
    const editedText = activeBatch[channel] ?? '';
    const result = saveSocialDraft(activeBatch.sourceRef, channel, editedText);
    if (!result.ok) {
      setActionFeedback({ok: false, message: result.message});
      return;
    }
    setActionFeedback({
      ok: true,
      message: `Đã lưu bản nháp ${CHANNEL_LABELS[channel]} vào danh sách nháp mạng xã hội (${AI_SOCIAL_DRAFT_STATUS}).`,
    });
  }

  const activeSocialText =
    activeBatch && activeChannel !== 'website' ? activeBatch[activeChannel] ?? '' : '';

  return (
    <div className="admin-ai">
      <div className="admin-ai-banner" role="note">
        <Sparkles size={20} aria-hidden="true" />
        <span>{AI_SCOPE_DISCLOSURE}</span>
      </div>

      <a className="admin-ai-bank-link" href="#cms-social-bank" onClick={event => {
        event.preventDefault();
        bankHeading.current?.focus();
        bankHeading.current?.scrollIntoView?.({block: 'nearest'});
      }}><BookmarkPlus size={17} aria-hidden="true"/> Nháp mạng xã hội ({cms.socialDrafts.length})</a>
      <div className="admin-ai-grid">
        <section className="admin-card admin-ai-config" aria-label="Thiết lập nguồn và kênh AI mô phỏng">
          <div className="admin-ai-step">
            <h3>1. Chọn nguồn thông tin trong CMS</h3>
            <div className="admin-ai-filters" role="group" aria-label="Lọc loại nguồn">
              {FILTER_OPTIONS.map(option => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={ws.sourceFilter === option.id}
                  onClick={() => {
                    const nextList = listAiSources(cms, option.id);
                    const keepCurrent = nextList.some(item => item.id === ws.selectedSourceId);
                    const nextSource = keepCurrent ? ws.selectedSourceId : (nextList[0]?.id ?? '');
                    const picked = nextList.find(item => item.id === nextSource);
                    updateAiWorkspace({
                      sourceFilter: option.id,
                      selectedSourceId: nextSource,
                      ...(picked ? {tone: suggestAiTone(picked.sourceType)} : {}),
                    });
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <label>
              Nguồn nội dung (chỉ đọc bản đã xuất bản)
              <select
                name="ai-source"
                value={selectedSource?.id ?? ''}
                onChange={event => {
                  const nextId = event.target.value;
                  const picked = allSources.find(item => item.id === nextId);
                  updateAiWorkspace({
                    selectedSourceId: nextId,
                    ...(picked ? {tone: suggestAiTone(picked.sourceType)} : {}),
                  });
                }}
              >
                {filteredSources.map(source => (
                  <option key={source.id} value={source.id}>
                    {source.eligible
                      ? `[Đã xuất bản · ${source.revisionId}] ${AI_SOURCE_TYPE_LABELS[source.sourceType]} · ${source.displayTitle}${source.hasPendingDraft ? ' (có nháp mới chưa xuất bản)' : ''}`
                      : `[Chưa xuất bản — bị chặn] ${AI_SOURCE_TYPE_LABELS[source.sourceType]} · ${source.displayTitle}`}
                  </option>
                ))}
              </select>
            </label>

            {selectedSource && !selectedSource.eligible && (
              <div className="admin-ai-alert" role="alert">
                <p>
                  <strong>Nguồn chưa từng xuất bản — đã chặn tạo nháp AI.</strong> Trợ lý AI chỉ được đọc phiên bản đã xuất bản mẫu (<code>publishedVersion</code>), không đọc bản nháp chưa xuất bản.
                </p>
                <GuardedLink to={selectedSource.cmsEditUrl}>
                  Mở nguồn này trong CMS <ExternalLink size={16} aria-hidden="true" />
                </GuardedLink>
              </div>
            )}

            {selectedSource && selectedSource.eligible && selectedSource.hasPendingDraft && (
              <div className="admin-ai-warning-box" role="note">
                <AlertTriangle size={18} aria-hidden="true" />
                <span>
                  Nguồn đang có bản nháp chưa xuất bản; AI chỉ sử dụng phiên bản đã xuất bản{' '}
                  <strong>{selectedSource.revisionId}</strong>.
                </span>
              </div>
            )}

            {selectedSource && selectedSource.eligible && (
              <p className="admin-ai-info-note">
                {selectedSource.revisionId === 'REV-SEED'
                  ? 'Trạng thái nguồn: Đã duyệt làm mẫu demo (REV-SEED).'
                  : `Trạng thái nguồn: Đã xuất bản mẫu (${selectedSource.revisionId}).`}
                {selectedSource.openStateLabel ? ` · ${selectedSource.openStateLabel}.` : ''}
              </p>
            )}
          </div>

          <div className="admin-ai-step">
            <h3>2. Kênh đầu ra (4 kênh)</h3>
            <div className="admin-ai-channels">
              {AI_CHANNELS.map(channel => (
                <label key={channel.id} className="admin-ai-check">
                  <input
                    type="checkbox"
                    checked={ws.selectedChannels.includes(channel.id)}
                    onChange={() => handleToggleChannel(channel.id)}
                  />
                  <span>
                    {channel.label}
                    {channel.note && <small>{channel.note}</small>}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="admin-ai-step">
            <h3>3. Tùy chọn biên tập</h3>
            <div className="admin-ai-options-row">
              <label>
                Giọng điệu
                <select
                  name="ai-tone"
                  value={ws.tone}
                  onChange={event => updateAiWorkspace({tone: event.target.value as AiTone})}
                >
                  {AI_TONES.map(tone => (
                    <option key={tone.id} value={tone.id}>{tone.label}</option>
                  ))}
                </select>
              </label>
              <label>
                Độ dài
                <select
                  name="ai-length"
                  value={ws.length}
                  onChange={event => updateAiWorkspace({length: event.target.value as AiLength})}
                >
                  {AI_LENGTHS.map(len => (
                    <option key={len.id} value={len.id}>{len.label}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="admin-ai-check admin-ai-demo-toggle">
              <input
                type="checkbox"
                checked={ws.simulateError}
                onChange={event => updateAiWorkspace({simulateError: event.target.checked, errorMessage: null})}
              />
              <span>
                Mô phỏng lỗi kết nối AI
                <small>Tùy chọn trình diễn trạng thái lỗi và nút Thử lại</small>
              </span>
            </label>
          </div>

          <div className="admin-ai-actions">
            <button
              type="button"
              className="admin-ai-primary-btn"
              disabled={!selectedSource?.eligible || ws.selectedChannels.length === 0}
              onClick={() => runGeneration()}
            >
              <Sparkles size={18} aria-hidden="true" />
              Tạo bản nháp mô phỏng
            </button>
          </div>

          {ws.status === 'error' && ws.errorMessage && (
            <div className="admin-ai-alert" role="alert">
              <p>{ws.errorMessage}</p>
              <div className="admin-ai-actions">
                <button
                  type="button"
                  onClick={() => runGeneration(false)}
                  disabled={!selectedSource?.eligible || !ws.selectedChannels.length}
                >
                  <RefreshCw size={16} aria-hidden="true" /> Thử lại
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="admin-card admin-ai-output" aria-label="Kết quả bản nháp mô phỏng">
          <div className="admin-card-head">
            <h2>Kết quả bản nháp mô phỏng</h2>
            {activeBatch && (
              <span className="admin-ai-badge admin-ai-badge--draft">
                Bản nháp AI — Chưa duyệt / Chưa xuất bản
              </span>
            )}
          </div>

          {ws.batches.length > 1 && (
            <div className="admin-ai-history-list" role="group" aria-label="Lịch sử lần tạo trong phiên">
              {ws.batches.map(batch => (
                <button
                  key={batch.id}
                  type="button"
                  aria-pressed={activeBatch?.id === batch.id}
                  onClick={() => {
                    setActionFeedback(null);
                    updateAiWorkspace({
                      activeBatchId: batch.id,
                      activeTab: batch.channels.includes(activeChannel) ? activeChannel : batch.channels[0],
                    });
                  }}
                >
                  {batch.sourceRef.sourceId} · {batch.sourceRef.revisionId}
                </button>
              ))}
            </div>
          )}

          {!activeBatch ? (
            <div className="admin-ai-empty">
              Chọn một nguồn đã xuất bản bên trái và nhấn <strong>Tạo bản nháp mô phỏng</strong> để xem 4 đầu ra Website, Facebook, Zalo và Kịch bản TikTok.
            </div>
          ) : (
            <>
              <div className="admin-ai-status-bar">
                <div className="admin-ai-provenance">
                  <strong>
                    Nguồn đã xuất bản: {AI_SOURCE_TYPE_LABELS[activeBatch.sourceRef.sourceType]} · {activeBatch.sourceRef.sourceId} · {activeBatch.sourceRef.sourceTitle}
                  </strong>
                  <span>
                    Phiên bản nguồn: <strong>{activeBatch.sourceRef.revisionId}</strong> · Thời điểm xuất bản: {activeBatch.sourceRef.publishedAt.slice(0, 10)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={event => {
                    event.currentTarget.focus();
                    setInspectRef(activeBatch.sourceRef);
                  }}
                >
                  <Eye size={16} aria-hidden="true" /> Xem nguồn phiên bản đã dùng
                </button>
              </div>

              {selectedSource && (selectedSource.id !== activeBatch.sourceRef.sourceId ||
                selectedSource.revisionId !== activeBatch.sourceRef.revisionId) &&
                <p className="admin-ai-warning-box">Nguồn hoặc phiên bản đang chọn khác với nguồn của kết quả này.</p>}
              {availableChannels.length < AI_CHANNELS.length &&
                <p className="admin-ai-info-note">Kênh chưa chọn trong lần tạo này chưa có đầu ra.</p>}
              <div className="admin-ai-channel-tabs" role="tablist" aria-label="Kênh đầu ra">
                {AI_CHANNELS.map(channel => {
                  const available = activeBatch.channels.includes(channel.id);
                  return (
                    <button
                      key={channel.id}
                      id={`ai-tab-${channel.id}`}
                      type="button"
                      role="tab"
                      aria-selected={activeChannel === channel.id}
                      aria-controls={available ? `ai-tabpanel-${channel.id}` : undefined}
                      tabIndex={activeChannel === channel.id ? 0 : -1}
                      onKeyDown={event => {
                        const index = availableChannels.findIndex(item => item.id === channel.id);
                        const count = availableChannels.length;
                        const positions: Record<string, number> = {
                          Home: 0, End: count - 1, ArrowLeft: (index + count - 1) % count, ArrowRight: (index + 1) % count,
                        };
                        if (!Object.hasOwn(positions, event.key)) return;
                        event.preventDefault();
                        const next = availableChannels[positions[event.key]].id;
                        setActionFeedback(null);
                        updateAiWorkspace({activeTab: next});
                        document.getElementById('ai-tab-' + next)?.focus();
                      }}
                      disabled={!available}
                      onClick={() => {
                        setActionFeedback(null);
                        updateAiWorkspace({activeTab: channel.id});
                      }}
                    >
                      {CHANNEL_LABELS[channel.id]}
                    </button>
                  );
                })}
              </div>

              {availableChannels.filter(channel => channel.id !== activeChannel).map(channel =>
                <div key={channel.id} id={'ai-tabpanel-' + channel.id} role="tabpanel"
                  aria-labelledby={'ai-tab-' + channel.id} hidden/>)}
              {activeChannel === 'website' && activeBatch.website && (
                <div
                  id="ai-tabpanel-website"
                  className="admin-ai-editor-form"
                  role="tabpanel"
                  aria-labelledby="ai-tab-website"
                >
                  <label>
                    Tiêu đề bài viết
                    <input
                      name="ai-web-title"
                      value={activeBatch.website.title}
                      onChange={event => {
                        setActionFeedback(null);
                        updateBatchWebsite(activeBatch.id, current => ({...current, title: event.target.value}));
                      }}
                    />
                  </label>
                  <label>
                    Tóm tắt (Excerpt)
                    <textarea
                      name="ai-web-excerpt"
                      rows={3}
                      value={activeBatch.website.excerpt}
                      onChange={event => {
                        setActionFeedback(null);
                        updateBatchWebsite(activeBatch.id, current => ({...current, excerpt: event.target.value}));
                      }}
                    />
                  </label>
                  {activeBatch.website.sections.map((section, index) => (
                    <fieldset key={index} className="admin-ai-section-fieldset">
                      <legend>Phân mục {index + 1}</legend>
                      <label>
                        Tiêu đề mục
                        <input
                          value={section.heading}
                          onChange={event => {
                            setActionFeedback(null);
                            const value = event.target.value;
                            updateBatchWebsite(activeBatch.id, current => ({
                              ...current,
                              sections: current.sections.map((sec, sIdx) =>
                                sIdx === index ? {...sec, heading: value} : sec,
                              ),
                            }));
                          }}
                        />
                      </label>
                      <label>
                        Nội dung đoạn văn
                        <textarea
                          rows={4}
                          value={section.paragraphs.join('\n\n')}
                          onChange={event => {
                            setActionFeedback(null);
                            const paragraphs = event.target.value.split(/\n{2,}/);
                            updateBatchWebsite(activeBatch.id, current => ({
                              ...current,
                              sections: current.sections.map((sec, sIdx) =>
                                sIdx === index ? {...sec, paragraphs: paragraphs.length ? paragraphs : ['']} : sec,
                              ),
                            }));
                          }}
                        />
                      </label>
                    </fieldset>
                  ))}
                  <div className="admin-ai-options-row">
                    <label>
                      Meta Title
                      <input
                        name="ai-web-meta-title"
                        value={activeBatch.website.metaTitle}
                        onChange={event => {
                          setActionFeedback(null);
                          updateBatchWebsite(activeBatch.id, current => ({...current, metaTitle: event.target.value}));
                        }}
                      />
                    </label>
                    <label>
                      Meta Description
                      <input
                        name="ai-web-meta-description"
                        value={activeBatch.website.metaDescription}
                        onChange={event => {
                          setActionFeedback(null);
                          updateBatchWebsite(activeBatch.id, current => ({...current, metaDescription: event.target.value}));
                        }}
                      />
                    </label>
                  </div>
                  <div className="admin-ai-actions">
                    <button
                      type="button"
                      className="admin-ai-primary-btn"
                      onClick={handleSaveWebsite}
                    >
                      Lưu thành bản nháp CMS &amp; mở Editor
                    </button>
                  </div>
                </div>
              )}

              {activeChannel !== 'website' && (
                <div
                  id={`ai-tabpanel-${activeChannel}`}
                  className="admin-ai-editor-form"
                  role="tabpanel"
                  aria-labelledby={`ai-tab-${activeChannel}`}
                >
                  <div className="admin-ai-social-meta">
                    <span>Số ký tự: <strong>{activeSocialText.length}</strong></span>
                    {activeChannel === 'tiktok' && <span>{AI_TIKTOK_SCRIPT_NOTE}</span>}
                  </div>
                  <label>
                    Nội dung {CHANNEL_LABELS[activeChannel]} (chỉnh sửa trực tiếp trước khi sao chép / lưu)
                    <textarea
                      name={`ai-${activeChannel}-text`}
                      rows={12}
                      value={activeSocialText}
                      onChange={event => {
                        setActionFeedback(null);
                        updateBatchSocial(activeBatch.id, activeChannel as AiSocialChannel, event.target.value);
                      }}
                    />
                  </label>
                  <div className="admin-ai-actions">
                    <button
                      type="button"
                      className="admin-ai-primary-btn"
                      onClick={() => void handleCopySocial(activeSocialText, 'editor')}
                    >
                      <Copy size={16} aria-hidden="true" /> Sao chép nội dung
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveSocial(activeChannel as AiSocialChannel)}
                    >
                      <BookmarkPlus size={16} aria-hidden="true" /> Lưu vào danh sách nháp mạng xã hội
                    </button>
                  </div>
                </div>
              )}

              {actionFeedback && (
                <div
                  role={actionFeedback.ok ? 'status' : 'alert'}
                  className={actionFeedback.ok ? 'admin-ai-feedback' : 'admin-ai-alert'}
                >
                  {actionFeedback.message}
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <section className="admin-card admin-ai-social-bank" aria-label="Danh sách nháp mạng xã hội trong phiên">
        <div className="admin-card-head">
          <h2 id="cms-social-bank" ref={bankHeading} tabIndex={-1}>Danh sách nháp mạng xã hội trong phiên ({cms.socialDrafts.length})</h2>
          <span className="admin-ai-info-note">Không tự động đăng bài · Reset phiên sẽ khôi phục về 0</span>
        </div>

        {bankFeedback && (
          <div
            role={bankFeedback.ok ? 'status' : 'alert'}
            className={bankFeedback.ok ? 'admin-ai-feedback' : 'admin-ai-alert'}
          >
            {bankFeedback.message}
          </div>
        )}

        {cms.socialDrafts.length === 0 ? (
          <p className="admin-ai-info-note">
            Chưa có bản nháp mạng xã hội nào được lưu trong phiên này. Hãy tạo nháp Facebook, Zalo hoặc Kịch bản TikTok rồi bấm <strong>Lưu vào danh sách nháp mạng xã hội</strong>.
          </p>
        ) : (
          <ul className="admin-ai-social-list">
            {cms.socialDrafts.map(draft => (
              <li key={draft.id} className="admin-ai-social-item">
                <div className="admin-ai-social-head">
                  <span className="admin-ai-badge admin-ai-badge--channel">{CHANNEL_LABELS[draft.channel]}</span>
                  <span className="admin-ai-badge admin-ai-badge--draft">{AI_SOCIAL_DRAFT_STATUS}</span>
                  <span className="admin-ai-info-note">
                    {draft.sourceRef.sourceId} · {draft.sourceRef.revisionId} · {draft.sourceRef.sourceTitle}
                  </span>
                </div>
                <pre className="admin-ai-social-preview">{draft.text}</pre>
                <div className="admin-ai-actions">
                  <button
                    type="button"
                    onClick={() => void handleCopySocial(draft.text, 'bank')}
                  >
                    <Copy size={16} aria-hidden="true" /> Sao chép lại
                  </button>
                  <button
                    type="button"
                    onClick={event => {
                      event.currentTarget.focus();
                      setInspectRef(draft.sourceRef);
                    }}
                  >
                    <Eye size={16} aria-hidden="true" /> Xem nguồn phiên bản đã dùng
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {inspectRef && (
        <Modal
          title={`Nguồn đã xuất bản · ${inspectRef.sourceId} (${inspectRef.revisionId})`}
          onClose={() => setInspectRef(null)}
        >
          <SnapshotViewer sourceRef={inspectRef} version={resolveSourceRevision(inspectRef)} />
        </Modal>
      )}
    </div>
  );
}
