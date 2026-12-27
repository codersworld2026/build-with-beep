process.env.BEEP_DATA_DIR = 'memory';
process.env.SESSION_SECRET = 'a secret that is only used by these tests';
delete process.env.DATABASE_URL;
delete process.env.POSTGRES_URL;

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPupils, createClass, getClass, MAX_IN_CLASS, newCards, readNicknames, removeClass, removePupil } from '../src/lib/data/classes.ts';
import { query } from '../src/lib/data/db.ts';
import { addKid, checkParent, checkPictures, createFamily, findFamilyByCode, listBuddies, newPasswordLink } from '../src/lib/data/families.ts';
import { classReport, kidTimeline } from '../src/lib/data/reports.ts';

const newClass = async (names: string[]) => {
  const id = (await createClass('Tuesday club'))!;
  return { id, cards: (await addPupils(id, names, '7-10'))! };
};

test('every child in a class gets a card that lets them in', async () => {
  const { id, cards } = await newClass(['Zoë', 'adam', 'Mia']);
  const group = (await getClass(id))!;
  assert.deepEqual([group.name, group.kids], ['Tuesday club', 3]);
  assert.equal((await findFamilyByCode(group.code))?.isClass, true);
  assert.deepEqual((await listBuddies(id)).map((kid) => kid.nickname), ['adam', 'Mia', 'Zoë'], 'easy to find by name');
  for (const card of cards) {
    assert.equal(new Set(card.pictures).size, 3);
    assert.equal(await checkPictures(id, card.id, card.pictures), true);
    assert.equal(await checkPictures(id, card.id, card.pictures.toReversed()), false);
  }
  const { kids } = await classReport({ find: 'tuesday' });
  assert.equal(kids.length, 3);
  assert.ok(kids.every((kid) => kid.isClass));
});

test('a new card stops the old one, and nobody else is touched', async () => {
  const { id, cards: [one, two] } = await newClass(['One', 'Two']);
  let [fresh] = await newCards({ kidId: one.id });
  while (String(fresh.pictures) === String(one.pictures)) [fresh] = await newCards({ kidId: one.id });
  assert.equal(await checkPictures(id, one.id, one.pictures), false);
  assert.equal(await checkPictures(id, one.id, fresh.pictures), true);
  assert.equal(await checkPictures(id, two.id, two.pictures), true);
  assert.equal((await newCards({ classId: id })).length, 2);
});

test('a list of names is checked before anyone is added', () => {
  assert.deepEqual(readNicknames(' Sam \r\nAisha\n\nLeo, Mo'), ['Sam', 'Aisha', 'Leo', 'Mo']);
  assert.match(String(readNicknames('')), /at least one/);
  assert.match(String(readNicknames('Sam\nsam')), /two called sam/i);
  assert.match(String(readNicknames('Leo', ['leo'])), /two called Leo/);
  assert.match(String(readNicknames('!!!')), /won't work/);
  assert.match(String(readNicknames('A name that is far too long to fit')), /won't work/);
  assert.match(String(readNicknames(Array.from({ length: 41 }, (_, i) => `K${i}`).join('\n'))), /up to 40/);
});

test('a class never grows past its size, or half fills', async () => {
  const { id } = await newClass(Array.from({ length: MAX_IN_CLASS - 1 }, (_, i) => `Kid ${i}`));
  assert.equal(await addPupils(id, ['Two', 'More'], '11-15'), null);
  assert.equal((await getClass(id))?.kids, MAX_IN_CLASS - 1);
  assert.equal((await addPupils(id, ['Last'], '11-15'))?.length, 1);
});

test("the teacher can remove their own pupils, but never a family's child", async () => {
  const { id, cards } = await newClass(['Ann', 'Bob']);
  const family = (await createFamily({ parentName: 'Alex', email: 'alex@example.com', password: 'correct horse' }))!;
  const theirs = (await addKid(family, { nickname: 'Sam', ageGroup: '7-10', buddy: 'cat', buddyColour: 'red', pictures: ['star', 'gem', 'pizza'] }))!;
  assert.equal(await removePupil(theirs), false);
  assert.deepEqual(await newCards({ kidId: theirs }), []);
  assert.deepEqual(await newCards({ classId: family }), []);
  assert.equal(await addPupils(family, ['Sneaky'], '7-10'), null);
  assert.equal(await removeClass(family), false);
  assert.equal(await removePupil(cards[0].id), true);
  assert.equal(await kidTimeline(cards[0].id), null);
  assert.equal(await removeClass(id), true);
  assert.equal(await kidTimeline(cards[1].id), null);
});

test('nobody can sign in as the parent of a class', async () => {
  const { cards } = await newClass(['Ann']);
  assert.equal(await newPasswordLink({ kidId: cards[0].id }), null);
  assert.equal(await checkParent('', ''), null);
  await assert.rejects(query("insert into families (parent_name, family_code, consent_at) values ('x', 'NO-EMAIL-11', now())"), 'a family still needs an email and a password');
});
