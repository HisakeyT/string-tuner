# String Tuner

React / TypeScript / Vite / MUIによる、ギター・ベース用の静的Webチューナー。

## 開発

Node.js 24を使用。

```sh
npm ci
npm run dev
# または
docker compose up --build
```

http://localhost:5173/string-tuner/ を開く。ソース変更はHMRで反映される。
ポートが使用中の場合は `DEV_PORT=5178 docker compose up --build` で変更できる。
依存関係を変更した場合は `docker compose down -v` 後に再ビルドする。

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm run preview
# ブラウザーテスト（初回のみChromiumのインストールが必要）
npx playwright install chromium
npm run e2e
```

## 構成

- `src/components`: 表示と操作部品
- `src/hooks`: Reactとブラウザー機能のライフサイクル
- `src/lib/audio`: マイク入力・基準音再生
- `src/lib/pitch`: 波形からの音程検出・平滑化
- `src/lib/music`: 音名・周波数・弦判定の純粋関数
- `src/constants`: 楽器とプリセット定義
- `src/types`: 共通データ型
- `e2e`: Playwrightによるブラウザーテスト

カスタムチューニング・メトロノームは対象外。

## 利用方法と対応楽器

1. 楽器・弦数とチューニングを選択する。
2. 「マイクを開始」を押してマイク利用を許可し、弦を1本ずつ鳴らす。
3. 「低い」は弦を締め、「高い」は緩める。±3 centsで「一致」と表示する。
4. 自動判定が安定しない場合は弦ボタンを押して手動モードにする。

アコギ・エレキ6弦はStandard、半音下げ、全音下げ、Drop D/C♯/C/B、Open D/G、DADGAD。
4弦ベースはStandard、半音下げ、全音下げ、Drop D/C。5・6弦ベースはStandard。
弦ボタンは低音から高音の順。基準音は手動選択弦、自動検出弦、未検出時は最低音弦を再生する。
基準音は小音量で3秒間再生し、マイクを停止する。マイクを再開すると基準音を停止する。
A4は400〜480Hz（初期440Hz）。楽器・プリセット・A4・テーマはこの端末のlocalStorageに保存する。
保存が拒否されても測定できる。タブを非表示にするとマイクは停止し、再開は手動で行う。

## 音声解析と制約

音声はWeb Audio APIで端末内処理し、録音保存・サーバー送信しない。外部CDNや解析サービスは使用しない。
マイクはHTTPSまたはlocalhostが必要。LAN上のHTTPアドレスでは利用できない。
自動ゲイン・ノイズ抑制・エコー除去は無効化を要求するが、端末によって反映されないことがある。

8192サンプルの波形を取得し、YINの差分関数・累積平均正規化・閾値0.12・放物線補間で基本周波数を計算する。
RMS 0.003未満、信頼度0.88未満、楽器・プリセットの範囲外の音は除外する。
解析は約80ms間隔（処理時間を加算）、UIも最大約12回/秒で更新する。
5フレームの中央値で単発の倍音誤検出を抑え、弦切替は35 cents以上の優位差が3フレーム続いた場合に行う。
高域ノイズを平均化し、約12kHzを下限としたサンプルレートに間引いてからYINを計算し、解析負荷を抑える。
3フレーム連続の無検出で表示をクリアする。設定・モード・選択弦の変更時は履歴を破棄し、古い波形を200ms待って除外する。

ベースのB0約30.9HzやDrop CのC1約32.7Hzも解析対象。端末内蔵マイクの低域特性によって検出できない場合がある。
エレキやベースはアンプから小さめの音量で鳴らし、歪み・エフェクトを控える。複数弦を同時に鳴らすと安定しない。
基本音がほぼ存在しない波形や極端な倍音優勢ではオクターブ誤判定が残り、完全な補正はできない。
ギターの高い弦と低い弦の倍音は同じ周波数になり得るため、無条件なオクターブ補正は行わない。
実機での精度・アンプ使用・Android Chrome/iOS Safariは未検証。詳細は[検証記録](docs/validation.md)を参照。

## PWAと公開

公開先: https://hisakeyt.github.io/string-tuner/ （Pagesの有効化・デプロイ後に利用可能）。
GitHubのSettings → Pages → Build and deploymentでSourceをGitHub Actionsに設定し、`main`へpushする。
`.github/workflows/pages.yaml` が型チェック・Lint・テスト・ビルド後にデプロイする。
ブランチの実装を反映する場合も、PRのマージは明示的な指示がある場合に行う。

本番ビルドのbaseは `/string-tuner/`。初回オンラインアクセス後はアプリ本体・プリセットをキャッシュしてオフラインで使用できる。
ブラウザーのインストール操作（iOSでは「ホーム画面に追加」）からPWAとして利用できる。
キャッシュの削除やOSによるストレージ回収後は再度オンラインで開く必要がある。
新版のService Worker検出時に「更新」を表示する。押すとマイク・基準音を停止して新版に切り替える。
旧キャッシュは更新後に削除する。再訪時に更新を確認し、測定中の強制リロードは行わない。

開発サーバーではService Workerを登録しない。PWAの確認には `npm run build && npm run preview` を使用する。
E2Eは本番ビルドを `/string-tuner/` で配信し、マイクモック・オフライン再読込を検証する。
PWAビルドの間接依存globは、既知の問題を回避するため `overrides` で修正版15系に固定している。
