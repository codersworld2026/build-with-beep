import type { Metadata, Viewport } from 'next';
import { Bagel_Fat_One, Lexend } from 'next/font/google';
import type { ReactNode } from 'react';
import { CookieSign } from '@/components/CookieSign';
import { FreshOnBack } from '@/components/FreshOnBack';
import { Notices } from '@/components/Notices';
import { MARK_NEW_HERE } from '@/lib/cookies';
import './globals.css';

/* Lexend was designed to be easy to read, which matters for new readers. */
const lexend = Lexend({ subsets: ['latin'], variable: '--font-lexend' });
const bagel = Bagel_Fat_One({ subsets: ['latin'], weight: '400', variable: '--font-bagel' });

export const metadata: Metadata = {
  title: { default: 'Build with Beep', template: '%s | Build with Beep' },
  description: 'Kids aged 7 to 15 build their own game by telling a friendly robot what to make. No code needed.',
  appleWebApp: { capable: true, title: 'Beep' },
};

export const viewport: Viewport = { themeColor: '#4cb9f5', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    /* The script below adds to this tag before React arrives, which is meant to happen. */
    <html lang="en-GB" className={`${lexend.variable} ${bagel.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: MARK_NEW_HERE }} /></head>
      <body>
        <noscript><p className="bg-white px-5 py-3 text-center font-semibold">Beep needs JavaScript to work. Please switch it on in your browser&rsquo;s settings.</p></noscript>
        {children}
        <CookieSign />
        <Notices />
        <FreshOnBack />
      </body>
    </html>
  );
}
