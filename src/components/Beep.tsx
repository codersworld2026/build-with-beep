import { INK } from '@/lib/game/art';

export type Mood = 'happy' | 'talk' | 'think' | 'oops' | 'cheer';

const GLOW = '#8CFFD9';

function Eyes({ mood }: { mood: Mood }) {
  if (mood === 'cheer') return <path d="M47 60q7-11 14 0M79 60q7-11 14 0" fill="none" stroke={GLOW} strokeWidth="5.500" />;
  if (mood === 'oops') return <path d="m48 50 10 7-10 7M92 50l-10 7 10 7" fill="none" stroke={GLOW} strokeWidth="5.500" />;
  const up = mood === 'think' ? -4 : 0;
  return (
    <g className="beep-eyes" fill={GLOW} stroke="none">
      <rect x="48" y={48 + up} width="12" height="17" rx="6" />
      <rect x="80" y={48 + up} width="12" height="17" rx="6" />
    </g>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  if (mood === 'talk') return <rect className="beep-mouth-talk" x="62" y="66" width="16" height="9" rx="4.500" fill={GLOW} stroke="none" />;
  if (mood === 'think') return <path d="M65 72h10" stroke={GLOW} strokeWidth="4.500" fill="none" />;
  if (mood === 'oops') return <path d="M60 74q3-5 6.500 0t6.500 0 6.500 0" stroke={GLOW} strokeWidth="4" fill="none" />;
  return <path d="M61 69q9 8 18 0" stroke={GLOW} strokeWidth="4.500" fill="none" />;
}

/** Beep, the robot. */
export function Beep({ mood = 'happy', className }: { mood?: Mood; className?: string }) {
  const up = mood === 'cheer';
  const arms = up ? ['M42 110Q22 104 18 86', 'M98 110q20-6 24-24'] : ['M42 108q-18 2-20 20', mood === 'think' ? 'M98 110q18 0 14-22' : 'M98 108q18 2 20 20'];
  return (
    <svg viewBox="0 0 140 156" className={className} role="img" aria-label="Beep the robot">
      <ellipse cx="70" cy="149" rx="36" ry="5" fill={INK} opacity=".18" />
      <g stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M70 26V13" fill="none" />
        <circle className="beep-light" cx="70" cy="10" r="7.500" fill="#FFCB2E" />
        <rect x="9" y="46" width="17" height="25" rx="8" fill="#FFCB2E" />
        <rect x="114" y="46" width="17" height="25" rx="8" fill="#FFCB2E" />
        <rect x="50" y="132" width="16" height="14" rx="6" fill="#FFCB2E" />
        <rect x="74" y="132" width="16" height="14" rx="6" fill="#FFCB2E" />
        {arms.map((d) => (
          <g key={d}>
            <path d={d} fill="none" strokeWidth="17" />
            <path d={d} fill="none" stroke="#FFCB2E" strokeWidth="8" />
          </g>
        ))}
        <rect x="40" y="88" width="60" height="48" rx="18" fill="#FF8A4C" />
        <rect x="21" y="25" width="98" height="69" rx="27" fill="#FF8A4C" />
        <path d="M36 37q5-5 13-5" fill="none" stroke="#FFC9A6" strokeWidth="5" />
        <rect x="34" y="38" width="72" height="44" rx="18" fill={INK} strokeWidth="0" />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
        {mood === 'think' ? (
          <path
            className="gear"
            d="M70 103v4M70 119v4M60 113h4M76 113h4M63 106l2.800 2.800M74.200 117.200 77 120M63 120l2.800-2.800M74.200 108.800 77 106"
            fill="none"
            strokeWidth="4"
          />
        ) : (
          <path d="M70 123c-9-6-12-10-11-15 1-5 8-6 11 0 3-6 10-5 11 0 1 5-2 9-11 15z" fill="#FFF" strokeWidth="3.500" />
        )}
      </g>
    </svg>
  );
}
