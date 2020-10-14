const test = require("node:test");
const assert = require("node:assert/strict");
const GuessGame = require("../guess.js");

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
