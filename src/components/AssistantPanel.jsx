import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PROJECTS } from "../data/projects";
import "./assistant-panel.css";

const BASE = import.meta.env.BASE_URL;
const EMAIL = "yh1410@fayoum.edu.eg";
const WHATSAPP = "201015155161";

// Every question and answer the visitor can see. Edit the text here.
const link = (target) => ({ name: "open_link", input: { target } });
const email = link("email");
const whatsapp = link("whatsapp");
const resumePdf = link("resume_pdf");
const resumePage = link("resume_page");
const project = (project_id) => ({ name: "open_project", input: { project_id } });
const toSection = (section) => ({ name: "navigate_to_section", input: { section } });

const CATEGORIES = [
  { id: "about", en: "About", ar: "عنه" },
  { id: "skills", en: "Skills", ar: "المهارات" },
  { id: "projects", en: "Projects", ar: "المشاريع" },
  { id: "hire", en: "Hiring", ar: "الشغل معاه" },
  { id: "contact", en: "Contact", ar: "التواصل" },
];

const QA = [
  {
    cat: "about",
    en: ["Who is Youssef?", "Youssef Sabbahy is a front-end developer and Computer Science student at Fayoum University, open to freelance and full-time roles."],
    ar: ["مين يوسف؟", "يوسف صباحي مطوّر front-end وطالب علوم حاسب في جامعة الفيوم، ومتاح لشغل الفريلانس والوظايف الدائمة."],
    actions: [resumePage],
  },
  {
    cat: "about",
    en: ["What does he study?", "A B.Sc. in Computer Science at Fayoum University."],
    ar: ["بيدرس ايه؟", "بكالوريوس علوم حاسب في جامعة الفيوم."],
    actions: [resumePage],
  },
  {
    cat: "about",
    en: ["Where is he based?", "Fayoum, Egypt."],
    ar: ["ساكن فين؟", "في الفيوم، مصر."],
    actions: [email],
  },
  {
    cat: "about",
    en: ["Is he available for work?", "Yes. The site says he is open to freelance work and full-time roles."],
    ar: ["متاح للشغل؟", "أيوه، متاح لشغل الفريلانس والوظايف الدائمة."],
    actions: [email, whatsapp],
  },
  {
    cat: "about",
    en: ["What makes his work different?", "He cares about details: smooth transitions, how buttons respond, and every link going somewhere."],
    ar: ["ايه اللي يميز شغله؟", "بيهتم بالتفاصيل: نعومة الحركة، واستجابة الأزرار، وإن كل لينك يودّي لمكان."],
    actions: [toSection("about")],
  },
  {
    cat: "skills",
    en: ["What are his skills?", "HTML, CSS, JavaScript, React and Tailwind, with Vite, React Router and Git."],
    ar: ["ايه مهاراته؟", "HTML و CSS و JavaScript و React و Tailwind، ومعاهم Vite و React Router و Git."],
    actions: [toSection("skills")],
  },
  {
    cat: "skills",
    en: ["Does he know React?", "Yes. RaceCore and this portfolio are built with React."],
    ar: ["يعرف React؟", "أيوه، RaceCore والبورتفوليو ده معمولين بـ React."],
    actions: [project("racecore")],
  },
  {
    cat: "skills",
    en: ["Does he do back-end?", "His portfolio shows front-end work only. No back-end or database skills are listed."],
    ar: ["بيشتغل back-end؟", "شغله المعروض front-end بس، ومفيش مهارات back-end أو قواعد بيانات مذكورة."],
    actions: [toSection("skills")],
  },
  {
    cat: "skills",
    en: ["Programming basics?", "C++, OOP, data structures, algorithms and problem solving."],
    ar: ["أساسياته في البرمجة؟", "C++ و OOP و Data Structures و Algorithms وحل المشاكل."],
    actions: [toSection("skills")],
  },
  {
    cat: "skills",
    en: ["Competitive programming?", "On Codeforces he is a Pupil, max rating 1356, with 100+ problems solved."],
    ar: ["بيلعب problem solving؟", "على Codeforces مستواه Pupil، وأعلى rating وصله 1356، وحل أكتر من 100 مسألة."],
    actions: [link("github")],
  },
  {
    cat: "projects",
    en: ["Show me his projects", "Four personal projects: RaceCore, Kemet Protocol, Essence and OrbitaX."],
    ar: ["وريني مشاريعه", "4 مشاريع شخصية: RaceCore و Kemet Protocol و Essence و OrbitaX."],
    actions: ["racecore", "kemet-protocol", "essence", "orbitax"].map(project),
  },
  {
    cat: "projects",
    en: ["His best project?", "The featured one is RaceCore, a React storefront for superbikes and racing gear."],
    ar: ["أحسن مشروع؟", "المشروع المميز RaceCore، متجر بـ React للسوبر بايكس ومعدات السباق."],
    actions: [project("racecore")],
  },
  {
    cat: "projects",
    en: ["What is Kemet Protocol?", "An interactive sci-fi archive about ancient Egyptian history, built with CSS and vanilla JavaScript."],
    ar: ["ايه هو Kemet Protocol؟", "أرشيف تفاعلي بستايل sci-fi عن تاريخ مصر القديمة، معمول بـ CSS و JavaScript من غير framework."],
    actions: [project("kemet-protocol")],
  },
  {
    cat: "projects",
    en: ["What is Essence?", "A luxury fragrance store built with HTML, CSS and JavaScript. Front-end only."],
    ar: ["ايه هو Essence؟", "متجر عطور فاخرة معمول بـ HTML و CSS و JavaScript، front-end بس."],
    actions: [project("essence")],
  },
  {
    cat: "projects",
    en: ["What is OrbitaX?", "A space-tourism landing page styled with Tailwind CSS."],
    ar: ["ايه هو OrbitaX؟", "صفحة هبوط لسياحة الفضاء معمولة بـ Tailwind CSS."],
    actions: [project("orbitax")],
  },
  {
    cat: "projects",
    en: ["Are these client projects?", "No. They are personal demo builds with no real users or payments."],
    ar: ["المشاريع دي لعملاء؟", "لأ، دي مشاريع شخصية تجريبية، من غير مستخدمين أو دفع حقيقي."],
    actions: [link("github")],
  },
  {
    cat: "hire",
    en: ["Can he build an online store?", "He can build the front-end: catalog, cart and checkout screens. His demos have no back-end or real payments."],
    ar: ["ينفع يعمل متجر إلكتروني؟", "يقدر يعمل الواجهة: المنتجات والسلة وصفحات الدفع. مشاريعه التجريبية من غير back-end أو دفع حقيقي."],
    actions: [project("racecore"), email],
  },
  {
    cat: "hire",
    en: ["Can he build a landing page?", "Yes. OrbitaX is a landing page example."],
    ar: ["يعمل landing page؟", "أيوه، OrbitaX مثال على صفحة هبوط."],
    actions: [project("orbitax"), email],
  },
  {
    cat: "hire",
    en: ["How much does he charge?", "Pricing depends on the project. Send him the details."],
    ar: ["بياخد كام؟", "السعر على حسب المشروع. ابعتله التفاصيل."],
    actions: [email, whatsapp],
  },
  {
    cat: "hire",
    en: ["How long does a project take?", "It depends on the scope. Agree on the timeline with him directly."],
    ar: ["المشروع بياخد قد ايه؟", "على حسب حجم المطلوب. اتفق معاه على المدة مباشرة."],
    actions: [email, whatsapp],
  },
  {
    cat: "hire",
    en: ["How does he work?", "Understand, plan, design, build, refine, then test."],
    ar: ["بيشتغل بأنهي خطوات؟", "فهم المطلوب، ثم التخطيط والتصميم والتنفيذ والتحسين والاختبار."],
    actions: [toSection("process")],
  },
  {
    cat: "hire",
    en: ["How many years of experience?", "No years of experience or past jobs are listed. He is a student with personal projects."],
    ar: ["عنده كام سنة خبرة؟", "مفيش سنين خبرة أو وظايف سابقة مذكورة. هو طالب ومشاريعه شخصية."],
    actions: [resumePage],
  },
  {
    cat: "contact",
    en: ["How can I contact him?", "Email or WhatsApp are the fastest."],
    ar: ["ازاي أتواصل معاه؟", "الإيميل أو الواتساب أسرع طريقة."],
    actions: [email, whatsapp],
  },
  {
    cat: "contact",
    en: ["Can I see his resume?", "You can view or download it below."],
    ar: ["ممكن أشوف الـ CV؟", "تقدر تشوفه أو تنزله من تحت."],
    actions: [resumePdf, resumePage],
  },
  {
    cat: "contact",
    en: ["GitHub and LinkedIn?", "Here are both."],
    ar: ["الـ GitHub و LinkedIn؟", "دول الاتنين."],
    actions: [link("github"), link("linkedin")],
  },
  {
    cat: "about",
    en: ["What is he learning now?", "He studies Computer Science and is going further into React, interaction design and polish."],
    ar: ["بيتعلم ايه دلوقتي؟", "بيدرس علوم حاسب وبيتعمق في React وتصميم التفاعل وتظبيط التفاصيل."],
    actions: [toSection("journey")],
  },
  {
    cat: "about",
    en: ["How did he start?", "With HTML, CSS and JavaScript, then React and Tailwind, then real projects."],
    ar: ["بدأ ازاي؟", "بدأ بـ HTML و CSS و JavaScript، وبعدها React و Tailwind، وبعدها مشاريع كاملة."],
    actions: [toSection("journey")],
  },
  {
    cat: "about",
    en: ["When does he graduate?", "The site does not list a graduation date. Ask him directly."],
    ar: ["هيتخرج امتى؟", "ميعاد التخرج مش مكتوب في الموقع. اسأله مباشرة."],
    actions: [email, whatsapp],
  },
  {
    cat: "skills",
    en: ["Does he know JavaScript?", "Yes, ES6+. Essence and Kemet Protocol are built with it without a framework."],
    ar: ["يعرف JavaScript؟", "أيوه، ES6+. و Essence و Kemet Protocol معمولين بيها من غير framework."],
    actions: [project("essence"), project("kemet-protocol")],
  },
  {
    cat: "skills",
    en: ["Does he know Tailwind?", "Yes. RaceCore and OrbitaX use Tailwind CSS."],
    ar: ["يعرف Tailwind؟", "أيوه، RaceCore و OrbitaX معمولين بـ Tailwind CSS."],
    actions: [project("orbitax")],
  },
  {
    cat: "skills",
    en: ["Does he know TypeScript or Next.js?", "Neither is listed in his skills. Ask him directly."],
    ar: ["يعرف TypeScript أو Next.js؟", "الاتنين مش مذكورين في مهاراته. اسأله مباشرة."],
    actions: [email, whatsapp],
  },
  {
    cat: "skills",
    en: ["Does he use Git?", "Yes, Git and GitHub. His project code is public."],
    ar: ["بيستخدم Git؟", "أيوه، Git و GitHub، وكود مشاريعه متاح."],
    actions: [link("github")],
  },
  {
    cat: "projects",
    en: ["Which project uses no framework?", "Essence and Kemet Protocol."],
    ar: ["أنهي مشروع من غير framework؟", "Essence و Kemet Protocol."],
    actions: [project("essence"), project("kemet-protocol")],
  },
  {
    cat: "projects",
    en: ["Can I see the code?", "Yes, it is on his GitHub."],
    ar: ["ممكن أشوف الكود؟", "أيوه، موجود على GitHub بتاعه."],
    actions: [link("github")],
  },
  {
    cat: "projects",
    en: ["Can I try them live?", "Yes, all four have live demos."],
    ar: ["ينفع أجربهم؟", "أيوه، الأربعة ليهم ديمو شغال."],
    actions: ["racecore", "kemet-protocol", "essence", "orbitax"].map(project),
  },
  {
    cat: "hire",
    en: ["Can he build a portfolio site?", "This site is his own portfolio, built with React. Send him what you need."],
    ar: ["يعمل موقع بورتفوليو؟", "الموقع ده البورتفوليو بتاعه ومعمول بـ React. ابعتله طلبك."],
    actions: [email, whatsapp],
  },
  {
    cat: "hire",
    en: ["Can he build a mobile app?", "No mobile app work is listed. His work shown here is for the web."],
    ar: ["يعمل تطبيق موبايل؟", "مفيش شغل تطبيقات موبايل مذكور. الشغل المعروض هنا ويب."],
    actions: [email, whatsapp],
  },
  {
    cat: "hire",
    en: ["Remote or on-site?", "The site does not say. He is based in Fayoum; ask him."],
    ar: ["بيشتغل remote ولا من المكتب؟", "مش مكتوب في الموقع. هو في الفيوم، اسأله."],
    actions: [email, whatsapp],
  },
  {
    cat: "hire",
    en: ["Internship opportunities?", "He is open to freelance and full-time roles. Ask him about internships."],
    ar: ["متاح لـ internship؟", "المذكور فريلانس ووظايف دائمة. اسأله عن التدريب."],
    actions: [email, whatsapp],
  },
  {
    cat: "hire",
    en: ["What should I send him?", "A short description of the project, the pages you need, your deadline and your budget."],
    ar: ["أبعتله ايه؟", "وصف قصير للمشروع، والصفحات المطلوبة، والميعاد، والميزانية."],
    actions: [email, whatsapp],
  },
  {
    cat: "contact",
    en: ["What is his email?", "yh1410@fayoum.edu.eg"],
    ar: ["ايميله ايه؟", "yh1410@fayoum.edu.eg"],
    actions: [email],
  },
  {
    cat: "contact",
    en: ["What is his phone number?", "+20 101 515 5161"],
    ar: ["رقمه كام؟", "+20 101 515 5161"],
    actions: [whatsapp],
  },
];

