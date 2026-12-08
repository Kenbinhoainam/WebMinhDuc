import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  DEMO_BRIDGE_STORAGE_KEY,
  isDemoPreviewMode,
  isDraftPreviewMode,
  readDemoBridge,
  stripDemoPreviewParam,
  type DemoBridgePayload,
} from './cms-demo-bridge';
import { useLocale, useTranslation } from './i18n';
import './demo-preview.css';

export function useClientDemoBridge(): { demoPreview: boolean; bridge: DemoBridgePayload | null } {
  const { search } = useLocation();
  const demoPreview = isDemoPreviewMode(search);
  const [bridge, setBridge] = useState<DemoBridgePayload | null>(null);

  useEffect(() => {
    if (!demoPreview) {
      setBridge(null);
      return undefined;
    }
    const sync = () => setBridge(readDemoBridge());
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === DEMO_BRIDGE_STORAGE_KEY) sync();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [demoPreview]);

  return { demoPreview, bridge };
}

export function DemoPreviewBanner({ cmsSection = 'dashboard' }: { cmsSection?: string }) {
  const location = useLocation();
  const locale = useLocale();
  const t = useTranslation();
  const previewDraft = isDraftPreviewMode(location.search);
  const baseUrl = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/WebMinhDuc/';
  const siteBase = baseUrl.replace(/\/+$/, '');
  const cmsHref = `${siteBase}/admin-demo/${cmsSection ? `?section=${encodeURIComponent(cmsSection)}&returnLocale=${locale}` : `?returnLocale=${locale}`}`;
  const exitTo = stripDemoPreviewParam(location.pathname, location.search, location.hash);

  const toggleSearch = (() => {
    const p = new URLSearchParams(location.search);
    p.set('demoPreview', '1');
    if (previewDraft) p.delete('previewDraft');
    else p.set('previewDraft', '1');
    return `${location.pathname}?${p.toString()}${location.hash}`;
  })();

  return (
    <aside
      className="demo-preview-banner"
      data-preview-mode={previewDraft ? 'draft' : 'published'}
      role="region"
      aria-label={t({
        vi: 'Chế độ xem trước Demo CMS',
        en: 'CMS Demo Preview Mode',
        zh: 'CMS 演示预览模式',
        ko: 'CMS 데모 미리보기 모드',
        ja: 'CMS デモプレビューモード',
      })}
    >
      <div className="demo-preview-banner-inner">
        <div className="demo-preview-banner-copy">
          <span className="demo-preview-badge">
            {previewDraft ? 'CMS Demo Draft Preview' : 'CMS Demo Preview'}
          </span>
          <span>
            {previewDraft
              ? t({
                  vi: 'Đang hiển thị BẢN NHÁP (Draft) cục bộ chưa xuất bản từ CMS Demo. Bản công khai chính thức không bị thay đổi.',
                  en: 'Showing unpublished browser-local CMS Demo DRAFT content. Default public website content remains protected.',
                  zh: '正在显示此浏览器中的未发布 CMS 演示草稿。公开网站默认内容保持不变。',
                  ko: '이 브라우저의 게시되지 않은 CMS 데모 초안을 미리 보고 있습니다. 기본 공개 콘텐츠는 변경되지 않습니다.',
                  ja: 'このブラウザの未公開 CMS デモ下書きを表示しています。通常の公開ページは変更されません。',
                })
              : t({
                  vi: 'Đang hiển thị bản xem trước kết hợp nội dung đã xuất bản trong trình duyệt này. Nội dung công khai mặc định không bị thay đổi.',
                  en: 'Showing browser-local CMS Demo published items. Default public website content remains protected.',
                  zh: '正在显示此浏览器中的 CMS 演示发布内容。公开网站默认内容保持不变。',
                  ko: '이 브라우저의 CMS 데모 게시 콘텐츠를 미리 보고 있습니다. 기본 공개 콘텐츠는 변경되지 않습니다.',
                  ja: 'このブラウザで公開された CMS デモ内容を表示しています。通常の公開ページは変更されません。',
                })}
          </span>
        </div>
        <div className="demo-preview-banner-actions">
          <Link className="demo-preview-cms-link" to={toggleSearch}>
            {previewDraft
              ? t({
                  vi: 'Xem bản đã xuất bản',
                  en: 'View published preview',
                  zh: '查看已发布预览',
                  ko: '게시된 미리보기 보기',
                  ja: '公開プレビューを見る',
                })
              : t({
                  vi: 'Xem bản nháp (Draft)',
                  en: 'View draft preview',
                  zh: '查看草稿预览',
                  ko: '초안 미리보기 보기',
                  ja: '下書きプレビューを見る',
                })}
          </Link>
          <a className="demo-preview-cms-link" href={cmsHref}>
            {t({
              vi: 'Quay lại CMS Demo',
              en: 'Back to CMS Demo',
              zh: '返回 CMS 演示',
              ko: 'CMS 데모로 돌아가기',
              ja: 'CMS デモに戻る',
            })}
          </a>
          <Link className="demo-preview-exit" to={exitTo}>
            {t({
              vi: 'Thoát xem trước',
              en: 'Exit preview',
              zh: '退出预览',
              ko: '미리보기 종료',
              ja: 'プレビューを終了',
            })}
          </Link>
        </div>
      </div>
    </aside>
  );
}
