process.env.BEEP_DATA_DIR = 'memory';
process.env.SESSION_SECRET = 'a secret that is only used by these tests';
process.env.TEACHER_PASSCODE = 'first-passcode';
delete process.env.DATABASE_URL;
delete process.env.POSTGRES_URL;

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addKid, checkParent, createFamily, newPasswordLink, saveNewPassword, whoseLink } from '../src/lib/data/families.ts';
import { makeToken, readToken } from '../src/lib/data/secrets.ts';
import { changePasscode, checkPasscode, teacherIsSetUp, teacherMark } from '../src/lib/data/teacher.ts';

test('a parent can choose a new password with a link, once', async () => {
  const email = 'forgot@example.com';
  const id = (await createFamily({ parentName: 'Alex', email, password: 'old password' }))!;
  const kidId = (await addKid(id, { nickname: 'Sam', ageGroup: '7-10', buddy: 'cat', buddyColour: 'red', pictures: ['star', 'gem', 'pizza'] }))!;
  const [first, second] = [(await newPasswordLink({ email }))!, (await newPasswordLink({ kidId }))!];
  assert.deepEqual(await whoseLink(second.token), { parentName: 'Alex', email });
  assert.equal(readToken('parent', first.token), null, 'a link is not a sign-in');
  assert.equal((await saveNewPassword(first.token, 'new password'))?.id, id);
  assert.equal(await checkParent(email, 'new password'), id);
  assert.equal(await checkParent(email, 'old password'), null);
  for (const { token } of [first, second]) {
    assert.equal(await whoseLink(token), null);
    assert.equal(await saveNewPassword(token, 'sneaky password'), null);
  }
  assert.equal(await newPasswordLink({ email: 'nobody@example.com' }), null);
  assert.equal(await newPasswordLink({ kidId: 'not-an-id' }), null);
});

test('old, broken and borrowed links are refused', async () => {
  const { token } = (await newPasswordLink({ email: 'forgot@example.com' }))!;
  const inside = readToken('new-password', token)!;
  assert.ok(await whoseLink(token));
  for (const bad of ['', 'x', `${token}x`, makeToken('new-password', inside, -1), makeToken('parent', inside, 60), makeToken('new-password', inside.split(' ')[0], 60)]) {
    assert.equal(await whoseLink(bad), null, bad);
  }
});

test("the teacher can change their passcode, and Vercel's setting can always replace it", async () => {
  assert.equal(await checkPasscode(' first-passcode '), true);
  const before = await teacherMark();
  await changePasscode('second-passcode');
  assert.notEqual(await teacherMark(), before, 'other devices are signed out');
  assert.equal(await checkPasscode('second-passcode'), true);
  assert.equal(await checkPasscode('first-passcode'), false);
  process.env.TEACHER_PASSCODE = 'third-passcode';
  assert.equal(await checkPasscode('third-passcode'), true);
  assert.equal(await checkPasscode('second-passcode'), false);
  process.env.TEACHER_PASSCODE = 'short';
  assert.equal(teacherIsSetUp(), false);
  assert.equal(await checkPasscode('short'), false);
});
