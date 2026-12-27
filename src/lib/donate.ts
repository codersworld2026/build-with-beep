const COFFEE = 'Buy Me a Coffee';

/** Names people will recognise, by web address. */
const SERVICES: Record<string, string> = {
  'ko-fi.com': 'Ko-fi',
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
  if (service !== COFFEE) return { link: url.href, service, frame: null };
  /* The first part of the address is whose page it is. Without it, the money would have nowhere to go. */
  const name = /^\/([\w.-]+)\/?$/.exec(url.pathname)?.[1];
  return name ? { link: url.href, service, frame: `https://buymeacoffee.com/widget/page/${name}?color=%237C4DFF` } : null;
}
