import { CATEGORIES, QA, type AssistantAction, type Lang, type QaItem } from "../data/assistantQa";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PROJECTS } from "../data/projects";
import { prefersReducedMotion } from "../hooks/mediaFlags";
import "./assistant-panel.css";

const BASE = import.meta.env.BASE_URL;
const EMAIL = "yh1410@fayoum.edu.eg";
const WHATSAPP = "201015155161";

// Every question and answer the visitor can see. Edit the text here.

type Message = { role: string; content: string; lang?: Lang; error?: boolean; actions?: AssistantAction[] };
// Writes an answer word by word, then reports that it has finished.
function TypedText({ text, index, onStep, onDone }: { text: string; index: number; onStep: () => void; onDone: (i: number) => void }) {
  const [parts] = useState(() => text.split(/(\s+)/));
  const [count, setCount] = useState(prefersReducedMotion ? parts.length : 0);

  useEffect(() => {
    if (count >= parts.length) {
      onDone(index);
      return undefined;
    }
    // A short "thinking" pause, then about 20 words a second.
    const timer = window.setTimeout(() => setCount((c) => c + 2), count === 0 ? 350 : 50);
    return () => clearTimeout(timer);
  }, [count, parts.length, index, onDone]);

  useEffect(onStep, [count, onStep]);

  return <>{count === 0 ? "…" : parts.slice(0, count).join("")}</>;
}

type ActionButton = { label: string; run: () => void };

const GREETING = {
  role: "assistant",
  content: "Hi! Pick a question below to learn about Youssef.",
};

const GREETING_AR = "أهلًا! اختار سؤال من تحت علشان تعرف أكتر عن يوسف.";

const SECTION_LABELS: Record<string, string | undefined> = {
  about: "About",
  projects: "Projects",
  skills: "Skills",
  journey: "Journey",
  process: "Process",
  contact: "Contact",
};

