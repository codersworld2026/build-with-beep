process.env.BEEP_DATA_DIR = 'memory';
process.env.SESSION_SECRET = 'a secret that is only used by these tests';
delete process.env.DATABASE_URL;
delete process.env.POSTGRES_URL;

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { START_GAME } from '../src/lib/game/options.ts';
import { allowAttempt, clearAttempts, forgetOldAttempts, returnAttempt } from '../src/lib/data/attempts.ts';
import { addDays, clockIn, dayIn, dayName, isTimeZone, placeOf, shortTime, spokenTime } from '../src/lib/data/days.ts';
import { query } from '../src/lib/data/db.ts';
import { addDemoClass, removeDemoClass } from '../src/lib/data/demo.ts';
import {
  addKid, changePictures, checkParent, checkPictures, createFamily, findFamilyByCode, getFamily, listBuddies, readKid, removeFamily, removeKid, tidyEmail,
} from '../src/lib/data/families.ts';
import type { NewKid } from '../src/lib/data/families.ts';
import { addTime, canOpen, finishLesson, getKid, MOST_ASKS_A_DAY, nextLesson, recordAsk, setZone, startLesson } from '../src/lib/data/progress.ts';
import { CLASS_PAGE, classReport, familyReport, kidTimeline, TIMELINE_LENGTH, whyStuck } from '../src/lib/data/reports.ts';
import { makeToken, newFamilyCode, readToken, tidyFamilyCode } from '../src/lib/data/secrets.ts';

const today = new Date().toISOString().slice(0, 10);
const kid: NewKid = { nickname: 'Sam', ageGroup: '7-10', buddy: 'cat', buddyColour: 'red', pictures: ['star', 'gem', 'pizza'] };
let emails = 0;
const newFamily = async () => (await createFamily({ parentName: 'Alex', email: `parent${++emails}@example.com`, password: 'correct horse' })) as string;
const rewindClock = (kidId: string, seconds: number) =>
  query(`update lesson_progress set last_beat_at = now() - make_interval(secs => $2::int) where kid_id = $1`, [kidId, seconds]);

test('a parent can sign in with the right password only', async () => {
  const id = await newFamily();
  const email = (await getFamily(id))!.email!;
  assert.equal(await checkParent(email, 'correct horse'), id);
  assert.equal(await checkParent(email, 'wrong horse'), null);
  assert.equal(await checkParent('nobody@example.com', 'correct horse'), null);
  assert.equal(await createFamily({ parentName: 'Copy', email, password: 'another one' }), null);
});

test('a child signs in with the family code and three pictures', async () => {
  const id = await newFamily();
  const kidId = (await addKid(id, kid))!;
  const family = (await getFamily(id))!;
  assert.equal((await findFamilyByCode(tidyFamilyCode(family.familyCode.toLowerCase().replaceAll('-', ' '))))?.id, id);
  assert.deepEqual((await listBuddies(id)).map((b) => b.nickname), ['Sam']);
  assert.equal(await checkPictures(id, kidId, ['star', 'gem', 'pizza']), true);
  assert.equal(await checkPictures(id, kidId, ['gem', 'star', 'pizza']), false);
  assert.equal(await checkPictures(id, 'not-an-id', ['star', 'gem', 'pizza']), false);
});

test('one family can never reach another family\'s child', async () => {
  const [mine, theirs] = [await newFamily(), await newFamily()];
  const kidId = (await addKid(theirs, kid))!;
  assert.equal(await checkPictures(mine, kidId, kid.pictures), false);
  assert.equal(await changePictures(mine, kidId, ['gem', 'gem', 'gem']), false);
  assert.equal(await removeKid(mine, kidId), false);
  assert.deepEqual(await familyReport(mine, addDays(today, -13)), []);
  assert.equal((await familyReport(theirs, addDays(today, -13))).length, 1);
});

test('a family can have six children and no more', async () => {
  const id = await newFamily();
  for (let i = 0; i < 6; i++) assert.ok(await addKid(id, kid));
  assert.equal(await addKid(id, kid), null);
});

