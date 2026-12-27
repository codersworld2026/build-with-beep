import type { Metadata } from 'next';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { FunLink } from '@/components/ui/FunButton';
import { passcodeTokenWorks } from '@/lib/data/teacher';
import { NewPasscodeForm } from './NewPasscodeForm';

export const metadata: Metadata = { title: 'Choose a new passcode', robots: { index: false } };

export default async function NewPasscodePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <div className="quiet">
      <GrownUpHeader />
      <main className="mx-auto max-w-md px-5 py-10 sm:py-16">
        <div className="panel grid gap-4 p-6 sm:p-7">
          {(await passcodeTokenWorks(token)) ? (
            <>
              <h1 className="heading text-3xl">Choose a new passcode</h1>
              <NewPasscodeForm token={token} />
            </>
          ) : (
            <>
              <h1 className="heading text-3xl">This link has run out</h1>
              <p>Each link works once, for 30 minutes. You can ask for another one.</p>
              <FunLink href="/teacher" tone="leaf">Go to sign in</FunLink>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
