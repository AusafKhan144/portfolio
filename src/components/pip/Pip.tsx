"use client";

// Pip: the launcher (CSS-only, loads with the page) and a preview chat panel that loads
// the live 3D character on intent. The chat is not wired to the assistant yet.
// Spec: docs/pip/pip-mascot-spec.md
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { PipHandle, PipState } from "./character";

const NAME = "Pip";
const HELLO = `Hi, I'm ${NAME}. Ask me what Ausaf has built.`;
const COLOR = 0xf3f0ea;
const SEEN_KEY = "pip-greeted";
const OPEN_SRC = "/pip/pip-white-open.webp";
const BLINK_SRC = "/pip/pip-white-blink.webp";

// Shown on preview builds and locally; on production only with ?pip=1.
const PREVIEW_BUILD = process.env.NEXT_PUBLIC_PIP_PREVIEW === "1";

const STATES: { id: PipState; label: string; say: string }[] = [
  { id: "idle", label: "Idle", say: HELLO },
  { id: "think", label: "Thinking", say: "Checking my notes…" },
  { id: "talk", label: "Talking", say: "The answer streams in here once I'm connected." },
  { id: "none", label: "Not in notes", say: "That's not in my notes. Want to book a call with Ausaf?" },
  { id: "happy", label: "Happy", say: "Booked! Ausaf will see you then." },
];

let characterModule: Promise<typeof import("./character")> | null = null;
const loadCharacter = () => (characterModule ??= import("./character"));

