(function (root) {
  "use strict";

  const STORAGE_KEY = "js_mini_games_scores_v1";
  let activeTab = "guess";

  function initApp() {
    if (typeof document === "undefined") return;
    const tabs = Array.from(document.querySelectorAll('[data-tab]'));
    const panels = Array.from(document.querySelectorAll('[data-panel]'));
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
