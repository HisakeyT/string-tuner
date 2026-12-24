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
    <footer style={{ padding: '16px 12px 80px', textAlign: 'center', fontSize: 12 }}>
      <details>
        <summary style={{ cursor: 'pointer' }}>プライバシーポリシー</summary>
        <section style={{ maxWidth: 640, margin: '12px auto', textAlign: 'left', lineHeight: 1.7 }}>
          <h2>プライバシーポリシー</h2>
          <p>本アプリは会員登録を必要としません。</p>
          <h3>アクセス解析</h3>
          <p>サービス改善のため、許可した場合に限り Google Analytics 4 を使用します。Cookie 等の識別子、閲覧ページ、利用環境、操作状況等が Google LLC に送信され、利用状況の分析に使用されます。広告目的の計測は有効にしません。</p>
          <h3>アプリ内のデータ</h3>
          <p>マイク音声は端末内で解析し、外部へ送信しません。楽器等の設定は端末内に保存されます。</p>
          <h3>許可・停止</h3>
          <p>アクセス解析は任意です。下の設定からいつでも停止でき、拒否してもアプリの機能は利用できます。選択は端末内に保存されます。既存の Cookie はブラウザーの設定から削除できます。</p>
          <p><a href="https://policies.google.com/technologies/partner-sites?hl=ja" target="_blank" rel="noopener noreferrer">Google によるデータの取り扱い</a></p>
          <p><a href="https://tools.google.com/dlpage/gaoptout?hl=ja" target="_blank" rel="noopener noreferrer">Google Analytics オプトアウト</a></p>
          <p>お問い合わせ：<a href="https://github.com/HisakeyT/string-tuner/issues" target="_blank" rel="noopener noreferrer">GitHub Issues</a>（公開のため個人情報は記載しないでください）。</p>
        </section>
      </details>
      {enabled && (
        <details>
          <summary style={{ cursor: 'pointer' }}>アクセス解析設定</summary>
          <p>任意のアクセス解析を許可すると、閲覧情報が Google に送信されます。</p>
          <button type="button" onClick={() => change(!consent)}>
            {consent ? 'アクセス解析を停止' : 'アクセス解析を許可'}
          </button>
          <p>現在：{consent ? '許可' : '停止（未許可）'}</p>
        </details>
      )}
      <a href="https://github.com/HisakeyT/string-tuner" target="_blank" rel="noopener noreferrer">GitHub</a>
    </footer>
  );
}
