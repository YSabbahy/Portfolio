import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PROJECTS } from "../data/projects";
import "./assistant-panel.css";

const BASE = import.meta.env.BASE_URL;
const EMAIL = "yh1410@fayoum.edu.eg";
const WHATSAPP = "201015155161";

// Every question and answer the visitor can see. Edit the text here.
const email = { name: "open_link", input: { target: "email" } };
const whatsapp = { name: "open_link", input: { target: "whatsapp" } };
const project = (project_id) => ({ name: "open_project", input: { project_id } });

const QA = [
  {
    en: ["Who is Youssef?", "Youssef Sabbahy is a front-end developer and Computer Science student at Fayoum University, open to freelance and full-time roles."],
    ar: ["مين يوسف؟", "يوسف صباحي مطوّر front-end وطالب علوم حاسب في جامعة الفيوم، ومتاح لشغل الفريلانس والوظايف الدائمة."],
    actions: [{ name: "open_link", input: { target: "resume_page" } }],
  },
  {
    en: ["What are his skills?", "HTML, CSS, JavaScript, React and Tailwind, with Vite, React Router and Git. Programming: C++, OOP, data structures and algorithms."],
    ar: ["ايه مهاراته؟", "HTML و CSS و JavaScript و React و Tailwind، ومعاهم Vite و React Router و Git. وفي البرمجة: C++ و OOP و Data Structures و Algorithms."],
    actions: [{ name: "navigate_to_section", input: { section: "skills" } }],
  },
  {
    en: ["Show me his projects", "Four personal projects: RaceCore (React store), Kemet Protocol (interactive Egyptian archive), Essence (fragrance store) and OrbitaX (Tailwind landing page)."],
    ar: ["وريني مشاريعه", "4 مشاريع شخصية: RaceCore (متجر بـ React)، و Kemet Protocol (أرشيف فرعوني تفاعلي)، و Essence (متجر عطور)، و OrbitaX (صفحة هبوط بـ Tailwind)."],
    actions: ["racecore", "kemet-protocol", "essence", "orbitax"].map(project),
  },
  {
    en: ["Can he build an online store?", "He can build the front-end: catalog, cart and checkout screens. His demos have no backend or real payments."],
    ar: ["ينفع يعمل متجر إلكتروني؟", "يقدر يعمل الواجهة: المنتجات والسلة وصفحات الدفع. المشاريع التجريبية عنده من غير backend أو دفع حقيقي."],
    actions: [project("racecore"), email],
  },
  {
    en: ["How much does he charge?", "Pricing and timelines depend on the project. Send him the details."],
    ar: ["بياخد كام؟", "السعر والمدة على حسب المشروع. ابعتله التفاصيل."],
    actions: [email, whatsapp],
  },
  {
    en: ["Can I see his resume?", "You can view or download it below."],
    ar: ["ممكن أشوف الـ CV؟", "تقدر تشوفه أو تنزله من تحت."],
    actions: [{ name: "open_link", input: { target: "resume_pdf" } }, { name: "open_link", input: { target: "resume_page" } }],
  },
  {
    en: ["How can I hire him?", "Reach him by email or WhatsApp."],
    ar: ["ازاي أتواصل معاه؟", "تقدر تكلمه على الإيميل أو الواتساب."],
    actions: [email, whatsapp, { name: "open_link", input: { target: "linkedin" } }],
  },
];

const GREETING = {
  role: "assistant",
  content: "Hi! Pick a question below to learn about Youssef. (أو اختار عربي.)",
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
  const [copied, setCopied] = useState(null);
  const [lang, setLang] = useState("en");
  const listRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const ask = (item) => {
    const [question, answer] = item[lang];
    setMessages((m) => [...m, { role: "user", content: question }, { role: "assistant", content: answer, actions: item.actions }]);
  };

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

  return (
    <section
      className={`ai-panel${open ? " is-open" : ""}`}
      role="dialog"
      aria-label="Questions about Youssef"
      aria-hidden={!open}
      inert={!open}
    >
      <header className="ai-head">
        <div className="ai-avatar" aria-hidden="true">
          <img src={`${BASE}images/avatar.webp`} alt="" width="56" height="56" />
        </div>
        <div className="ai-head-text">
          <strong>Ask about Youssef</strong>
          <span>
            Quick answers
          </span>
        </div>
        <button type="button" className="ai-close" onClick={onClose} aria-label="Close">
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
      </div>

      <div className="ai-starters" dir={lang === "ar" ? "rtl" : "ltr"} style={{ padding: "10px 16px 0", flexShrink: 0 }}>
        {QA.map((item) => (
          <button type="button" className="ai-chip" key={item.en[0]} onClick={() => ask(item)} dir="auto">
            {item[lang][0]}
          </button>
        ))}
        <button type="button" className="ai-chip" onClick={() => setLang(lang === "en" ? "ar" : "en")}>
          {lang === "en" ? "عربي" : "English"}
        </button>
      </div>
      <p className="ai-foot">Quick answers about Youssef. For anything else, contact him directly.</p>
    </section>
  );
}
