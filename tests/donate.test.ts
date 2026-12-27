import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { donatePlace } from '../src/lib/donate.ts';

test('there is no donate button until there is a safe link', () => {
  delete process.env.DONATE_LINK;
  assert.equal(donatePlace(), null);
  for (const setting of ['', '   ', 'soon', 'http://ko-fi.com/beep', 'javascript:alert(1)', 'data:text/html,hi', 'https://', 'https://localhost', 'mailto:me@example.com']) {
    assert.equal(donatePlace(setting), null, setting);
  }
});

test('the page names the payment service people will see', () => {
  assert.deepEqual(donatePlace(' https://buy.stripe.com/beep '), { link: 'https://buy.stripe.com/beep', service: 'Stripe', frame: null });
  assert.deepEqual(donatePlace('ko-fi.com/beep'), { link: 'https://ko-fi.com/beep', service: 'Ko-fi', frame: 'https://ko-fi.com/beep/?hidefeed=true&widget=true&embed=true' });
  assert.equal(donatePlace('https://buy.stripe.com/abc123')?.service, 'Stripe');
  assert.equal(donatePlace('https://www.paypal.com/donate/?hosted_button_id=ABC')?.service, 'PayPal');
  assert.equal(donatePlace('https://www.example.org/give')?.service, 'example.org');
  /* A copycat address must not be given a name people trust. */
  assert.equal(donatePlace('https://notpaypal.com/x')?.service, 'notpaypal.com');
  assert.equal(donatePlace('https://paypal.com.example.org/x')?.service, 'paypal.com.example.org');
});

test('Buy Me a Coffee opens inside our own page', () => {
  const form = 'https://buymeacoffee.com/widget/page/beep?color=%237C4DFF';
  for (const link of ['https://buymeacoffee.com/beep', 'https://www.buymeacoffee.com/beep/', 'buymeacoffee.com/beep?new=1', 'https://coff.ee/beep']) assert.equal(donatePlace(link)?.frame, form, link);
  /* Without a name there is nobody to pay. */
  for (const link of ['https://buymeacoffee.com', 'https://buymeacoffee.com/', 'https://buymeacoffee.com/a/b', 'https://ko-fi.com']) assert.equal(donatePlace(link), null, link);
  assert.equal(donatePlace('https://buymeacoffee.com.example.org/beep')?.frame, null);
});

test('children are never asked for money', () => {
  const files = (folder: string): string[] =>
    readdirSync(folder, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(join(folder, entry.name)) : [join(folder, entry.name)]));
  const childrens = ['src/app/play', 'src/app/workshop', 'src/components/lesson', 'src/components/game'].flatMap(files);
  assert.ok(childrens.length > 10);
  for (const file of childrens) assert.doesNotMatch(readFileSync(file, 'utf8'), /donat/i, file);
});
