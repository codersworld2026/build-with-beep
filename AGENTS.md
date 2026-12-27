<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Build with Beep

A website that teaches children aged 7 to 15 how to build with AI. The README says how to run it and where things are.

- Children never see code. Their screens use short British English that a seven-year-old can read, and one big button for the next step.
- Both age groups build the same game. Ages 7 to 10 tap and ages 11 to 15 type. A new choice has to work in both: `src/lib/game/options.ts`, `src/lib/game/art.ts`, `src/lib/beep/read-prompt.ts` and `src/lib/lessons.ts`.
- Children design their own superhero. Don't add characters that belong to someone else, such as Superman.
- Beep follows fixed rules and is not a live AI model. If that ever changes, the privacy page and the parents' permission have to change first.
- Everyone gets their own time. A child's day is worked out from the time zone of their device, never from the server's clock.
- Files in `src/lib` import each other as `./name.ts`, so the tests can run them without a build step. `src/app` and `src/components` use `@/`.
- Only one program can open the practice database in `.data/db`. Stop `npm run dev` before opening it with anything else.
- When a page changes, take its pictures in `pictures/` again. The owner follows the build through them. Use made-up children.
- Run `npm run verify` before calling something finished.
- The live site is https://www.buildwithbeep.tech (also build-with-beep.vercel.app): Vercel, with a Supabase database, both in Ireland. `vercel deploy --prod` puts this folder online, so ask the owner first. The code is at github.com/codersworld2026/build-with-beep, which is public, so never commit a secret or a real person's details. Pushing there does not put the site online.
- A change to the tables is a new file in `supabase/migrations`, never an edit to an old one. `scripts/migrate.mjs` runs it during the live build. Every table needs row level security.
- Don't run `vercel env pull`. It replaces `.env.local`, which holds the owner's passcode for this Mac.
- A class the teacher adds is a row in `families` with `is_class`, and no email or password: see `src/lib/data/classes.ts`. Each child in it has their own code in `kids.code`, which signs them in by itself. Only the teacher may see it. The class's own `family_code` opens nothing.
- The only email the website sends is a new-passcode link to `TEACHER_EMAIL`, through Resend (`src/lib/email.ts`). Links in emails use the fixed site address, never the one in the request.
- Never point this Mac at the live database. It holds real children's progress.
- The donate button is for grown-ups. It must never show on a child's screen, and it stays hidden until `DONATE_LINK` is set. The Ko-fi form opens inside `/donate`, only after a press. Links to `/donate` need `target="_top"`, because only that page may show the form (see `next.config.ts`).
- `src/lib/cookies.ts` lists every cookie, and the privacy page shows that list. A cookie for adverts or for counting visitors needs people to say yes first, so the cookie sign would have to change.
- The site has to work on old tablets: Safari 15.4, and Chrome, Edge and Firefox 100. The list is in `package.json`. The build throws away a plain CSS fallback, so put the newer rule inside `@supports` instead.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
