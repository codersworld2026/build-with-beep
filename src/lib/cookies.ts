/**
 * Every cookie this website uses. The "What we keep" page lists them from here,
 * so what it tells parents can't get out of date.
 *
 * They are all needed for the website to work, which is why the cookie sign only
 * has an OK button. A cookie for adverts or for counting visitors would need
 * people to say yes first.
 */
const HOUR = 60 * 60;
const DAY = 24 * HOUR;

type Cookie = { name: string; /** In seconds. */ lasts: number; why: string };

export const COOKIES = {
  kid: { name: 'beep_kid', lasts: 30 * DAY, why: 'Keeps your child signed in.' },
  /* So kids only type the family code once. */
  family: { name: 'beep_family', lasts: 180 * DAY, why: 'Remembers whose device this is, so children only type the family code once.' },
  parent: { name: 'beep_parent', lasts: 12 * HOUR, why: 'Keeps you signed in.' },
  teacher: { name: 'beep_teacher', lasts: 12 * HOUR, why: 'Keeps the teacher signed in. Other people never get this one.' },
  zone: { name: 'beep_zone', lasts: 365 * DAY, why: 'Remembers your time zone, so “today” in your report means your today.' },
} satisfies Record<string, Cookie>;

export const howLong = (seconds: number): string => (seconds < DAY ? `${seconds / HOUR} hours` : `${seconds / DAY} days`);

/** Where a device remembers that someone has pressed OK on the cookie sign. */
export const SIGN_SEEN = 'beep-cookies-seen';

/** Runs before the page is drawn. A page with a cookie sign then leaves room for it from the start, and nothing jumps. */
export const MARK_NEW_HERE = `(function(){var seen=null;try{seen=localStorage.getItem('${SIGN_SEEN}')}catch(e){}if(seen===null)document.documentElement.setAttribute('data-new-here','')})()`;
