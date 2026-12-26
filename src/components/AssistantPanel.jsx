import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PROJECTS } from "../data/projects";
import { ASSISTANT_URL } from "../config/assistant";
import "./assistant-panel.css";

const BASE = import.meta.env.BASE_URL;
const EMAIL = "yh1410@fayoum.edu.eg";
const WHATSAPP = "201015155161";
const MAX_INPUT = 500;

const STARTERS = [
  "What does Youssef build?",
  "Can he build an e-commerce website?",
  "Show me his best project",
  "How can I hire him?",
];

const GREETING = {
  role: "assistant",
  content:
    "Hi! I'm Youssef's AI assistant. I can walk you through his projects, skills and process, tell you honestly whether he's a fit for your project, and help you get in touch. (بتكلم عربي كمان.)",
};

const SECTION_LABELS = {
  about: "About",
  projects: "Projects",
  skills: "Skills",
  journey: "Journey",
  process: "Process",
  contact: "Contact",
};

const mailto = (subject, body) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const wa = (text) => `https://wa.me/${WHATSAPP}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export default function AssistantPanel({ open, onClose }) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    async (raw) => {
      const text = (raw ?? input).trim().slice(0, MAX_INPUT);
      if (!text || loading) return;
      const next = [...messages, { role: "user", content: text }];
      setMessages(next);
      setInput("");
      setLoading(true);

      const controller = new AbortController();
      abortRef.current = controller;
      const timeout = setTimeout(() => controller.abort(), 30000);
      try {
        const res = await fetch(ASSISTANT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          // The greeting is UI-only; only real turns go to the model.
          body: JSON.stringify({
            messages: next.slice(1).filter((m) => !m.error).map(({ role, content }) => ({ role, content })),
          }),
        });
        if (res.status === 429 || res.status === 503) {
          const { error } = await res.json().catch(() => ({}));
          throw Object.assign(new Error("limit"), {
            friendly:
              error === "rate_limited"
                ? "You've sent a lot of messages. Please try again a bit later, or reach Youssef directly."
                : "The assistant has reached its free limit for now. You can reach Youssef directly.",
          });
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setMessages((m) => [...m, { role: "assistant", content: data.reply, actions: data.actions || [] }]);
      } catch (err) {
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            error: true,
            content:
              err.friendly ||
              "I couldn't reach the assistant just now. You can contact Youssef directly in the meantime.",
            actions: [
              { name: "open_link", input: { target: "email" } },
              { name: "open_link", input: { target: "whatsapp" } },
            ],
          },
        ]);
      } finally {
        clearTimeout(timeout);
        setLoading(false);
      }
    },
    [input, loading, messages]
  );

  const afterNav = () => {
    if (window.matchMedia("(max-width: 640px)").matches) onClose();
  };

  // Turn the model's whitelisted tool calls into buttons. Nothing here uses a
  // URL from the model: every target is resolved from fixed data in this file.
  const buttonsFor = useCallback(
    (action) => {
      const { name, input: i } = action;
      if (name === "open_project") {
        const p = PROJECTS.find((x) => x.id === i.project_id);
        if (!p) return [];
        return [
          { label: `${p.name} case study`, run: () => (navigate(`/project/${p.id}`), afterNav()) },
          { label: "Live demo ↗", run: () => window.open(p.liveUrl, "_blank", "noopener") },
        ];
      }
      if (name === "navigate_to_section") {
        const label = SECTION_LABELS[i.section];
        if (!label) return [];
        return [{ label: `Go to ${label}`, run: () => (navigate(`/#${i.section}`), afterNav()) }];
      }
      if (name === "open_link") {
        const map = {
          resume_pdf: { label: "Download resume", run: () => window.open(`${BASE}resume.pdf`, "_blank", "noopener") },
          resume_page: { label: "Interactive resume", run: () => (navigate("/resume"), afterNav()) },
          github: { label: "GitHub ↗", run: () => window.open("https://github.com/YSabbahy", "_blank", "noopener") },
          linkedin: {
            label: "LinkedIn ↗",
            run: () => window.open("https://www.linkedin.com/in/youssef-sabbahy-cs", "_blank", "noopener"),
          },
          whatsapp: { label: "WhatsApp ↗", run: () => window.open(wa(), "_blank", "noopener") },
          email: { label: "Email Youssef", run: () => (window.location.href = `mailto:${EMAIL}`) },
        };
        return map[i.target] ? [map[i.target]] : [];
      }
      return [];
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [navigate, onClose]
  );

  const copy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      /* clipboard unavailable — the visible text can still be selected */
    }
  };

  const showStarters = useMemo(() => messages.length === 1, [messages.length]);

  return (
    <section
      className={`ai-panel${open ? " is-open" : ""}`}
      role="dialog"
      aria-label="Chat with Youssef's AI assistant"
      aria-hidden={!open}
      inert={!open}
    >
      <header className="ai-head">
        <div className="ai-avatar" aria-hidden="true">
          <img src={`${BASE}images/profile-cutout-640.webp`} alt="" width="40" height="43" />
        </div>
        <div className="ai-head-text">
          <strong>Meet Youssef AI</strong>
          <span>
            <i className="ai-online" aria-hidden="true" /> Online · Portfolio Assistant
          </span>
        </div>
        <button type="button" className="ai-close" onClick={onClose} aria-label="Close assistant">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      <div className="ai-list" ref={listRef} role="log" aria-live="polite">
        {messages.map((m, idx) => (
          <div className={`ai-msg ai-${m.role}${m.error ? " is-error" : ""}`} key={idx}>
            <div className="ai-bubble" dir="auto">
              {m.content}
            </div>
            {m.actions?.length > 0 && (
              <div className="ai-actions">
                {m.actions.map((a, k) => {
                  if (a.name === "draft_contact_message") {
                    const { subject, body } = a.input;
                    const key = `${idx}-${k}`;
                    return (
                      <div className="ai-draft" key={k}>
                        <span className="ai-draft-label">Draft message to Youssef</span>
                        <p className="ai-draft-subject" dir="auto">{subject}</p>
                        <p className="ai-draft-body" dir="auto">{body}</p>
                        <div className="ai-draft-btns">
                          <a className="ai-btn is-primary" href={mailto(subject, body)}>Send by email</a>
                          <a className="ai-btn" href={wa(`${subject}\n\n${body}`)} target="_blank" rel="noopener noreferrer">
                            WhatsApp
                          </a>
                          <button type="button" className="ai-btn" onClick={() => copy(key, `${subject}\n\n${body}`)}>
                            {copied === key ? "Copied ✓" : "Copy"}
                          </button>
                        </div>
                      </div>
                    );
                  }
                  return buttonsFor(a).map((b, n) => (
                    <button type="button" className="ai-btn" key={`${k}-${n}`} onClick={b.run}>
                      {b.label}
                    </button>
                  ));
                })}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="ai-msg ai-assistant" aria-label="Assistant is typing">
            <div className="ai-bubble ai-typing">
              <i /><i /><i />
            </div>
          </div>
        )}
        {showStarters && (
          <div className="ai-starters">
            {STARTERS.map((s) => (
              <button type="button" className="ai-chip" key={s} onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <form
        className="ai-form"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <textarea
          ref={inputRef}
          value={input}
          rows={1}
          maxLength={MAX_INPUT}
          placeholder="Ask about projects, skills, hiring…"
          aria-label="Your message"
          dir="auto"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button type="submit" className="ai-send" disabled={loading || !input.trim()} aria-label="Send message">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 12l16-8-6 17-3-7-7-2z" fill="currentColor" />
          </svg>
        </button>
      </form>
      <p className="ai-foot">AI can make mistakes. Don't share sensitive info. For anything important, contact Youssef directly.</p>
    </section>
  );
}
