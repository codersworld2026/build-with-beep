// Runs before `npm run dev`. The first time, it creates .env.local with a
// random teacher passcode and a random key for the sign-in cookies.
import { randomBytes, randomInt } from 'node:crypto';
import fs from 'node:fs';

const file = new URL('../.env.local', import.meta.url);

if (!fs.existsSync(file)) {
  const words = ['rocket', 'mango', 'panda', 'comet', 'tulip', 'otter', 'maple', 'zebra', 'river', 'lemon'];
  const word = () => words[randomInt(words.length)];
  const passcode = `${word()}-${word()}-${randomInt(1000, 10000)}`;
  fs.writeFileSync(
    file,
    `# Settings for this computer only. Never share this file or put it on GitHub.\n\n# What you type at /teacher\nTEACHER_PASSCODE=${passcode}\n\n# Signs the sign-in cookies\nSESSION_SECRET=${randomBytes(32).toString('base64url')}\n`,
    { mode: 0o600 },
  );
  console.log('Created .env.local. Your teacher passcode is in that file.');
}
