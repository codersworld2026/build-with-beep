'use client';

import { setQuiet, useQuiet } from '@/lib/client/sound';
import { FunButton } from './FunButton';
import { MuteIcon, SoundIcon } from './icons';

export function SoundToggle() {
  const quiet = useQuiet();
  return (
    <FunButton size="round" tone="paper" aria-label={quiet ? 'Turn the sound on' : 'Turn the sound off'} onClick={() => setQuiet(!quiet)}>
      {quiet ? <MuteIcon /> : <SoundIcon />}
    </FunButton>
  );
}
