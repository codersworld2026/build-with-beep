import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { MissionPlayer } from '@/components/lesson/MissionPlayer';
import { canOpen } from '@/lib/data/progress';
import { getLesson } from '@/lib/lessons';
import { requireKid } from '@/lib/session';

type Props = { params: Promise<{ number: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getLesson(Number((await params).number))?.title ?? 'Mission' };
}

export default async function MissionPage({ params }: Props) {
  const lesson = getLesson(Number((await params).number));
  if (!lesson) notFound();
  const kid = await requireKid();
  if (!canOpen(kid, lesson.number)) redirect('/workshop');
  const sticker = kid.lessons.find((row) => row.lesson === lesson.number)?.sticker ?? null;
  /* Starts afresh if the game has changed since this page was last open, such as after pressing Back. */
  return <MissionPlayer key={`${lesson.number} ${JSON.stringify(kid.game)}`} number={lesson.number} ageGroup={kid.ageGroup} startGame={kid.game} sticker={sticker} />;
}
