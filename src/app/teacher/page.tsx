import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { canEmailTeacher } from '@/lib/email';
import { isTeacher } from '@/lib/session';
import { PasscodeForm } from './PasscodeForm';

export const metadata: Metadata = { title: 'Teacher' };

export default async function TeacherPage() {
  if (await isTeacher()) redirect('/teacher/class');
  return (
    <div className="quiet">
      <GrownUpHeader />
      <main className="mx-auto max-w-md px-5 py-10 sm:py-16"><PasscodeForm canEmail={canEmailTeacher()} /></main>
    </div>
  );
}
