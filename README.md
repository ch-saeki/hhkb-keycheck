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
| `layouts.js` | 配列、DIP スイッチ、Fn レイヤーの定義 |
| `app.js` | 画面の組み立て、キー入力の処理、設定の保存 |

`layouts.js` の主な定義は次のとおりです。

| 名前 | 役割 |
|---|---|
| `MODELS` | 機種ごとの違い（選べる配列、Mac モードで使えない Fn の組み合わせ） |
| `LAYOUTS` | 配列定義 `[label, codes, width, class]`。`codes` は `\|` 区切りで、空なら検知不可。`label` が `null` なら隙間 |
| `DIPS` / `applyDip()` | DIP スイッチが ON のときの差分 |
| `fnFor()` | Fn レイヤー定義 |

localStorage のキーは `hhkb-layout`、`hhkb-dip`、`hhkb-custom`（配列と DIP の組ごと）です。

## テスト

Node.js が必要です。テストは Playwright がダウンロードする Chromium、Firefox、WebKit で実行します。

```sh
npm install
npx playwright install
npm test
```

テストは模擬入力で画面の動作を確認します。実機がどの code を送るかは確認できません。

全テストが通ったブラウザにチェックを付けています（2027年1月1日、macOS 上の Playwright）。

- [x] Chromium
- [x] Firefox
- [x] WebKit

## DIP スイッチ

| 配列 | SW | ON の動作 |
|---|---|---|
| 英語 | 2 | Mac モード（SW1 は OFF）。Delete は BS になる |
| 英語 | 3 | Delete が BS になる |
| 英語 | 4 | 左◇が Fn になる |
| 英語 | 5 | ◇と Alt を入れ替える |
| 日本語 | 1 | Mac モード |
| 日本語 | 2 | Control が英数、左 Fn が Ctrl になる |
| 日本語 | 3 | BS が Del になる |
| 日本語 | 4 | ↑が Shift、↓が◇、←が Del、→が Ctrl になる |
| 日本語 | 5 | 左◇と左 Alt を入れ替える |

## 実機確認の状況

全項目を確認した機種にチェックを付けます。

- [ ] Professional HYBRID Type-S
  - [ ] 日本語配列、Mac
    - Kana キーは `MetaRight`（右 Command）で反応します。
    - `Lang1`（KanjiMode）と `Lang2`（Eisu）がログに出ます。
    - 半/全は Caps Lock を送ります。システム設定の修飾キーで Caps Lock を右 Command に置き換えた Mac では `MetaRight` になります。
  - [ ] 英語配列
  - [ ] Windows モードと Windows OS
  - [ ] Control の位置が送る code（`CapsLock` か `Lang2` か）
  - [ ] Windows モードで半/全が `Backquote` になるか
  - [ ] Mac で Fn+I/O/P が F13〜F15 として届くか
  - [ ] 英語 SW4 と SW5 を両方 ON にしたときの Fn の位置
  - [ ] 日本語 SW4 の Shift と Ctrl が左右どちらか
  - [ ] Fn レイヤー全般
- [ ] Professional HYBRID
- [ ] Professional Classic Type-S
- [ ] Professional Classic

## 注意

- macOS では、Meta を押している間に離したキーの `keyup` が届かないことがあります。このツールは Meta を離した時点で押下状態を消します。
- OS が予約しているキー（Win、Alt+Tab、PrintScreen など）は、OS 側の動作を止められない場合があります。

## 今後の予定

- Studio への対応は後で検討します。当面は HHKB だけです。
- Classic と Classic Type-S は、公式の取扱説明書をもとに追加しました。実機で確認します。
- 多機種対応と、機種定義を JSON に分ける案は未決定です。

## 参考

- [anysweb キーチェック](https://anysweb.co.jp/keycheck/)
- [日本語配列の画像](https://happyhackingkb.com/jp/products/image/leaflet/projp_keytop_w_l.jpg)
- [DIP スイッチの解説](https://happyhackingkb.com/jp/life/hhkb_life25.html)
- [配列と Mac モードの解説](https://happyhackingkb.com/jp/life/hhkb_life16.html)
- [HYBRID 日本語配列の取扱説明書](https://origin.pfultd.com/downloads/hhkb/manual/P3PC-6651-04.pdf)
- [Classic Type-S 日本語配列の取扱説明書](https://origin.pfultd.com/downloads/hhkb/manual/P3PC-7551-01.pdf)
- [Classic 英語配列の取扱説明書](https://origin.pfultd.com/downloads/hhkb/manual/P3PC-6661-06EN.pdf)

## ライセンス

[MIT](LICENSE)
