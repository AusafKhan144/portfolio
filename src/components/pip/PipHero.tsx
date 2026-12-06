"use client";

// Pip's home on the page: a card in the hero with a question box and suggested questions.
// Asking here opens the chat panel (Pip.tsx) with the question already sent.
import { useState } from "react";
import { MAX_QUESTION } from "./api";
import { HELLO, HERO_ID, NAME, openPip, PipStill, pipIntent } from "./shared";

// Questions only, no claims: the answers come from the assistant's notes.
const SUGGESTIONS = ["What has he built with AI?", "How does he run data pipelines?", "Is he open to freelance work?"];

export default function PipHero() {
  const [q, setQ] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const question = q.trim();
    if (!question) return;
    setQ("");
    openPip(question);
  };

  return (
    <aside id={HERO_ID} className="pip-hero" aria-label={`Ask ${NAME}, the assistant`}>
      <button
        type="button"
        className="pip-hero-char"
        aria-label={`Open the chat with ${NAME}`}
        onPointerEnter={pipIntent}
        onFocus={pipIntent}
        onTouchStart={pipIntent}
        onClick={() => openPip()}
      >
        <PipStill size={120} />
      </button>
      <div className="pip-hero-copy">
        <b className="mono">{NAME.toLowerCase()} · assistant</b>
        <p className="hi">{HELLO}</p>
        <form onSubmit={submit}>
          <label htmlFor="pip-hero-q" className="sr-only">Ask about Ausaf&apos;s work</label>
          <input
            id="pip-hero-q"
            type="text"
            placeholder="Ask about his work"
            autoComplete="off"
            maxLength={MAX_QUESTION}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={pipIntent}
          />
          <button type="submit" disabled={!q.trim()}>Ask</button>
        </form>
        <ul className="pip-chips" aria-label="Suggested questions">
          {SUGGESTIONS.map((s) => (
            <li key={s}>
              <button type="button" onPointerEnter={pipIntent} onClick={() => openPip(s)}>{s}</button>
            </li>
          ))}
        </ul>
        <p className="fine mono">Grounded in Ausaf&apos;s notes.</p>
      </div>
    </aside>
  );
}
