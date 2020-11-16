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

  function formatOutcomeLabel(outcome) {
    if (outcome === "win") return "Win";
    if (outcome === "lose") return "Loss";
    return "Draw";
  }

  function pickCpuChoice(rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const idx = Math.floor(rand() * CHOICES.length) % CHOICES.length;
    return CHOICES[idx];
  }

  function createMatchState(targetWins, bestStreak) {
    return {
      targetWins: typeof targetWins === "number" ? targetWins : 3,
      playerScore: 0,
      cpuScore: 0,
      draws: 0,
      streak: 0,
      bestStreak: typeof bestStreak === "number" ? bestStreak : 0,
      rounds: [],
      matchWinner: null,
    };
  }

  function playRound(state, rawChoice, rng) {
    if (state.matchWinner !== null) {
      return { state, ignored: true, reason: "Match already finished." };
    }
    const player = normalizeChoice(rawChoice);
    if (!player) {
      return { state, ignored: true, reason: "Invalid move." };
    }
    const cpu = pickCpuChoice(rng);
    const outcome = decideRound(player, cpu);
    const playerScore = state.playerScore + (outcome === "win" ? 1 : 0);
    const cpuScore = state.cpuScore + (outcome === "lose" ? 1 : 0);
    const draws = state.draws + (outcome === "draw" ? 1 : 0);
    const streak = outcome === "win" ? state.streak + 1 : outcome === "lose" ? 0 : state.streak;
    const bestStreak = Math.max(state.bestStreak, streak);
    let matchWinner = null;
    if (state.targetWins > 0) {
      if (playerScore >= state.targetWins) matchWinner = "player";
      else if (cpuScore >= state.targetWins) matchWinner = "cpu";
    }
    const roundEntry = {
      round: state.rounds.length + 1,
      player,
      cpu,
      outcome,
    };
    const nextState = {
      ...state,
      playerScore,
      cpuScore,
      draws,
      streak,
      bestStreak,
      matchWinner,
      rounds: state.rounds.concat(roundEntry),
    };
    return { state: nextState, ignored: false, round: roundEntry };
  }

  function resetMatch(state, targetWins) {
    const nextTarget = typeof targetWins === "number" ? targetWins : state.targetWins;
    return createMatchState(nextTarget, state.bestStreak);
  }

  const api = {
    CHOICES,
    normalizeChoice,
    decideRound,
    formatOutcomeLabel,
    pickCpuChoice,
    createMatchState,
    playRound,
    resetMatch,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.RpsGame = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
