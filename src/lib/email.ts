/** Emails the teacher a link when they forget their passcode. Nobody else is ever emailed. */

/** The live website's own address. It is never read from the visitor's request, which could be faked to steal a link. */
const HOME = 'https://www.buildwithbeep.tech';
const FROM = 'Build with Beep <hello@buildwithbeep.tech>';

export const siteAddress = () => (process.env.VERCEL ? HOME : (process.env.BEEP_ADDRESS ?? 'http://localhost:3000'));

/** Both settings are needed: a key from Resend, which sends the email, and the teacher's own address. */
function settings(): { key: string; to: string } | null {
  const key = process.env.RESEND_API_KEY?.trim();
  const to = process.env.TEACHER_EMAIL?.trim();
  return key && to?.includes('@') ? { key, to } : null;
}

export const canEmailTeacher = () => settings() !== null;

/** Says whether the email was sent. */
export async function emailTeacher(subject: string, text: string): Promise<boolean> {
  const mail = settings();
  if (!mail) return false;
  try {
    const answer = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${mail.key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [mail.to], subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!answer.ok) console.error(`The email was not sent: Resend answered ${answer.status}.`);
    return answer.ok;
  } catch {
    console.error('The email was not sent: Resend could not be reached.');
    return false;
  }
}
