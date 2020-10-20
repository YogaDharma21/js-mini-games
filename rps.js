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

  function decideRound(playerChoice, cpuChoice) {
    const p = normalizeChoice(playerChoice);
    const c = normalizeChoice(cpuChoice);
    if (!p || !c) {
      return null;
    }
    if (p === c) {
      return "draw";
    }
    return BEATS[p] === c ? "win" : "lose";
  }

  function pickCpuChoice(rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const idx = Math.floor(rand() * CHOICES.length) % CHOICES.length;
    return CHOICES[idx];
  }

  const api = {
    CHOICES,
    normalizeChoice,
    decideRound,
    pickCpuChoice,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.RpsGame = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