test('missions open one at a time and stickers stay as they were earned', async () => {
  const kidId = (await addKid(await newFamily(), kid))!;
  let sam = (await getKid(kidId))!;
  assert.equal(nextLesson(sam), 1);
  assert.equal(canOpen(sam, 1), true);
  assert.equal(canOpen(sam, 2), false);
  assert.equal(canOpen(sam, 7), false);

  await startLesson(kidId, 1, today);
  assert.deepEqual(await finishLesson(kidId, 1, { ...START_GAME, hero: 'frog' }, today), { firstTime: true });
  assert.deepEqual(await finishLesson(kidId, 1, { ...START_GAME, hero: 'cat' }, today), { firstTime: false });
  sam = (await getKid(kidId))!;
  assert.equal(canOpen(sam, 2), true);
  assert.equal(nextLesson(sam), 2);
  assert.equal(sam.game.hero, 'cat');
  assert.equal(sam.lessons[0].sticker?.hero, 'frog');
});

test('time adds up, and never runs ahead of the clock', async () => {
  const kidId = (await addKid(await newFamily(), kid))!;
  await startLesson(kidId, 1, today);
  await rewindClock(kidId, 10);
  await addTime(kidId, 1, 'tell', 10, today);
  assert.equal((await getKid(kidId))!.lessons[0].seconds, 10);
  await addTime(kidId, 1, 'tell', 500, today);
  assert.ok((await getKid(kidId))!.lessons[0].seconds <= 11, 'a made-up 500 seconds is not believed');
  await rewindClock(kidId, 4000);
  await addTime(kidId, 1, 'play', 4000, today);
  assert.ok((await getKid(kidId))!.lessons[0].seconds <= 71, 'one update can add a minute at most');
  assert.equal((await getKid(kidId))!.lessons[0].step, 'play');
});

test('the parent report shows what happened on each day', async () => {
  const id = await newFamily();
  const kidId = (await addKid(id, kid))!;
  await startLesson(kidId, 1, today);
  await rewindClock(kidId, 30);
  await addTime(kidId, 1, 'tell', 30, today);
  await recordAsk(kidId, 1, { said: 'Make a giant pink cat', understood: true, got: [], guessed: [] }, today);
  await finishLesson(kidId, 1, START_GAME, today);
  const [report] = await familyReport(id, addDays(today, -13));
  assert.deepEqual(report.days, [
    { day: today, seconds: 30, playSeconds: 0, lessons: [{ lesson: 1, seconds: 30, finished: true, asks: ['Make a giant pink cat'] }] },
  ]);
  assert.equal(report.kid.lessons[0].tries, 1);
});

test('removing a child or a family removes everything about them', async () => {
  const id = await newFamily();
  const kidId = (await addKid(id, kid))!;
  await startLesson(kidId, 1, today);
  await recordAsk(kidId, 1, { said: 'hello', understood: false, got: [], guessed: [] }, today);
  assert.equal(await removeKid(id, kidId), true);
  const left = await query<{ n: number }>('select (select count(*) from events where kid_id::text = $1)::int + (select count(*) from lesson_progress where kid_id::text = $1)::int as n', [kidId]);
  assert.equal(left[0].n, 0);
  const second = (await addKid(id, kid))!;
  await removeFamily(id);
  assert.equal(await getKid(second), undefined);
  assert.equal(await getFamily(id), undefined);
});

test('the teacher sees the demo class, and can clear it away', async () => {
  const real = (await addKid(await newFamily(), kid))!;
  await addDemoClass('UTC');
  await addDemoClass('UTC');
  const report = await classReport({ find: 'demo family' });
  assert.equal(report.hasDemo, true);
  assert.deepEqual(report.kids.map((k) => k.nickname), ['Maya', 'Zara', 'Leo', 'Noah'], 'whoever is here now comes first');
  assert.deepEqual(report.stuck.filter((k) => k.nickname === 'Leo').map((k) => [k.lesson, k.why]), [[2, '12 minutes on this mission']]);
  const demo = ['Maya', 'Leo', 'Zara', 'Noah'].map((name) => report.kids.find((k) => k.nickname === name)!);
  assert.deepEqual(demo.map((k) => k.current), [3, 2, 6, 3]);
  assert.deepEqual(demo.map((k) => k.here), [true, false, true, false]);
  assert.equal(demo[1].stuck, '12 minutes on this mission');
  assert.equal(demo[2].finishedToday, 1);
  assert.equal(demo[2].lessons.filter((l) => l.completedAt).length, 5);
  const zara = (await kidTimeline(demo[2].id))!;
  assert.deepEqual(zara.timeline.filter((e) => e.lesson === 1).map((e) => e.kind), ['start', 'ask', 'ask', 'finish']);
  assert.deepEqual(zara.timeline[1].ask?.guessed.map((g) => g.label), ['Colour', 'Size', 'Cape', 'Power']);
  await removeDemoClass();
  const after = await classReport();
  assert.ok(after.kids.some((k) => k.id === real));
  assert.equal(after.hasDemo, false);
});

