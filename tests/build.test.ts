import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALL_BROKEN, buildFromPicks, buildFromPrompt, newBuild } from '../src/lib/beep/build.ts';
import type { Game } from '../src/lib/game/options.ts';
import { START_GAME, cleanGame, cleanTitle, heroPhrase, placePhrase } from '../src/lib/game/options.ts';
import { addMission, LESSONS } from '../src/lib/lessons.ts';

const first = () => 0;

test('anything left out is guessed, and Beep says so', () => {
  const result = buildFromPrompt(1, newBuild(START_GAME), 'a dragon', first);
  assert.equal(result.game.hero, 'dragon');
  assert.deepEqual(result.got.map((t) => t.label), ['Hero']);
  assert.deepEqual(result.guessed.map((t) => t.label), ['Colour', 'Size', 'Cape', 'Power']);
});

test('a follow-up changes one thing and keeps the rest', () => {
  const one = buildFromPrompt(1, newBuild(START_GAME), 'a giant dragon with a red cape and super speed', first);
  const two = buildFromPrompt(1, one, 'make it blue', () => 0.99);
  assert.equal(heroPhrase(two.game), 'a giant blue dragon with a red cape');
  assert.equal(two.game.power, 'speed');
  assert.deepEqual(two.guessed, []);
});

test('a guess does not change by itself on the next try', () => {
  const one = buildFromPrompt(1, newBuild(START_GAME), 'a frog', first);
  const two = buildFromPrompt(1, one, 'make it tiny', () => 0.99);
  assert.equal(two.game.colour, one.game.colour);
  assert.deepEqual(two.guessed.map((t) => t.label), ['Colour', 'Cape', 'Power']);
});

test('a cape with no colour is still a cape, and Beep picks the colour', () => {
  const one = buildFromPrompt(1, newBuild(START_GAME), 'a blue cat with no cape', first);
  assert.equal(one.game.cape, 'none');
  const two = buildFromPrompt(6, newBuild(one.game), 'give my hero a cape', first);
  assert.equal(two.understood, true);
  assert.equal(two.game.cape, 'red');
});

