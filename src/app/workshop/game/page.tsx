import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { isFinished } from '@/lib/data/progress';
import { isYounger } from '@/lib/lessons';
import { requireKid } from '@/lib/session';
import { FreePlay } from './FreePlay';

export const metadata: Metadata = { title: 'My game' };

export default async function GamePage() {
  const kid = await requireKid();
  if (!isFinished(kid, 1)) redirect('/workshop');
  return <FreePlay game={kid.game} gentle={isYounger(kid.ageGroup)} kidId={kid.id} />;
}
