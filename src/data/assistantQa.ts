export type Lang = "en" | "ar";

export type AssistantAction =
  | { name: "open_project"; input: { project_id: string } }
  | { name: "open_link"; input: { target: string } }
  | { name: "navigate_to_section"; input: { section: string } }
  | { name: "draft_contact_message"; input: { subject: string; body: string } };

export type QaItem = {
  cat: string;
  en: [question: string, answer: string];
  ar: [question: string, answer: string];
  actions?: AssistantAction[];
};

const project = (project_id: string): AssistantAction => ({ name: "open_project", input: { project_id } });
const link = (target: string): AssistantAction => ({ name: "open_link", input: { target } });
const email = link("email");
const whatsapp = link("whatsapp");
const resumePdf = link("resume_pdf");
const resumePage = link("resume_page");
const toSection = (section: string): AssistantAction => ({ name: "navigate_to_section", input: { section } });

export const CATEGORIES: ({ id: string } & Record<Lang, string>)[] = [
  { id: "about", en: "About", ar: "عنه" },
  { id: "skills", en: "Skills", ar: "المهارات" },
  { id: "projects", en: "Projects", ar: "المشاريع" },
  { id: "hire", en: "Hiring", ar: "الشغل معاه" },
  { id: "contact", en: "Contact", ar: "التواصل" },
];

