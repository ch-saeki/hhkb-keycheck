# 開発メモ

## コードの定義と保存先

`layouts.js` の主な定義は次のとおりです。

| 名前 | 役割 |
|---|---|
| `MODELS` | 機種ごとの違い（選べる配列、Mac モードで使えない Fn の組み合わせ） |
| `LAYOUTS` | 配列定義 `[label, codes, width, class]`。`codes` は `\|` 区切りで、空なら検知不可。`label` が `null` なら隙間 |
| `DIPS` / `applyDip()` | DIP スイッチが ON のときの差分 |
| `fnFor()` | Fn レイヤー定義 |

localStorage のキーは `hhkb-layout`、`hhkb-model`、`hhkb-color`、`hhkb-dip`、`hhkb-custom`（配列と DIP の組ごと）です。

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
