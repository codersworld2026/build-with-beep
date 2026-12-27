process.env.BEEP_DATA_DIR = 'memory';
process.env.SESSION_SECRET = 'a secret that is only used by these tests';
delete process.env.DATABASE_URL;
delete process.env.POSTGRES_URL;

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPupils, changeCode, createClass, findPupilByCode, getClass, getPupil, listPupils, MAX_IN_CLASS, readNicknames, removeClass, removePupil } from '../src/lib/data/classes.ts';
import { query } from '../src/lib/data/db.ts';
import { addKid, checkParent, checkPictures, createFamily, findFamilyByCode, newPasswordLink } from '../src/lib/data/families.ts';
import { newKidCode, tidyFamilyCode, tidyKidCode } from '../src/lib/data/secrets.ts';
import { classReport, kidTimeline } from '../src/lib/data/reports.ts';

const newClass = async (names: string[]) => {
  const id = (await createClass('Tuesday club'))!;
  assert.equal(await addPupils(id, names, '7-10'), true);
  return { id, pupils: await listPupils(id) };
};

test('every child in a class gets their own code', async () => {
  const { id, pupils } = await newClass(['Zoë', 'adam', 'Mia']);
  const group = (await getClass(id))!;
  assert.deepEqual([group.name, group.kids], ['Tuesday club', 3]);
  assert.deepEqual(pupils.map((kid) => kid.nickname), ['adam', 'Mia', 'Zoë'], 'easy to find by name');
  assert.equal(new Set(pupils.map((kid) => kid.code)).size, 3);
  for (const { id: kidId, code } of pupils) assert.equal((await findPupilByCode(tidyKidCode(code!.toLowerCase().replaceAll('-', ' '))))?.id, kidId);
  const { code } = (await query<{ code: string }>('select family_code as code from families where id = $1', [id]))[0];
  assert.equal(await findFamilyByCode(code), undefined, "nobody can list a class's children");
  const { kids } = await classReport({ find: 'tuesday' });
  assert.equal(kids.length, 3);
  assert.ok(kids.every((kid) => kid.isClass));
});

test('a new code stops the old one, and nobody else is touched', async () => {
  const { id, pupils: [one, two] } = await newClass(['One', 'Two']);
  assert.equal(await changeCode(one.id), true);
  assert.equal(await findPupilByCode(one.code!), undefined);
  const fresh = (await getPupil(one.id))!.code!;
  assert.equal((await findPupilByCode(fresh))?.id, one.id);
  assert.equal((await findPupilByCode(two.code!))?.id, two.id);
  assert.equal(await checkPictures(id, one.id, ['star', 'gem', 'pizza']), false, 'pictures never open a class child');
});

test('a code for a child is never mistaken for a family code', () => {
  for (let i = 0; i < 500; i++) {
    const code = newKidCode();
    assert.equal(tidyKidCode(code), code);
    assert.equal(tidyFamilyCode(code), '');
  }
  for (const wrong of ['', '4829', 'FROG-MOON-42', 'FROG-MOON-48291', 'FROG-4829']) assert.equal(tidyKidCode(wrong), '');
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
  assert.equal(await addPupils(id, ['Two', 'More'], '11-15'), false);
  assert.equal((await getClass(id))?.kids, MAX_IN_CLASS - 1);
  assert.equal(await addPupils(id, ['Last'], '11-15'), true);
});

test("the teacher can remove their own pupils, but never a family's child", async () => {
  const { id, pupils } = await newClass(['Ann', 'Bob']);
  const family = (await createFamily({ parentName: 'Alex', email: 'alex@example.com', password: 'correct horse' }))!;
  const theirs = (await addKid(family, { nickname: 'Sam', ageGroup: '7-10', buddy: 'cat', buddyColour: 'red', pictures: ['star', 'gem', 'pizza'] }))!;
  assert.equal(await removePupil(theirs), false);
  assert.equal(await changeCode(theirs), false);
  assert.equal(await getPupil(theirs), undefined);
  assert.deepEqual(await listPupils(family), []);
  assert.equal(await addPupils(family, ['Sneaky'], '7-10'), false);
  assert.equal(await removeClass(family), false);
  assert.equal(await removePupil(pupils[0].id), true);
  assert.equal(await kidTimeline(pupils[0].id), null);
  assert.equal(await removeClass(id), true);
  assert.equal(await kidTimeline(pupils[1].id), null);
});

test('nobody can sign in as the parent of a class', async () => {
  const { pupils } = await newClass(['Ann']);
  assert.equal(await newPasswordLink({ kidId: pupils[0].id }), null);
  assert.equal(await checkParent('', ''), null);
  await assert.rejects(query("insert into families (parent_name, family_code, consent_at) values ('x', 'NO-EMAIL-11', now())"), 'a family still needs an email and a password');
});
