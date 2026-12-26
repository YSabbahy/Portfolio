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
    en: ["What is Essence?", "A luxury fragrance store built with React and TypeScript, and a .NET API in the repo."],
    ar: ["ايه هو Essence؟", "متجر عطور فاخرة معمول بـ React و TypeScript، والـ repo فيه API بـ .NET."],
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
    en: ["Does he know JavaScript?", "Yes, ES6+. Kemet Protocol is built with it without a framework."],
    ar: ["يعرف JavaScript؟", "أيوه، ES6+. و Kemet Protocol معمول بيها من غير framework."],
    actions: [project("kemet-protocol")],
  },
  {
    cat: "skills",
    en: ["Does he know Tailwind?", "Yes. RaceCore and OrbitaX use Tailwind CSS."],
    ar: ["يعرف Tailwind؟", "أيوه، RaceCore و OrbitaX معمولين بـ Tailwind CSS."],
    actions: [project("orbitax")],
  },
  {
    cat: "skills",
    en: ["Does he know TypeScript?", "Yes. This portfolio and Essence are written in TypeScript."],
    ar: ["يعرف TypeScript؟", "أيوه. البورتفوليو ده و Essence مكتوبين بـ TypeScript."],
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
    en: ["Which project uses no framework?", "Kemet Protocol."],
    ar: ["أنهي مشروع من غير framework؟", "Kemet Protocol."],
    actions: [project("kemet-protocol")],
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
  {
    cat: "contact",
    en: ["Instagram and Facebook?", "Here are both."],
    ar: ["الإنستا والفيسبوك؟", "دول الاتنين."],
    actions: [link("instagram"), link("facebook")],
  },
];
