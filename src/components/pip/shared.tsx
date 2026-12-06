// Shared by the hero card (PipHero, in the page) and the dock + chat panel (Pip, in the layout).
// They talk through two window events so neither has to wrap the other.

export const NAME = "Pip";
export const HELLO = `Hi, I'm ${NAME}. Ask me what Ausaf has built.`;
export const OPEN_SRC = "/pip/pip-white-open.webp";
export const BLINK_SRC = "/pip/pip-white-blink.webp";
export const HERO_ID = "pip-hero";

const OPEN_EVENT = "pip:open";
const INTENT_EVENT = "pip:intent";

/** Open the chat panel, optionally asking `question` straight away. */
export function openPip(question?: string) {
  window.dispatchEvent(new CustomEvent<{ question?: string }>(OPEN_EVENT, { detail: { question } }));
}

/** The visitor is about to open the chat: start loading the 3D character. */
export function pipIntent() {
  window.dispatchEvent(new Event(INTENT_EVENT));
}

export function onPipOpen(fn: (question?: string) => void) {
  const h = (e: Event) => fn((e as CustomEvent<{ question?: string }>).detail?.question);
  window.addEventListener(OPEN_EVENT, h);
  return () => window.removeEventListener(OPEN_EVENT, h);
}

export function onPipIntent(fn: () => void) {
  window.addEventListener(INTENT_EVENT, fn);
  return () => window.removeEventListener(INTENT_EVENT, fn);
}

/** Pip's still: an open-eyed and a blinking frame stacked; the page-level blink swaps them. */
export function PipStill({ size }: { size: number }) {
  return (
    <span className="pip-still" style={{ width: size, height: size }} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny fixed-size stills, no optimisation needed */}
      <img className="eo" src={OPEN_SRC} alt="" width={size} height={size} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="eb" src={BLINK_SRC} alt="" width={size} height={size} />
    </span>
  );
}
