/**
 * Pretend children, so the teacher can see what a class looks like before
 * anyone has joined. They are marked "Demo" everywhere and can be removed in
 * one click.
 */
import { randomUUID } from 'node:crypto';
import type { BuildState } from '../beep/build.ts';
import { ALL_BROKEN, buildFromPicks, buildFromPrompt, newBuild } from '../beep/build.ts';
import type { AgeGroup, Colour, Game, Hero } from '../game/options.ts';
import { START_GAME } from '../game/options.ts';
import { addDays, dayIn } from './days.ts';
import { query, queryOne } from './db.ts';
import type { Ask } from './progress.ts';
import { hashSecret, newFamilyCode } from './secrets.ts';

type Step = { minutes: number; said: string[]; picks?: Parameters<typeof buildFromPicks>[1]; daysAgo: number; unfinished?: boolean };
type DemoKid = { nickname: string; ageGroup: AgeGroup; buddy: Hero; buddyColour: Colour; here?: boolean; steps: Step[] };

const KIDS: DemoKid[] = [
  {
    nickname: 'Maya', ageGroup: '7-10', buddy: 'unicorn', buddyColour: 'pink', here: true,
    steps: [
      { minutes: 5, daysAgo: 1, said: ['Make a giant pink unicorn with a yellow cape and super speed'], picks: { hero: 'unicorn', colour: 'pink', size: 'giant', cape: 'yellow', power: 'speed' } },
      { minutes: 4, daysAgo: 1, said: ['Drop lots of cupcakes'], picks: { item: 'cupcake', amount: 'lots' } },
      { minutes: 3, daysAgo: 0, said: ['Put my game in Candy Land at night'], picks: { place: 'candy', time: 'night' }, unfinished: true },
    ],
  },
  {
    nickname: 'Leo', ageGroup: '7-10', buddy: 'dino', buddyColour: 'green',
    steps: [
      { minutes: 6, daysAgo: 0, said: ['Make a normal green dinosaur with an orange cape and magnet power'], picks: { hero: 'dino', colour: 'green', size: 'normal', cape: 'orange', power: 'magnet' } },
      { minutes: 12, daysAgo: 0, said: ['Drop a few pizza slices', 'Drop lots of pizza slices', 'Drop some pizza slices', 'Drop a few footballs'], picks: { item: 'football', amount: 'few' }, unfinished: true },
    ],
  },
  {
    nickname: 'Zara', ageGroup: '11-15', buddy: 'dragon', buddyColour: 'purple', here: true,
    steps: [
      { minutes: 9, daysAgo: 3, said: ['a dragon', 'make it purple and giant with a red cape and a force field'] },
      { minutes: 8, daysAgo: 3, said: ['Drop lots of tiny gems'] },
      { minutes: 7, daysAgo: 1, said: ['My game is set in space at night'] },
      { minutes: 11, daysAgo: 1, said: ['Add ghosts', 'a few of them, and if one hits me I lose a life'] },
      { minutes: 14, daysAgo: 0, said: ["it's way too fast", 'turn my hero the right way up. 3 lives, 10 points each, level up every 5 catches'] },
      { minutes: 4, daysAgo: 0, said: ['Call it Gem Heist and show fireworks when I win'], unfinished: true },
    ],
  },
  {
    nickname: 'Noah', ageGroup: '11-15', buddy: 'robot', buddyColour: 'blue',
    steps: [
      { minutes: 10, daysAgo: 2, said: ['cool robot', 'blue robot, normal size, super fast'] },
      { minutes: 9, daysAgo: 2, said: ['make stuff fall', 'Drop some bananas'] },
    ],
  },
];

function replay(kid: DemoKid): { game: Game; lessons: { step: Step; lesson: number; asks: Ask[]; game: Game }[] } {
  let game = START_GAME;
  const lessons = kid.steps.map((step, index) => {
    const lesson = index + 1;
    let asks: Ask[];
    if (step.picks) {
      game = buildFromPicks(game, step.picks);
      asks = step.said.map((said) => ({ said, understood: true, got: [], guessed: [] }));
    } else {
      let state: BuildState = newBuild(game, lesson === 5 ? ALL_BROKEN : undefined);
      asks = step.said.map((said) => {
        const result = buildFromPrompt(lesson, state, said, () => 0.4);
        state = result;
        return { said, understood: result.understood, got: result.got, guessed: result.guessed };
      });
      game = state.game;
    }
    return { step, lesson, asks, game };
  });
  return { game, lessons };
}

export async function addDemoClass(timeZone: string): Promise<void> {
  await removeDemoClass();
  const today = dayIn(timeZone);
  const family = await queryOne<{ id: string }>(
    `insert into families (parent_name, email, password_hash, family_code, consent_at, is_demo)
     values ('Demo family', $1, $2, $3, now(), true) returning id`,
    [`${randomUUID()}@demo.invalid`, await hashSecret(randomUUID()), newFamilyCode()],
  );
  if (!family) return;
  const secret = await hashSecret(randomUUID());

  for (const demo of KIDS) {
    const { game, lessons } = replay(demo);
    const kid = await queryOne<{ id: string }>(
      `insert into kids (family_id, nickname, age_group, buddy, buddy_colour, secret_hash, game, last_seen_at, time_zone)
       values ($1, $2, $3, $4, $5, $6, $7::text::jsonb, now() - make_interval(mins => $8::int), $9) returning id`,
      [family.id, demo.nickname, demo.ageGroup, demo.buddy, demo.buddyColour, secret, JSON.stringify(game), demo.here ? 0 : demo.steps[demo.steps.length - 1].daysAgo * 1440 + 50, timeZone],
    );
    if (!kid) continue;
    for (const { step, lesson, asks, game: made } of lessons) {
      const day = addDays(today, -step.daysAgo);
      const minutesAgo = step.daysAgo * 1440 + (lessons.length - lesson) * 20 + 1;
      await query(
        `insert into lesson_progress (kid_id, lesson, step, seconds, tries, sticker, started_at, last_beat_at, completed_at)
         values ($1, $2, $3, $4, $5, $6::text::jsonb, now() - make_interval(mins => $7::int + $8::int), now() - make_interval(mins => $7::int), case when $9::boolean then null else now() - make_interval(mins => $7::int) end)`,
        [kid.id, lesson, step.unfinished ? 'play' : 'done', step.minutes * 60, asks.length, step.unfinished ? null : JSON.stringify(made), minutesAgo, step.minutes, step.unfinished ?? false],
      );
      await query('insert into daily_activity (kid_id, day, lesson, seconds) values ($1, $2::text::date, $3, $4)', [kid.id, day, lesson, step.minutes * 60]);
      const events: [string, object, number][] = [
        ['start', {}, step.minutes],
        ...asks.map((ask, i): [string, object, number] => ['ask', ask, Math.max(1, step.minutes - 2 - i * 2)]),
        ...(step.unfinished ? [] : [['finish', {}, 0] as [string, object, number]]),
      ];
      for (const [kind, detail, before] of events) {
        await query(
          `insert into events (kid_id, lesson, day, kind, detail, created_at)
           values ($1, $2, $3::text::date, $4, $5::text::jsonb, now() - make_interval(mins => $6::int))`,
          [kid.id, lesson, day, kind, JSON.stringify(detail), minutesAgo + before],
        );
      }
    }
  }
}

export async function removeDemoClass(): Promise<void> {
  await query('delete from families where is_demo');
}
