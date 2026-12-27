/** Sends a form to the server and keeps everything in it, so a mistake never means starting again. */
import { unstable_isUnrecognizedActionError as isOldPage, unstable_rethrow } from 'next/navigation';
import type { FormEvent } from 'react';
import { useActionState, useState, useTransition } from 'react';

const SORRY = 'Something went wrong at our end. Please try again in a moment.';
/* The website was updated while this page was open. */
const OLD_PAGE = 'This page is out of date. Please refresh it, then try again.';

export function useForm<State extends { problem: string }>(action: (before: State, form: FormData) => Promise<State>, first: Awaited<State>) {
  /* Used if the button is pressed before the page has finished loading. */
  const [early, send] = useActionState(action, first);
  const [reply, setReply] = useState<State | null>(null);
  const [pending, start] = useTransition();
  const state: State = reply ?? early;
  const form = {
    action: send,
    /* React empties a form after its action runs. Sending it by hand leaves it as it was. */
    onSubmit: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (pending) return;
      const answers = new FormData(event.currentTarget);
      start(async () => {
        try {
          const next = await action(state, answers);
          start(() => setReply(next));
        } catch (error) {
          /* Moving on to the next page arrives here too, and has to carry on. */
          unstable_rethrow(error);
          start(() => setReply({ ...first, problem: isOldPage(error) ? OLD_PAGE : SORRY }));
        }
      });
    },
  };
  return { form, state, pending };
}
