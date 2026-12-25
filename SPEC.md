# analog-clock 仕様書

## 1. 概要
閲覧者の端末の時刻を表示するアナログ時計の部品です。
`clock.js` 1ファイルで動き、ほかのライブラリは不要です。
Custom Elements と Shadow DOM に対応したブラウザで使えます。

## 2. 使い方
1. `clock.js` をサイトに置きます。
2. `<script src="clock.js"></script>` で読み込みます。
3. 表示したい場所に `<analog-clock></analog-clock>` を書きます。

大きさは親要素の幅に合わせて決まります（縦横比 1:1）。幅は親要素側で指定してください。
動く例は `sample.html` を開いてください。

### 同梱のファイル
| ファイル | 使い方 |
|---|---|
| tag.html | 2行だけのタグ。`clock.js` を同じ場所に置いて、HTML に貼ります |
| dynamic.html | テーマを選択欄で切り替え、ライト／ダークは端末の設定に合わせる例です |
| overlay.html | 画面の右下に半透明で重ね、下のボタンも押せる例です |
| sample.html | ページに時計を1つ置くだけの例です |
| index.html | テーマや設定をボタンで試せる見本ページです |

## 3. 属性
| 属性 | 値 | 未指定・不正な値のとき |
|---|---|---|
| theme | ClockTheme の値 | neon |
| mode | ClockMode の値 | テーマの標準（neon と steampunk は dark、ほかは light） |
| motion | ClockMotion の値 | tick |
| wobble | 0〜3 の数値 | 1（範囲外は 0 か 3 に丸めます） |
| color | カラーコード（`#rrggbb` か `#rgb`） | テーマの標準の色 |
| light | 光源の座標 `"x,y"` | `-0.7,-0.7`（左上） |
| opacity | 全体の透明度 `0`〜`1`（小さいほど透ける） | 1 |
| passthrough | 書くだけで有効。クリックやタップが下の要素に届く（`"false"` で無効） | 無効 |
| float | `top-left` `top-right` `bottom-left` `bottom-right` `center`。画面に固定して重ね、ページ内の場所を取らない | 通常の配置 |
| size | 幅（`30vmin`、`20%` などの CSS の値） | float 指定時は 30vmin、ほかは親の幅 |

color は枠と秒針の色を置き換えます。テーマにより歯車（neon, steampunk）、ロングシャドウ（flat）、時針（material）も変わります。

属性は実行中に変更でき、すぐに反映されます。

## 4. 定数
### ClockTheme
| 定数 | 値 | 見た目 |
|---|---|---|
| NEON | neon | 光る秒針と歯車 |
| CLASSIC | classic | 金枠と算用数字 |
| MINIMAL | minimal | 数字なし |
| STEAMPUNK | steampunk | 古い機械時計風。くすんだ真鍮、宝石の軸、滑らかに回る歯車、白い磨りガラス |
| SAKURA | sakura | 桜色とドット目盛り |
| FLUENT | fluent | すりガラスの角丸カード。後ろのページがぼける（後ろに色や絵がある場所向き） |
| FLAT | flat | フラット。単色の面と斜め45度のロングシャドウ。グラデーションなし |
| MATERIAL | material | Material 風。太い丸針と丸飾り |

### ClockColor（おすすめの色）
| 定数 | 値 | 色 |
|---|---|---|
| OCEAN | #1e88e5 | 青 |
| SKY | #29b6d8 | 水色 |
| EMERALD | #1abc9c | 青緑 |
| LEAF | #5a9e47 | 若葉色 |
| SUNSET | #ff8a3d | オレンジ |
| CORAL | #ef5b5b | 珊瑚色 |
| SAKURA | #ec6a94 | 桜色 |
| GRAPE | #8e5bb5 | 紫 |
| GOLD | #c9a227 | 金色 |
| SLATE | #546e7a | 青みの灰色 |

### ClockLight（光源の位置）
座標は時計の中心が `0,0` で、右と下がプラス、`1` と `-1` が盤面の端です。定数以外に `"0.3,-0.9"` のような値も指定できます。

TOP_LEFT / TOP / TOP_RIGHT / LEFT / CENTER / RIGHT / BOTTOM_LEFT / BOTTOM / BOTTOM_RIGHT

### ClockMode
LIGHT = light / DARK = dark

### ClockMotion
TICK = tick（カチカチ） / SWEEP = sweep（なめらか）

### ClockWobble（ばねの暴れ具合）
| 定数 | 値 | 動き |
|---|---|---|
| NONE | 0 | 震えずにぴたっと止まる |
| SOFT | 0.5 | 控えめ |
| NORMAL | 1 | 標準 |
| WILD | 2.5 | 大きく暴れる |

中間の値（例: 1.7）も指定できます。
sweep では秒針は震えません。分針と時針のばねには効きます。

## 5. JavaScript からの指定
定数は `clock.js` を読み込むと使えるようになります。

    const clock = document.querySelector('analog-clock');
    clock.setAttribute('theme', ClockTheme.MATERIAL);
    clock.setAttribute('mode', ClockMode.DARK);
    clock.setAttribute('wobble', ClockWobble.WILD);
    clock.setAttribute('color', ClockColor.OCEAN);
    clock.setAttribute('light', ClockLight.TOP_RIGHT);

## 6. 影
影の向きは light 属性で決まります（flat はロングシャドウの向きも変わります）。
タップやクリックでは変わりません。

## 7. 注意
- 独自の JavaScript を禁止しているサイトには設置できません。
- 時刻は閲覧者の端末の設定に従います。
