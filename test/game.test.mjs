import assert from 'node:assert/strict';
import test from 'node:test';
import { advance, answer, catalogue, coins, fresh, lastQuestion, readSave, startRound, update } from '../src/game.ts';
import { levels } from '../src/levels.ts';

const finish = (save, level) => update(save, { type: 'finish', level });
const buy = (save, id) => update(save, { type: 'buy', id });

test('the full reward curve rises and the first win pays for a tea table', () => {
  assert.deepEqual(levels.slice(0, 3).map(l => l.reward), [25, 30, 40]);
  assert.ok(levels.every((l, i) => i === 0 || l.reward > levels[i - 1].reward));
  assert.equal(coins(fresh), 0);
  assert.equal(coins(buy(finish(fresh, 0), 'table')), 0);
});

test('all three topics have playable questions with distinct choices and explanations', () => {
  assert.equal(new Set(levels.map(l => l.topic)).size, 3);
  const prompts = levels.flatMap(l => l.questions.map(q => q.prompt));
  assert.equal(new Set(prompts).size, prompts.length);
  levels.forEach(l => {
    assert.equal(l.questions.length, 3);
    for (const q of l.questions) {
      assert.equal(new Set(q.choices).size, 3);
      assert.ok(q.choices[q.correct] && q.why);
    }
  });
});

test('wrong answers cannot advance and a solved question cannot be changed', () => {
  const initial = startRound(fresh, 0);
  assert.equal(advance(initial), initial);
  const wrong = answer(initial, 0);
  assert.deepEqual(wrong.misses, [0]);
  assert.equal(answer(wrong, 0), wrong);
  assert.equal(advance(wrong), wrong);
  const solved = answer(wrong, 1);
  assert.equal(solved.solved, true);
  assert.equal(answer(solved, 2), solved);
  assert.equal(advance(solved).step, 1);
  assert.deepEqual(advance(solved).misses, []);
});

test('locked levels, replay and rapid repeat taps cannot create coins', () => {
  assert.equal(startRound(fresh, 1), null);
  assert.equal(finish(fresh, 2), fresh);
  const first = finish(fresh, 0);
  assert.equal(startRound(first, 0).practice, true);
  assert.equal(finish(first, 0), first);
  assert.equal(finish(first, 2), first);
  assert.equal(coins(first), 25);
});

test('every question is reachable and the full shop can be bought in any order', () => {
  let save = fresh;
  for (const [i, level] of levels.entries()) {
    let round = startRound(save, i);
    assert.equal(round.practice, false);
    for (const [step, q] of level.questions.entries()) {
      assert.equal(round.step, step);
      round = answer(round, q.correct);
      assert.equal(round.solved, true);
      if (!lastQuestion(round)) round = advance(round);
    }
    assert.equal(lastQuestion(round), true);
    save = finish(save, i);
  }
  assert.equal(coins(save), 545);
  assert.equal(startRound(save, levels.length), null);
  for (const { id } of [...catalogue].reverse()) save = buy(save, id);
  assert.equal(save.owned.length, catalogue.length);
  assert.equal(coins(save), 0);
  assert.deepEqual(readSave(JSON.stringify(save)), save);
});

test('unaffordable and duplicate orders are rejected, storage and placement are free', () => {
  const first = finish(fresh, 0);
  assert.equal(buy(first, 'fridge'), first);
  const funded = finish(first, 1);
  const after = buy(funded, 'table');
  assert.equal(buy(after, 'table'), after);
  const hidden = update(after, { type: 'store', id: 'table' });
  assert.deepEqual(hidden.hidden, ['table']);
  assert.equal(coins(hidden), 30);
  assert.deepEqual(update(readSave(JSON.stringify(hidden)), { type: 'place', id: 'table' }), after);
  assert.equal(update(after, { type: 'reset' }), fresh);
});

test('first launch is empty and invalid saves are rejected without implicit reset', () => {
  assert.equal(readSave(null), fresh);
  assert.throws(() => readSave('bad'));
  assert.throws(() => readSave(JSON.stringify({ ...fresh, owned: ['bed'] })));
  assert.throws(() => readSave(JSON.stringify({ ...fresh, completed: 999 })));
});
