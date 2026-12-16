/* Wordle方式の文字判定。文字列はUnicodeコードポイント単位で扱う。 */
(function (global) {
  "use strict";

  /**
   * 文字列を正規化する（NFC正規化、前後の空白削除）。
   * @param {string} value 正規化する文字列
   * @returns {string} 正規化された文字列
   */
  function normalizeKana(value) {
    return String(value ?? "").normalize("NFC").trim();
  }

  /**
   * 回答文字を正解文字と比較する。
   * @param {string} answer 正解のふりがな氏名
   * @param {string} guess 回答のふりがな氏名
   * @returns {Array<{char: string, status: "correct"|"present"|"absent"}>}
   */
  function judgeGuess(answer, guess) {
    const answerChars = Array.from(normalizeKana(answer));
    const guessChars = Array.from(normalizeKana(guess));
    const statuses = Array(guessChars.length).fill("absent");
    const remaining = answerChars.slice();

    // 先に同じ位置の文字を緑として確定する。
    for (let i = 0; i < guessChars.length; i += 1) {
      if (i < answerChars.length && guessChars[i] === answerChars[i]) {
        statuses[i] = "correct";
        remaining[i] = null;
      }
    }

    // 残った正解文字を使い、重複数を考慮して黄を割り当てる。
    for (let i = 0; i < guessChars.length; i += 1) {
      if (statuses[i] === "correct") continue;
      const foundIndex = remaining.indexOf(guessChars[i]);
      if (foundIndex !== -1) {
        statuses[i] = "present";
        remaining[foundIndex] = null;
      }
    }

    return guessChars.map((char, index) => ({ char, status: statuses[index] }));
  }

  global.WordleJudge = { normalizeKana, judgeGuess };
})(window);
