(function (root) {
  "use strict";

  const CHOICES = ["rock", "paper", "scissors"];
  const BEATS = {
    rock: "scissors",
    paper: "rock",
    scissors: "paper",
  };

  function normalizeChoice(raw) {
    const clean = String(raw || "").trim().toLowerCase();
    return CHOICES.includes(clean) ? clean : null;
  }

  const api = {
    CHOICES,
    normalizeChoice,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.RpsGame = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
