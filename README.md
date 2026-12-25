# analog-clock

HTML に貼るだけで使える、着せ替えアナログ時計です。`clock.js` 1ファイルで動き、ほかのライブラリは不要です。

## 使い方

```html
<script src="clock.js"></script>
<analog-clock theme="neon"></analog-clock>
```

## 特徴

- 8テーマ：neon / classic / minimal / steampunk / sakura / fluent / flat / material
- ライト／ダーク、カチカチ／なめらかの切り替え
- 針のばねの暴れ具合、メインの色、光源の位置、透明度を指定可能
- 画面への重ね表示と、クリックの通過に対応

属性と定数の一覧は [SPEC.md](SPEC.md) を参照してください。

## サンプル

| ファイル | 内容 |
|---|---|
| index.html | 設定をボタンで試せる見本ページ |
| sample.html / tag.html | 時計を置くだけの例 |
| dynamic.html | テーマを切り替え、端末のライト／ダーク設定に合わせる例 |
| overlay.html | 画面に重ね、下のボタンも押せる例 |

## ライセンス

[MIT License](LICENSE) © Konpeitou
