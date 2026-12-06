"use client";

// Pip: the launcher (CSS-only, loads with the page) and a chat panel that loads the live
// 3D character on intent. Questions go to the assistant's POST /chat (./api.ts).
// Spec: docs/pip/pip-mascot-spec.md
import { Fragment, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ask, BOOKING_URL, MAX_QUESTION, type Answer, type Citation } from "./api";
import type { PipHandle, PipState } from "./character";

const NAME = "Pip";
const HELLO = `Hi, I'm ${NAME}. Ask me what Ausaf has built.`;
const COLOR = 0xf3f0ea;
const SEEN_KEY = "pip-greeted";
const OPEN_SRC = "/pip/pip-white-open.webp";
const BLINK_SRC = "/pip/pip-white-blink.webp";

// Shown on preview builds and locally; on production only with ?pip=1.
const PREVIEW_BUILD = process.env.NEXT_PUBLIC_PIP_PREVIEW === "1";

const CONV_KEY = "pip-conversation";

type Msg = { id: number; from: "you" | "pip"; text: string; answer?: Answer };

// How the character reacts to each kind of answer.
const MOOD: Record<Answer["type"], PipState> = { answer: "talk", unknown: "none", decline: "idle", demo_limit: "none" };

// Minimal, safe rendering of the model's markdown: **bold**, `code`, [n] citations, "- " lists.
function inline(text: string, cites: Map<number, Citation>): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[\d{1,3}\])/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return <code key={i}>{part.slice(1, -1)}</code>;
    const m = /^\[(\d{1,3})\]$/.exec(part);
    if (m) {
      const c = cites.get(Number(m[1]));
      if (!c) return null;
      return <sup key={i} className="cite" title={c.title}>{c.url ? <a href={c.url} target="_blank" rel="noreferrer">{c.number}</a> : c.number}</sup>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function Rich({ text, citations }: { text: string; citations: Citation[] }) {
  const cites = new Map(citations.map((c) => [c.number, c]));
  return (
    <>
      {text.split(/\n{2,}/).map((block, i) => {
        const lines = block.split("\n").filter((l) => l.trim());
        if (lines.length && lines.every((l) => /^\s*[-*] /.test(l))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*[-*] /, ""), cites)}</li>)}</ul>;
        }
        return <p key={i}>{inline(block, cites)}</p>;
      })}
    </>
  );
}

function readConversation() {
  try { return sessionStorage.getItem(CONV_KEY); } catch { return null; }
}
function saveConversation(id: string | null) {
  try { if (id) sessionStorage.setItem(CONV_KEY, id); } catch { /* storage blocked: each question starts fresh */ }
}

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
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, from: "pip", text: HELLO }]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);

  const launchRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pipRef = useRef<PipHandle | null>(null);
  const greetedRef = useRef(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const moodTimer = useRef(0);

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
    inputRef.current?.focus(); // ready to type; Esc and the × button still close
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

  const mood = useCallback((s: PipState) => {
    window.clearTimeout(moodTimer.current);
    pipRef.current?.setState(s);
    if (s === "talk") moodTimer.current = window.setTimeout(() => pipRef.current?.setState("idle"), 2600);
  }, []);
  useEffect(() => () => { window.clearTimeout(moodTimer.current); abortRef.current?.abort(); }, []);

  // Keep the newest message in view.
  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, pending]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = draft.trim();
    if (!question || pending) return;
    setDraft("");
    setPending(true);
    setMsgs((m) => [...m, { id: m.length, from: "you", text: question }]);
    mood("think");
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const answer = await ask(question, readConversation(), ctrl.signal);
      saveConversation(answer.conversation_id);
      setMsgs((m) => [...m, { id: m.length, from: "pip", text: answer.text, answer }]);
      mood(MOOD[answer.type]);
    } catch {
      return; // aborted: the panel is gone
    } finally {
      setPending(false);
      inputRef.current?.focus();
    }
  };
  const toggle = () => {
    if (note) dismissNote();
    if (open) { closePanel(); return; }
    setMounted(true);
    setOpen(true);
  };

  const phase = playing ? "play" : seenAtLoad ? "rest" : "wait";
  const asked = msgs.length > 1;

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
              <p className="mono">Grounded in Ausaf&apos;s notes</p>
            </div>
            <button ref={closeRef} type="button" className="close" aria-label="Close the chat" onClick={closePanel}>×</button>
          </header>
          <div className="pip-body">
            <div className={`pip-stage${live ? " live" : ""}${asked ? " compact" : ""}`}>
              <canvas ref={canvasRef} aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={OPEN_SRC} alt="" width={150} height={150} />
            </div>
            <div className="pip-thread" ref={threadRef} role="log" aria-live="polite" aria-busy={pending}>
              {msgs.map((m) => (
                <div key={m.id} className={`pip-msg from-${m.from}`}>
                  <b className="mono">{m.from === "you" ? "you" : NAME.toLowerCase()}</b>
                  {m.from === "you" ? <p>{m.text}</p> : <Rich text={m.text} citations={m.answer?.citations ?? []} />}
                  {m.answer && m.answer.citations.length > 0 && (
                    <ol className="pip-sources mono" aria-label="Sources">
                      {m.answer.citations.map((c) => (
                        <li key={c.number} value={c.number}>
                          {c.url ? <a href={c.url} target="_blank" rel="noreferrer">{c.title}</a> : c.title}
                        </li>
                      ))}
                    </ol>
                  )}
                  {m.answer?.next_step?.url && (
                    <a className="pip-next" href={m.answer.next_step.url} target="_blank" rel="noreferrer">
                      {m.answer.next_step.label}
                    </a>
                  )}
                </div>
              ))}
              {pending && (
                <div className="pip-msg from-pip thinking">
                  <b className="mono">{NAME.toLowerCase()}</b>
                  <p>Checking my notes…</p>
                </div>
              )}
            </div>
          </div>
          <div className="pip-foot">
            <form onSubmit={send}>
              <label htmlFor="pip-q" className="sr-only">Ask about Ausaf&apos;s work</label>
              <input
                ref={inputRef}
                id="pip-q"
                type="text"
                placeholder="Ask about Ausaf's work"
                autoComplete="off"
                maxLength={MAX_QUESTION}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={pending}
              />
              <button type="submit" disabled={pending || !draft.trim()}>Ask</button>
            </form>
            <p className="mono">Answers come from Ausaf&apos;s notes and can miss things. For anything important, <a href={BOOKING_URL}>book a call</a>.</p>
          </div>
        </section>
      )}
    </>
  );
}
