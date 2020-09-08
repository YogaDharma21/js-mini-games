(function (root) {
  "use strict";

  const DIFFICULTY_RANGES = {
    easy: { min: 1, max: 50, maxAttempts: 6 },
    normal: { min: 1, max: 100, maxAttempts: 7 },
    hard: { min: 1, max: 500, maxAttempts: 10 },
  };

  function createGuessGame(options) {
    const opts = options || {};
    const tier = DIFFICULTY_RANGES[opts.difficulty] || DIFFICULTY_RANGES.normal;
    const min = Number.isInteger(opts.min) ? opts.min : tier.min;
    const max = Number.isInteger(opts.max) ? opts.max : tier.max;
    const maxAttempts = Number.isInteger(opts.maxAttempts) ? opts.maxAttempts : tier.maxAttempts;
    const rng = typeof opts.rng === "function" ? opts.rng : Math.random;
    const target = Number.isInteger(opts.target)
      ? Math.min(max, Math.max(min, opts.target))
      : Math.floor(rng() * (max - min + 1)) + min;
    return {
      difficulty: opts.difficulty || "normal",
      min,
      max,
      target,
      maxAttempts,
      attempts: 0,
      history: [],
      status: "playing",
      lastFeedback: "idle",
      bestScore: typeof opts.bestScore === "number" ? opts.bestScore : null,
    };
  }

  function validateGuessInput(raw, min, max) {
    const value = Number(raw);
    if (!Number.isInteger(value)) {
      return { ok: false, error: "Enter a whole integer." };
    }
    if (value < min || value > max) {
      return { ok: false, error: "Guess out of range." };
    }
    return { ok: true, value };
  }

  const api = {
    DIFFICULTY_RANGES,
    createGuessGame,
    validateGuessInput,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.GuessGame = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
