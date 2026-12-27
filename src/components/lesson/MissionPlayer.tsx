'use client';

import type { CSSProperties, MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { GameStage } from '@/components/game/GameStage';
import { FunButton, FunLink } from '@/components/ui/FunButton';
import { ArrowIcon, HomeIcon } from '@/components/ui/icons';
import { SoundToggle } from '@/components/ui/SoundToggle';
import type { BuildResult, BuildState, Picks } from '@/lib/beep/build';
import { ALL_BROKEN, buildFromPicks, buildFromPrompt, newBuild, NOT_BROKEN } from '@/lib/beep/build';
import { send, useTimeSpent } from '@/lib/client/progress';
import type { AgeGroup, Game } from '@/lib/game/options';
import { getLesson, isYounger } from '@/lib/lessons';
import { Built } from './Built';
import { Says } from './Says';
import { SpotTheMistake } from './SpotTheMistake';
import { StickerWon } from './StickerWon';
import { sayPicks, TellByTapping } from './TellByTapping';
import { TellByTyping } from './TellByTyping';

type Step = 'talk' | 'oops' | 'spot' | 'tell' | 'build' | 'play' | 'sticker';

function stepsFor(lesson: number, younger: boolean): Step[] {
  if (lesson !== 5) return ['talk', 'tell', 'build', 'play', 'sticker'];
  return younger ? ['talk', 'oops', 'spot', 'tell', 'build', 'play', 'sticker'] : ['talk', 'oops', 'tell', 'build', 'play', 'sticker'];
}

const STEP_NAME: Record<Step, string> = {
  talk: 'Meet the mission', oops: 'Try it', spot: 'Spot the mistakes', tell: 'Tell Beep', build: 'See it', play: 'Play it', sticker: 'Sticker',
};

/** In milliseconds. Slower than a double tap, and quicker than anyone can read what comes next. */
const DOUBLE_TAP = 350;

/** One mission, from Beep's first words to the sticker. */
export function MissionPlayer({ number, ageGroup, startGame, sticker }: { number: number; ageGroup: AgeGroup; startGame: Game; sticker: Game | null }) {
  const lesson = getLesson(number);
  const younger = isYounger(ageGroup);
  const steps = stepsFor(number, younger);
  const breaks = number === 5;

  const [step, setStep] = useState<Step>('talk');
  const [line, setLine] = useState(0);
  const [picks, setPicks] = useState<Picks>({});
  const [state, setState] = useState<BuildState>(() => newBuild(startGame, breaks ? ALL_BROKEN : NOT_BROKEN));
  const [result, setResult] = useState<BuildResult | null>(null);
  const [said, setSaid] = useState('');
  const [problem, setProblem] = useState<string | null>(null);

  useTimeSpent(number, step);
  useEffect(() => {
    void send({ type: 'start', lesson: number });
  }, [number]);
  const stage = useRef<HTMLElement>(null);
  const arrived = useRef(false);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    /* So the Tab key carries on from the new step, and not from the top of the page. */
    if (arrived.current) stage.current?.focus({ preventScroll: true });
    arrived.current = true;
  }, [step]);

  /* Children often tap twice. The second tap would land on whatever comes next, and choose that too. */
  const lastTap = useRef<{ on: Element | null; at: number }>({ on: null, at: 0 });
  const newSince = useRef(0);
  useEffect(() => {
    newSince.current = performance.now();
  }, [step, line, picks]);
  const ignoreSecondTap = (event: MouseEvent) => {
    const on = (event.target as Element).closest('button, a');
    const again = on === lastTap.current.on && event.timeStamp - lastTap.current.at < DOUBLE_TAP;
    if (again || event.timeStamp - newSince.current < DOUBLE_TAP) {
      event.preventDefault();
      event.stopPropagation();
    } else lastTap.current = { on, at: event.timeStamp };
  };

  if (!lesson) return null;
  const words = younger ? lesson.younger : lesson.older;
  const at = steps.indexOf(step);
  /* Yellow would vanish on the yellow mission. */
  const done = number === 2 ? 'bg-tomato' : 'bg-sun';
  /* On a phone held sideways, the game gets the whole height of the screen. */
  const playing = step === 'play' || step === 'oops';
  const changed = (Object.keys(state.game) as (keyof Game)[]).filter((part) => state.game[part] !== startGame[part]);

  const buildPicks = () => {
    const sentence = sayPicks(lesson, picks, state.game);
    setState({ ...state, game: buildFromPicks(state.game, picks), broken: NOT_BROKEN });
    setSaid(sentence);
    setStep('build');
    void send({ type: 'ask', lesson: number, said: sentence, understood: true, got: [], guessed: [] });
  };

  const buildPrompt = (prompt: string) => {
    const made = buildFromPrompt(number, state, prompt);
    void send({ type: 'ask', lesson: number, said: prompt, understood: made.understood, got: made.got, guessed: made.guessed });
    if (!made.understood) {
      setProblem(made.notes[0]);
      return;
    }
    setProblem(null);
    setResult(made);
    setState({ game: made.game, told: made.told, madeUp: made.madeUp, broken: made.broken });
    setSaid(prompt);
    setStep('build');
  };

  return (
    <div className="board flex flex-col" style={{ '--board': lesson.board } as CSSProperties}>
      <header className={`game-header ${playing ? 'game-header-aside' : ''}`}>
        <FunLink href="/workshop" size="round" tone="paper" aria-label="Stop and go to my workshop"><HomeIcon /></FunLink>
        <div className="min-w-0 flex-1">
          <h1 className="heading text-xl sm:text-2xl">{number}. {lesson.title}</h1>
          <ol className="mt-1.5 flex gap-1.5" aria-label={`Step ${at + 1} of ${steps.length}: ${STEP_NAME[step]}`}>
            {steps.map((name, i) => (
              <li key={name} className={`h-3.5 flex-1 rounded-full border-[2.5px] border-ink transition-colors duration-500 ${i <= at ? done : 'bg-white/70'}`} />
            ))}
          </ol>
        </div>
        <SoundToggle />
      </header>

      <main ref={stage} tabIndex={-1} onClickCapture={ignoreSecondTap} className={`mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 sm:px-6 ${playing ? 'py-3 sm:py-6 short:py-2' : 'py-6 short:py-3'}`}>
        {step === 'talk' && (
          <div className="flex w-full max-w-2xl flex-col items-center gap-8 short:gap-4">
            <Says words={words.talk[line]} aloud={younger} big />
            <FunButton size="big" next onClick={() => (line + 1 < words.talk.length ? setLine(line + 1) : setStep(steps[1]))}>
              {line + 1 < words.talk.length ? 'Next' : "Let's go!"} <ArrowIcon />
            </FunButton>
          </div>
        )}

        {step === 'oops' && <GameStage game={state.game} broken={ALL_BROKEN} goal={null} gentle={younger} endAfter={7} onDone={() => setStep(steps[2])} />}
        {step === 'spot' && <SpotTheMistake game={state.game} onDone={() => setStep('tell')} />}

        {step === 'tell' && younger && <TellByTapping lesson={lesson} game={state.game} picks={picks} onPick={setPicks} onDone={buildPicks} />}
        {step === 'tell' && !younger && <TellByTyping lesson={lesson} firstTry={result === null} problem={problem} onSend={buildPrompt} />}

        {step === 'build' && (
          <Built game={state.game} broken={state.broken} said={said} result={result} younger={younger} onChange={() => setStep('tell')} onLove={() => setStep('play')} />
        )}
        {step === 'play' && <GameStage game={state.game} goal={words.goal} gentle={younger} onDone={() => setStep('sticker')} />}
        {step === 'sticker' && <StickerWon lesson={lesson} game={state.game} changed={changed} sticker={sticker} younger={younger} />}
      </main>
    </div>
  );
}
