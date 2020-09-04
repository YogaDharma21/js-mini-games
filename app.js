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
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initApp);
    } else {
      initApp();
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
