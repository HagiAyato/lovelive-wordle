/* CSVデータの読み込みとゲーム状態の管理。 */
(function (global) {
  "use strict";

  const MAX_ATTEMPTS = 6;

  /**
   * CSVの1行をパースしてフィールドの配列を返す（引用符対応）。
   * @param {string} line CSVの1行
   * @returns {string[]} フィールドの配列
   */
  function parseCsvLine(line) {
    const fields = [];
    let field = "";
    let quoted = false;
    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];
      if (char === '"') {
        if (quoted && line[i + 1] === '"') { field += '"'; i += 1; }
        else quoted = !quoted;
      } else if (char === "," && !quoted) {
        fields.push(field); field = "";
      } else field += char;
    }
    fields.push(field);
    return fields;
  }

  /**
   * CSVテキストをパースしてアイドルデータの配列を返す。
   * @param {string} csvText CSVテキスト
   * @returns {Array<{name_kanji: string, name_kana: string, school: string}>} アイドルデータの配列
   */
  function parseIdolsCsv(csvText) {
    const lines = String(csvText).replace(/^\uFEFF/, "").split(/\r?\n/).filter(line => line.trim() !== "");
    if (lines.length < 2) throw new Error("CSVにアイドルデータがありません。");
    const headers = parseCsvLine(lines[0]).map(value => value.trim());
    const required = ["name_kanji", "name_kana", "school"];
    for (const key of required) {
      if (!headers.includes(key)) throw new Error(`CSVに必須カラム「${key}」がありません。`);
    }
    const indexes = Object.fromEntries(required.map(key => [key, headers.indexOf(key)]));
    const idols = [];
    const seenKana = new Set();

    for (let i = 1; i < lines.length; i += 1) {
      const values = parseCsvLine(lines[i]);
      const idol = {
        name_kanji: (values[indexes.name_kanji] ?? "").trim(),
        name_kana: WordleJudge.normalizeKana(values[indexes.name_kana] ?? ""),
        school: (values[indexes.school] ?? "").trim()
      };
      if (!idol.name_kanji || !idol.name_kana || !idol.school) {
        throw new Error(`CSV ${i + 1}行目に空欄があります。`);
      }
      if (seenKana.has(idol.name_kana)) {
        throw new Error(`ふりがな氏名「${idol.name_kana}」が重複しています。`);
      }
      seenKana.add(idol.name_kana);
      idols.push(idol);
    }
    if (idols.length === 0) throw new Error("有効なアイドルデータがありません。");
    return idols;
  }

  /**
   * Wordleゲームのロジックを管理するクラス。
   */
  class WordleGame {
    /**
      * ゲームを初期化し、新しい問題を開始する。
      * @param {Array<{name_kanji: string, name_kana: string, school: string}>} idols 登録されているアイドルデータの配列。
     */
    constructor(idols) {
      this.idols = idols;
      this.maxNameLength = Math.max(...idols.map(idol => Array.from(idol.name_kana).length));
      this.startNewGame();
    }

    /**
     * 新しいゲームを開始する。正解をランダムに選択し、履歴をリセットする。
     */
    startNewGame() {
      this.answer = this.idols[Math.floor(Math.random() * this.idols.length)];
      this.history = [];
      this.isFinished = false;
      this.isCleared = false;
    }

    /**
     * 回答を検証してゲーム状態を更新する。
     * @param {string} rawGuess 入力値
     * @returns {{type: string, message?: string, result?: object}}
     */
    submitGuess(rawGuess) {
      if (this.isFinished) return { type: "finished" };
      const guess = WordleJudge.normalizeKana(rawGuess);
      if (!guess) return { type: "invalid", message: "名前を入力してください。" };
      const guessLength = Array.from(guess).length;
      if (guessLength > this.maxNameLength) {
        return { type: "invalid", message: `入力できるのは${this.maxNameLength}文字までです。` };
      }

      const registered = this.idols.find(idol => idol.name_kana === guess);
      if (!registered) {
        return { type: "not-found", message: "該当するスクールアイドルが登録されていません。名前を確認して再入力してください。" };
      }

      const tiles = WordleJudge.judgeGuess(this.answer.name_kana, guess);
      const isCorrect = guess === this.answer.name_kana;
      const entry = { guess, tiles, isCorrect };
      this.history.push(entry);

      if (isCorrect) {
        this.isFinished = true;
        this.isCleared = true;
      } else if (this.history.length >= MAX_ATTEMPTS) {
        this.isFinished = true;
      }

      return {
        type: "accepted",
        result: {
          entry,
          attempts: this.history.length,
          isFinished: this.isFinished,
          isCleared: this.isCleared,
          answer: this.isFinished ? this.answer : null
        }
      };
    }
  }

  global.WordleGame = { WordleGame, parseIdolsCsv, MAX_ATTEMPTS };
})(window);