test('Beep is honest about powers it cannot build', () => {
  const result = buildFromPrompt(1, newBuild(START_GAME), 'a flying cat', first);
  assert.match(result.notes.join(' '), /can't do flying yet. I can do super speed, magnet power or a force field/);
});

test('nonsense changes nothing and gets a helpful answer', () => {
  const result = buildFromPrompt(1, newBuild(START_GAME), 'blah blah', first);
  assert.equal(result.understood, false);
  assert.deepEqual(result.game, START_GAME);
  assert.match(result.notes[0], /cat, dragon, robot/);
});

test('ideas for later missions are noticed, not used', () => {
  const result = buildFromPrompt(1, newBuild(START_GAME), 'a cat in space catching gems', first);
  assert.equal(result.game.place, 'blank');
  assert.equal(result.game.item, 'star');
  assert.match(result.notes.join(' '), /gems and space/);
});

test('bigger and more go one step at a time, and Beep says when it can go no further', () => {
  let build = buildFromPrompt(1, newBuild(START_GAME), 'a tiny blue cat', first);
  const sizes = ['make it bigger', 'bigger', 'bigger please'].map((words) => {
    build = buildFromPrompt(1, build, words, first);
    return [build.game.size, build.notes.length];
  });
  assert.deepEqual(sizes, [['normal', 0], ['giant', 0], ['giant', 1]]);
  assert.match(build.notes[0], /as big as I can go/);
  assert.equal(buildFromPrompt(1, build, "he's too big", first).game.size, 'normal');
  const lots = buildFromPrompt(4, newBuild({ ...START_GAME, baddieAmount: 'lots' }), 'too many ghosts', first);
  assert.equal(lots.game.baddieAmount, 'some');
});

test('Beep owns up when it can only do one of two things', () => {
  const result = buildFromPrompt(4, newBuild(START_GAME), 'ghosts and slimes', first);
  assert.equal(result.game.baddie, 'ghost');
  assert.match(result.notes.join(' '), /only make one kind of baddie, so I picked ghosts/);
});

test('later tries get ideas for what to change, not the first question again', () => {
  const named = buildFromPrompt(6, newBuild({ ...START_GAME, size: 'giant' }), 'Call it Zoom', first);
  assert.match(buildFromPrompt(6, named, 'make it harder', first).notes[0], /not sure what to change/);
  assert.match(buildFromPrompt(6, named, 'make my hero giant', first).notes[0], /already has that/);
  assert.match(buildFromPrompt(6, newBuild(START_GAME), 'idk', first).notes[0], /Call it/);
});

test('a name on its own is enough, when it is written like a name', () => {
  assert.equal(buildFromPrompt(6, newBuild({ ...START_GAME, item: 'pizza' }), 'Gem Heist', first).game.title, 'Gem Heist');
  assert.equal(buildFromPrompt(6, newBuild({ ...START_GAME, item: 'pizza' }), 'Gem Heist', first).game.item, 'pizza');
  for (const words of ['idk', 'hello there', 'Make It Night', 'ADD LOTS OF GHOSTS']) assert.notEqual(buildFromPrompt(6, newBuild(START_GAME), words, first).game.title.toLowerCase(), words.toLowerCase());
});

test('asking for a cape is something the child told Beep', () => {
  const result = buildFromPrompt(1, newBuild(START_GAME), 'a ninja with a cape', first);
  assert.deepEqual(result.got, [{ label: 'Cape', value: 'any colour' }]);
});

test('mission 5 stays broken until both mistakes are fixed', () => {
  const start = newBuild({ ...START_GAME, speed: 'medium' }, ALL_BROKEN);
  const one = buildFromPrompt(5, start, "it's way too fast", first);
  assert.deepEqual(one.broken, { speed: false, wayUp: true });
  const two = buildFromPrompt(5, one, 'turn my hero the right way up, 3 lives', first);
  assert.deepEqual(two.broken, { speed: false, wayUp: false });
  assert.equal(two.game.lives, 3);
  assert.equal(two.game.upsideDown, false);
});

test('losing a life needs lives to lose', () => {
  const result = buildFromPrompt(4, newBuild(START_GAME), 'ghosts, if one hits me I lose a life', first);
  assert.equal(result.game.lives, 3);
});

test('mission 6 can change any part of the game', () => {
  const result = buildFromPrompt(6, newBuild(START_GAME), 'Call it Frog Frenzy. Put it in the ocean at night, use gems and add 5 lives', first);
  assert.equal(result.game.title, 'Frog Frenzy');
  assert.equal(result.game.hero, 'robot');
  assert.equal(placePhrase(result.game), 'the ocean at night');
  assert.equal(result.game.item, 'gem');
  assert.equal(result.game.lives, 5);
});

test('every tile in the younger missions makes a valid game', () => {
  for (const lesson of LESSONS) {
    for (const blank of lesson.younger.blanks) {
      for (const choice of blank.choices) {
        const picks = Object.fromEntries(lesson.younger.blanks.map((b) => [b.key, b.choices[0].value]));
        const game = buildFromPicks(START_GAME, { ...picks, [blank.key]: choice.value });
        assert.deepEqual(cleanGame(game), game, `mission ${lesson.number}, ${blank.key}: ${choice.value}`);
      }
    }
  }
});

test('every gap in a sentence has choices, and every choice has a gap', () => {
  for (const { younger, number } of LESSONS) {
    const gaps = younger.sentence.flatMap((part) => (typeof part === 'object' && 'gap' in part ? [part.gap] : []));
    assert.deepEqual([...gaps].sort(), younger.blanks.map((b) => b.key).sort(), `mission ${number}`);
  }
});

test('the example words in every word bank are words Beep knows', () => {
  for (const { older, number } of LESSONS) {
    for (const bank of older.wordBank) {
      for (const words of bank.words.split(', ')) {
        const result = buildFromPrompt(number, newBuild(START_GAME, number === 5 ? ALL_BROKEN : undefined), words, first);
        assert.ok(result.understood, `mission ${number}: "${words}"`);
      }
    }
  }
});

test('saved games can only hold things Beep can build', () => {
  const game = cleanGame({ hero: '<script>', colour: 'purple', lives: 5000, title: '<b>Hi</b> there!', extra: 1 });
  assert.equal(game.hero, START_GAME.hero);
  assert.equal(game.colour, 'purple');
  assert.equal(game.lives, START_GAME.lives);
  assert.equal(game.title, 'bHib there!');
  assert.ok(!('extra' in game));
  assert.deepEqual(cleanGame(null), START_GAME);
});

test('long names are cut at a word', () => {
  assert.equal(cleanTitle('The Extremely Long Adventure Of Bob'), 'The Extremely Long');
  assert.equal(cleanTitle('The Good the Bad and the Slimy'), 'The Good the Bad');
});

test('doing an old mission again never undoes newer ones', () => {
  const saved: Game = { ...START_GAME, hero: 'dragon', item: 'pizza', amount: 'lots', place: 'space', baddie: 'ghost', hitRule: 'life', lives: 5, title: 'Pizza Quest' };
  /* What the page for mission 1 knows when it was opened before any of that. */
  const old: Game = { ...START_GAME, hero: 'cat', colour: 'pink' };
  assert.deepEqual(addMission(saved, old, 1), { ...saved, hero: 'cat', colour: 'pink' });
  assert.deepEqual(addMission(saved, { ...START_GAME, item: 'gem' }, 2), { ...saved, item: 'gem', amount: 'some' });
  assert.equal(addMission(saved, { ...START_GAME, baddie: 'sock', hitRule: 'dizzy' }, 4).lives, 5);
});

test('older children can change anything in the last mission, and only there', () => {
  const saved: Game = { ...START_GAME, hero: 'dragon', place: 'space', item: 'pizza' };
  const made: Game = { ...START_GAME, hero: 'frog', place: 'jungle', title: 'Frog Rush' };
  assert.deepEqual(addMission(saved, made, 6, ['hero', 'title']), { ...saved, hero: 'frog', title: 'Frog Rush' });
  assert.deepEqual(addMission(saved, made, 3, ['hero']), { ...saved, place: 'jungle' });
  for (const odd of [undefined, null, 'hero', { hero: true }, [null, 'nothing', '__proto__']]) assert.deepEqual(addMission(saved, made, 6, odd), { ...saved, title: 'Frog Rush' });
});

test('a rule that takes lives always comes with some', () => {
  assert.equal(addMission(START_GAME, { ...START_GAME, baddie: 'ghost', hitRule: 'life' }, 4).lives, 3);
  assert.equal(cleanGame({ hitRule: 'life', lives: 1 }).lives, 1);
  assert.equal(cleanGame({ hitRule: 'dizzy' }).lives, 0);
});

test('every part of the game belongs to exactly one mission', () => {
  const parts = LESSONS.flatMap((lesson) => lesson.changes);
  assert.deepEqual([...parts].sort(), Object.keys(START_GAME).sort());
});