test('a child is flagged as stuck by time or by tries, until they finish', () => {
  const row = { seconds: 0, tries: 0, completedAt: null };
  assert.equal(whyStuck({ ageGroup: '7-10' }, row), null);
  assert.equal(whyStuck({ ageGroup: '7-10' }, { ...row, seconds: 660 }), '11 minutes on this mission');
  assert.equal(whyStuck({ ageGroup: '11-15' }, { ...row, seconds: 660 }), null);
  assert.equal(whyStuck({ ageGroup: '11-15' }, { ...row, tries: 5 }), '5 tries on this mission');
  assert.equal(whyStuck({ ageGroup: '7-10' }, { ...row, seconds: 6000, completedAt: new Date() }), null);
});

test('guessing is slowed down', async () => {
  for (let i = 0; i < 3; i++) assert.equal(await allowAttempt('door', 3, 10), true);
  assert.equal(await allowAttempt('door', 3, 10), false);
  assert.equal(await allowAttempt('another door', 3, 10), true);
  await clearAttempts('door');
  assert.equal(await allowAttempt('door', 3, 10), true);
});

test('a whole class can join from one Wi-Fi, but wrong answers still add up', async () => {
  for (let child = 0; child < 30; child++) {
    assert.equal(await allowAttempt('classroom', 3, 10), true);
    await returnAttempt('classroom');
  }
  for (let i = 0; i < 3; i++) assert.equal(await allowAttempt('classroom', 3, 10), true);
  assert.equal(await allowAttempt('classroom', 3, 10), false);
});

test('old counts of sign-in tries are deleted, and new ones are kept', async () => {
  await allowAttempt('last week', 3, 10);
  await query("update sign_in_attempts set window_started_at = now() - interval '7 days'");
  await allowAttempt('just now', 3, 10);
  assert.ok((await forgetOldAttempts()) >= 1);
  assert.equal((await query('select key from sign_in_attempts')).length, 1);
});

test('sign-in cookies cannot be forged, reused after they expire, or used for another role', () => {
  const token = makeToken('kid', 'abc', 60);
  assert.equal(readToken('kid', token), 'abc');
  assert.equal(readToken('teacher', token), null);
  assert.equal(readToken('kid', token, Date.now() + 61_000), null);
  const [, signature] = token.split('.');
  const forged = Buffer.from(JSON.stringify({ role: 'teacher', id: 'x', until: Date.now() + 9e9 })).toString('base64url');
  assert.equal(readToken('teacher', `${forged}.${signature}`), null);
  assert.equal(readToken('kid', 'nonsense'), null);
  assert.equal(readToken('kid', undefined), null);
});

test('every family code can be typed with or without spaces', () => {
  for (let i = 0; i < 2000; i++) {
    const code = newFamilyCode();
    assert.equal(tidyFamilyCode(code), code);
    assert.equal(tidyFamilyCode(code.toLowerCase().replaceAll('-', '')), code);
  }
  for (const wrong of ['', 'FROG', 'FROG-MOON', 'FROG-NOTAWORD-42', '42']) assert.equal(tidyFamilyCode(wrong), '');
});

test('forms are checked', () => {
  assert.equal(tidyEmail(' Me@Example.COM '), 'me@example.com');
  assert.equal(tidyEmail('nope'), '');
  const form = { nickname: 'Sam', ageGroup: '7-10', buddy: 'cat', buddyColour: 'red', pictures: 'star,gem,pizza' };
  assert.deepEqual(readKid(form), kid);
  assert.equal(typeof readKid({ ...form, nickname: '  ' }), 'string');
  assert.equal(typeof readKid({ ...form, ageGroup: '3' }), 'string');
  assert.equal(typeof readKid({ ...form, pictures: 'star,gem' }), 'string');
  assert.equal(typeof readKid({ ...form, pictures: 'star,gem,bomb' }), 'string');
});

