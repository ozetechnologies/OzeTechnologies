import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import MessageCircle from "lucide-react/dist/esm/icons/message-circle";
import Minus from "lucide-react/dist/esm/icons/minus";
import Send from "lucide-react/dist/esm/icons/send";
import X from "lucide-react/dist/esm/icons/x";
import { COMPANY } from "./data";
import { ChatMarkdown } from "./chat-markdown";

type ChatTurn = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: { title: string; url: string }[];
};

const SUGGESTIONS = [
  "Who are you?",
  "What services do you offer?",
  "What kind of projects do you build?",
  "How can I contact your team?",
];

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.27-1.38a9.87 9.87 0 0 0 4.77 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.91-7.01Zm-7.01 15.24h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.13.82.84-3.05-.2-.31a8.18 8.18 0 0 1-1.26-4.37c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.8-.79.97-.14.17-.3.19-.55.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.3.37-.44.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74 1.49.64 1.89.7 2.57.59.41-.06 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.10-.23-.17-.48-.29Z" />
    </svg>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1.5 py-1.5" aria-label="Assistant is typing">
      <span className="chat-typing-dot" />
      <span className="chat-typing-dot [animation-delay:140ms]" />
      <span className="chat-typing-dot [animation-delay:280ms]" />
    </span>
  );
}

function TypedReply({
  text,
  live,
  streamDone,
  reduceMotion,
  onProgress,
  onComplete,
}: {
  text: string;
  live: boolean;
  streamDone: boolean;
  reduceMotion: boolean | null;
  onProgress: () => void;
  onComplete: () => void;
}) {
  const [shown, setShown] = useState(live && !reduceMotion ? "" : text);
  const shownRef = useRef(shown);
  const completedRef = useRef(false);
  shownRef.current = shown;

  useEffect(() => {
    if (!live || reduceMotion) {
      setShown(text);
      shownRef.current = text;
      return;
    }
    if (shownRef.current.length > text.length) {
      setShown(text);
      shownRef.current = text;
    }
    let timer = 0;
    const tick = () => {
      const current = shownRef.current;
      if (current.length >= text.length) return;
      const remaining = text.length - current.length;
      const step = remaining > 140 ? 3 : remaining > 48 ? 2 : 1;
      const next = text.slice(0, current.length + step);
      shownRef.current = next;
      setShown(next);
      onProgress();
      timer = window.setTimeout(tick, next.endsWith(" ") || next.endsWith(".") ? 28 : 16);
    };
    timer = window.setTimeout(tick, 20);
    return () => window.clearTimeout(timer);
  }, [text, live, reduceMotion, onProgress]);

  useEffect(() => {
    if (!live || completedRef.current) return;
    if (streamDone && shown.length >= text.length && text.length > 0) {
      completedRef.current = true;
      onComplete();
    }
  }, [live, streamDone, shown, text, onComplete]);

  if (!live || reduceMotion) return <ChatMarkdown text={text} />;
  if (!text) return null;
  const typing = shown.length < text.length || !streamDone;
  return <ChatMarkdown text={shown || " "} caret={typing} />;
}

async function readEvents(
  response: Response,
  onEvent: (event: {
    type: string;
    text?: string;
    message?: string;
    sources?: ChatTurn["sources"];
  }) => void,
) {
  if (!response.body) throw new Error("No response stream");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";
    for (const chunk of chunks) {
      const line = chunk
        .split("\n")
        .map((item) => item.trim())
        .find((item) => item.startsWith("data:"));
      if (!line) continue;
      onEvent(
        JSON.parse(line.slice(5).trim()) as { type: string; text?: string; message?: string },
      );
    }
  }
}

