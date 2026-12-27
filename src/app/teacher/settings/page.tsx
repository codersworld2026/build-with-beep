import type { Metadata } from 'next';
import Link from 'next/link';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { BackIcon } from '@/components/ui/icons';
import { requireTeacher } from '@/lib/session';
import { signOutTeacher } from '../actions';
import { PasswordLinkForm } from '../PasswordLinkForm';
import { ChangePasscode } from './ChangePasscode';

export const metadata: Metadata = { title: 'Settings' };

export default async function SettingsPage() {
  await requireTeacher();
  return (
    <div className="quiet">
      <GrownUpHeader>
        <form action={signOutTeacher}><button type="submit" className="min-h-11 hover:underline">Sign out</button></form>
      </GrownUpHeader>
      <main className="mx-auto max-w-2xl px-5 py-6 sm:py-8">
        <Link href="/teacher/class" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"><BackIcon /> Your class</Link>
        <h1 className="heading mt-2 text-4xl sm:text-5xl">Settings</h1>
        <section className="panel mt-6 grid gap-3 p-5 sm:p-6">
          <h2 className="heading text-2xl">A parent forgot their password</h2>
          <PasswordLinkForm />
        </section>
        <section className="panel mt-6 grid gap-3 p-5 sm:p-6">
          <h2 className="heading text-2xl">Change your passcode</h2>
          <ChangePasscode />
        </section>
      </main>
    </div>
  );
}
