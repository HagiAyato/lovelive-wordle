# lovelive-wordle / ラブライブ！スクールアイドル名前当てゲーム

GitHub Pagesで公開できる静的Webアプリです。HTML・CSS・JavaScript・CSVのみで動作し、サーバーやデータベースは不要です。

## 起動方法

`file://` で `index.html` を直接開くと、ブラウザの制限によりCSVを読み込めない場合があります。プロジェクトのルートで簡易HTTPサーバーを起動してください。

### Pythonがある場合

```bash
python -m http.server 8000
```

ブラウザで <http://localhost:8000> を開きます。

## アイドルデータの更新

`data/idols.csv` を編集します。ヘッダーは次の3項目で固定です。

```csv
name_kanji,name_kana,school
高坂穂乃果,こうさかほのか,音ノ木坂学院
園田海未,そのだうみ,音ノ木坂学院
```

- `name_kanji`: 正解発表に使う漢字氏名
- `name_kana`: 回答候補・正解判定に使うひらがな氏名
- `school`: 所属学校

`name_kana` は空欄不可・重複不可です。CSVに登録されていない名前は回答回数に含まれません。

> **データについて:** 同梱CSVは動作確認用のサンプル3名です。実際の全メンバー版CSVに差し替えてください。設計書で指定された「幻日のヨハネ -SUNSHINE in the MIRROR-」の除外や、高咲侑の例外登録など、メンバー範囲の確定はCSV側で管理します。

## GitHub Pagesで公開

1. このフォルダ内のファイルをGitHubリポジトリのルートへ配置します。
2. GitHubのリポジトリ設定で **Settings → Pages** を開きます。
3. **Deploy from a branch** を選び、公開するブランチと `/ (root)` を指定します。
4. 保存後、表示されたURLへアクセスします。

## 実装済み仕様

- CSV登録メンバーから毎回ランダムに1名を出題（連続出題あり）
- 最大6回の回答
- Unicodeコードポイント単位の文字数計算
- 緑→黄→灰の順で、重複文字数を考慮したWordle判定
- CSVにない入力・空欄は回答回数に含めず、ダイアログで通知
- CSV内の最長 `name_kana` を入力上限として自動取得
- 正解後・6回不正解後は入力を停止し、漢字氏名と所属学校を表示
- 「もう一度遊ぶ」で新しい問題を抽選
- PC・スマートフォン向けレイアウト

## ファイル構成

```text
lovelive-wordle/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── game.js
│   └── judge.js
├── data/
│   └── idols.csv
└── README.md
```
