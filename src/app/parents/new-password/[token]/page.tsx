import type { Metadata } from 'next';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { FunLink } from '@/components/ui/FunButton';
import { whoseLink } from '@/lib/data/families';
import { NewPasswordForm } from './NewPasswordForm';

export const metadata: Metadata = { title: 'Choose a new password', robots: { index: false } };

export default async function NewPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const parent = await whoseLink(token);
  return (
    <div className="quiet">
      <GrownUpHeader />
      <main className="mx-auto max-w-md px-5 py-10 sm:py-16">
        <div className="panel grid gap-4 p-6 sm:p-7">
          {parent ? (
            <>
              <h1 className="heading text-3xl">Hello {parent.parentName}! Choose a new password</h1>
              <NewPasswordForm token={token} email={parent.email} />
            </>
          ) : (
            <>
              <h1 className="heading text-3xl">This link has run out</h1>
              <p>Each link works once, for 24 hours. Please ask the teacher for a new one.</p>
              <FunLink href="/parents" tone="leaf">Go to sign in</FunLink>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
