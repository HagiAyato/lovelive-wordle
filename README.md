# School iDLE - ラブライブ！スクールアイドル名前当てゲーム

ラブライブ！シリーズのスクールアイドル名を、最大6回の回答で当てる静的Webアプリです。ブラウザ上で `data/idols.csv` を読み込み、サーバーやデータベースなしで動作します。

公開版: <https://hagiayato.github.io/lovelive-wordle/>

## 現在の実装

- `data/idols.csv` に登録されたアイドルから正解をランダムに1名選択
- 最大6回まで回答
- 回答欄は単一のテキスト入力
- 入力上限はCSV内の最長ふりがな氏名のコードポイント数（現在は15文字）
- CSVに登録されたふりがな氏名だけを有効な回答として受付
- 未登録・空欄の回答は履歴と回答回数に加算しない
- 緑（文字と位置が一致）、黄（文字は存在するが位置が違う）、灰（文字なし）のWordle方式判定
- 重複文字を重複数を考慮して判定
- 終了時に正解の漢字氏名・ふりがな・所属を表示
- 結果をXへ投稿、または投稿文をクリップボードへコピー
- もう一度遊ぶで新しい問題を開始
- GitHub Pagesおよび簡易HTTPサーバーでの利用を想定

## 起動方法

ブラウザの制限により、`file://`で直接開くとCSVを読み込めない場合があります。プロジェクトルートから簡易HTTPサーバーを起動してください。

### Pythonがある場合

```bash
cd lovelive-wordle
python -m http.server 8000
```

ブラウザで <http://localhost:8000> を開きます。

## データ形式

`data/idols.csv` は次のヘッダーを使用します。

```csv
name_kanji,name_kana,school
高坂穂乃果,こうさかほのか,音ノ木坂学院
園田海未,そのだうみ,音ノ木坂学院
渡辺曜,わたなべよう,浦の星女学院
```

- `name_kanji`: 正解発表に使う漢字氏名
- `name_kana`: 有効な回答候補および正解判定に使うふりがな氏名
- `school`: 正解発表に使う所属

必須カラム、空欄、ふりがな氏名の重複を読み込み時に検証します。`name_kana` はひらがなとして登録し、現在はカタカナからひらがなへの変換は行いません。入力はNFC正規化後に前後の空白を除いて比較します。

> 現在のCSVは、サイト内の出題対象として管理されているデータです。幻日のヨハネ関連キャラクターを除外し、高咲侑を含む構成になっています。公式サイト上の最新メンバーと完全に同期されているかは、運用時に確認が必要です。

## GitHub Pagesで公開

リポジトリのルートにこのアプリを配置し、GitHubのリポジトリ設定で **Settings → Pages** を開きます。公開元を対象ブランチの `/ (root)` に設定してください。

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
├── docs/
│   └── lovelive-wordle-design.md
├── README.md
└── _config.yml
```

- `index.html`:画面構造、説明、入力、履歴、結果、共有操作、ダイアログ
- `css/style.css`:レイアウトとレスポンシブデザイン
- `js/main.js`:初期化、CSV読み込み、画面描画、共有操作
- `js/game.js`:CSVパース、ゲーム状態、回答検証、正解抽選
- `js/judge.js`:正規化と重複文字を考慮した判定

詳細は [docs/lovelive-wordle-design.md](docs/lovelive-wordle-design.md) を参照してください。