export const QA: QaItem[] = [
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
    en: ["What are his skills?", "HTML, CSS, JavaScript, TypeScript, React, Tailwind and Three.js on the front end; Node.js, Express, PostgreSQL and REST APIs on the back end; plus Vite, React Router and Git."],
    ar: ["ايه مهاراته؟", "HTML و CSS و JavaScript و TypeScript و React و Tailwind و Three.js في الـ front-end، و Node.js و Express و PostgreSQL و REST APIs في الـ back-end، ومعاهم Vite و React Router و Git."],
    actions: [toSection("skills")],
  },
  {
    cat: "skills",
    en: ["Does he know React?", "Yes. RaceCore, Kemet Protocol, Essence, Royal Checkers and this portfolio are built with React."],
    ar: ["يعرف React؟", "أيوه، RaceCore و Kemet Protocol و Essence و Royal Checkers والبورتفوليو ده معمولين بـ React."],
    actions: ["racecore", "kemet-protocol", "essence", "royal-checkers"].map(project),
  },
  {
    cat: "skills",
    en: ["Does he do back-end?", "Yes, though his focus is front-end. Both RaceCore and Essence have Node.js, Express and PostgreSQL APIs, and this portfolio includes a Cloudflare Worker architecture study with Durable Object rate limiting."],
    ar: ["بيشتغل back-end؟", "أيوه، بس تركيزه front-end. مشروعا RaceCore و Essence ليهم APIs بـ Node.js و Express و PostgreSQL، والبورتفوليو كمان فيه دراسة معمارية لـ Cloudflare Worker مع rate limiting بـ Durable Objects."],
    actions: [project("racecore"), project("essence"), toSection("skills")],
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
    actions: [link("codeforces")],
  },
  {
    cat: "projects",
    en: ["Show me his projects", "Four personal projects: RaceCore, Kemet Protocol, Essence and Royal Checkers."],
    ar: ["وريني مشاريعه", "4 مشاريع شخصية: RaceCore و Kemet Protocol و Essence و Royal Checkers."],
    actions: ["racecore", "kemet-protocol", "essence", "royal-checkers"].map(project),
  },
  {
    cat: "projects",
    en: ["His best project?", "The featured one is Essence, a React and TypeScript fragrance store with a Node.js and PostgreSQL API."],
    ar: ["أحسن مشروع؟", "المشروع المميز Essence، متجر عطور بـ React و TypeScript ومعاه API بـ Node.js و PostgreSQL."],
    actions: [project("essence")],
  },
  {
    cat: "projects",
    en: ["What is Kemet Protocol?", "A sci-fi archive of Egyptian history with 375 sites across 9 regions, built with React, TypeScript, Vite and Tailwind CSS, with a bilingual FAQ assistant."],
    ar: ["ايه هو Kemet Protocol؟", "أرشيف بستايل sci-fi عن تاريخ مصر، فيه 375 موقع في 9 مناطق، معمول بـ React و TypeScript و Vite و Tailwind CSS، وفيه مساعد أسئلة بالعربي والإنجليزي."],
    actions: [project("kemet-protocol")],
  },
  {
    cat: "projects",
    en: ["What is Essence?", "A luxury fragrance store demo in React and TypeScript, with search, sorting, quick view and a wishlist. Its Node.js and PostgreSQL API handles orders, stock and accounts."],
    ar: ["ايه هو Essence؟", "متجر عطور تجريبي بـ React و TypeScript، فيه بحث وترتيب وعرض سريع ومفضلة. ومعاه API بـ Node.js و PostgreSQL للأوردرات والمخزون والحسابات."],
    actions: [project("essence")],
  },
  {
    cat: "projects",
    en: ["What is RaceCore?", "A full-stack motorcycle and racing gear store with 54 products and a Build Your Kit budget builder, backed by an Express 5 and PostgreSQL (Neon) API with session-cookie auth, admin panel and idempotent orders."],
    ar: ["ايه هو RaceCore؟", "متجر متكامل (full-stack) للموتوسيكلات ومعدات السباق فيه 54 منتج وأداة Build Your Kit، ومعاه API بـ Express 5 و PostgreSQL (Neon) بتسجيل دخول بـ cookies ولوحة admin وأوردرات بـ idempotency keys."],
    actions: [project("racecore")],
  },
  {
    cat: "projects",
    en: ["What is Royal Checkers?", "A 3D checkers game against a Minimax / Alpha-Beta AI, built with React, TypeScript and Three.js."],
    ar: ["ايه هو Royal Checkers؟", "لعبة داما 3D ضد AI بخوارزمية Minimax و Alpha-Beta، معمولة بـ React و TypeScript و Three.js."],
    actions: [project("royal-checkers")],
  },
  {
    cat: "projects",
    en: ["Are these client projects?", "No. They are personal demo builds with no real users or payments."],
    ar: ["المشاريع دي لعملاء؟", "لأ، دي مشاريع شخصية تجريبية، من غير مستخدمين أو دفع حقيقي."],
    actions: [link("github")],
  },
  {
    cat: "hire",
    en: ["Can he build an online store?", "Yes — both the React storefront and an Express + PostgreSQL API (catalog, auth, stock checks, orders and admin). His demos take no real card payments."],
    ar: ["ينفع يعمل متجر إلكتروني؟", "أيوه — الواجهة بـ React والـ API بـ Express و PostgreSQL (منتجات وحسابات ومخزون وأوردرات و admin). مشاريعه التجريبية من غير دفع حقيقي."],
    actions: [project("racecore"), project("essence"), email],
  },
  {
    cat: "hire",
    en: ["Can he build a game?", "Yes. He built Royal Checkers, a 3D browser game with its own AI."],
    ar: ["يعمل ألعاب؟", "أيوه، عمل Royal Checkers، لعبة 3D في المتصفح ليها AI خاص بيها."],
    actions: [project("royal-checkers"), email],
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
    en: ["Can I see his resume?", "Yes, you can view or download it below."],
    ar: ["ممكن أشوف الـ CV؟", "أيوه، تقدر تشوفه أو تنزله من تحت."],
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
    en: ["When does he graduate?", "Expected graduation is 2028 (B.Sc. in Computer Science, Fayoum University)."],
    ar: ["هيتخرج امتى؟", "التخرج المتوقع سنة 2028 (بكالوريوس علوم حاسب، جامعة الفيوم)."],
    actions: [resumePage],
  },
  {
    cat: "skills",
    en: ["Does he know JavaScript?", "Yes, ES6+, along with TypeScript."],
    ar: ["يعرف JavaScript؟", "أيوه، ES6+ ومعاها TypeScript."],
    actions: [project("kemet-protocol")],
  },
  {
    cat: "skills",
    en: ["Does he know Tailwind?", "Yes. RaceCore, Kemet Protocol and this portfolio use Tailwind CSS."],
    ar: ["يعرف Tailwind؟", "أيوه، RaceCore و Kemet Protocol والبورتفوليو ده بيستخدموا Tailwind CSS."],
    actions: ["racecore", "kemet-protocol"].map(project),
  },
  {
    cat: "skills",
    en: ["Does he know TypeScript?", "Yes. This portfolio, RaceCore, Essence, Kemet Protocol and Royal Checkers are written in TypeScript."],
    ar: ["يعرف TypeScript؟", "أيوه. البورتفوليو ده و RaceCore و Essence و Kemet Protocol و Royal Checkers مكتوبين بـ TypeScript."],
    actions: ["racecore", "kemet-protocol", "essence", "royal-checkers"].map(project),
  },
  {
    cat: "skills",
    en: ["Does he use Git?", "Yes, Git and GitHub. His project code is public."],
    ar: ["بيستخدم Git؟", "أيوه، Git و GitHub، وكود مشاريعه متاح."],
    actions: [link("github")],
  },
  {
    cat: "projects",
    en: ["Which project has an AI?", "Royal Checkers: you play against a Minimax / Alpha-Beta AI."],
    ar: ["أنهي مشروع فيه AI؟", "Royal Checkers: بتلعب ضد AI بخوارزمية Minimax و Alpha-Beta."],
    actions: [project("royal-checkers")],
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
    ar: ["ينفع أجربهم؟", "أيوه، الأربعة ليهم ديمو أونلاين."],
    actions: ["racecore", "kemet-protocol", "essence", "royal-checkers"].map(project),
  },
  {
    cat: "hire",
    en: ["Can he build a portfolio site?", "Yes. This site is his own portfolio, built with React. Send him what you need."],
    ar: ["يعمل موقع بورتفوليو؟", "أيوه، الموقع ده البورتفوليو بتاعه ومعمول بـ React. ابعتله طلبك."],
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
