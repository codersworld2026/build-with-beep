import type { Told } from '@/lib/beep/build';
import { dayIn, HOME_ZONE, isTimeZone } from '@/lib/data/days';
import { addTime, canOpen, finishLesson, getKid, nextLesson, recordAsk, setZone, startLesson } from '@/lib/data/progress';
import { cleanGame } from '@/lib/game/options';
import { addMission, LESSON_COUNT } from '@/lib/lessons';
import { currentKid } from '@/lib/session';
import { cleanText } from '@/lib/words';

const STEPS = ['talk', 'oops', 'spot', 'tell', 'build', 'play', 'sticker', 'free'];
const MAX_BYTES = 8000;

function toldList(value: unknown): Told[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 20).map((row: Partial<Told> | null) => ({ label: cleanText(row?.label, 40), value: cleanText(row?.value, 60) }));
}

const numberIn = (value: unknown): number => (typeof value === 'number' ? value : NaN);

const refuse = (status: number) => Response.json({ ok: false }, { status });

/** Everything a mission saves while a child is using it. Only ever about the signed-in child. */
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const from = origin && URL.canParse(origin) ? new URL(origin).host : null;
  if (origin && from !== request.headers.get('host')) return refuse(403);

  const kid = await currentKid();
  if (!kid) return refuse(401);

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return refuse(413);
  let message: Record<string, unknown>;
  try {
    message = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return refuse(400);
  }
  if (!message || typeof message !== 'object') return refuse(400);

  const lesson = numberIn(message.lesson);
  const zone = isTimeZone(message.zone) ? message.zone : (kid.timeZone ?? HOME_ZONE);
  if (zone !== kid.timeZone) await setZone(kid.id, zone);
  const day = dayIn(zone);

  if (message.type === 'time') {
    const playing = lesson === 0 && kid.lessons.some((row) => row.completedAt);
    if (!playing && !canOpen(kid, lesson)) return refuse(403);
    const step = STEPS.includes(message.step as string) ? (message.step as string) : 'talk';
    const seconds = Math.min(60, Math.max(0, Math.round(numberIn(message.seconds) || 0)));
    await addTime(kid.id, lesson, step, seconds, day);
    return Response.json({ ok: true });
  }

  if (!canOpen(kid, lesson)) return refuse(403);

  if (message.type === 'start') {
    await startLesson(kid.id, lesson, day);
    return Response.json({ ok: true });
  }
  if (message.type === 'ask') {
    const said = cleanText(message.said, 300).trim();
    if (said) {
      await recordAsk(kid.id, lesson, { said, understood: message.understood !== false, got: toldList(message.got), guessed: toldList(message.guessed) }, day);
    }
    return Response.json({ ok: true });
  }
  if (message.type === 'finish') {
    await startIfNeeded(kid.lessons.some((row) => row.lesson === lesson), kid.id, lesson, day);
    const { firstTime } = await finishLesson(kid.id, lesson, addMission(kid.game, cleanGame(message.game), lesson, message.changed), day);
    const after = await getKid(kid.id);
    return Response.json({ ok: true, firstTime, next: lesson < LESSON_COUNT ? lesson + 1 : null, allDone: after ? nextLesson(after) === null : false });
  }
  return refuse(400);
}

/** If the "start" message was lost on a bad connection, the mission can still be finished. */
async function startIfNeeded(started: boolean, kidId: string, lesson: number, day: string) {
  if (!started) await startLesson(kidId, lesson, day);
}