test('days and times read well', () => {
  assert.equal(dayName('2026-12-25', '2026-12-25'), 'Today');
  assert.equal(dayName('2026-12-24', '2026-12-25'), 'Yesterday');
  assert.equal(dayName('2026-12-21', '2026-12-25'), 'Monday 21 December');
  assert.deepEqual([0, 20, 60, 725, 3900].map(spokenTime), ['no time', 'under a minute', '1 minute', '12 minutes', '1 hour 5 minutes']);
  assert.deepEqual([0, 20, 725, 3600, 3900].map(shortTime), ['0 min', '<1 min', '12 min', '1 h', '1 h 5 min']);
});

test('everyone gets their own day and their own clock', () => {
  const moment = new Date('2026-12-25T23:30:00Z');
  assert.equal(dayIn('Europe/London', moment), '2026-12-25');
  assert.equal(dayIn('Asia/Dubai', moment), '2026-12-26');
  assert.equal(dayIn('America/Los_Angeles', moment), '2026-12-25');
  assert.equal(clockIn('Europe/London', moment), '11:30 pm');
  assert.equal(clockIn('Asia/Dubai', moment), '3:30 am');
  assert.equal(placeOf('America/New_York'), 'New York');
  assert.equal(isTimeZone('Africa/Khartoum'), true);
  for (const wrong of ['', 'Mars/Crater', 42, null, undefined, { a: 1 }]) assert.equal(isTimeZone(wrong), false);
});

test('the teacher sees each child\'s own today, wherever they are', async () => {
  const family = await newFamily();
  /* 11:30 at night in London is already tomorrow morning in Sydney. */
  const now = new Date(`${addDays(today, -1)}T23:30:00Z`);
  const places = { London: 'Europe/London', Sydney: 'Australia/Sydney', Honolulu: 'Pacific/Honolulu' };
  for (const [nickname, zone] of Object.entries(places)) {
    const id = (await addKid(family, { ...kid, nickname }))!;
    await setZone(id, zone);
    await startLesson(id, 1, dayIn(zone, now));
    await query('insert into daily_activity (kid_id, day, lesson, seconds) values ($1, $2::text::date, 1, 120), ($1, $3::text::date, 1, 999)', [
      id, dayIn(zone, now), addDays(dayIn(zone, now), -1),
    ]);
  }
  assert.notEqual(dayIn(places.London, now), dayIn(places.Sydney, now));
  await query("update families set parent_name = 'Traveller' where id = $1", [family]);
  const { kids } = await classReport({ find: 'traveller' }, now);
  assert.deepEqual(kids.map((k) => [k.nickname, k.todaySeconds]), [['London', 120], ['Sydney', 120], ['Honolulu', 120]]);
});

test('a big class comes a page at a time, and the numbers at the top still count everyone', async () => {
  const before = await classReport();
  const family = await newFamily();
  await query("update families set parent_name = 'Crowd' where id = $1", [family]);
  await query(
    `insert into kids (family_id, nickname, age_group, buddy, buddy_colour, secret_hash, time_zone, last_seen_at, created_at)
     select $1::uuid, 'Child ' || n, '7-10', 'cat', 'red', '', 'UTC', case when n <= 3 then now() when n <= 100 then now() - make_interval(hours => n) end, now() + make_interval(secs => n)
     from generate_series(1, 120) n`,
    [family],
  );
  const [zoe] = await query<{ id: string }>("update kids set nickname = 'Zoë' where family_id = $1 and nickname = 'Child 77' returning id", [family]);
  const [here] = await query<{ id: string }>("select id from kids where family_id = $1 and nickname = 'Child 2'", [family]);
  await startLesson(here.id, 1, today);
  await query("insert into daily_activity (kid_id, day, lesson, seconds) values ($1, $2::text::date, 1, 700)", [here.id, today]);
  await query('update lesson_progress set seconds = 700 where kid_id = $1', [here.id]);

  const first = await classReport({ find: 'crowd' });
  assert.deepEqual([first.total, first.found, first.page, first.pages, first.kids.length], [before.total + 120, 120, 1, 3, CLASS_PAGE]);
  assert.deepEqual(first.kids.slice(0, 5).map((k) => k.nickname), ['Child 1', 'Child 2', 'Child 3', 'Child 4', 'Child 5']);
  assert.deepEqual(first.kids.slice(0, 5).map((k) => k.here), [true, true, true, false, false]);
  assert.deepEqual([first.here - before.here, first.builtToday - before.builtToday, first.secondsToday - before.secondsToday], [3, 1, 700]);
  assert.deepEqual(first.stuck.filter((k) => k.id === here.id).map((k) => [k.lesson, k.why]), [[1, '12 minutes on this mission']]);
  assert.deepEqual([first.kids[1].stuck, first.kids[1].todaySeconds, first.kids[1].totalSeconds], ['12 minutes on this mission', 700, 700]);

  const everyPage = [first, await classReport({ find: 'crowd', page: 2 }), await classReport({ find: 'crowd', page: 3 })].flatMap((page) => page.kids.map((k) => k.id));
  assert.equal(new Set(everyPage).size, 120, 'everyone is on one page or another');
  for (const [asked, shown] of [[99, 3], [-4, 1], [Number.NaN, 1], [2.9, 2], [Infinity, 3]]) assert.equal((await classReport({ find: 'crowd', page: asked })).page, shown);

  for (const find of ['zoe', 'ZOË', ' Zoe ', 'zoe\u0308']) assert.deepEqual((await classReport({ find })).kids.map((k) => k.id), [zoe.id], find);
  const nobody = await classReport({ find: 'Rumpelstiltskin' });
  assert.deepEqual([nobody.found, nobody.kids.length, nobody.pages, nobody.total], [0, 0, 1, before.total + 120]);
  await removeFamily(family);
});

