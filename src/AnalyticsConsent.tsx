import { useEffect, useState } from 'react';

const id = (import.meta as ImportMeta & { env: { PROD: boolean; VITE_GA_MEASUREMENT_ID?: string } }).env;
const measurementId = id.VITE_GA_MEASUREMENT_ID ?? '';
const enabled = id.PROD && /^G-[A-Z0-9]+$/.test(measurementId);
const key = 'string-tuner:analytics-consent';
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
const analytics = window as AnalyticsWindow;
let initialized = false;
let lastPage = '';
function readConsent(): boolean {
  try { return localStorage.getItem(key) === 'yes'; } catch { return false; }
}
function pageView() {
  if (!enabled || !readConsent() || !initialized) return;
  const hash = ['#home', '#hand', '#fu', '#fu-reference', '#score-reference', '#yaku-reference'].includes(location.hash) ? location.hash : '';
  const page = location.origin + location.pathname + hash;
  if (page === lastPage) return;
  lastPage = page;
  analytics.gtag?.('event', 'page_view', { page_location: page, page_title: 'string-tuner', page_referrer: '' });
}
function start() {
  if (!enabled || !readConsent()) return;
  if (!initialized) {
    analytics.dataLayer = analytics.dataLayer ?? [];
    analytics.gtag = function () { analytics.dataLayer?.push(arguments); };
    analytics.gtag('js', new Date());
    analytics.gtag('config', measurementId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: location.origin + location.pathname, page_referrer: '' });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(script);
    initialized = true;
  }
  pageView();
}
export function AnalyticsConsent() {
  const [consent, setConsent] = useState(readConsent);
  useEffect(() => {
    if (!enabled || !consent) return;
    start();
    window.addEventListener('hashchange', pageView);
    window.addEventListener('popstate', pageView);
    return () => {
      window.removeEventListener('hashchange', pageView);
      window.removeEventListener('popstate', pageView);
    };
  }, [consent]);
  if (!enabled) return null;
  function change(value: boolean) {
    try { localStorage.setItem(key, value ? 'yes' : 'no'); } catch { return; }
    if (!value && initialized) {
      Object.assign(window, { ['ga-disable-' + measurementId]: true });
      location.reload();
      return;
    }
    setConsent(value);
  }
  return (
    <aside aria-label="アクセス解析設定" style={{ padding: 12, textAlign: 'center' }}>
      <p>任意のアクセス解析（Google Analytics）を許可すると、ページ閲覧情報がGoogleに送信されます。</p>
      <button type="button" onClick={() => change(!consent)}>
        {consent ? 'アクセス解析を停止' : 'アクセス解析を許可'}
      </button>
    </aside>
  );
}
