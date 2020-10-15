(function (root) {
  "use strict";

  const STORAGE_KEY = "js_mini_games_scores_v1";
  let activeTab = "guess";

  function loadStats() {
    try {
      if (typeof localStorage === "undefined") return { guessBest: null, rpsBestStreak: 0, snakeHigh: 0 };
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { guessBest: null, rpsBestStreak: 0, snakeHigh: 0 };
      return JSON.parse(raw) || { guessBest: null, rpsBestStreak: 0, snakeHigh: 0 };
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
    function switchTab(tabId) {
      activeTab = tabId;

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
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initApp);
    } else {
      initApp();
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
