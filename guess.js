(function (root) {
  "use strict";

  const DIFFICULTY_RANGES = {
    easy: { min: 1, max: 50, maxAttempts: 6 },
    normal: { min: 1, max: 100, maxAttempts: 7 },
    hard: { min: 1, max: 500, maxAttempts: 10 },
  };

  function clampRange(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function createGuessGame(options) {
    const opts = options || {};
    const tier = DIFFICULTY_RANGES[opts.difficulty] || DIFFICULTY_RANGES.normal;
    const min = Number.isInteger(opts.min) ? opts.min : tier.min;
    const max = Number.isInteger(opts.max) ? opts.max : tier.max;
    const maxAttempts = Number.isInteger(opts.maxAttempts) ? opts.maxAttempts : tier.maxAttempts;
    const rng = typeof opts.rng === "function" ? opts.rng : Math.random;
    const target = Number.isInteger(opts.target)
      ? clampRange(opts.target, min, max)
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
    const text = String(raw === undefined || raw === null ? "" : raw).trim();
    if (!/^-?\d+$/.test(text)) {
      return { ok: false, error: "Enter a whole integer." };
    }
    const value = Number.parseInt(text, 10);
    if (value < min || value > max) {
      return { ok: false, error: "Guess must be between " + min + " and " + max + "." };
    }
    return { ok: true, value };
  }

  function getProximityHint(state, guess) {
    if (guess === state.target) {
      return "exact";
    }
    const span = Math.max(1, state.max - state.min);
    const ratio = Math.abs(guess - state.target) / span;
    if (ratio <= 0.05) {
      return "hot";
    }
    if (ratio <= 0.18) {
      return "warm";
    }
    return "cold";
  }

  function submitGuess(state, raw) {
    if (state.status !== "playing") {
      return { state, outcome: "game-over", proximity: null, message: "Round finished." };
    }
    const check = validateGuessInput(raw, state.min, state.max);
    if (!check.ok) {
      return { state, outcome: "invalid", proximity: null, message: check.error };
    }
    const guess = check.value;
    if (state.history.includes(guess)) {
      return { state, outcome: "duplicate", proximity: null, message: "Already tried " + guess + "." };
    }
    const attempts = state.attempts + 1;
    const history = state.history.concat(guess);
    if (guess === state.target) {
      const bestScore = state.bestScore === null ? attempts : Math.min(state.bestScore, attempts);
      const nextState = {
        ...state,
        attempts,
        history,
        status: "won",
        lastFeedback: "correct",
        bestScore,
      };
      return { state: nextState, outcome: "correct", proximity: "exact", message: "Solved in " + attempts + " tries." };
    }
    if (attempts >= state.maxAttempts) {
      const nextState = {
        ...state,
        attempts,
        history,
        status: "lost",
        lastFeedback: "lost",
      };
      return { state: nextState, outcome: "lost", proximity: null, message: "Out of tries. Target was " + state.target + "." };
    }
    const outcome = guess < state.target ? "too-low" : "too-high";
    const proximity = getProximityHint(state, guess);
    const nextState = {
      ...state,
      attempts,
      history,
      lastFeedback: outcome,
    };
    const hintText = guess < state.target ? "Too low" : "Too high";
    const proxLabel = proximity ? " (" + proximity + ")" : "";
    return { state: nextState, outcome, proximity, message: hintText + proxLabel + "." };
  }

  function resetGuessGame(state, options) {
    const opts = options || {};
    return createGuessGame({
      difficulty: opts.difficulty || state.difficulty,
      min: opts.min,
      max: opts.max,
      maxAttempts: opts.maxAttempts,
      target: opts.target,
      rng: opts.rng,
      bestScore: state.bestScore,
    });
  }

  const api = {
    DIFFICULTY_RANGES,
    createGuessGame,
    clampRange,
    validateGuessInput,
    getProximityHint,
    submitGuess,
    resetGuessGame,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.GuessGame = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
