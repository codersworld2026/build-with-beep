/** Tidying up what people type, before it is saved. */

/**
 * Takes out the characters a database refuses: empty ones, and half of an emoji
 * left behind when something long is cut short.
 */
export const cleanText = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.slice(0, max).replace(/\p{Cs}/gu, '').replace(/\p{Cc}/gu, ' ') : '';

/**
 * A name in any alphabet: letters with their accents, numbers, spaces,
 * apostrophes and hyphens. `and` lists any other punctuation to keep.
 */
export function cleanName(value: unknown, and = ''): string {
  const odd = new RegExp(`[^\\p{L}\\p{M}\\p{N} '${and}-]`, 'gu');
  return cleanText(value, 200)
    /* Phones and tablets type a curly apostrophe. */
    .replace(/[‘’ʼ]/g, "'")
    .replace(odd, '')
    .normalize('NFC')
    /* Letters can carry an accent or two, but not a tower of them. */
    .replace(/(\p{M}{3})\p{M}+/gu, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
