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
  const restartButton = document.getElementById("restart-button");
  const messageDialog = document.getElementById("message-dialog");
  const dialogMessage = document.getElementById("dialog-message");
  const dialogClose = document.getElementById("dialog-close");
  let game;

  function showMessage(message) {
    dialogMessage.textContent = message;
    if (typeof messageDialog.showModal === "function") messageDialog.showModal();
    else window.alert(message);
  }

  function renderHistory() {
    historyElement.replaceChildren();
    for (const entry of game.history) {
      const row = document.createElement("div");
      row.className = "guess-row";
      row.setAttribute("aria-label", `回答：${entry.guess}`);
      for (const tileData of entry.tiles) {
        const tile = document.createElement("span");
        tile.className = `guess-tile ${tileData.status}`;
        tile.textContent = tileData.char;
        tile.setAttribute("aria-label", `${tileData.char}：${statusLabel(tileData.status)}`);
        row.appendChild(tile);
      }
      historyElement.appendChild(row);
    }
  }

  function statusLabel(status) {
    return ({ correct: "文字と位置が正しい", present: "答えに含まれる", absent: "答えに含まれない" })[status];
  }

  function finishGame(cleared, answer) {
    input.disabled = true;
    submitButton.disabled = true;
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

  function updateStatus() {
    attemptStatus.textContent = `回答 ${game.history.length} / ${WordleGame.MAX_ATTEMPTS}`;
  }

  function startNewGame() {
    game.startNewGame();
    form.reset();
    input.disabled = false;
    submitButton.disabled = false;
    restartButton.hidden = true;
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
  dialogClose.addEventListener("click", () => messageDialog.close());
  messageDialog.addEventListener("click", event => {
    if (event.target === messageDialog) messageDialog.close();
  });

  async function initialize() {
    try {
      const response = await fetch("data/idols.csv", { cache: "no-store" });
      if (!response.ok) throw new Error(`CSVを読み込めませんでした（HTTP ${response.status}）。`);
      const csvText = await response.text();
      const idols = WordleGame.parseIdolsCsv(csvText);
      game = new WordleGame.WordleGame(idols);
      lengthStatus.textContent = `入力上限 ${game.maxNameLength}文字`;
      inputHelp.textContent = `CSV登録名から入力してください（最大${game.maxNameLength}文字）。`;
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
