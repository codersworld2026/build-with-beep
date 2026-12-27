import type { CSSProperties } from 'react';

/** One of the drawings from lib/game/art.ts. */
export function Art({ src, alt = '', className, style }: { src: string; alt?: string; className?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- small inline drawings, so there is nothing for next/image to optimise
  return <img src={src} alt={alt} className={className} style={style} draggable={false} />;
}
