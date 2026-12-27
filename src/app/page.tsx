import Link from 'next/link';
import { DonatePanel } from '@/components/grownups/DonatePanel';
import { TapASentence } from '@/components/home/TapASentence';
import { Logo } from '@/components/Logo';
import { Sticker } from '@/components/Sticker';
import { FunLink } from '@/components/ui/FunButton';
import { donatePlace } from '@/lib/donate';
import type { Game } from '@/lib/game/options';
import { START_GAME } from '@/lib/game/options';
import { LESSONS } from '@/lib/lessons';

const EXAMPLE: Game = { ...START_GAME, hero: 'bunny', colour: 'pink', cape: 'blue', power: 'speed', item: 'strawberry', place: 'jungle', baddie: 'slime', title: 'Bunny Dash' };

export default function HomePage() {
  return (
    <div className="board">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 pt-5">
        <Logo />
        <Link href="/parents" className="link inline-flex min-h-11 items-center">Parents</Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-8 lg:grid-cols-[1.08fr_1fr] lg:gap-14 lg:pb-24 lg:pt-12 short:pt-3">
          <div className="text-center lg:text-left">
            <h1 className="sticker-text text-[clamp(2.6rem,12.3vw,3rem)] sm:text-[clamp(3rem,11vw,5.6rem)] short:text-5xl">Tell a robot what to build</h1>
            <p className="mx-auto mt-6 max-w-lg text-xl font-semibold text-pretty lg:mx-0 short:mt-3 short:max-w-2xl short:text-lg">
              Kids aged 7 to 15 dream up a superhero, build a game around it with Beep, and learn how to work with AI along the way. No code. Just good ideas.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start short:mt-4">
              <FunLink href="/play" size="big" next>I&rsquo;m a kid</FunLink>
              <FunLink href="/parents" size="big" tone="paper">I&rsquo;m a parent</FunLink>
            </div>
          </div>
          <TapASentence />
        </section>

        <section className="border-y-[3.5px] border-ink bg-sun px-5 py-14">
          <div className="mx-auto max-w-6xl">
            <h2 className="heading text-center text-4xl sm:text-5xl">Six missions, one game</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-lg">
              Every mission adds a new piece to the game and wins a sticker of whatever they made.
            </p>
            <ol className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
              {LESSONS.map((lesson, i) => (
                <li key={lesson.number} className="text-center">
                  <div className="mx-auto w-32 max-w-full transition-transform duration-200 hover:rotate-3 hover:scale-105" style={{ rotate: `${i % 2 ? 3 : -3}deg` }}>
                    <Sticker lesson={lesson.number} game={EXAMPLE} />
                  </div>
                  <p className="mt-3 text-lg font-semibold leading-tight text-balance">{lesson.title}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-white px-5 py-16">
          <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[1fr_1.3fr] md:gap-16">
            <div>
              <h2 className="heading text-4xl sm:text-5xl">For parents</h2>
              <p className="mt-4 text-lg text-pretty">You set up the account and choose a nickname. Your child gets their own sign-in with three secret pictures.</p>
              <FunLink href="/parents" tone="leaf" className="mt-6">Set up my child</FunLink>
            </div>
            <dl className="grid gap-7 text-lg">
              <div>
                <dt className="heading text-2xl">See what they did today</dt>
                <dd className="mt-1">A daily report shows what they built, how long they spent and one good question to ask them about it.</dd>
              </div>
              <div>
                <dt className="heading text-2xl">Made for their age</dt>
                <dd className="mt-1">Ages 7 to 10 tap pictures and hear Beep read aloud. Ages 11 to 15 write their own prompts and see what Beep had to guess.</dd>
              </div>
              <div>
                <dt className="heading text-2xl">A nickname is enough</dt>
                <dd className="mt-1">No surname, no photo, no email for your child. No adverts. <Link href="/privacy" className="link">See everything we keep</Link>.</dd>
              </div>
            </dl>
          </div>
          <DonatePanel className="mx-auto mt-14 max-w-5xl" />
        </section>
      </main>

      <footer className="border-t-[3.5px] border-ink px-5 py-6">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-1 font-semibold" aria-label="More">
          <Link href="/parents" className="inline-flex min-h-11 items-center hover:underline">Parents</Link>
          <Link href="/privacy" className="inline-flex min-h-11 items-center hover:underline">What we keep</Link>
          {donatePlace() && <Link href="/donate" target="_top" prefetch={false} className="inline-flex min-h-11 items-center hover:underline">Donate</Link>}
          <Link href="/teacher" className="inline-flex min-h-11 items-center hover:underline">Teacher sign-in</Link>
        </nav>
      </footer>
    </div>
  );
}
