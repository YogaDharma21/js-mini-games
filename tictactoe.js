(function (root) {
  "use strict";

  const WIN_LINES = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  function createBoardState(mode, starter, scores) {
    const initStarter = starter === "O" ? "O" : "X";
    const baseScores = scores || { X: 0, O: 0, draws: 0 };
    return {
      board: Array(9).fill(null),
      turn: initStarter,
      starter: initStarter,
      mode: mode === "pvp" ? "pvp" : "cpu",
      winner: null,
      winLine: null,
      scores: { X: baseScores.X || 0, O: baseScores.O || 0, draws: baseScores.draws || 0 },
    };
  }

  const api = {
    WIN_LINES,
    createBoardState,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.TicTacToe = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
