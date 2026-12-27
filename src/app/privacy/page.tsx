import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { COOKIES, howLong } from '@/lib/cookies';
import { DATABASE_HOME } from '@/lib/data/where';
import { donatePlace } from '@/lib/donate';

export const metadata: Metadata = { title: 'What we keep' };

function Part({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="grid gap-3">
      <h2 className="heading text-2xl">{title}</h2>
      {children}
    </section>
  );
}

const Points = ({ of }: { of: string[] }) => <ul className="grid list-disc gap-1.5 pl-6">{of.map((point) => <li key={point}>{point}</li>)}</ul>;

export default function PrivacyPage() {
  const donations = donatePlace();
  return (
    <div className="quiet">
      <GrownUpHeader><Link href="/parents" className="inline-flex min-h-11 items-center hover:underline">Parents</Link></GrownUpHeader>
      <main className="mx-auto grid max-w-2xl gap-9 px-5 py-8 text-lg sm:py-12">
        <div>
          <h1 className="heading text-4xl sm:text-5xl">What we keep</h1>
          <p className="mt-4">Only what the missions and your daily report need. You can delete all of it yourself, at any time.</p>
        </div>

        <Part title="About your child">
          <Points of={[
            'The nickname and buddy you choose, and their age group',
            'Their three secret pictures, saved scrambled. If a teacher added them, their own code instead',
            'The game they built and the stickers they won',
            'What they asked Beep for, word for word',
            'Which missions they worked on, and for how long',
            'The time zone their device is set to, so “today” means today where they are',
          ]} />
          <p>We never ask for their surname, birthday, school, address, email or photo. Beep reminds older children not to type those things either.</p>
        </Part>

        <Part title="About you">
          <Points of={['Your first name and email', 'Your password, saved scrambled so nobody can read it', 'When you gave your permission', 'A scrambled count of sign-in tries, which stops people guessing passwords. It is deleted within three days']} />
        </Part>

        <Part title="Who can see it">
          <p>You can see your own children. The teacher who runs Build with Beep can see every child in the class, so they can help anyone who is stuck. If you forget your password, they can also see your email, to send you a link for a new one. Other families can&rsquo;t see anything about yours.</p>
          <p>There are no adverts and nothing here follows you around the internet.</p>
        </Part>

        <Part title="Cookies" id="cookies">
          <p>A cookie is a small note that a website leaves on your device. We only use these ones, and the website needs them to work. None of them come from other companies.{donations?.frame && ` The one exception is our donate page: ${donations.service} uses its own cookies if you open its form there.`}</p>
          <dl className="grid gap-3">
            {Object.values(COOKIES).map((cookie) => (
              <div key={cookie.name}>
                <dt className="font-semibold">{cookie.name} <span className="font-normal text-ink-soft">lasts {howLong(cookie.lasts)}</span></dt>
                <dd>{cookie.why}</dd>
              </div>
            ))}
          </dl>
          <p>Your device also remembers if the sound is off, the best score in your child&rsquo;s game, and that you have seen our cookie sign. Those never leave the device.</p>
          <p>You can delete all of this in your browser&rsquo;s settings. You will just have to sign in again.</p>
        </Part>

        <Part title="Where it is kept">
          <p>Two companies help us run the website. Supabase looks after the database, which is in {DATABASE_HOME.place}. Vercel runs the website itself. Like any company that hosts a website, it can see the internet address of the devices that visit.</p>
        </Part>

        {donations && (
          <Part title="If you donate">
            {donations.frame && <p>The form belongs to {donations.service}, and only loads if you press the button on our donate page. From then on, {donations.service} and the companies it works with, such as PayPal, Stripe and Google, can leave their own cookies on your device.</p>}
            <p>{donations.service} takes the payment, so your card details never reach us. {donations.service} tells us who gave and how much. We don&rsquo;t connect that to your account here, or to your child.</p>
          </Part>
        )}

        <Part title="Is Beep a real AI?">
          <p>Beep is a practice robot, made just for this website. It teaches the skills children need for real AI tools, such as describing an idea clearly and checking the result. It isn&rsquo;t connected to one, so what your child types never goes to a real AI.</p>
          <p>When Beep reads aloud, it uses the voice that is already on your device.</p>
        </Part>

        <Part title="How to delete it">
          <p>Sign in to your <Link href="/parents/report" className="link">report</Link>. Open the settings under a child&rsquo;s name to remove that child, or choose &ldquo;Delete my account&rdquo; at the bottom to remove everything. It goes straight away and can&rsquo;t be undone.</p>
          <p>If a teacher added your child and gave them a code, you don&rsquo;t have an account here. Ask the teacher to show you what is kept, or to delete it. They should ask for your permission before they add your child.</p>
        </Part>

        <p>If you have a question about any of this, please ask the teacher who invited you.</p>
      </main>
    </div>
  );
}
