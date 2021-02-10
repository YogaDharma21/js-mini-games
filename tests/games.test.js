const test = require("node:test");
const assert = require("node:assert/strict");
const GuessGame = require("../guess.js");
const RpsGame = require("../rps.js");
const TicTacToe = require("../tictactoe.js");
const SnakeGame = require("../snake.js");

test("GuessGame validates whole integers and resolves winning guess", () => {
  const g = GuessGame.createGuessGame({ target: 42 });
  assert.equal(GuessGame.validateGuessInput("42.5", 1, 100).ok, false);
  assert.equal(GuessGame.validateGuessInput("101", 1, 100).ok, false);
  const low = GuessGame.submitGuess(g, "20");
  assert.equal(low.outcome, "too-low");
  const win = GuessGame.submitGuess(low.state, "42");
  assert.equal(win.outcome, "correct");
  assert.equal(win.state.status, "won");
  assert.equal(win.state.attempts, 2);
});

test("GuessGame enforces maxAttempts, duplicate guard, and preserves bestScore", () => {
  let state = GuessGame.createGuessGame({ min: 1, max: 20, maxAttempts: 2, target: 15 });
  state = GuessGame.submitGuess(state, "5").state;
  const dup = GuessGame.submitGuess(state, "5");
  assert.equal(dup.outcome, "duplicate");
  assert.equal(dup.state.attempts, 1);
  const lost = GuessGame.submitGuess(dup.state, "8");
  assert.equal(lost.outcome, "lost");
  assert.equal(lost.state.status, "lost");
  let winState = GuessGame.createGuessGame({ target: 10, bestScore: null });
  winState = GuessGame.submitGuess(winState, "10").state;
  assert.equal(winState.bestScore, 1);
  const nextRound = GuessGame.resetGuessGame(winState, { target: 25 });
  assert.equal(nextRound.bestScore, 1);
});

test("RpsGame resolves outcome matrix and tracks streak", () => {
  assert.equal(RpsGame.decideRound("rock", "scissors"), "win");
  assert.equal(RpsGame.decideRound("rock", "paper"), "lose");
  assert.equal(RpsGame.decideRound("paper", "paper"), "draw");
  let match = RpsGame.createMatchState(0);
  match = RpsGame.playRound(match, "rock", () => 0.99).state; // scissors
  assert.equal(match.streak, 1);
  assert.equal(match.bestStreak, 1);
  match = RpsGame.playRound(match, "rock", () => 0.4).state; // paper
  assert.equal(match.streak, 0);
  assert.equal(match.bestStreak, 1);
});

test("RpsGame stops best-of-5 match on winner and preserves bestStreak on reset", () => {
  let match = RpsGame.createMatchState(2);
  match = RpsGame.playRound(match, "paper", () => 0.0).state; // rock
  match = RpsGame.playRound(match, "paper", () => 0.0).state;
  assert.equal(match.matchWinner, "player");
  const extra = RpsGame.playRound(match, "rock", () => 0.0);
  assert.equal(extra.ignored, true);
  const reset = RpsGame.resetMatch(match);
  assert.equal(reset.playerScore, 0);
  assert.equal(reset.bestStreak, 2);
});

test("TicTacToe detects row, diagonal wins, and draws", () => {
  const diag = ["X", null, null, null, "X", null, null, null, "X"];
  assert.equal(TicTacToe.checkWinner(diag).winner, "X");
  const draw = ["X", "O", "X", "X", "O", "O", "O", "X", "X"];
  assert.equal(TicTacToe.checkWinner(draw).winner, "draw");
});

test("TicTacToe CPU wins or blocks threats and rejects out-of-bounds", () => {
  const winBoard = ["O", "O", null, "X", "X", null, null, null, null];
  assert.equal(TicTacToe.chooseCpuMove(winBoard, "O"), 2);
  const blockBoard = ["X", "X", null, "O", null, null, null, null, null];
  assert.equal(TicTacToe.chooseCpuMove(blockBoard, "O"), 2);
  const st = TicTacToe.createBoardState("pvp");
  assert.equal(TicTacToe.makeMove(st, 9).ok, false);
  assert.equal(TicTacToe.makeMove(st, -1).ok, false);
});

test("SnakeGame moves, eats food to grow, and detects wall collisions", () => {
  const start = SnakeGame.createSnakeState({
    cols: 10,
    rows: 10,
    snake: [{ x: 4, y: 5 }, { x: 3, y: 5 }, { x: 2, y: 5 }],
    food: { x: 5, y: 5 },
  });
  const ate = SnakeGame.stepSnake(start, () => 0);
  assert.equal(ate.score, 1);
  assert.equal(ate.snake.length, 4);
  const wallStart = SnakeGame.createSnakeState({
    cols: 5,
    rows: 5,
    snake: [{ x: 4, y: 2 }, { x: 3, y: 2 }],
    food: { x: 0, y: 0 },
  });
  const hit = SnakeGame.stepSnake(wallStart);
  assert.equal(hit.status, "over");
});

test("SnakeGame allows stepping into vacated tail cell and supports wrapWalls", () => {
  const loop = SnakeGame.createSnakeState({
    cols: 6,
    rows: 6,
    snake: [{ x: 2, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 3 }, { x: 2, y: 3 }],
    direction: "down",
    food: { x: 0, y: 0 },
  });
  const safe = SnakeGame.stepSnake(loop);
  assert.equal(safe.status, "running");
  const wrapped = SnakeGame.createSnakeState({
    cols: 5,
    rows: 5,
    snake: [{ x: 4, y: 2 }, { x: 3, y: 2 }],
    wrapWalls: true,
    food: { x: 0, y: 0 },
  });
  const afterWrap = SnakeGame.stepSnake(wrapped);
  assert.equal(afterWrap.snake[0].x, 0);
  assert.equal(afterWrap.status, "running");
});

test("SnakeGame blocks 180 reversal and spawns food off snake body", () => {
  let st = SnakeGame.createSnakeState({ cols: 4, rows: 4 });
  st = SnakeGame.queueDirection(st, "left");
  assert.equal(st.nextDirection, "right");
  st = SnakeGame.queueDirection(st, "up");
  st = SnakeGame.queueDirection(st, "left");
  assert.equal(st.nextDirection, "up");
  const occupied = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }];
  const food = SnakeGame.spawnFood(2, 2, occupied, () => 0);
  assert.deepEqual(food, { x: 1, y: 1 });
});
