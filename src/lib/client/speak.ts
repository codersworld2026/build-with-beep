/** Reads Beep's words aloud with the voice built into the device. */
import { isQuiet } from './sound';

const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Words to read as soon as the device has its voices ready. */
let waiting: string | null = null;

/**
 * Only voices that live on the device are used. Some browsers also offer online
 * voices, which would send the words to another company.
 */
function findVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices().filter((voice) => voice.localService && voice.lang.startsWith('en'));
  return voices.find((voice) => voice.lang === 'en-GB' && voice.default) ?? voices.find((voice) => voice.lang === 'en-GB') ?? voices[0];
}

function say(text: string) {
  const voice = findVoice();
  if (!voice || isQuiet()) return;
  window.speechSynthesis.cancel();
  const words = new SpeechSynthesisUtterance(text);
  words.voice = voice;
  words.lang = voice.lang;
  words.rate = 0.95;
  words.pitch = 1.25;
  window.speechSynthesis.speak(words);
}

/** If a device's voice is broken, the mission still has to work. */
const trySaying = (text: string) => {
  try {
    say(text);
  } catch {
    /* The words are on the screen as well. */
  }
};

export function speak(text: string) {
  if (!canSpeak() || isQuiet()) return;
  if (window.speechSynthesis.getVoices()?.length > 0) {
    trySaying(text);
    return;
  }
  waiting = text;
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    if (waiting) trySaying(waiting);
    waiting = null;
  }, { once: true });
}

export function hush() {
  waiting = null;
  if (canSpeak()) window.speechSynthesis.cancel();
}
