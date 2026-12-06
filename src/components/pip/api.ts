// Client for the assistant's POST /chat (portfolio-assistant). The browser calls the API
// directly, so the API's per-visitor rate limit sees the visitor's own IP.

export type AnswerType = "answer" | "unknown" | "decline" | "demo_limit";

export type Citation = {
  number: number;
  doc_id: string;
  chunk_id: string | null;
  title: string;
  url: string | null;
};

export type NextStep = {
  type: "proof_link" | "book_call" | "draft_message";
  url: string | null;
  label: string;
};

export type Answer = {
  type: AnswerType;
  text: string;
  citations: Citation[];
  next_step: NextStep | null;
  conversation_id: string | null;
  trace_id: string | null;
};

const API = (process.env.NEXT_PUBLIC_CHAT_API ?? "https://api-production-7ba51097.up.railway.app").replace(/\/$/, "");
export const BOOKING_URL = "https://calendly.com/kausaf141/30min";
export const MAX_QUESTION = 1000; // the API rejects longer messages

function offline(text: string): Answer {
  return {
    type: "demo_limit",
    text,
    citations: [],
    next_step: { type: "book_call", url: BOOKING_URL, label: "Book a call with Ausaf" },
    conversation_id: null,
    trace_id: null,
  };
}

export async function ask(message: string, conversationId: string | null, signal?: AbortSignal): Promise<Answer> {
  let res: Response;
  try {
    res = await fetch(`${API}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: message.slice(0, MAX_QUESTION), conversation_id: conversationId }),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    return offline("I can't reach my notes right now. You can still book a call with Ausaf.");
  }
  if (res.status === 429) {
    return { ...offline("You're asking quickly. Give me a minute, then try again."), next_step: null };
  }
  if (!res.ok) {
    return offline("Something went wrong on my side. You can still book a call with Ausaf.");
  }
  return (await res.json()) as Answer;
}
