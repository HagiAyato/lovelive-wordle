/* 画面初期化・ユーザー操作。 */
(function () {
  "use strict";

  const form = document.getElementById("guess-form");
  const input = document.getElementById("guess-input");
  const submitButton = document.getElementById("submit-button");
  const attemptStatus = document.getElementById("attempt-status");
  const lengthStatus = document.getElementById("length-status");
  const inputHelp = document.getElementById("input-help");
  const historyElement = document.getElementById("history");
  const resultElement = document.getElementById("result");
  const shareActions = document.getElementById("share-actions");
  const shareXButton = document.getElementById("share-x-button");
  const copyResultButton = document.getElementById("copy-result-button");
  const restartButton = document.getElementById("restart-button");
  const messageDialog = document.getElementById("message-dialog");
  const dialogMessage = document.getElementById("dialog-message");
  const dialogClose = document.getElementById("dialog-close");
  let game;

  /**
   * ダイアログにメッセージを表示する。
   * @param {string} message 表示するメッセージ
   */
  function showMessage(message) {
    dialogMessage.textContent = message;
    if (typeof messageDialog.showModal === "function") messageDialog.showModal();
    else window.alert(message);
  }

  /**
   * 回答履歴を画面に描画する。
   */
  function renderHistory() {
    historyElement.replaceChildren();
    for (const [index, entry] of game.history.entries()) {
      const row = document.createElement("div");
      row.className = "guess-row";
      row.setAttribute("aria-label", `${index + 1}回目：回答：${entry.guess}`);
      const label = document.createElement("span");
      label.className = "guess-row-label";
      label.textContent = `${index + 1}回目：`;
      row.appendChild(label);
      const answer = document.createElement("span");
      answer.className = "guess-row-answer";
      const answerChars = Array.from(game.answer.name_kana);
      const tiles = entry.tiles.slice();
      for (let position = tiles.length; position < 15; position += 1) {
        tiles.push({
          char: "",
          status: position < answerChars.length ? "absent" : "correct"
        });
      }
      for (const [position, tileData] of tiles.entries()) {
        const tile = document.createElement("span");
        tile.className = `guess-tile ${tileData.status}`;
        tile.textContent = tileData.char;
        if (tileData.char) {
          tile.setAttribute("aria-label", `${tileData.char}：${statusLabel(tileData.status)}`);
        } else {
          tile.setAttribute(
            "aria-label",
            `${position + 1}文字目：未回答（正解${tileData.status === "absent" ? "にこの位置に文字あり" : "にこの位置に文字なし"}）`
          );
        }
        answer.appendChild(tile);
      }
      row.appendChild(answer);
      historyElement.appendChild(row);
    }
  }

  /**
   * 判定ステータスに応じた日本語ラベルを返す。
   * @param {"correct"|"present"|"absent"} status 判定ステータス
   * @returns {string} 日本語のラベル
   */
  function statusLabel(status) {
    return ({ correct: "文字と位置が正しい", present: "答えに含まれる", absent: "答えに含まれない" })[status];
  }

  /**
   * 結果投稿文を生成する。
   * @returns {string} 投稿文
   */
  function buildShareText() {
    const attempts = game.history.length;
    const cleared = game.history.some(entry =>
      entry.tiles.every(tile => tile.status === "correct")
    );
    const attemptText = cleared ? String(attempts) : "X";
    const resultRows = game.history.map(entry =>
      entry.tiles
        .filter(tile => tile.char)
        .map(tile => ({
          correct: "🟩",
          present: "🟨",
          absent: "⬜"
        })[tile.status])
        .join("")
    ).filter(row => row);

    return [
      `School IDLE ${attemptText}/${WordleGame.MAX_ATTEMPTS}`,
      "",
      resultRows.join("\n"),
      "",
      "#school_idle",
      "https://hagiayato.github.io/lovelive-wordle/"
    ].join("\n");
  }

  /**
   * 投稿文をクリップボードへコピーする。
   * @param {string} text コピーする投稿文
   */
  async function copyText(text) {
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (error) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      copied = document.execCommand("copy");
      textarea.remove();
    }
    showMessage(copied ? "結果投稿文をコピーしました。" : "投稿文をコピーできませんでした。");
  }

  /**
   * ゲーム終了時の処理を行う。結果を表示し、入力を無効化する。
   * @param {boolean} cleared クリアしたかどうか
   * @param {object} answer 正解のアイドルデータ
   */
  function finishGame(cleared, answer) {
    input.disabled = true;
    submitButton.disabled = true;
    shareActions.hidden = false;
    restartButton.hidden = false;
    resultElement.hidden = false;
    if (cleared) {
      resultElement.innerHTML = `正解！ <strong>${game.history.length}回目</strong>でクリアしました。<br>`;
    } else {
      resultElement.textContent = "ゲームオーバー！ 正解は ";
    }
    const answerLine = document.createElement("div");
    answerLine.append("正解：");
    const strong = document.createElement("strong");
    strong.textContent = `${answer.name_kanji}（${answer.name_kana}）`;
    answerLine.appendChild(strong);
    answerLine.append(`／ ${answer.school}`);
    resultElement.appendChild(answerLine);
  }

  /**
   * 画面上の回答回数表示を更新する。
   */
  function updateStatus() {
    attemptStatus.textContent = `回答 ${game.history.length} / ${WordleGame.MAX_ATTEMPTS}`;
  }

  /**
   * 新しいゲームを開始し、UIの状態を初期化する。
   */
  function startNewGame() {
    game.startNewGame();
    form.reset();
    input.disabled = false;
    submitButton.disabled = false;
    restartButton.hidden = true;
    shareActions.hidden = true;
    resultElement.hidden = true;
    resultElement.replaceChildren();
    historyElement.replaceChildren();
    updateStatus();
    input.focus();
  }

  // maxlengthはUTF-16単位のため、コードポイント数で入力上限を制御する。
  input.addEventListener("input", () => {
    const chars = Array.from(input.value.normalize("NFC"));
    if (chars.length > game.maxNameLength) input.value = chars.slice(0, game.maxNameLength).join("");
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const response = game.submitGuess(input.value);
    if (response.type === "invalid" || response.type === "not-found") {
      showMessage(response.message);
      return; // 未登録・空欄は履歴にも回数にも加算しない。
    }
    if (response.type !== "accepted") return;
    renderHistory();
    updateStatus();
    input.value = "";
    if (response.result.isFinished) finishGame(response.result.isCleared, response.result.answer);
    else input.focus();
  });

  restartButton.addEventListener("click", startNewGame);
  shareXButton.addEventListener("click", () => {
    const text = buildShareText();
    window.open(
      `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  });
  copyResultButton.addEventListener("click", () => copyText(buildShareText()));
  dialogClose.addEventListener("click", () => messageDialog.close());
  messageDialog.addEventListener("click", event => {
    if (event.target === messageDialog) messageDialog.close();
  });

  /**
   * アプリケーションを初期化する。CSVデータを読み込み、ゲームを開始する。
   */
  async function initialize() {
    try {
      const response = await fetch("data/idols.csv", { cache: "no-store" });
      if (!response.ok) throw new Error(`名前定義を読み込めませんでした（HTTP ${response.status}）。`);
      const csvText = await response.text();
      const idols = WordleGame.parseIdolsCsv(csvText);
      game = new WordleGame.WordleGame(idols);
      lengthStatus.textContent = `入力上限 ${game.maxNameLength}文字`;
      inputHelp.textContent = `公式サイトにあるスクールアイドルの名前から入力してください（最大${game.maxNameLength}文字）。`;
      updateStatus();
      input.disabled = false;
      submitButton.disabled = false;
      input.focus();
    } catch (error) {
      lengthStatus.textContent = "データ読み込みエラー";
      input.disabled = true;
      submitButton.disabled = true;
      showMessage(`${error.message}\nローカル確認時はHTTPサーバー経由で開いてください。`);
    }
  }

  input.disabled = true;
  submitButton.disabled = true;
  initialize();
})();
