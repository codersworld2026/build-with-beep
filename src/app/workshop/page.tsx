import type { Metadata } from 'next';
import Link from 'next/link';
import { Beep } from '@/components/Beep';
import { GamePicture } from '@/components/game/GamePicture';
import { Sticker } from '@/components/Sticker';
import { Art } from '@/components/ui/Art';
import { FunButton, FunLink } from '@/components/ui/FunButton';
import { ArrowIcon, DoorIcon, LockIcon, PlayIcon } from '@/components/ui/icons';
import { SoundToggle } from '@/components/ui/SoundToggle';
import { canOpen, isFinished, nextLesson } from '@/lib/data/progress';
import { heroUrl } from '@/lib/game/art';
import { getLesson, isYounger, LESSON_COUNT, LESSONS } from '@/lib/lessons';
import { requireKid } from '@/lib/session';
import { signOutKid } from '../play/actions';

export const metadata: Metadata = { title: 'My workshop' };

export default async function WorkshopPage() {
  const kid = await requireKid();
  const next = nextLesson(kid);
  const mission = next ? getLesson(next) : undefined;
  const stickers = LESSONS.filter((lesson) => isFinished(kid, lesson.number)).length;

  return (
    <div className="board pb-12">
      <header className="mx-auto flex max-w-5xl items-center gap-3 px-4 pt-4 sm:px-6">
        <Art src={heroUrl(kid.buddy, kid.buddyColour)} className="w-14" />
        <p className="heading min-w-0 flex-1 text-2xl [overflow-wrap:anywhere] sm:text-3xl">Hi {kid.nickname}!</p>
        <SoundToggle />
        <form action={signOutKid}><FunButton type="submit" size="round" tone="paper" aria-label="Sign out"><DoorIcon /></FunButton></form>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6">
        <section className="mt-6 grid grid-cols-1 items-center gap-7 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:gap-12 short:mt-3 short:items-start">
          {/* On a phone the big button comes first, so nobody has to go looking for it. */}
          <div className="card mx-auto w-44 overflow-hidden max-md:order-last sm:w-56 md:w-full">
            <GamePicture game={kid.game} />
          </div>
          <div className="flex min-w-0 flex-col items-center gap-6 text-center md:items-start md:text-left short:gap-3">
            <h1 className="sticker-text max-w-full text-5xl sm:text-6xl short:text-4xl">
              {mission ? (stickers === 0 ? 'Let’s build a game!' : mission.title) : kid.game.title || 'You did it!'}
            </h1>
            <div className="flex max-w-full items-center gap-4">
              <Beep mood={mission ? 'happy' : 'cheer'} className="bob w-20 max-w-[22vw] shrink-0 short:w-14" />
              <p className="bubble min-w-0 text-lg font-semibold short:py-2">
                {mission
                  ? stickers === 0 ? 'Your first mission is ready.' : `Mission ${mission.number} is ready, boss!`
                  : 'All six missions done. This game is all yours!'}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-4 md:justify-start">
              {mission ? (
                <FunLink href={`/workshop/mission/${mission.number}`} size="big" next>Go! <ArrowIcon /></FunLink>
              ) : (
                <FunLink href="/workshop/game" size="big" next><PlayIcon /> Play my game</FunLink>
              )}
              {mission && stickers > 0 && <FunLink href="/workshop/game" tone="paper"><PlayIcon /> Play my game</FunLink>}
              {/* In the last mission, older children can type any change they like. */}
              {!mission && !isYounger(kid.ageGroup) && <FunLink href={`/workshop/mission/${LESSON_COUNT}`} tone="paper">Change my game</FunLink>}
            </div>
          </div>
        </section>

        <section className="card mt-10 px-4 pb-7 pt-5 sm:px-7">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className="heading text-3xl">My stickers</h2>
            <p className="text-lg font-semibold">{stickers} of {LESSON_COUNT}</p>
          </div>
          {stickers > 0 && <p className="mt-1 text-lg">Tap a sticker to change that part of your game.</p>}
          <ol className="mt-5 grid grid-cols-3 gap-x-3 gap-y-6 lg:grid-cols-6">
            {LESSONS.map((lesson, i) => {
              const row = kid.lessons.find((l) => l.lesson === lesson.number);
              const done = isFinished(kid, lesson.number);
              const open = canOpen(kid, lesson.number);
              return (
                <li key={lesson.number} className="text-center">
                  {done ? (
                    <Link href={`/workshop/mission/${lesson.number}`} aria-label={`${lesson.title}: finished. Do it again`} className="block rounded-full transition-transform hover:scale-105 active:scale-95">
                      <span className="block" style={{ rotate: `${i % 2 ? 4 : -4}deg` }}><Sticker lesson={lesson.number} game={row?.sticker ?? kid.game} /></span>
                    </Link>
                  ) : open ? (
                    <Link href={`/workshop/mission/${lesson.number}`} aria-label={`${lesson.number}. ${lesson.title}: ready to start`} className="btn-next flex aspect-square items-center justify-center rounded-full border-[4px] border-dashed border-ink bg-sun font-display text-5xl">
                      {lesson.number}
                    </Link>
                  ) : (
                    <span className="flex aspect-square items-center justify-center rounded-full border-[4px] border-dashed border-line bg-mist text-2xl text-ink-soft"><LockIcon /></span>
                  )}
                  <p className={`mt-2 text-sm font-semibold leading-tight text-balance sm:text-base ${open ? '' : 'text-ink-soft'}`}>{lesson.title}</p>
                </li>
              );
            })}
          </ol>
        </section>
      </main>
    </div>
  );
}
