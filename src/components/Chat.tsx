import { useEffect, useId, useRef, useState, type JSX, type KeyboardEvent } from "react";
import api from "../api/api";
import FileUpload from "./FileUpload";

export type Message = { role: "user" | "ai"; text: string; thoughts?: string };

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard failures
    }
  };

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-lang">{language || "code"}</span>
        <button
          className={`copy-btn${copied ? " copied" : ""}`}
          type="button"
          onClick={copy}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function ThoughtsBlock({ thoughts, defaultOpen = false }: { thoughts: string; defaultOpen?: boolean }) {
  const panelId = useId();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={`thoughts-block${open ? " open" : ""}`}>
      <button
        type="button"
        className="thoughts-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="thoughts-chevron" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        Thoughts
      </button>
      {open && (
        <div id={panelId} className="thoughts-body">
          <pre>{thoughts}</pre>
        </div>
      )}
    </div>
  );
}

export default function Chat({
  tabID,
  history,
  setHistory,
  historyLoading,
}: {
  tabID: string;
  history: Message[];
  setHistory: React.Dispatch<React.SetStateAction<Message[]>>;
  historyLoading: boolean;
}) {
  const [msg, setMsg] = useState("");
  const [reasoning, setReasoning] = useState(false);
  const [pending, setPending] = useState(false);
  const [pendingPhase, setPendingPhase] = useState<"reasoning" | "answering">("answering");
  const chatRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = chatRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [history, pending, historyLoading]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [msg]);

  function applyBold(text: string) {
    const boldRegex = /\*\*(.*?)\*\*/g;
    return text.replace(boldRegex, "<strong>$1</strong>");
  }

  function renderMessage(text: string) {
    const codeBlockRegex = /```([^\n`]*)\n?([\s\S]*?)```/g;
    const parts: JSX.Element[] = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      const before = text.slice(lastIndex, match.index);
      if (before) {
        const bolded = applyBold(before);
        parts.push(
          <span
            key={`before-${match.index}`}
            style={{ whiteSpace: "pre-wrap" }}
            dangerouslySetInnerHTML={{ __html: bolded }}
          />
        );
      }

      const language = (match[1] || "").trim();
      const codeContent = (match[2] || "").replace(/^\n/, "").replace(/\n$/, "");

      parts.push(
        <CodeBlock
          key={match.index}
          language={language}
          code={codeContent}
        />
      );

      lastIndex = codeBlockRegex.lastIndex;
    }

    const after = text.slice(lastIndex);
    if (after) {
      const bolded = applyBold(after);
      parts.push(
        <span
          key="after"
          style={{ whiteSpace: "pre-wrap" }}
          dangerouslySetInnerHTML={{ __html: bolded }}
        />
      );
    }

    return parts;
  }

  const send = async () => {
    if (!msg.trim() || pending || historyLoading) return;

    const userMessage = msg;
    const useReasoning = reasoning;

    setHistory((h) => [...h, { role: "user", text: userMessage }]);
    setMsg("");
    setPending(true);
    setPendingPhase(useReasoning ? "reasoning" : "answering");

    try {
      const res = await api.post("/chat", {
        tab_id: tabID,
        message: userMessage,
        reasoning: useReasoning,
      });

      const thoughts =
        typeof res.data?.thoughts === "string" && res.data.thoughts.trim()
          ? res.data.thoughts
          : undefined;

      setHistory((h) => [
        ...h,
        {
          role: "ai",
          text: res.data.response,
          ...(thoughts ? { thoughts } : {}),
        },
      ]);
    } catch {
      setHistory((h) => [
        ...h,
        { role: "ai", text: "Could not connect to the AI or embedding model." },
      ]);
    } finally {
      setPending(false);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <>
      <div className="chat-window" ref={chatRef}>
        {historyLoading ? (
          <div className="chat-thread-empty">
            <p className="chat-thread-empty-label">Loading conversation…</p>
          </div>
        ) : history.length === 0 && !pending ? (
          <div className="chat-thread-empty">
            <h3>Ask anything about this context</h3>
            <p>Your prior messages for this tab will show up here.</p>
          </div>
        ) : (
          history.map((m, i) => (
            <div
              key={i}
              className={`message-row ${m.role === "user" ? "user-row" : "ai-row"}`}
            >
              <span className="message-role">
                {m.role === "user" ? "You" : "AI"}
              </span>
              {m.role === "ai" && m.thoughts ? (
                <ThoughtsBlock
                  thoughts={m.thoughts}
                  defaultOpen={i === history.length - 1}
                />
              ) : null}
              <div
                className={`message ${m.role === "user" ? "user-msg" : "ai-msg"}`}
              >
                {renderMessage(m.text)}
              </div>
            </div>
          ))
        )}
        {pending && (
          <div className="message-row ai-row">
            <span className="message-role">AI</span>
            <div
              className="message ai-msg pending"
              aria-label={pendingPhase === "reasoning" ? "Reasoning" : "Thinking"}
            >
              <span className="thinking-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="pending-label">
                {pendingPhase === "reasoning" ? "Reasoning…" : "Thinking…"}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="composer-dock">
        <div className="composer">
          <div className="chat-input-container">
            <textarea
              ref={inputRef}
              className="chat-input"
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Message this context…"
              rows={1}
              disabled={pending || historyLoading}
            />

            <button
              className="chat-send"
              type="button"
              onClick={send}
              disabled={pending || historyLoading || !msg.trim()}
              aria-label="Send message"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M3.4 20.6l17.2-7.5c.8-.3.8-1.4 0-1.7L3.4 3.9c-.7-.3-1.4.3-1.2 1l1.7 6.3c.1.4.4.7.8.8l8.1 1.1-8.1 1.1c-.4.1-.7.4-.8.8L2.2 19.6c-.2.7.5 1.3 1.2 1z" />
              </svg>
            </button>
          </div>

          <div className="composer-toolbar">
            <label className={`reasoning-toggle${reasoning ? " active" : ""}`}>
              <input
                type="checkbox"
                checked={reasoning}
                onChange={() => setReasoning(!reasoning)}
              />
              <span className="reasoning-switch" aria-hidden="true">
                <span className="reasoning-knob" />
              </span>
              <span className="reasoning-copy">
                <span className="reasoning-title">Reasoning</span>
                <span className="reasoning-hint">Show thoughts before the answer</span>
              </span>
            </label>

            <FileUpload tabID={tabID} setHistory={setHistory} />
          </div>
        </div>
      </div>
    </>
  );
}