test('parents and the teacher see the same totals, with playing their own game counted in both', async () => {
  const family = await newFamily();
  const id = (await addKid(family, kid))!;
  await setZone(id, 'UTC');
  await startLesson(id, 1, today);
  await query('insert into daily_activity (kid_id, day, lesson, seconds) values ($1, $2::text::date, 1, 300), ($1, $2::text::date, 0, 120), ($1, $3::text::date, 0, 600)', [
    id, today, addDays(today, -5),
  ]);
  const inClass = (await classReport()).kids.find((k) => k.id === id)!;
  const alone = (await kidTimeline(id))!.kid;
  for (const seen of [inClass, alone]) assert.deepEqual([seen.todaySeconds, seen.totalSeconds, seen.playSeconds], [420, 1020, 720]);
  const [report] = await familyReport(family, addDays(today, -13));
  assert.deepEqual(report.days.map((day) => day.seconds), [420, 600]);
});

test('the same mission open twice never counts time twice', async () => {
  const kidId = (await addKid(await newFamily(), kid))!;
  await startLesson(kidId, 1, today);
  await rewindClock(kidId, 30);
  await Promise.all([1, 2, 3].map(() => addTime(kidId, 1, 'tell', 30, today)));
  const { seconds } = (await getKid(kidId))!.lessons[0];
  assert.ok(seconds >= 30 && seconds <= 34, `${seconds} seconds counted for 30`);
});

test('one child can not fill up the database', async () => {
  const kidId = (await addKid(await newFamily(), kid))!;
  await startLesson(kidId, 1, today);
  const ask = { said: 'a cat', understood: true, got: [], guessed: [] };
  await query(
    `insert into events (kid_id, lesson, day, kind, detail) select $1, 1, $2::text::date, 'ask', $3::text::jsonb from generate_series(1, ${MOST_ASKS_A_DAY - 1})`,
    [kidId, today, JSON.stringify(ask)],
  );
  for (let i = 0; i < 3; i++) await recordAsk(kidId, 1, ask, today);
  const [{ n }] = await query<{ n: number }>("select count(*)::int as n from events where kid_id = $1 and kind = 'ask'", [kidId]);
  assert.equal(n, MOST_ASKS_A_DAY);

  const page = (await kidTimeline(kidId))!;
  assert.equal(page.timeline.length, TIMELINE_LENGTH, 'the teacher sees the latest ones');
  assert.equal(page.more, true);
  assert.equal(page.timeline.at(-1)?.kind, 'ask');
});

test('an address that was typed wrong finds nobody', async () => {
  for (const id of ['not-an-id', '', "' or 1=1", '00000000-0000-0000-0000-000000000000']) {
    assert.equal(await getKid(id), undefined);
    assert.equal(await kidTimeline(id), null);
  }
});
