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

  function checkWinner(board) {
    for (let i = 0; i < WIN_LINES.length; i += 1) {
      const line = WIN_LINES[i];
      const a = board[line[0]];
      if (a && a === board[line[1]] && a === board[line[2]]) {
        return { winner: a, line };
      }
    }
    if (board.every(Boolean)) {
      return { winner: "draw", line: null };
    }
    return { winner: null, line: null };
  }

  function makeMove(state, index) {
    if (!Number.isInteger(index) || index < 0 || index > 8) {
      return { state, ok: false };
    }
    if (state.winner !== null || state.board[index] !== null) {
      return { state, ok: false };
    }
    const board = state.board.slice();
    board[index] = state.turn;
    const result = checkWinner(board);
    const scores = { ...state.scores };
    if (result.winner === "X" || result.winner === "O") {
      scores[result.winner] += 1;
    } else if (result.winner === "draw") {
      scores.draws += 1;
    }
    const nextTurn = state.turn === "X" ? "O" : "X";
    const nextState = {
      ...state,
      board,
      turn: result.winner ? state.turn : nextTurn,
      winner: result.winner,
      winLine: result.line,
      scores,
    };
    return { state: nextState, ok: true };
  }

  function getAvailableMoves(board) {
    const moves = [];
    for (let i = 0; i < board.length; i += 1) {
      if (board[i] === null) moves.push(i);
    }
    return moves;
  }

  function findTacticalMove(board, mark) {
    const moves = getAvailableMoves(board);
    for (let i = 0; i < moves.length; i += 1) {
      const idx = moves[i];
      const probe = board.slice();
      probe[idx] = mark;
      if (checkWinner(probe).winner === mark) {
        return idx;
      }
    }
    return null;
  }

  function chooseCpuMove(board, cpuMark, rng) {
    const mark = cpuMark === "X" ? "X" : "O";
    const opp = mark === "X" ? "O" : "X";
    const winIdx = findTacticalMove(board, mark);
    if (winIdx !== null) return winIdx;
    const blockIdx = findTacticalMove(board, opp);
    if (blockIdx !== null) return blockIdx;
    if (board[4] === null) return 4;
    const corners = [0, 2, 6, 8].filter((c) => board[c] === null);
    if (corners.length > 0) {
      const rand = typeof rng === "function" ? rng : Math.random;
      return corners[Math.floor(rand() * corners.length) % corners.length];
    }
    const open = getAvailableMoves(board);
    if (open.length === 0) return null;
    const rand = typeof rng === "function" ? rng : Math.random;
    return open[Math.floor(rand() * open.length) % open.length];
  }

  function resetRound(state, alternateStarter) {
    const shouldAlt = alternateStarter !== false;
    const nextStarter = shouldAlt ? (state.starter === "X" ? "O" : "X") : state.starter;
    return createBoardState(state.mode, nextStarter, state.scores);
  }

  const api = {
    WIN_LINES,
    createBoardState,
    checkWinner,
    makeMove,
    getAvailableMoves,
    chooseCpuMove,
    findTacticalMove,
    resetRound,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.TicTacToe = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
