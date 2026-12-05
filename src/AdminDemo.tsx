import {useEffect} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {useLocale} from './i18n';
import './admin-handoff.css';

export function AdminDemo() {
  const {search} = useLocation();
  const locale = useLocale();
  const siteBase = '/WebMinhDuc';

  const params = new URLSearchParams(search);
  if (!params.has('returnLocale')) {
    params.set('returnLocale', locale);
  }
  const qs = params.toString();
  const target = `${siteBase}/admin-demo/${qs ? `?${qs}` : ''}`;

  useEffect(() => {
    const isJsdom = typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
    if (!isJsdom && typeof window !== 'undefined') {
      window.location.replace(target);
    }
  }, [target]);

  return (
    <section className="admin-handoff" lang="vi" aria-labelledby="admin-handoff-heading">
      <h1 id="admin-handoff-heading">Đang chuyển sang Không gian quản trị CMS Demo V5.1</h1>
      <p className="admin-notice">
        CMS Demo V5.1 hoạt động độc lập tại đường dẫn chuyên biệt. Dữ liệu demo chỉ được lưu cục bộ trong bộ nhớ trình duyệt.
      </p>
      <div className="admin-handoff-actions">
        <a className="btn" href={target}>Mở CMS Demo V5.1</a>
        <Link className="btn btn-secondary" to="/">Về Website công khai</Link>
      </div>
    </section>
  );
}
