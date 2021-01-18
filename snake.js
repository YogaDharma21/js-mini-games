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

  function spawnFood(cols, rows, snake, rng) {
    const occupied = new Set(snake.map((seg) => seg.x + "," + seg.y));
    const open = [];
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        if (!occupied.has(x + "," + y)) {
          open.push({ x, y });
        }
      }
    }
    if (open.length === 0) return null;
    const rand = typeof rng === "function" ? rng : Math.random;
    return open[Math.floor(rand() * open.length) % open.length];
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
    const food = opts.food !== undefined ? opts.food : spawnFood(cols, rows, snake, opts.rng);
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
    if (state.directionLocked || isOppositeDirection(dir, state.direction)) return state;
    return { ...state, nextDirection: dir, directionLocked: true };
  }

  function stepSnake(state, rng) {
    if (state.status === "paused" || state.status === "over" || state.status === "won") {
      return state;
    }
    const activeDir = state.nextDirection;
    const delta = DIRECTIONS[activeDir];
    let nx = state.snake[0].x + delta.x;
    let ny = state.snake[0].y + delta.y;
    if (state.wrapWalls) {
      nx = (nx + state.cols) % state.cols;
      ny = (ny + state.rows) % state.rows;
    } else if (nx < 0 || ny < 0 || nx >= state.cols || ny >= state.rows) {
      return { ...state, direction: activeDir, directionLocked: false, status: "over" };
    }
    const ateFood = Boolean(state.food && nx === state.food.x && ny === state.food.y);
    const bodyToCheck = ateFood ? state.snake : state.snake.slice(0, -1);
    if (bodyToCheck.some((seg) => seg.x === nx && seg.y === ny)) {
      return { ...state, direction: activeDir, directionLocked: false, status: "over" };
    }
    const head = { x: nx, y: ny };
    const nextSnake = [head].concat(ateFood ? state.snake : state.snake.slice(0, -1));
    const nextScore = ateFood ? state.score + 1 : state.score;
    const nextHigh = Math.max(state.highScore, nextScore);
    const nextSpeed = computeSpeedMs(nextScore);
    const nextFood = ateFood ? spawnFood(state.cols, state.rows, nextSnake, rng) : state.food;
    const nextStatus = ateFood && nextFood === null ? "won" : "running";
    return {
      ...state,
      snake: nextSnake,
      direction: activeDir,
      nextDirection: activeDir,
      directionLocked: false,
      food: nextFood,
      score: nextScore,
      highScore: nextHigh,
      speedMs: nextSpeed,
      status: nextStatus,
    };
  }

  function togglePause(state) {
    if (state.status === "running") return { ...state, status: "paused" };
    if (state.status === "paused" || state.status === "ready") return { ...state, status: "running" };
    return state;
  }

  function resetSnake(state, options) {
    const opts = options || {};
    return createSnakeState({
      cols: state.cols,
      rows: state.rows,
      highScore: state.highScore,
      wrapWalls: opts.wrapWalls !== undefined ? opts.wrapWalls : state.wrapWalls,
      rng: opts.rng,
    });
  }

  const api = {
    DIRECTIONS,
    isOppositeDirection,
    computeSpeedMs,
    createSnakeState,
    spawnFood,
    queueDirection,
    stepSnake,
    togglePause,
    resetSnake,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.SnakeGame = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
