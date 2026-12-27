'use client';

import { GameStage } from '@/components/game/GameStage';
import { FunLink } from '@/components/ui/FunButton';
import { HomeIcon } from '@/components/ui/icons';
import { SoundToggle } from '@/components/ui/SoundToggle';
import { useTimeSpent } from '@/lib/client/progress';
import type { Game } from '@/lib/game/options';

/** The child's own game, with no goal: play for as long as you like. */
export function FreePlay({ game, gentle, kidId }: { game: Game; gentle: boolean; kidId: string }) {
  useTimeSpent(0, 'free');
  return (
    <div className="board flex flex-col">
      <header className="game-header game-header-aside">
        <FunLink href="/workshop" size="round" tone="paper" aria-label="Back to my workshop"><HomeIcon /></FunLink>
        <h1 className="heading min-w-0 flex-1 text-2xl sm:text-3xl">{game.title || 'My game'}</h1>
        <SoundToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-3 sm:py-6 short:py-2">
        <GameStage game={game} goal={null} gentle={gentle} bestKey={`beep-best-${kidId}`} />
      </main>
    </div>
  );
}
