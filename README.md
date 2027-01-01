# HHKB キーチェッカー

HHKB Professional HYBRID、Classic Type-S、Classic のキー入力をブラウザで確認するツールです。個人が作成した非公式ツールで、PFU・HHKB の公式提供ではありません。

https://ch-saeki.github.io/hhkb-keycheck/

## 使い方

- 上の URL か、手元の `index.html` をブラウザで開きます。
- 機種と、英語配列か日本語配列を選び、実機の DIP スイッチに合わせてチェックを入れます。
- キーを押すと、画面の同じキーが緑になります。
- 表示と入力がずれるときは「割り当てモード」を押し、画面のキーをクリックしてから実機のキーを押します。
- Mac の修飾キー設定や公式のキーマップ変更ツールで割り当てを変えている場合は、初期状態に戻すか、割り当てモードで合わせます。同じ code を送るキーは区別できず、Fn レイヤーの一覧は割り当てモードで変えられません。

Fn キー単体はブラウザで検知できません。Fn レイヤーの反応で確認してください。

## 機能

- HYBRID / Type-S、Classic Type-S、Classic の切り替え（Classic は英語配列のみ）
- 英語配列（60キー）と日本語配列（69キー）
- DIP スイッチの切り替え
- 本体色（白、墨）の切り替え
- 確認数の表示、Fn レイヤーの確認、入力ログ
- チャタリング疑いの表示（キーを離して30ms未満で再入力した場合）

## 構成

依存もビルドもありません。`index.html` をブラウザで開くと動きます。

| ファイル | 内容 |
|---|---|
| `index.html` | 画面の骨組みと注意書き |
| `style.css` | 見た目 |
| `favicon.svg` | タブのアイコン |
| `og.png` | SNS にリンクを貼ったときの画像 |
| `layouts.js` | 配列、DIP スイッチ、Fn レイヤーの定義 |
| `app.js` | 画面の組み立て、キー入力の処理、設定の保存 |

## テスト

Node.js が必要です。テストは Playwright がダウンロードする Chromium、Firefox、WebKit で実行します。

```sh
npm install
npx playwright install
npm test
```

テストは模擬入力で画面の動作を確認します。実機がどの code を送るかは確認できません。

Playwright 1.66.1 の内蔵ブラウザのうち、以下で全テストが通ることを確認しています（macOS）。

- [x] Chromium
- [x] Firefox
- [x] WebKit

## 実機確認の状況

全項目を確認した機種にチェックを付けます。

- [ ] Professional HYBRID Type-S
- [ ] Professional HYBRID
- [ ] Professional Classic Type-S
- [ ] Professional Classic

## ドキュメント

- [実機確認の詳細](docs/device-check.md)
- [開発メモ](docs/development.md)（コードの定義、DIP スイッチ、注意、今後の予定、参考リンク）

## ライセンス

[MIT](LICENSE)
