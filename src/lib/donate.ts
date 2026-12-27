const COFFEE = 'Buy Me a Coffee';
const KOFI = 'Ko-fi';

/** Services with a form made to sit inside other websites, and where to find it for a page with this name. */
const FORMS: Record<string, (name: string) => string> = {
  [COFFEE]: (name) => `https://buymeacoffee.com/widget/page/${name}?color=%237C4DFF`,
  [KOFI]: (name) => `https://ko-fi.com/${name}/?hidefeed=true&widget=true&embed=true`,
};

/** Names people will recognise, by web address. */
const SERVICES: Record<string, string> = {
  'ko-fi.com': KOFI,
  'stripe.com': 'Stripe',
  'paypal.com': 'PayPal',
  'paypal.me': 'PayPal',
  'buymeacoffee.com': COFFEE,
  'coff.ee': COFFEE,
};

type Place = { link: string; service: string; /** A form that can open inside our own page, so nobody is sent away. */ frame: string | null };

/**
 * The owner's page on a payment service, where grown-ups can give money.
 * Until DONATE_LINK is a safe web address this is null, and nothing about donating shows anywhere.
 */
export function donatePlace(setting = process.env.DONATE_LINK): Place | null {
  const typed = setting?.trim() ?? '';
  const link = /^[a-z][a-z\d+.-]*:/i.test(typed) ? typed : `https://${typed}`;
  if (!URL.canParse(link)) return null;
  const url = new URL(link);
  if (url.protocol !== 'https:' || !url.hostname.includes('.')) return null;
  const host = url.hostname.replace(/^www\./, '');
  const known = Object.keys(SERVICES).find((name) => host === name || host.endsWith(`.${name}`));
  const service = known ? SERVICES[known] : host;
  const form = FORMS[service];
  if (!form) return { link: url.href, service, frame: null };
  /* The first part of the address is whose page it is. Without it, the money would have nowhere to go. */
  const name = /^\/([\w.-]+)\/?$/.exec(url.pathname)?.[1];
  return name ? { link: url.href, service, frame: form(name) } : null;
}