const noop = () => () => {};
function readSeen() {
  try { return sessionStorage.getItem(SEEN_KEY) !== null; } catch { return false; }
}
function markSeen() {
  try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* storage blocked: greet again next page */ }
}
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function subscribeDark(cb: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export default function Pip() {
  const enabled = useSyncExternalStore(
    noop,
    () => PREVIEW_BUILD || new URLSearchParams(window.location.search).has("pip"),
    () => PREVIEW_BUILD,
  );
  if (!enabled) return null;
  return <PipLauncher />;
}

function PipLauncher() {
  // Seen earlier in this visit: the launcher is in place from the start and does not greet.
  const seenAtLoad = useSyncExternalStore(noop, readSeen, () => false);
  const dark = useSyncExternalStore(subscribeDark, () => window.matchMedia("(prefers-color-scheme: dark)").matches, () => false);
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false); // the panel stays in the DOM after the first open
  const [live, setLive] = useState(false);
  const [state, setState] = useState<PipState>("idle");

  const launchRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pipRef = useRef<PipHandle | null>(null);
  const greetedRef = useRef(false);

  const dismissNote = useCallback(() => { setNote(null); markSeen(); }, []);

  // Greeting: once per visit, after 2 s without input once loaded, or when the first scroll stops.
  useEffect(() => {
    if (seenAtLoad) return;
    let idle = 0, scrollEnd = 0;
    const greet = () => {
      if (greetedRef.current) return;
      greetedRef.current = true;
      cleanup();
      markSeen();
      setPlaying(true);
      setNote(HELLO);
    };
    const restartIdle = () => { window.clearTimeout(idle); idle = window.setTimeout(greet, 2000); };
    const onScroll = () => { window.clearTimeout(scrollEnd); scrollEnd = window.setTimeout(greet, 180); };
    const start = () => {
      restartIdle();
      window.addEventListener("pointerdown", restartIdle);
      window.addEventListener("keydown", restartIdle);
      window.addEventListener("scroll", onScroll, { passive: true });
    };
    function cleanup() {
      window.clearTimeout(idle); window.clearTimeout(scrollEnd);
      window.removeEventListener("load", start);
      window.removeEventListener("pointerdown", restartIdle);
      window.removeEventListener("keydown", restartIdle);
      window.removeEventListener("scroll", onScroll);
    }
    if (document.readyState === "complete") start(); else window.addEventListener("load", start);
    return cleanup;
  }, [seenAtLoad]);

  // Blink: swap the stills for 130 ms every 3 to 7 s.
  useEffect(() => {
    if (reducedMotion()) return;
    let t = 0;
    const tick = () => {
      t = window.setTimeout(() => {
        launchRef.current?.classList.add("bl");
        t = window.setTimeout(() => { launchRef.current?.classList.remove("bl"); tick(); }, 130);
      }, 3000 + Math.random() * 4000);
    };
    tick();
    return () => window.clearTimeout(t);
  }, []);

  const closePanel = useCallback(() => {
    setOpen(false);
    launchRef.current?.focus(); // the launcher stays visible while the panel is open
  }, []);

  // Esc closes the panel, or dismisses the greeting.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (open) closePanel();
      else if (note) dismissNote();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, note, closePanel, dismissNote]);

  // Live character: created on first open, paused while closed, disposed on unmount.
  useEffect(() => {
    if (!open) { pipRef.current?.setRunning(false); return; }
    closeRef.current?.focus();
    let cancelled = false;
    loadCharacter().then(({ createPip }) => {
      if (cancelled || !canvasRef.current) return;
      if (!pipRef.current) {
        try {
          pipRef.current = createPip(canvasRef.current, {
            color: COLOR,
            theme: dark ? "dark" : "light",
            onFirstFrame: () => setLive(true),
          });
        } catch {
          return; // no WebGL: the still stays
        }
      }
      pipRef.current.setRunning(true);
    }).catch(() => { /* chunk failed to load: the still stays */ });
    return () => { cancelled = true; };
  }, [open, dark]);

  useEffect(() => { pipRef.current?.setTheme(dark ? "dark" : "light"); }, [dark]);
  useEffect(() => () => { pipRef.current?.dispose(); pipRef.current = null; }, []);

  const pick = (s: PipState) => { setState(s); pipRef.current?.setState(s); };
  const toggle = () => {
    if (note) dismissNote();
    if (open) { closePanel(); return; }
    setMounted(true);
    setOpen(true);
  };

  const phase = playing ? "play" : seenAtLoad ? "rest" : "wait";
  const say = STATES.find((s) => s.id === state)!.say;

  return (
    <>
      <div className={`pip ${phase}`}>
        <div
          className="note"
          role="status"
          hidden={note === null}
          onAnimationEnd={(e) => { if (e.animationName === "pip-nout") setNote(null); }}
        >
          <b className="mono">{NAME.toLowerCase()} · assistant</b>
          <span className="nt">{note}</span>
          <button type="button" className="x" aria-label="Dismiss greeting" onClick={dismissNote}>×</button>
        </div>
        <button
          ref={launchRef}
          type="button"
          className="launch"
          aria-label="Open the chat about Ausaf's work"
          aria-expanded={open}
          aria-controls="pip-panel"
          onPointerEnter={loadCharacter}
          onFocus={loadCharacter}
          onTouchStart={loadCharacter}
          onClick={toggle}
        >
          <span className="lz">
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny fixed-size stills, no optimisation needed */}
            <img className="eo" src={OPEN_SRC} alt="" width={64} height={64} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="eb" src={BLINK_SRC} alt="" width={64} height={64} />
          </span>
        </button>
      </div>

      {mounted && (
        <section id="pip-panel" className="pip-panel" role="dialog" aria-labelledby="pip-title" hidden={!open}>
          <header className="pip-head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={OPEN_SRC} alt="" width={36} height={36} />
            <div>
              <h2 id="pip-title">{NAME} · assistant</h2>
              <p className="mono">Preview, not connected yet</p>
            </div>
            <button ref={closeRef} type="button" className="close" aria-label="Close the chat" onClick={closePanel}>×</button>
          </header>
          <div className="pip-body">
            <div className={`pip-stage${live ? " live" : ""}`}>
              <canvas ref={canvasRef} aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={OPEN_SRC} alt="" width={150} height={150} />
            </div>
            <p className="pip-say" role="status">
              <b>{NAME.toLowerCase()}</b>
              {say}
            </p>
            <fieldset className="pip-states">
              <legend className="mono">Preview a state</legend>
              {STATES.map((s) => (
                <button key={s.id} type="button" aria-pressed={state === s.id} onClick={() => pick(s.id)}>
                  {s.label}
                </button>
              ))}
            </fieldset>
          </div>
          <div className="pip-foot">
            <form onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="pip-q" className="sr-only">Ask about Ausaf&apos;s work</label>
              <input id="pip-q" type="text" placeholder="Ask about Ausaf's work" disabled />
              <button type="submit" disabled>Ask</button>
            </form>
            <p className="mono">The assistant is still being built. Until then, <a href="https://calendly.com/kausaf141/30min">book a call</a>.</p>
          </div>
        </section>
      )}
    </>
  );
}
