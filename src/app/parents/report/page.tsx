import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { DonatePanel } from '@/components/grownups/DonatePanel';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { TimeZone } from '@/components/grownups/TimeZone';
import { FunButton, FunLink } from '@/components/ui/FunButton';
import { addDays, dayIn } from '@/lib/data/days';
import { MAX_KIDS } from '@/lib/data/families';
import { familyReport } from '@/lib/data/reports';
import { readerToday, requireParent } from '@/lib/session';
import { signOutParent, startBuilding } from '../actions';
import { ChildReport } from './ChildReport';
import { CloseAccount } from './Settings';

export const metadata: Metadata = { title: "Today's report" };

const DAYS_SHOWN = 30;

export default async function ReportPage() {
  const family = await requireParent();
  const { today, timeZone } = await readerToday();
  const reports = await familyReport(family.id, addDays(today, -DAYS_SHOWN));
  if (reports.length === 0) redirect('/parents/add-child');
  const date = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${today}T12:00:00Z`));

  return (
    <div className="quiet">
      <TimeZone used={timeZone} />
      <GrownUpHeader>
        <form action={signOutParent}><button type="submit" className="min-h-11 hover:underline">Sign out</button></form>
      </GrownUpHeader>
      <main className="mx-auto max-w-4xl px-5 py-8 sm:py-10">
        <h1 className="heading text-4xl sm:text-5xl">Today&rsquo;s report</h1>
        <p className="mt-2 text-lg">{date}</p>

        <div className="mt-6 grid gap-8">
          {reports.map((report) => (
            <ChildReport key={report.kid.id} report={report} today={report.kid.timeZone ? dayIn(report.kid.timeZone) : today} />
          ))}
        </div>
        {reports.length < MAX_KIDS && <p className="mt-6"><FunLink href="/parents/add-child" size="small" tone="paper">Add another child</FunLink></p>}

        <section className="panel mt-8 grid gap-5 p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="heading text-2xl">How to sign in</h2>
            <p className="mt-2 max-w-prose">On this device, press the button and they can pick their buddy straight away. On another device, they go to the front page, press &ldquo;I&rsquo;m a kid&rdquo; and type your family code first.</p>
            <p className="mt-3">Your family code is <strong className="ml-1 inline-block rounded-xl border-2 border-ink bg-sun px-3 py-1 font-display text-xl font-normal">{family.familyCode}</strong></p>
          </div>
          <form action={startBuilding}><FunButton type="submit" tone="leaf">Start building</FunButton></form>
        </section>
        <DonatePanel className="mt-8" />
        <CloseAccount />
      </main>
    </div>
  );
}