const mailto = (subject: string, body: string) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const wa = (text?: string) => `https://wa.me/${WHATSAPP}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export default function AssistantPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [copied, setCopied] = useState<string | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [cat, setCat] = useState("about");
  const listRef = useRef<HTMLDivElement>(null);

  const [typed, setTyped] = useState(0); // index of the last fully written message
  const follow = useCallback(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const ask = (item: QaItem) => {
    const [question, answer] = item[lang];
    setMessages((m) => [...m, { role: "user", content: question, lang }, { role: "assistant", content: answer, actions: item.actions, lang }]);
  };

  const afterNav = () => {
    if (window.matchMedia("(max-width: 640px)").matches) onClose();
  };

  // Turn the model's whitelisted tool calls into buttons. Nothing here uses a
  // URL from the model: every target is resolved from fixed data in this file.
  const buttonsFor = useCallback(
    (action: AssistantAction): ActionButton[] => {
      if (action.name === "open_project") {
        const i = action.input;
        const p = PROJECTS.find((x) => x.id === i.project_id);
        if (!p) return [];
        return [
          { label: lang === "ar" ? `تفاصيل ${p.name}` : `${p.name} case study`, run: () => (navigate(`/project/${p.id}`), afterNav()) },
          { label: lang === "ar" ? "الديمو ↗" : "Live demo ↗", run: () => window.open(p.liveUrl, "_blank", "noopener") },
        ];
      }
      if (action.name === "navigate_to_section") {
        const i = action.input;
        const label = SECTION_LABELS[i.section];
        if (!label) return [];
        return [{ label: lang === "ar" ? "روح للقسم" : `Go to ${label}`, run: () => (navigate(`/#${i.section}`), afterNav()) }];
      }
      if (action.name === "open_link") {
        const map: Record<string, ActionButton | undefined> = {
          resume_pdf: { label: lang === "ar" ? "تحميل الـ CV" : "Download resume", run: () => window.open(`${BASE}resume.pdf`, "_blank", "noopener") },
          resume_page: { label: lang === "ar" ? "الـ CV التفاعلي" : "Interactive resume", run: () => (navigate("/resume"), afterNav()) },
          github: { label: "GitHub ↗", run: () => window.open("https://github.com/YSabbahy", "_blank", "noopener") },
          codeforces: { label: "Codeforces ↗", run: () => window.open("https://codeforces.com/profile/YSabbahy", "_blank", "noopener") },
          linkedin: {
            label: "LinkedIn ↗",
            run: () => window.open("https://www.linkedin.com/in/youssef-sabbahy-cs", "_blank", "noopener"),
          },
          instagram: { label: lang === "ar" ? "إنستجرام ↗" : "Instagram ↗", run: () => window.open("https://www.instagram.com/_youssef_sabbahy_/", "_blank", "noopener") },
          facebook: { label: lang === "ar" ? "فيسبوك ↗" : "Facebook ↗", run: () => window.open("https://www.facebook.com/share/1KKToiyJa3/", "_blank", "noopener") },
          whatsapp: { label: lang === "ar" ? "واتساب ↗" : "WhatsApp ↗", run: () => window.open(wa(), "_blank", "noopener") },
          email: { label: lang === "ar" ? "ابعت إيميل" : "Email Youssef", run: () => (window.location.href = `mailto:${EMAIL}`) },
        };
        const button = map[action.input.target];
        return button ? [button] : [];
      }
      return [];
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [navigate, onClose, lang]
  );

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      /* clipboard unavailable — the visible text can still be selected */
    }
  };

  return (
    <section
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`ai-panel${open ? " is-open" : ""}`}
      role="dialog"
      aria-label={lang === "ar" ? "اسأل عن يوسف" : "Questions about Youssef"}
      aria-hidden={!open}
      inert={!open}
    >
      <header className="ai-head">
        <div className="ai-avatar" aria-hidden="true">
          <img src={`${BASE}images/avatar.webp`} alt="" width="56" height="56" />
        </div>
        <div className="ai-head-text">
          <strong>{lang === "ar" ? "اسأل عن يوسف" : "Ask about Youssef"}</strong>
          <span>
            {lang === "ar" ? "ردود سريعة" : "Quick answers"}
          </span>
        </div>
        <button
          type="button"
          className="ai-close"
          onClick={onClose}
          aria-label={lang === "ar" ? "إغلاق" : "Close"}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      <div className="ai-list" ref={listRef} role="log" aria-live="polite">
        {messages.map((m, idx) => (
          <div className={`ai-msg ai-${m.role}${m.error ? " is-error" : ""}`} key={idx}>
            <div className="ai-bubble" dir={(m.lang || lang) === "ar" ? "rtl" : "ltr"}>
              {idx === 0 ? (
                lang === "ar" ? GREETING_AR : m.content
              ) : m.role === "assistant" && idx > typed ? (
                <>
                  <span className="sr-only">{m.content}</span>
                  <span aria-hidden="true">
                    <TypedText text={m.content} onStep={follow} index={idx} onDone={setTyped} />
                  </span>
                </>
              ) : (
                m.content
              )}
            </div>
            {m.actions && m.actions.length > 0 && idx <= typed && (
              <div className="ai-actions">
                {m.actions.map((a, k) => {
                  if (a.name === "draft_contact_message") {
                    const { subject, body } = a.input;
                    const key = `${idx}-${k}`;
                    return (
                      <div className="ai-draft" key={k}>
                        <span className="ai-draft-label">
                          {lang === "ar" ? "مسودة رسالة ليوسف" : "Draft message to Youssef"}
                        </span>
                        <p className="ai-draft-subject" dir="auto">{subject}</p>
                        <p className="ai-draft-body" dir="auto">{body}</p>
                        <div className="ai-draft-btns">
                          <a className="ai-btn is-primary" href={mailto(subject, body)}>
                            {lang === "ar" ? "إرسال بالإيميل" : "Send by email"}
                          </a>
                          <a className="ai-btn" href={wa(`${subject}\n\n${body}`)} target="_blank" rel="noopener noreferrer">
                            {lang === "ar" ? "واتساب" : "WhatsApp"}
                          </a>
                          <button type="button" className="ai-btn" onClick={() => copy(key, `${subject}\n\n${body}`)}>
                            {copied === key
                              ? lang === "ar" ? "تم النسخ ✓" : "Copied ✓"
                              : lang === "ar" ? "نسخ" : "Copy"}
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
      </div>

      <div className="ai-menu">
        <div className="ai-tabs">
          {CATEGORIES.map((c) => (
            <button type="button" className={`ai-tab${cat === c.id ? " is-active" : ""}`} aria-pressed={cat === c.id} key={c.id} onClick={() => setCat(c.id)}>
              {c[lang]}
            </button>
          ))}
          <button type="button" className="ai-tab ai-lang" onClick={() => setLang(lang === "en" ? "ar" : "en")}>
            {lang === "en" ? "عربي" : "English"}
          </button>
        </div>
        <div className="ai-questions">
          {QA.filter((item) => item.cat === cat).map((item) => (
            <button type="button" className="ai-chip" key={item.en[0]} onClick={() => ask(item)}>
              {item[lang][0]}
            </button>
          ))}
        </div>
      </div>
      <p className="ai-foot">
        {lang === "ar" ? "ردود سريعة عن يوسف. لأي حاجة تانية كلمه مباشرة." : "Quick answers about Youssef. For anything else, contact him directly."}
      </p>
    </section>
  );
}
