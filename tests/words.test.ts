/** Tidying up names, titles and messages before they are saved. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readKid, tidyEmail, tidyNickname, tidyParentName } from '../src/lib/data/families.ts';
import { cleanTitle, MAX_TITLE } from '../src/lib/game/options.ts';
import { cleanText } from '../src/lib/words.ts';

test('nicknames work in any alphabet', () => {
  for (const name of ['Zoë', 'José', 'Łukasz', 'محمد', 'مُحَمَّد', 'प्रिया', 'தமிழ்', 'ปิ่น', '小明', 'さくら', '지우', 'Ngọc Anh', 'Anne-Marie', "D'Arcy", 'Max 2']) {
    assert.equal(tidyNickname(name), name.normalize('NFC'));
  }
  assert.equal(tidyNickname('D’Arcy'), "D'Arcy", 'tablets type a curly apostrophe');
  assert.equal(tidyNickname('  Zoe 🦄  '), 'Zoe');
});

test('a nickname needs a letter or a number, and has no room for contact details', () => {
  for (const nothing of ['', '   ', '-', "''", '- -', '🦄', '!!!', '\u0000', null, 7, ['Sam']]) assert.equal(tidyNickname(nothing), '');
  assert.equal(tidyNickname('sam@example.com'), 'samexamplecom');
  assert.equal(tidyNickname('<b>Sam</b>'), 'bSamb');
  assert.equal(tidyNickname('a name that is much too long'), '');
  assert.equal(tidyNickname(`Z${'\u0335'.repeat(15)}o`), `Z${'\u0335'.repeat(3)}o`, 'letters piled high with accents are trimmed');
  assert.equal(readKid({ nickname: '--', ageGroup: '7-10', buddy: 'cat', buddyColour: 'red', pictures: 'star,gem,pizza' }), 'Please add a nickname of up to 20 letters.');
});

test('parents can have an initial or a long name', () => {
  assert.equal(tidyParentName(' J. R.  Smith '), 'J. R. Smith');
  assert.equal(tidyParentName('a'.repeat(90)).length, 60);
  assert.equal(tidyParentName('...'), '');
});

test('nothing the database refuses gets through', () => {
  const nasty = `hi\u0000there ${'a'.repeat(289)}🦄`;
  const clean = cleanText(nasty, 300);
  assert.equal(clean.includes('\u0000'), false);
  assert.equal(clean.isWellFormed(), true, 'half an emoji is left out');
  assert.equal(tidyEmail('sam\u0000@example.com'), '');
  assert.equal(tidyEmail(' Sam@Example.com '), 'sam@example.com');
  assert.equal(tidyEmail(`${'a'.repeat(300)}@example.com`), '');
});

test('a game can be called anything sensible', () => {
  assert.equal(cleanTitle('Ruby’s Game!'), "Ruby's Game!");
  assert.equal(cleanTitle('सुपर बिल्ली'), 'सुपर बिल्ली');
  assert.equal(cleanTitle('<script>alert(1)</script>'), 'scriptalert1script');
  /* Letters outside the usual range take up two places, so a cut can land in the middle of one. */
  const long = cleanTitle(`a${'𞤀'.repeat(40)}`);
  assert.ok(long.length <= MAX_TITLE && long.isWellFormed());
  /* A title is tidied when it is typed and again when it is saved, so the second time must change nothing. */
  for (const typed of ["Bob's Really Long -Name", 'e\u0301'.repeat(30), 'Dino  -  Dash  -  Deluxe  -  Two', "a 'b' - 'c' - 'd' - 'e' - 'f' - 'g'", '<e\u0301>\u0301 !!!', '한'.normalize('NFD').repeat(20)]) {
    assert.equal(cleanTitle(cleanTitle(typed)), cleanTitle(typed), typed);
  }
});