export function ChatAssistant() {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [liveId, setLiveId] = useState<string | null>(null);
  const [typedTick, setTypedTick] = useState(0);
  const [error, setError] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const visible = open && !minimized;
  const waiting = busy || revealing;

  useEffect(() => {
    scroller.current?.scrollTo({
      top: scroller.current.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [turns, busy, typedTick, reduceMotion, visible]);

  const history = useMemo(
    () => turns.map((turn) => ({ role: turn.role, content: turn.content })),
    [turns],
  );

  const onProgress = useRef(() => setTypedTick((value) => value + 1)).current;
  const onComplete = useRef(() => {
    setRevealing(false);
    setLiveId(null);
  }).current;

  async function ask(question: string) {
    const message = question.trim();
    if (!message || waiting) return;
    setBusy(true);
    setRevealing(true);
    setError("");
    setInput("");
    const userTurn: ChatTurn = { id: crypto.randomUUID(), role: "user", content: message };
    const assistantId = crypto.randomUUID();
    setLiveId(assistantId);
    setTurns((current) => [
      ...current,
      userTurn,
      { id: assistantId, role: "assistant", content: "" },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || "The assistant is temporarily unavailable.");
      }
      await readEvents(response, (event) => {
        if (event.type === "meta" && event.sources) {
          const sources = event.sources;
          setTurns((current) =>
            current.map((turn) => (turn.id === assistantId ? { ...turn, sources } : turn)),
          );
        }
        if (event.type === "token" && event.text) {
          setTurns((current) =>
            current.map((turn) =>
              turn.id === assistantId ? { ...turn, content: `${turn.content}${event.text}` } : turn,
            ),
          );
        }
        if (event.type === "error") {
          setError(event.message || "The assistant is temporarily unavailable.");
        }
      });
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "The assistant is temporarily unavailable.",
      );
      setTurns((current) => current.filter((turn) => turn.id !== assistantId || turn.content));
      setRevealing(false);
      setLiveId(null);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void ask(input);
  }

  return (
    <div className="pointer-events-none fixed right-4 bottom-24 z-[80] flex flex-col items-end gap-3 md:right-6 md:bottom-24">
      <AnimatePresence>
        {visible ? (
          <motion.section
            data-lenis-prevent
            initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex h-[min(32rem,calc(100svh-15.5rem))] w-[min(24.5rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-border bg-background shadow-stage md:h-[min(34rem,calc(100svh-15.5rem))]"
            aria-label="OZE assistant"
          >
            <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div className="min-w-0">
                <p className="font-display-x text-lg">OZE Assistant</p>
                <p className="eyebrow mt-1 flex items-center gap-2 whitespace-nowrap">
                  <span className="size-1.5 shrink-0 rounded-full bg-primary-glow" />
                  Here to help
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                  onClick={() => setMinimized(true)}
                  aria-label="Minimize chat"
                >
                  <Minus className="size-4" />
                </button>
                <button
                  type="button"
                  className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                  onClick={() => {
                    setOpen(false);
                    setMinimized(false);
                  }}
                  aria-label="Close chat"
                >
                  <X className="size-4" />
                </button>
              </div>
            </header>

            <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {turns.length === 0 ? (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Hi, I&apos;m with OZE Technologies. Tell me what you need — a restaurant system,
                    a custom app, or a demo — and I&apos;ll help from there.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        className="rounded-full border border-border bg-surface/70 px-3 py-2 text-left text-xs text-foreground hover:border-primary/50"
                        onClick={() => void ask(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {turns.map((turn) => {
                const live = turn.role === "assistant" && turn.id === liveId;
                return (
                  <motion.div
                    key={turn.id}
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={turn.role === "user" ? "flex justify-end" : "flex justify-start"}
                  >
                    <div
                      className={
                        turn.role === "user"
                          ? "max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3 py-2 text-sm text-primary-foreground"
                          : "max-w-[90%] rounded-2xl rounded-bl-md bg-secondary px-3 py-2 text-foreground"
                      }
                    >
                      {turn.role === "assistant" ? (
                        turn.content ? (
                          <TypedReply
                            text={turn.content}
                            live={live}
                            streamDone={!busy}
                            reduceMotion={reduceMotion}
                            onProgress={onProgress}
                            onComplete={onComplete}
                          />
                        ) : (
                          <TypingDots />
                        )
                      ) : (
                        turn.content
                      )}
                    </div>
                  </motion.div>
                );
              })}
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
            </div>

            <form onSubmit={onSubmit} className="border-t border-border p-3">
              <div className="flex items-end gap-2">
                <label className="sr-only" htmlFor="oze-chat-input">
                  Ask the OZE assistant
                </label>
                <textarea
                  id="oze-chat-input"
                  rows={1}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event: KeyboardEvent<HTMLTextAreaElement>) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void ask(input);
                    }
                  }}
                  placeholder="Ask about services, products, or contact"
                  className="max-h-24 min-h-11 flex-1 resize-none rounded-2xl border border-input bg-background/70 px-3 py-2.5 text-sm text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                />
                <button
                  type="submit"
                  disabled={waiting || !input.trim()}
                  className="grid size-11 place-items-center rounded-full bg-foreground text-background disabled:opacity-40"
                  aria-label="Send message"
                >
                  <Send className="size-4" />
                </button>
              </div>
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <div className="pointer-events-auto flex items-center gap-3">
        <span className="fab-bounce">
          <motion.a
            href={COMPANY.whatsappHref}
            target="_blank"
            rel="noreferrer"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            {...(reduceMotion ? {} : { whileHover: { scale: 1.05 }, whileTap: { scale: 0.97 } })}
            className="grid size-14 place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-glow"
            aria-label="Chat on WhatsApp"
          >
            <WhatsAppIcon className="size-7" />
          </motion.a>
        </span>
        <span className="fab-bounce fab-bounce-late">
          <motion.button
            type="button"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            {...(reduceMotion ? {} : { whileHover: { scale: 1.05 }, whileTap: { scale: 0.97 } })}
            className="relative grid size-14 place-items-center rounded-full bg-foreground text-background shadow-glow"
            aria-label={open ? "Open OZE assistant" : "Chat with OZE assistant"}
            onClick={() => {
              setOpen(true);
              setMinimized(false);
            }}
          >
            <MessageCircle className="size-6" />
            <span className="absolute top-1 right-1 size-2.5 rounded-full bg-primary-glow ring-2 ring-background" />
          </motion.button>
        </span>
      </div>
    </div>
  );
}
