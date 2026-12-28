# Base36.4

[English](README.md)　|　[ブラウザで見る・自分のプログラムを詰める](https://harukaappscreate.github.io/base36.4/)（右上のボタンで日本語になります）

JavaScript のプログラムを、QR コードの**英数字モード**で書ける文字を中心にした URL に変える、符号化の方法と道具です。

URL を「base64url → DEFLATE → JavaScript として実行」の順に開くサイトなら、**開く側を変えずに**使えます。

*Base36.4 packs a JavaScript program into a base64url / raw-DEFLATE payload whose data part uses only `A-Z`, `0-9` and `-`, so a QR code can store it in alphanumeric mode (5.5 bits per character instead of 8). The number system has redundant digits and a non-integer base (about 36.4), and the encoder searches for a representation that meets the character constraint. No changes are needed on the reading side.*

![前は QR 2 個、後は 1 個](images/before_after.png)

## 結果

ゲームエンジン [Playload](https://kitao.dev/playload/) の作品 6 本が、QR コード 1 個（Version 40、誤り訂正 L、上限 23,648 ビット）に入りました。

| 作品 | データ（前） | データ（後） | QR（前） | QR（後） |
|---|---|---|---|---|
| SHOGI 9x9 | 2,768 B | 2,958 B | 29,796 ビット | 23,194 ビット |
| REVERSI | 2,777 B | 2,865 B | 29,892 | 22,512 |
| Pseudo 3D Racer | 2,787 B | 2,960 B | 29,996 | 23,180 |
| Cube Maze 3D | 2,811 B | 2,950 B | 30,252 | 23,099 |
| PL-8 CPU | 2,717 B | 2,999 B | 29,252 | 23,459 |
| reveal. | 2,732 B | 2,998 B | 29,412 | 23,443 |

データのバイト数は増えています。減ったのは、QR に書くためのビット数です。

「後」の URL と QR の画像は [`results/`](results/) にあります。これは、作品ごとに細かく調整した版です（底は、5 本が 36.4、SHOGI が 36.1）。下の道具だけで作ると、少し大きくなります（「道具だけの結果」を見てください）。

## しくみ

1. データを「小さな復号プログラム」と「ゲーム本体」に分けます。
2. ゲーム本体を、次の文字の予想と算術符号で、1 つの大きな数にします。
3. その数を、**1 桁に 62 種類の数字を使える、底が約 36.4 の数**として書きます。数字の種類が底より多いので、同じ数の書き方がたくさんできます。
4. その中から、base64url にしたときに `A-Z 0-9 -` の 37 種類だけになる書き方を探します。

底を整数にすると、書き方どうしが同じ値に合流して、選べる道が増えません。整数でない底なら、値が少しずれるので、道が残ります。読む側は `x = x * 36.4 + 次の数字` を計算するだけです。

![底ごとの、最後まで届いた回数](images/bases.png)

## 使い方

Node.js 20 以降で使います（22 で動作を確かめました）。

```sh
# 1. URL を作る
node base364.mjs examples/racer.js --prefix "HTTPS://KITAO.DEV/playload/#1." --out racer

# 2. QR コードの画像を作る（最初に 1 回だけ npm install）
npm install
node make_qr.mjs racer.segments.json racer.png
```

`base364.mjs` は、ほかの部品を使いません。`make_qr.mjs` だけが、QR の絵を描くために [qrcode](https://www.npmjs.com/package/qrcode)（MIT）を使います。

URL だけをふつうの QR 作成サイトに入れると、全部がバイトモードになって入らないことがあります。`racer.segments.json` に、どこをどのモードで書くかが入っています。

| 指定 | 意味 |
|---|---|
| `--prefix` | URL の、データより前の部分。大文字で書いても開ける所は、大文字にすると小さくなります |
| `--base` | 底を決める（省くと、大きい方から順に試します） |
| `--model` | 予想の設定（JSON）。`base364.mjs` の `DEFAULT` と同じ形です |
| `--out` | 出力の名前 |

### 入力の約束

- 1 行目が `//` のコメントなら、そのまま先頭に残します（Playload の `// @title …` のため）。
- 本体は `eval` で実行します。外から見えてほしいものは、宣言を付けずに書きます。Playload の場合は、`function tick(){…}` を `tick=()=>{…};` にします。
- 先に terser などで短くしておいてください。この道具は、変数の名前の付けかえや、式の書きかえをしません。
- ASCII 以外の文字（日本語など）は `\uXXXX` に直します。文字列の中だけで使ってください。

### 道具だけの結果

`examples/` の入力を、設定を変えずにこの道具だけで変えた結果です。入力は、作品ごとに短く書きかえた後のものです。

| 入力 | QR のビット数 | 1 個に入るか |
|---|---|---|
| `minesweeper.js` | 17,090 | 入る（Version 34） |
| `reversi.js` | 23,318 | 入る |
| `racer.js` | 23,377 | 入る |
| `cube.js` | 23,556 | 入る |
| `shogi.js` | 23,674 | **入らない**（26 ビット多い） |
| `pl8.js` | 23,871 | **入らない** |
| `reveal.js` | 23,920 | **入らない** |

`results/` の版は、復号プログラムの変数の名前、予想の設定、ゲーム本体の名前を、1 本ずつ長く探して選んでいます。その探すプログラムは、このリポジトリに入れていません。

## 実験

- [`experiment/results.csv`](experiment/results.csv)：6 本 × 底 19 種類 × 印の位置 5 通りの結果です。整数でない底 35.9、35.5、34.5 は 90 回中 90 回、36〜20 から選んだ 11 種類の整数の底は 330 回中 0 回、最後まで届きました。整数の 18 は 30 回中 6 回、16 は 5 回届きました。
- `experiment/compare_bases.mjs`：同じことを簡単な条件で試すプログラムです。上の表とは条件が違うので、数は同じになりません。`racer.js` では、整数でない底は 24 回中 23 回、整数の底は 48 回中 1 回（底 20）届きました。**整数の底では絶対にできない、という意味ではありません。**
- `experiment/growth.mjs`：37 種類だけで書ける書き方が、1 桁ごとに平均で何倍になるかを計算します。最大は約 36.5 倍です。底がこれより小さければ、道は平均として増えていきます。

```sh
node experiment/compare_bases.mjs examples/racer.js 36.2,35.5,36,35,32,28
node experiment/growth.mjs
```

## 確かめたこと

- `results/` の 6 本は、4 種類の読み取りプログラム（zbar、OpenCV、jsQR、ZXing）で、URL が全文字一致しました。
- `results/` の 6 本を、元の版と同じ操作で 3,600 コマずつ、3 通り以上、Playload v0.9.7 のエンジンで動かしました。画面と音の命令が全部一致しました。
- 上の表の 6 本（道具だけの版）も、1,200 コマずつ 2 通りで、同じように一致しました。
- 手元の iPhone 1 台と Android 2 台で、QR を読んで遊べることを確かめました（全部の作品を、全部の端末で試したわけではありません）。

## 知っておいてほしいこと

- **始まるまでに、復号の時間がかかります。** JavaScript の最適化を使わない設定のブラウザでは、とくに遅くなります。
- その設定の Android の Chrome では、6 本のうち 4 本が動きました。Cube Maze 3D は途中で止まり、SHOGI は最初から動きませんでした。同じ端末では、元の版も 2 本とも途中で止まりました。原因は分かっていません。
- **Version 40 の QR は、とても細かいです。** 画面に大きく表示して読んでください。小さいと、標準のカメラでは読めないことがあります。
- 読む側も自分で作れるなら、[Base45](https://www.rfc-editor.org/rfc/rfc9285) などの簡単な方法で、同じくらい入ります。
- 短いプログラムでは得をしません。復号プログラムも一緒に入るからです。試したところでは、短くしたあとのコードで約 2,000 文字から得になりました。
- 復号には `eval` を使います。`eval` を禁止しているサイトでは動きません。

## 先行例と詳しい説明

部品になる考えには、先行例があります。2026 年 12 月 27 日に調べた範囲では、同じ方式は見つかりませんでした。先行例の一覧と、書く手順の詳しい説明は、Qiita の記事にあります：[Playload研究ノート #7 大きめのゲームを QR コード 1 個に入れる ― 底が 36.4 の「Base36.4」](https://qiita.com/haruka_apps/items/20069f6474ddaad66e04)

## ライセンスと注意

- MIT License（[LICENSE](LICENSE)）。`examples/` と `results/` の作品も、haruka_apps の作品です。
- これは個人の研究です。Playload の公式のものではありません。
- ページと道具が使う部品の著作権は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) にあります。QRコードは株式会社デンソーウェーブの登録商標です。
- 動作は保証しません。使うときは、自分の環境で確かめてください。
- この研究と測定は、AI（Claude）と一緒に行いました。
