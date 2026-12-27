import { forgetOldAttempts } from '@/lib/data/attempts';
import { sameText } from '@/lib/data/secrets';

/**
 * Vercel calls this a few times a day (see vercel.json). It deletes old counts
 * of sign-in tries. It also keeps the database awake, because Supabase's free
 * plan pauses one that has been quiet for a week.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET ?? '';
  if (secret.length < 16 || !sameText(request.headers.get('authorization') ?? '', `Bearer ${secret}`)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  return Response.json({ ok: true, deleted: await forgetOldAttempts() });
}
