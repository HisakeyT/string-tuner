# Issue対応状況

ロードマップの #1 → #10 の順で基盤・定義・解析・画面・設定・検証・公開設定を追加。

| Issue                                                                    | 対応                                                                                          | 残作業                     |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- | -------------------------- |
| [#1](https://github.com/HisakeyT/string-tuner/issues/1) 開発環境         | Docker、HMR、ESLint、型チェック、Vitest、構成・手順                                           | なし                       |
| [#2](https://github.com/HisakeyT/string-tuner/issues/2) 楽器・プリセット | 全27プリセット、音名・MIDI・周波数、全定義テスト                                              | なし                       |
| [#3](https://github.com/HisakeyT/string-tuner/issues/3) マイク           | 状態表示、実レート、権限・停止・解放、端末内処理                                              | なし                       |
| [#4](https://github.com/HisakeyT/string-tuner/issues/4) YIN              | 純粋関数、低音解析窓、補間、合成波形テスト                                                    | なし                       |
| [#5](https://github.com/HisakeyT/string-tuner/issues/5) 弦判定           | 自動・手動、セント差、±3 cents、変更時リセット                                                | なし                       |
| [#6](https://github.com/HisakeyT/string-tuner/issues/6) UI               | 画面案、モバイル画面、針式メーター、文字状態、スクリーンショット                              | なし                       |
| [#7](https://github.com/HisakeyT/string-tuner/issues/7) 基準音・設定     | 再生・停止・マイク排他、A4変更、検証付き保存、テーマ                                          | なし                       |
| [#8](https://github.com/HisakeyT/string-tuner/issues/8) 精度改善         | RMS・信頼度、中央値・ヒステリシス、倍音・範囲・負荷対策                                       | 実楽器・アンプでの検証     |
| [#9](https://github.com/HisakeyT/string-tuner/issues/9) テスト           | Vitest、Playwright、合成音源・モック、スクリーンショット、実機チェック表、CI                  | なし（実機は未検証と明記） |
| [#10](https://github.com/HisakeyT/string-tuner/issues/10) PWA・公開      | サブパス、Pages公開、manifest・アイコン、オフライン・更新テスト、HTTPS環境の操作・音声API確認 | なし                       |

検証の詳細と実機確認項目は [validation.md](validation.md) を参照。
