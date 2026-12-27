# Build with Beep

A website that teaches children aged 7 to 15 how to build with AI. They design a superhero and build a game around it, step by step, by telling Beep the robot what they want. They never see any code.

## Open it on your Mac

```
npm run dev
```

Then go to http://localhost:3000. To try it on a phone, put the phone on the same Wi-Fi and open the "Network" address that appears.

The first time you run it, it makes a file called `.env.local` with your teacher passcode inside. Keep that file private.

| Who | Where | What they get |
| --- | --- | --- |
| Kids | Front page, then "I'm a kid" | Six missions, stickers and their own game |
| Parents | `/parents` | An account, their children, and a report for each day |
| You | `/teacher` | Every child: what they are doing now, what they told Beep, and how long each mission took |

There are two ways to add children. Send parents your link and they do it themselves, or open **Classes** and type the children's names. Each child gets their own code, such as FROG-MOON-4829, which takes them straight to their page. You can read the codes out or print them as cards. You need every parent's permission first.

Nobody has joined yet? Press **Add a pretend class** on your page to see it with children in it.

It works on phones, tablets and computers. An iPhone or iPad needs iOS 15.4 or newer. Everything else needs a browser from 2022 or later.

## The six missions

| | Mission | What they learn |
| --- | --- | --- |
| 1 | Make your superhero | AI makes what you ask for, so you are the boss. |
| 2 | Make it rain | The more details you give, the better AI gets it. |
| 3 | Build the world | Picture it in your head first, then describe what you see. |
| 4 | Add some trouble | You make up the rules, and AI follows them. |
| 5 | Beep's big mistake | AI makes mistakes. Check its work, then tell it what to fix. |
| 6 | Name it and play it | AI is your helper, but the ideas are yours. |

Both age groups build the same game. Ages 7 to 10 tap pictures to finish a sentence, and Beep reads aloud. Ages 11 to 15 type their own prompts, and Beep shows them what it had to guess.

## Is Beep a real AI?

Not yet. Beep is a practice robot that understands the words this game needs. That makes it free, quick and safe, and nothing a child types leaves the website. A real AI model can be added later. It costs money for each message, and parents would need to agree to it first.

## Pictures

The `pictures` folder shows how the website looks as it gets built, on a phone and on a computer. The children in them are made up.

## Where to change things

| To change | Open |
| --- | --- |
| What Beep says, the missions and the choices | `src/lib/lessons.ts` |
| The words Beep understands | `src/lib/beep/read-prompt.ts` |
| The heroes, places and treats | `src/lib/game/options.ts` and `src/lib/game/art.ts` |
| Colours and fonts | `src/app/globals.css` |
| What parents are told about privacy | `src/app/privacy/page.tsx` |
| The cookie sign, and the list of cookies | `src/components/CookieSign.tsx` and `src/lib/cookies.ts` |
| The words by the donate button | `src/components/grownups/DonatePanel.tsx` and `src/app/donate/page.tsx` |

After a change, `npm run verify` checks that everything still works.

## The live website

It is at https://www.buildwithbeep.tech and has been live since 25 December 2026. Vercel runs the website, and the children's progress is in a Supabase database. Both are in Ireland.

| | |
| --- | --- |
| Your teacher passcode | In `.env.live` on this Mac. The one in `.env.local` only works on this Mac. |
| Put your changes online | `npm run verify`, then `vercel deploy --prod` |
| Go back to an older version | In Vercel, open the project, then **Deployments**. On the last one that worked, open the menu and choose **Instant Rollback**. |
| See the database | In Vercel, open the project, then **Storage**, then **Open in Supabase** |
| Change the teacher passcode | On the website, open `/teacher`, then **Settings** |
| Forgotten the teacher passcode | On `/teacher`, press **Forgotten your passcode?**, then **Email me a link**. If email isn't switched on, open Vercel, then **Settings**, then **Environment Variables**, and edit `TEACHER_PASSCODE`. Then put the website online again. The new one replaces any you chose on the website. |
| Switch on the email link | Make a free account at resend.com and add the domain buildwithbeep.tech there. In Vercel, add `RESEND_API_KEY` (the key Resend gives you) and `TEACHER_EMAIL` (your address) for Production. Then put the website online again. |
| A parent forgot their password | On your page, open their child or **Settings**, and make a new password link. Send it to the parent. It works once, for 24 hours. |
| Switch on the donate button | In Vercel, open **Settings**, then **Environment Variables**, and add `DONATE_LINK` for Production, with the link of your Ko-fi page. Then put the website online again. To hide the button, take the setting away. |

The code is kept at https://github.com/codersworld2026/build-with-beep, which anyone can read. The passcodes and the practice database never go there.

Your Mac and the live website keep separate children. Nothing you try on this Mac shows up online.

Each time you put the website online, it checks itself first: its settings, where the database is, that nobody can read the children's data from outside, and that the donation link is safe. If something is wrong it stops, tells you why, and the old version stays up.

If you change the database, add a new file to `supabase/migrations`. It runs by itself, once, the next time you put the website online.

### Donations

The donate button sits in the parents' part of the front page and at the bottom of the parents' report. It never shows on the children's own screens, and it stays hidden everywhere until `DONATE_LINK` is set. The Ko-fi form opens inside this website, once somebody presses the button. The money goes straight to your own account there, and this website never sees anyone's card.

### Cookies

The website only uses cookies it needs: they keep people signed in and remember their time zone. That's why the cookie sign just says OK. If you ever add adverts or visitor counting, people have to be able to say no, so the sign would need to change first.

### Good to know about the free database

Supabase's free plan has no backups, and it can pause a database that nobody uses for a week. A small job (`/api/tidy-up`) runs four times a day and should keep it awake. If it does pause, open Supabase and press **Resume project**. The Pro plan, from $25 a month, never pauses and is backed up every day. It's worth having before real families depend on this.

## Before real families join

1. Sort out the rules on children's data for the countries you will teach in. In the UK, start with the ICO's Children's Code. A tick box may not be enough proof of a parent's permission everywhere, for example in the US for children under 13.
2. Think about an email service. Parents could then reset a password without asking you, and get the daily report by email.
