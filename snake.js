(function (root) {
  "use strict";

  const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  function isOppositeDirection(a, b) {
    return (a === "up" && b === "down") ||
      (a === "down" && b === "up") ||
      (a === "left" && b === "right") ||
      (a === "right" && b === "left");
  }

  function computeSpeedMs(score) {
    return Math.max(70, 150 - score * 4);
  }

  function createSnakeState(options) {
    const opts = options || {};
    const cols = opts.cols || 20;
    const rows = opts.rows || 20;
    const cy = Math.floor(rows / 2);
    const cx = Math.floor(cols / 2);
    const snake = opts.snake
      ? opts.snake.map((s) => ({ x: s.x, y: s.y }))
      : [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }];
    const dir = DIRECTIONS[opts.direction] ? opts.direction : "right";
    const food = opts.food || { x: cx + 3, y: cy };
    return {
      cols,
      rows,
      snake,
      direction: dir,
      nextDirection: dir,
      directionLocked: false,
      food,
      score: 0,
      highScore: opts.highScore || 0,
      status: opts.status || "ready",
      wrapWalls: Boolean(opts.wrapWalls),
      speedMs: computeSpeedMs(0),
    };
  }

  function queueDirection(state, dir) {
    if (!DIRECTIONS[dir]) return state;
    if (isOppositeDirection(dir, state.direction)) return state;
    return { ...state, nextDirection: dir, directionLocked: false };
  }

  const api = {
    DIRECTIONS,
    isOppositeDirection,
    computeSpeedMs,
    createSnakeState,
    queueDirection,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.SnakeGame = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