// Ignore case, punctuation and common Arabic spelling differences.
const normalize = (t) =>
  t.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[?؟!.,،]/g, " ").trim();

// Common words that would match almost every question.
const STOP = new Set("ايه هو هي في من عن علي مع ده دي is he his the to of in do does what can how are".split(" "));

// Arabic spellings of the tech names visitors are likely to type.
const ALIASES = [["جافا سكريبت", "javascript"], ["جافاسكريبت", "javascript"], ["رياكت", "react"], ["ريأكت", "react"], ["تايلويند", "tailwind"], ["تايب سكريبت", "typescript"], ["جيت هاب", "github"]];

const search = (query) => {
  const aliased = ALIASES.reduce((t, [ar, en]) => t.replaceAll(normalize(ar), en), normalize(query));
  const words = aliased.split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
  return QA.map((item) => {
    const text = normalize([...item.en, ...item.ar].join(" "));
    return { item, score: words.filter((w) => text.includes(w)).length };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((r) => r.item);
};

const GREETING = {
  role: "assistant",
  content: "Hi! Pick a question below to learn about Youssef.",
};

const GREETING_AR = "أهلًا! اختار سؤال من تحت علشان تعرف أكتر عن يوسف.";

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
  const [cat, setCat] = useState("about");
  const [query, setQuery] = useState("");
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
    setMessages((m) => [...m, { role: "user", content: question, lang }, { role: "assistant", content: answer, actions: item.actions, lang }]);
  };

  const typed = query.trim();
  const shown = typed ? search(typed) : QA.filter((item) => item.cat === cat);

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
          { label: lang === "ar" ? `تفاصيل ${p.name}` : `${p.name} case study`, run: () => (navigate(`/project/${p.id}`), afterNav()) },
          { label: lang === "ar" ? "الديمو ↗" : "Live demo ↗", run: () => window.open(p.liveUrl, "_blank", "noopener") },
        ];
      }
      if (name === "navigate_to_section") {
        const label = SECTION_LABELS[i.section];
        if (!label) return [];
        return [{ label: lang === "ar" ? "روح للقسم" : `Go to ${label}`, run: () => (navigate(`/#${i.section}`), afterNav()) }];
      }
      if (name === "open_link") {
        const map = {
          resume_pdf: { label: lang === "ar" ? "تحميل الـ CV" : "Download resume", run: () => window.open(`${BASE}resume.pdf`, "_blank", "noopener") },
          resume_page: { label: lang === "ar" ? "الـ CV التفاعلي" : "Interactive resume", run: () => (navigate("/resume"), afterNav()) },
          github: { label: "GitHub ↗", run: () => window.open("https://github.com/YSabbahy", "_blank", "noopener") },
          linkedin: {
            label: "LinkedIn ↗",
            run: () => window.open("https://www.linkedin.com/in/youssef-sabbahy-cs", "_blank", "noopener"),
          },
          whatsapp: { label: lang === "ar" ? "واتساب ↗" : "WhatsApp ↗", run: () => window.open(wa(), "_blank", "noopener") },
          email: { label: lang === "ar" ? "ابعت إيميل" : "Email Youssef", run: () => (window.location.href = `mailto:${EMAIL}`) },
        };
        return map[i.target] ? [map[i.target]] : [];
      }
      return [];
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [navigate, onClose, lang]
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
      dir={lang === "ar" ? "rtl" : "ltr"}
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
          <strong>{lang === "ar" ? "اسأل عن يوسف" : "Ask about Youssef"}</strong>
          <span>
            {lang === "ar" ? "ردود سريعة" : "Quick answers"}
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
            <div className="ai-bubble" dir={(m.lang || lang) === "ar" ? "rtl" : "ltr"}>
              {idx === 0 && lang === "ar" ? GREETING_AR : m.content}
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

      <div className="ai-menu">
        <div className="ai-tabs">
          {CATEGORIES.map((c) => (
            <button type="button" className={`ai-tab${cat === c.id ? " is-active" : ""}`} aria-pressed={cat === c.id} key={c.id} onClick={() => { setCat(c.id); setQuery(""); }}>
              {c[lang]}
            </button>
          ))}
          <button type="button" className="ai-tab ai-lang" onClick={() => setLang(lang === "en" ? "ar" : "en")}>
            {lang === "en" ? "عربي" : "English"}
          </button>
        </div>
        <input
          type="search"
          className="ai-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === "ar" ? "دوّر على سؤالك..." : "Search your question..."}
          aria-label={lang === "ar" ? "دوّر على سؤال" : "Search questions"}
        />
        <div className="ai-questions">
          {shown.map((item) => (
            <button type="button" className="ai-chip" key={item.en[0]} onClick={() => ask(item)}>
              {item[lang][0]}
            </button>
          ))}
          {typed && shown.length === 0 && (
            <a className="ai-chip" href={wa(typed)} target="_blank" rel="noopener noreferrer">
              {lang === "ar" ? "ابعت سؤالك ليوسف على واتساب" : "Send your question to Youssef on WhatsApp"}
            </a>
          )}
        </div>
      </div>
      <p className="ai-foot">
        {lang === "ar" ? "ردود سريعة عن يوسف. لأي حاجة تانية كلمه مباشرة." : "Quick answers about Youssef. For anything else, contact him directly."}
      </p>
    </section>
  );
}
