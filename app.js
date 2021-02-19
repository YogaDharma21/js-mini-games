(function (root) {
  "use strict";

  const STORAGE_KEY = "js_mini_games_scores_v1";
  let activeTab = "guess";

  function loadStats() {
    try {
      if (typeof localStorage === "undefined") return { guessBest: null, rpsBestStreak: 0, snakeHigh: 0 };
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { guessBest: null, rpsBestStreak: 0, snakeHigh: 0 };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return { guessBest: null, rpsBestStreak: 0, snakeHigh: 0 };
      return {
        guessBest: typeof parsed.guessBest === "number" ? parsed.guessBest : null,
        rpsBestStreak: typeof parsed.rpsBestStreak === "number" ? parsed.rpsBestStreak : 0,
        snakeHigh: typeof parsed.snakeHigh === "number" ? parsed.snakeHigh : 0,
      };
    } catch (_err) {
      return { guessBest: null, rpsBestStreak: 0, snakeHigh: 0 };
    }
  }

  function saveStats(stats) {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
      }
    } catch (_err) {
      return;
    }
  }

  function initApp() {
    if (typeof document === "undefined") return;
    const tabs = Array.from(document.querySelectorAll('[data-tab]'));
    const panels = Array.from(document.querySelectorAll('[data-panel]'));
    const stats = loadStats();
    function renderOverview() {
      const gEl = document.getElementById("ov-guess-best");
      const rEl = document.getElementById("ov-rps-streak");
      const sEl = document.getElementById("ov-snake-high");
      if (gEl) gEl.textContent = stats.guessBest === null ? "-" : String(stats.guessBest);
      if (rEl) rEl.textContent = String(stats.rpsBestStreak || 0);
      if (sEl) sEl.textContent = String(stats.snakeHigh || 0);
    }
    renderOverview();
    function switchTab(tabId) {
      activeTab = tabId;
      if (tabId !== "snake" && typeof pauseSnakeLoop === "function") pauseSnakeLoop();
      tabs.forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute("data-tab") === tabId);
      });
      panels.forEach((panel) => {
        panel.hidden = panel.getAttribute("data-panel") !== tabId;
      });
    }
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
    });

    const Guess = root.GuessGame;
    const guessFormEl = document.getElementById("guess-form");
    const guessInputEl = document.getElementById("guess-input");
    const guessResetEl = document.getElementById("guess-reset");
    const guessDiffEl = document.getElementById("guess-difficulty");
    const guessRangeEl = document.getElementById("guess-range");
    const guessAttemptsEl = document.getElementById("guess-attempts");
    const guessBestEl = document.getElementById("guess-best");
    const guessBadgeEl = document.getElementById("guess-status-badge");
    const guessFeedbackEl = document.getElementById("guess-feedback");
    const guessHistoryEl = document.getElementById("guess-history");
    if (Guess && guessFormEl) {
      let guessState = Guess.createGuessGame({ difficulty: guessDiffEl ? guessDiffEl.value : "normal", bestScore: stats.guessBest });
      function renderGuess() {
        if (guessRangeEl) guessRangeEl.textContent = guessState.min + "-" + guessState.max;
        if (guessInputEl) { guessInputEl.min = String(guessState.min); guessInputEl.max = String(guessState.max); }
        if (guessAttemptsEl) guessAttemptsEl.textContent = guessState.attempts + " / " + guessState.maxAttempts;
        if (guessBestEl) guessBestEl.textContent = guessState.bestScore === null ? "-" : String(guessState.bestScore);
        if (guessBadgeEl) {
          guessBadgeEl.textContent = guessState.status === "won" ? "Won" : guessState.status === "lost" ? "Lost" : "Playing";
          guessBadgeEl.className = "badge num " + (guessState.status === "won" ? "badge-win" : guessState.status === "lost" ? "badge-loss" : "badge-info");
        }
        if (guessHistoryEl) {
          guessHistoryEl.innerHTML = "";
          guessState.history.forEach((val) => {
            const chip = document.createElement("span");
            chip.className = "guess-chip num";
            chip.textContent = String(val);
            guessHistoryEl.appendChild(chip);
          });
        }
      }
      guessFormEl.addEventListener("submit", (e) => {
        e.preventDefault();
        const res = Guess.submitGuess(guessState, guessInputEl ? guessInputEl.value : "");
        guessState = res.state;
        if (guessFeedbackEl) guessFeedbackEl.textContent = res.message;
        if (guessState.bestScore !== stats.guessBest) {
          stats.guessBest = guessState.bestScore;
          saveStats(stats);
          renderOverview();
        }
        if (guessInputEl) guessInputEl.value = "";
        renderGuess();
      });
      function resetGuess() {
        guessState = Guess.resetGuessGame(guessState, { difficulty: guessDiffEl ? guessDiffEl.value : "normal", });
        if (guessFeedbackEl) guessFeedbackEl.textContent = "Pick an integer within range.";
      if (guessInputEl) { guessInputEl.value = ""; guessInputEl.focus(); }
        renderGuess();
      }
      if (guessResetEl) guessResetEl.addEventListener("click", resetGuess);
      if (guessDiffEl) guessDiffEl.addEventListener("change", resetGuess);
      renderGuess();
    }

    const Rps = root.RpsGame;
    const rpsBtns = Array.from(document.querySelectorAll("[data-rps]"));
    const rpsModeEl = document.getElementById("rps-mode");
    const rpsResetEl = document.getElementById("rps-reset");
    const rpsPlayerEl = document.getElementById("rps-player-score");
    const rpsCpuEl = document.getElementById("rps-cpu-score");
    const rpsStreakEl = document.getElementById("rps-streak");
    const rpsStatusEl = document.getElementById("rps-status");
    const rpsLogEl = document.getElementById("rps-log");
    if (Rps && rpsBtns.length > 0) {
      let rpsState = Rps.createMatchState(rpsModeEl ? Number(rpsModeEl.value) : 3, stats.rpsBestStreak);
      function renderRps(lastRound) {
        if (rpsPlayerEl) rpsPlayerEl.textContent = String(rpsState.playerScore);
        if (rpsCpuEl) rpsCpuEl.textContent = String(rpsState.cpuScore);
        if (rpsStreakEl) rpsStreakEl.textContent = String(rpsState.streak);
        rpsBtns.forEach((btn) => {
          const isWinMove = lastRound && lastRound.outcome === "win" && btn.getAttribute("data-rps") === lastRound.player;
          btn.classList.toggle("is-win", Boolean(isWinMove));
        });
        if (rpsStatusEl) {
          if (rpsState.matchWinner === "player") rpsStatusEl.textContent = "Match won by Player.";
          else if (rpsState.matchWinner === "cpu") rpsStatusEl.textContent = "Match won by CPU.";
          else if (lastRound) rpsStatusEl.textContent = lastRound.player + " vs " + lastRound.cpu + ": " + Rps.formatOutcomeLabel(lastRound.outcome) + ".";
          else rpsStatusEl.textContent = "Choose a move to start.";
        }
        if (rpsLogEl) {
          rpsLogEl.innerHTML = "";
          rpsState.rounds.slice(-5).reverse().forEach((r) => {
            const li = document.createElement("li");
            li.className = "round-row";
            const spanMove = document.createElement("span");
            spanMove.textContent = "#" + r.round + " " + r.player + " vs " + r.cpu;
            const spanOut = document.createElement("span");
            spanOut.className = "badge " + (r.outcome === "win" ? "badge-win" : r.outcome === "lose" ? "badge-loss" : "badge-warn");
            spanOut.textContent = Rps.formatOutcomeLabel(r.outcome);
            li.appendChild(spanMove);
            li.appendChild(spanOut);
            rpsLogEl.appendChild(li);
          });
        }
      }
      function handleRpsMove(choice) {
        const res = Rps.playRound(rpsState, choice);
        rpsState = res.state;
        if (rpsState.bestStreak > stats.rpsBestStreak) {
          stats.rpsBestStreak = rpsState.bestStreak;
          saveStats(stats);
          renderOverview();
        }
        renderRps(res.round || null);
      }
      rpsBtns.forEach((btn) => {
        btn.addEventListener("click", () => handleRpsMove(btn.getAttribute("data-rps")));
      });
      function resetRps() {
        const tw = rpsModeEl ? Number(rpsModeEl.value) : 3;
        rpsState = Rps.resetMatch(rpsState, tw);
        renderRps(null);
      }
      if (rpsResetEl) rpsResetEl.addEventListener("click", resetRps);
      if (rpsModeEl) rpsModeEl.addEventListener("change", resetRps);
      document.addEventListener("keydown", (e) => {
        if (activeTab !== "rps" || e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
        const key = e.key.toLowerCase();
        if (key === "r") handleRpsMove("rock");
        else if (key === "p") handleRpsMove("paper");
        else if (key === "s") handleRpsMove("scissors");
      });
      renderRps(null);
    }

    const Ttt = root.TicTacToe;
    const tttCells = Array.from(document.querySelectorAll("[data-cell]"));
    const tttModeEl = document.getElementById("ttt-mode");
    const tttNewRoundEl = document.getElementById("ttt-new-round");
    const tttResetScoresEl = document.getElementById("ttt-reset-scores");
    const tttStatusEl = document.getElementById("ttt-status");
    const tttScoreX = document.getElementById("ttt-score-x");
    const tttScoreD = document.getElementById("ttt-score-draws");
    const tttScoreO = document.getElementById("ttt-score-o");
    if (Ttt && tttCells.length === 9) {
      let tttState = Ttt.createBoardState(tttModeEl ? tttModeEl.value : "cpu");
      function renderTtt() {
        tttCells.forEach((cell, idx) => {
          const mark = tttState.board[idx];
          cell.textContent = mark || "";
          if (mark) cell.setAttribute("data-mark", mark);
          else cell.removeAttribute("data-mark");
          cell.classList.toggle("is-win", Boolean(tttState.winLine && tttState.winLine.includes(idx)));
        });
        if (tttScoreX) tttScoreX.textContent = String(tttState.scores.X);
        if (tttScoreD) tttScoreD.textContent = String(tttState.scores.draws);
        if (tttScoreO) tttScoreO.textContent = String(tttState.scores.O);
        if (tttStatusEl) {
          if (tttState.winner === "draw") tttStatusEl.textContent = "Draw round.";
          else if (tttState.winner) tttStatusEl.textContent = "Winner: " + tttState.winner;
          else tttStatusEl.textContent = "Turn: " + tttState.turn;
        }
      }
      function handleTttCell(idx) {
        const res = Ttt.makeMove(tttState, idx);
        if (!res.ok) return;
        tttState = res.state;
        if (tttState.mode === "cpu" && tttState.winner === null && tttState.turn === "O") {
          const cpuIdx = Ttt.chooseCpuMove(tttState.board, "O");
          if (cpuIdx !== null) {
            tttState = Ttt.makeMove(tttState, cpuIdx).state;
          }
        }
        renderTtt();
      }
      tttCells.forEach((cell) => {
        cell.addEventListener("click", () => handleTttCell(Number(cell.getAttribute("data-cell"))));
      });
      function newTttRound() {
        tttState = Ttt.resetRound(tttState, true);
        if (tttState.mode === "cpu" && tttState.turn === "O" && tttState.winner === null) {
          const cpuIdx = Ttt.chooseCpuMove(tttState.board, "O");
          if (cpuIdx !== null) tttState = Ttt.makeMove(tttState, cpuIdx).state;
        }
        renderTtt();
      }
      if (tttNewRoundEl) tttNewRoundEl.addEventListener("click", newTttRound);
      if (tttModeEl) {
        tttModeEl.addEventListener("change", () => {
          tttState = Ttt.createBoardState(tttModeEl.value);
          renderTtt();
        });
      }
      if (tttResetScoresEl) {
        tttResetScoresEl.addEventListener("click", () => {
          tttState = Ttt.createBoardState(tttModeEl ? tttModeEl.value : "cpu");
          renderTtt();
        });
      }
      document.addEventListener("keydown", (e) => {
        if (activeTab !== "ttt" || e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
        const n = Number.parseInt(e.key, 10);
        if (n >= 1 && n <= 9) handleTttCell(n - 1);
      });
      renderTtt();
    }

    const Snake = root.SnakeGame;
    const canvas = document.getElementById("snake-canvas");
    const snakeScoreEl = document.getElementById("snake-score");
    const snakeHighEl = document.getElementById("snake-high");
    const snakeSpeedEl = document.getElementById("snake-speed");
    const snakeStatusEl = document.getElementById("snake-status");
    const snakeToggleEl = document.getElementById("snake-toggle");
    const snakeResetEl = document.getElementById("snake-reset");
    const snakeWrapEl = document.getElementById("snake-wrap");
    const dpadBtns = Array.from(document.querySelectorAll("[data-dir]"));
    let snakeTimerId = null;
    let snakeState = Snake ? Snake.createSnakeState({ highScore: stats.snakeHigh }) : null;
    function pauseSnakeLoop() {
      if (snakeTimerId !== null) {
        clearTimeout(snakeTimerId);
        snakeTimerId = null;
      }
      if (Snake && snakeState && snakeState.status === "running") {
        snakeState = Snake.togglePause(snakeState);
        renderSnake();
      }
    }
    function renderSnake() {
      if (!snakeState || !canvas) return;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const cellW = canvas.width / snakeState.cols;
        const cellH = canvas.height / snakeState.rows;
        ctx.fillStyle = "#08090b";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (snakeState.food) {
          ctx.fillStyle = "#c99a90";
          ctx.fillRect(snakeState.food.x * cellW + 2, snakeState.food.y * cellH + 2, cellW - 4, cellH - 4);
        }
        snakeState.snake.forEach((seg, idx) => {
          ctx.fillStyle = idx === 0 ? "#f4f4f2" : "#a9bfa9";
          ctx.fillRect(seg.x * cellW + 1, seg.y * cellH + 1, cellW - 2, cellH - 2);
        });
      }
      if (snakeScoreEl) snakeScoreEl.textContent = String(snakeState.score);
      if (snakeHighEl) snakeHighEl.textContent = String(snakeState.highScore);
      if (snakeSpeedEl) snakeSpeedEl.textContent = snakeState.speedMs + "ms";
      if (snakeToggleEl) {
        snakeToggleEl.textContent = snakeState.status === "running" ? "Pause" : snakeState.status === "paused" ? "Resume" : "Start";
      }
      if (snakeStatusEl) {
        if (snakeState.status === "over") snakeStatusEl.textContent = "Game over. Press Reset to play again.";
        else if (snakeState.status === "won") snakeStatusEl.textContent = "Board cleared.";
        else if (snakeState.status === "paused") snakeStatusEl.textContent = "Paused.";
        else if (snakeState.status === "running") snakeStatusEl.textContent = "Running.";
        else snakeStatusEl.textContent = "Press Start or Space to play.";
      }
    }
    function scheduleSnakeTick() {
      if (snakeTimerId !== null) clearTimeout(snakeTimerId);
      if (!snakeState || snakeState.status !== "running") return;
      snakeTimerId = setTimeout(() => {
        snakeState = Snake.stepSnake(snakeState);
        if (snakeState.highScore > stats.snakeHigh) {
          stats.snakeHigh = snakeState.highScore;
          saveStats(stats);
          renderOverview();
        }
        renderSnake();
        if (snakeState.status === "running") scheduleSnakeTick();
      }, snakeState.speedMs);
    }
    if (Snake && canvas) {
      if (snakeToggleEl) {
        snakeToggleEl.addEventListener("click", () => {
          snakeState = Snake.togglePause(snakeState);
          renderSnake();
          if (snakeState.status === "running") scheduleSnakeTick();
          else if (snakeTimerId !== null) { clearTimeout(snakeTimerId); snakeTimerId = null; }
        });
      }
      if (snakeResetEl) {
        snakeResetEl.addEventListener("click", () => {
          if (snakeTimerId !== null) { clearTimeout(snakeTimerId); snakeTimerId = null; }
          snakeState = Snake.resetSnake(snakeState);
          renderSnake();
        });
      }
      if (snakeWrapEl) {
        snakeWrapEl.addEventListener("change", () => {
          snakeState = { ...snakeState, wrapWalls: snakeWrapEl.checked };
        });
      }
      dpadBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          snakeState = Snake.queueDirection(snakeState, btn.getAttribute("data-dir"));
        });
      });
      document.addEventListener("keydown", (e) => {
        if (activeTab !== "snake") return;
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
          e.preventDefault();
        }
        const map = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
        if (map[e.key]) {
          snakeState = Snake.queueDirection(snakeState, map[e.key]);
        } else if (e.key === " ") {
          snakeState = Snake.togglePause(snakeState);
          renderSnake();
          if (snakeState.status === "running") scheduleSnakeTick();
        }
      });
      renderSnake();
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initApp);
    } else {
      initApp();
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
